#!/usr/bin/env python3
"""Batch generation for the remaining Backyard Biologist study-page images.

Covers the five non-Plants image categories, grounded in the official 2026
organism list (`baseline data/Backyard Biologist Event Description NEW 2026.pdf`)
and the ID features the question bank tests (`data/backyard-biologist.json`).
Putting It Together reuses other categories' images — no slugs of its own.

Same recipe as the Plants re-roll: chatrlabs Qwen-Image-2.1-Omni FP8 + turbo
LoRA, 8 steps, cfg 1.0 (omni_8step_api.json). 3 candidates per slug.

Layout (mirrors images/plants/):
  images/<category>/candidates/<slug>-c<k>.png   (working artifacts)
  images/<category>/genlog-comfy.json            (provenance: prompt, seed, timing)

Resumable: candidates already logged are skipped. One run per category keeps
genlogs independent (no shared-file race when several run at once — the
ComfyUI server queues jobs serially).

Usage:
  python3 generate_comfy_all.py --cat birds
  python3 generate_comfy_all.py --cat all
"""
import json, time, random, sys, urllib.request, urllib.parse, pathlib, uuid

HERE = pathlib.Path(__file__).parent
API = "http://127.0.0.1:8188"
WORKFLOW = pathlib.Path.home() / "ComfyUI/api_workflows/omni_8step_api.json"
N = 3
RECIPE = "comfyui-omni-8step-turbo (8 steps, cfg 1.0, er_sde/simple, turbo LoRA)"
NEG = "text, watermark, cartoon, illustration, blurry, deformed, extra limbs"

# (slug, prompt) per category — prompts name the exact ID feature each image
# teaches so the quality gate has a checkable target.
CATEGORIES = {
"birds": [
 ("american-robin",
  "Photograph of an American Robin perched on a lawn: warm orange-red breast, "
  "brown-grey back and wings, white belly, upright thrush posture. "
  "Photorealistic wildlife field-guide photograph. Bright natural daylight, blurred green background."),
 ("barn-swallow",
  "Photograph of a Barn Swallow in flight: glossy steel-blue upperparts, rusty-orange "
  "face and throat, and a long deeply forked tail with streamers, below a mud cup nest "
  "attached under a wooden barn eave. "
  "Photorealistic wildlife field-guide photograph. Bright daylight."),
 ("barred-owl",
  "Photograph of a Barred Owl perched: large round head with NO ear tufts, dark brown "
  "eyes, pale grey-brown face with fine dark concentric rings, dark barring across the "
  "chest and belly. "
  "Photorealistic wildlife field-guide photograph. Soft forest light."),
 ("blue-jay",
  "Photograph of a Blue Jay on a branch: bright blue crest raised, blue-and-white barred "
  "wings and tail, white underparts with a dark necklace stripe across the chest. "
  "Photorealistic wildlife field-guide photograph. Natural daylight, blurred woodland background."),
 ("brown-thrasher",
  "Photograph of a Brown Thrasher standing in leaf litter: rich rufous-brown above, "
  "buffy breast heavily streaked with dark brown, long folded tail, bright yellow eye. "
  "Photorealistic wildlife field-guide photograph. Dappled woodland light."),
 ("carolina-chickadee",
  "Photograph of a Carolina Chickadee on a branch: small round bird with a solid black "
  "cap and black throat bib, bright white cheeks, grey back, white belly. "
  "Photorealistic wildlife field-guide photograph. Winter daylight, blurred background."),
 ("eastern-bluebird",
  "Photograph of an Eastern Bluebird perched on a fence post: brilliant blue upperparts, "
  "rusty-orange cheeks and upper breast, white belly, small thrush silhouette. "
  "Photorealistic wildlife field-guide photograph. Open meadow light."),
 ("great-horned-owl",
  "Photograph of a Great Horned Owl perched: very large owl with prominent ear tufts, "
  "staring bright yellow eyes, heavy yellow beak, mottled grey-brown plumage. "
  "Photorealistic wildlife field-guide photograph. Dusk forest light."),
 ("house-wren",
  "Photograph of a House Wren perched: tiny plain brown bird with finely barred wings "
  "and tail, tail cocked slightly upward, faint eyebrow stripe. "
  "Photorealistic wildlife field-guide photograph. Natural daylight, blurred background."),
 ("mourning-dove",
  "Photograph of a Mourning Dove on a wire: small slender pale brownish-grey dove, long "
  "pointed tail, small head, tiny black spots on the side of the neck. "
  "Photorealistic wildlife field-guide photograph. Soft sky background."),
 ("northern-mockingbird",
  "Photograph of a Northern Mockingbird on a branch: grey-and-white bird with striking "
  "white wing patches visible as bold flashes on the black-and-white wing, long tail, "
  "slender posture. "
  "Photorealistic wildlife field-guide photograph. Bright daylight."),
 ("bald-eagle",
  "Photograph of an adult Bald Eagle perched: unmistakable white head and white tail "
  "contrasting with dark brown body wings, huge pale-yellow hooked beak, fierce gaze. "
  "Photorealistic wildlife field-guide photograph. Bright daylight, blurred water background."),
 ("red-shouldered-hawk",
  "Photograph of a Red-Shouldered Hawk perched: rusty-red barring across the breast, "
  "rufous wings, black-and-white checkered pattern on the flight feathers, red eye. "
  "Photorealistic wildlife field-guide photograph. Forest edge light."),
 ("tufted-titmouse",
  "Photograph of a Tufted Titmouse on a branch: small crested grey bird with a tall "
  "pointed crest, pale peach wash on the flanks, white face, small black bib above the "
  "beak. "
  "Photorealistic wildlife field-guide photograph. Natural daylight, blurred background."),
 ("barn-owl",
  "Photograph of a Barn Owl in flight or perched: striking pure WHITE heart-shaped "
  "facial disc like a moon face, dark brown eyes (not yellow), dark beak, golden-tawny "
  "upperparts, white underparts, no ear tufts. "
  "Photorealistic wildlife field-guide photograph. Soft light."),
],
"mammals": [
 ("armadillo",
  "Photograph of a nine-banded Armadillo walking: armored shell of tan-grey bony plates "
  "with bands, pointy pig-like snout, pink ears, digging front claws, prehistoric look. "
  "Photorealistic wildlife field-guide photograph. Dry sandy ground, natural daylight."),
 ("black-bear",
  "Photograph of an American Black Bear in forest: large black-furred bear with a "
  "prominent shoulder hump, short curved snout, small rounded ears, tiny tail. "
  "Photorealistic wildlife field-guide photograph. Green forest light."),
 ("bobcat",
  "Photograph of a Bobcat alert on a log: tawny grey-brown spotted coat, short bobbed "
  "tail, tall tufted ears, ruff of fur on the cheeks, intense stare. "
  "Photorealistic wildlife field-guide photograph. Woodland light."),
 ("coyote",
  "Photograph of a Coyote walking: lean grey-brown dog with grizzled fur, tall pricked "
  "ears, narrow muzzle, bushy tail carried low, slender legs. "
  "Photorealistic wildlife field-guide photograph. Open field, golden light."),
 ("grey-fox",
  "Photograph of a Grey Fox: grizzled salt-and-pepper silver-grey fur over a rusty "
  "undercoat, black ears, dark stockings on the legs, bushy tail with a white tip. "
  "Photorealistic wildlife field-guide photograph. Forest floor light."),
 ("mole",
  "Photograph of an Eastern Mole pushing through soil: velvety dark grey fur, huge "
  "shovel-shaped pink front hands with long claws, tiny pig-like pink nose, almost "
  "blind tiny eyes, fresh molehill behind. "
  "Photorealistic wildlife field-guide photograph. Garden soil, natural light."),
 ("opossum",
  "Photograph of a Virginia Opossum on a branch at dusk: pointed white face, black "
  "eyes, pink ears and pink prehensile tail curling up, grey fur, pig-like snout, "
  "slightly open mouth showing teeth. "
  "Photorealistic wildlife field-guide photograph. Nighttime flash, blurred background."),
 ("raccoon",
  "Photograph of a Raccoon: black mask across the eyes, grey-brown fur, bushy tail with "
  "black rings, dexterous black hands holding food. "
  "Photorealistic wildlife field-guide photograph. Natural daylight."),
 ("red-fox",
  "Photograph of a Red Fox in a meadow: rusty-red fur, white-tipped bushy tail, black "
  "stockings on the legs and black-backed ears, narrow muzzle, vertical-slit eyes. "
  "Photorealistic wildlife field-guide photograph. Golden hour light."),
 ("vole",
  "Macro photograph of a Meadow Vole: small stout rodent with thick grizzled grey-brown "
  "fur, short blunt nose, tiny ears hidden in the fur, tiny eyes, running along a gnawed "
  "grass run above ground. "
  "Photorealistic wildlife field-guide photograph. Meadow light."),
 ("white-tailed-deer",
  "Photograph of a White-tailed Deer alert: reddish-brown summer coat, white throat "
  "patch, large ears, tail raised showing the white underside, whitetail buck with "
  "antlers optional in background. "
  "Photorealistic wildlife field-guide photograph. Forest edge light."),
 ("beaver",
  "Photograph of an American Beaver at a pond edge: broad flat paddle-shaped scaly tail, "
  "dark brown fur, prominent orange chisel front teeth, webbed hind feet. "
  "Photorealistic wildlife field-guide photograph. Golden light on water."),
 ("eastern-chipmunk",
  "Macro photograph of an Eastern Chipmunk with stuffed cheek pouches: small rodent with "
  "five dark and five pale stripes along the back and sides, tan face with dark eye "
  "stripes, cheeks visibly bulging with seeds. "
  "Photorealistic wildlife field-guide photograph. Leaf litter, natural light."),
],
"reptiles-amphibians": [
 ("american-toad",
  "Photograph of an American Toad on soil: squat brown toad with dry warty skin, prominent "
  "swollen kidney-shaped parotoid glands behind each eye, short stubby legs, cautious walk. "
  "Photorealistic wildlife field-guide photograph. Garden at dusk."),
 ("copperhead",
  "Photograph of a Northern Copperhead on a leaf: hourglass-shaped coppery-red crossbands "
  "on a tan-pink body, hourglass narrow at the spine and wide at the sides, copper-red "
  "yellow eyes, dark mask behind the eye, heat-pitted face. "
  "Photorealistic wildlife field-guide photograph. Forest floor light."),
 ("copperhead-jack",
  "Macro photograph of a baby Copperhead snake wiggling its bright lemon-yellow tail tip "
  "like a worm, small tan body with faint copper bands, leaf litter background — the "
  "caudal-luring juvenile behavior. "
  "Photorealistic wildlife field-guide photograph. Soft forest light."),
 ("cottonmouth",
  "Photograph of a Cottonmouth snake at a swamp edge: heavy dark brown-black water snake "
  "gaping to show the bright WHITE lining inside its mouth, thick body coiled on a log "
  "above dark water. "
  "Photorealistic wildlife field-guide photograph. Wetland light."),
 ("eastern-narrow-mouth-toad",
  "Close photograph of an Eastern Narrow-mouthed Toad: tiny warty tan-brown toad with a "
  "distinctly POINTED snout like a bird's head, small body, calling call with inflated "
  "throat, on damp leaf litter. "
  "Photorealistic wildlife field-guide photograph. Rainy woodland light."),
 ("eastern-kingsnake",
  "Photograph of an Eastern Kingsnake: glossy black snake with clean white-and-yellow "
  "chain-like crossbands wrapping around the body, smooth shiny scales, rounded head, "
  "constricting a small rodent optional. "
  "Photorealistic wildlife field-guide photograph. Pine flatwoods light."),
 ("southern-leopard-frog",
  "Photograph of a Southern Leopard Frog at a pond edge: green frog with numerous round "
  "dark spots each ringed by a light halo, long powerful hind legs with dark bands, "
  "semicircular eye ridge. "
  "Photorealistic wildlife field-guide photograph. Pond bank daylight."),
 ("timber-rattlesnake",
  "Photograph of a Timber Rattlesnake: heavy-bodied snake with dark crossbands fading in "
  "the center, dark chevron mark on the crown between the eyes, and a segmented brown "
  "RATTLE at the tail tip. "
  "Photorealistic wildlife field-guide photograph. Rocky woodland light."),
 ("gopher-tortoise",
  "Photograph of a Gopher Tortoise digging: stocky tortoise with tall rounded shell, "
  "elephant-like scaled forelimbs built for burrowing, shoveling soil at a burrow entrance. "
  "Photorealistic wildlife field-guide photograph. Sandy southeastern field, warm light."),
 ("green-anole",
  "Photograph of a Green Anole on a fence: bright green lizard with smooth scales and a "
  "fully extended coral-pink throat fan (dewlap), large toepads, long tail. "
  "Photorealistic wildlife field-guide photograph. Sunny backyard light."),
 ("five-lined-skink",
  "Photograph of a juvenile Southeastern Five-lined Skink in leaf litter: sleek small "
  "lizard with electric-blue tail and bronze body with pale stripes, glossy scales — the "
  "blue-tailed juvenile stage. "
  "Photorealistic wildlife field-guide photograph. Damp forest floor light."),
 ("common-snapping-turtle",
  "Photograph of a Common Snapping Turtle in shallow water: prehistoric look, huge "
  "head with sharp pointed beak, small beady eyes, long thick tail with triangular scaly "
  "ridges, algae-flecked grey-green shell. "
  "Photorealistic wildlife field-guide photograph. Murky pond light."),
 ("marbled-salamander",
  "Photograph of a Marbled Salamander on damp leaf litter: stout black salamander with a "
  "bold silvery-white band across the back and behind the head, dry-looking velvety skin, "
  "short legs. "
  "Photorealistic wildlife field-guide photograph. Autumn pond-margin light."),
],
"insects": [
 ("monarch",
  "Close photograph of a Monarch butterfly on a milkweed flower: brilliant orange wings "
  "with thick black veins and a black border dotted with white spots, black body with "
  "white dots. "
  "Photorealistic wildlife field-guide photograph. Summer meadow light."),
 ("bumblebee",
  "Close macro photograph of an American Bumblebee on a flower: very plump round body "
  "covered in dense fuzzy fur, bold black and yellow-brown bands, hairy legs, wings "
  "slightly blurred mid-hover-landing. "
  "Photorealistic wildlife field-guide photograph. Bright meadow light."),
 ("hercules-beetle",
  "Photograph of an Eastern Hercules Beetle: enormous dark chestnut-brown beetle with a "
  "forked horn curving from the thorax and a smaller horn from the head, armored exoskeleton "
  "with sheen. "
  "Photorealistic wildlife field-guide photograph. On rotting log, natural light."),
 ("puss-caterpillar",
  "Macro photograph of a Puss Caterpillar on tree bark: fuzzy pale silver-tan caterpillar "
  "covered in soft hairlike tufts with six venomous spines hidden underneath near the "
  "front, looks deceptively soft. "
  "Photorealistic wildlife field-guide photograph. Soft daylight."),
 ("carpenter-ant",
  "Close macro photograph of large Carpenter Ants on wood: big shiny black ants with "
  "thorax arch, elbowed antennae, marching over smooth excavated wood with small wood "
  "shavings (frass) pile nearby. "
  "Photorealistic wildlife field-guide photograph. Bright light."),
 ("black-widow",
  "Close macro photograph of a female Southern Black Widow spider in her messy tangle "
  "cobweb, photographed from BELOW — the spider hangs upside-down so her belly faces the "
  "camera: glossy jet-black bulbous body, and on the UNDERSIDE of the abdomen (facing the "
  "viewer) a vivid bright RED HOURGLASS marking — two red triangles meeting point to point "
  "— plus long spindly black legs. "
  "Photorealistic wildlife field-guide photograph. Warm light."),
 ("lone-star-tick",
  "Extreme macro photograph of a female Lone Star Tick on a blade of grass: small "
  "oval arachnid, reddish-brown body with ONE single bright WHITE spot (the lone star) "
  "on the back shield, eight legs. "
  "Photorealistic wildlife field-guide photograph. Shallow depth of field, meadow light."),
],
"ecoregions": [
 ("blue-ridge",
  "Landscape photograph of Georgia's Blue Ridge: high forested mountain ridges fading "
  "into layered blue haze, ancient rounded peaks, Brasstown Bald summit viewpoint with "
  "hardwood forest covering every slope. "
  "Photorealistic landscape photograph. Clear morning light, deep blues."),
 ("ridge-and-valley",
  "Landscape photograph from an overlook of Georgia's Ridge and Valley country: long "
  "parallel forested ridges running in neat diagonal rows with wide green limestone "
  "valleys and farms between them, like corduroy fabric. "
  "Photorealistic landscape photograph. Northwest Georgia, spring light."),
 ("piedmont",
  "Landscape photograph of Georgia's Piedmont: gently rolling red-clay hills, patchwork "
  "of old farmland and pine-hardwood forest, a small creek cutting through a rocky "
  "fall-line ledge. "
  "Photorealistic landscape photograph. Warm afternoon light, reddish soil."),
 ("southeastern-plains",
  "Landscape photograph of Georgia's Southeastern Plains sand hills: dry rolling sandy "
  "hills under an open canopy of longleaf pine with wiregrass carpet and scattered "
  "bluestem, flatwoods extending to the horizon. "
  "Photorealistic landscape photograph. Golden late-afternoon light."),
 ("southwestern-appalachians",
  "Landscape photograph of Georgia's Southwestern Appalachians: rugged steep sandstone "
  "mountain like Lookout Mountain with a flat plateau ridge, deep coves with cool clear "
  "fast-flowing streams and waterfalls, dense forest. "
  "Photorealistic landscape photograph. Morning mist in the cove."),
 ("southern-coastal-plains",
  "Landscape photograph of Georgia's Southern Coastal Plain: flat vast salt marsh of "
  "green and gold cordgrass crossed by winding tidal creeks, smooth cordgrass to the "
  "horizon, distant eucalyptus and pine line, mud with fiddler crab burrows. "
  "Photorealistic landscape photograph. Tidal daylight, soft estuary haze."),
],
# Nest lab re-roll (Robb 2026-12-29): each image must show the bird WITH its
# nest or eggs — the nest type is the ID feature being taught.
"bird-nests": [
 ("nest-carolina-chickadee",
  "Photograph of a Carolina Chickadee — solid black cap and bib, white cheeks — perched "
  "at the dark entrance of a round tree cavity in a dead pine trunk, a glimpse of soft "
  "hair and fiber nest lining visible inside the hole. "
  "Photorealistic wildlife photograph. Forest daylight."),
 ("nest-tufted-titmouse",
  "Photograph of a Tufted Titmouse — tall pointed crest, black forehead patch — perched "
  "on the edge of an old woodpecker hole in a dead oak trunk, soft hair nest lining "
  "peeking out of the cavity. "
  "Photorealistic wildlife photograph. Dappled woodland light."),
 ("nest-eastern-bluebird",
  "Photograph of an Eastern Bluebird — blue upperparts, rusty breast — standing in a "
  "wooden nest box mounted on a post, a cluster of pale blue eggs visible in the straw "
  "lining at the bottom of the box. "
  "Photorealistic wildlife photograph. Open meadow light."),
 ("nest-house-wren",
  "Photograph of a tiny plain brown House Wren with barred wings and cocked tail at the "
  "entrance of a wooden nest box stuffed with small sticks and twigs piled at the hole, "
  "a few twigs protruding outward. "
  "Photorealistic wildlife photograph. Natural daylight."),
 ("nest-barn-owl",
  "Photograph of a Barn Owl — white heart-shaped face, dark eyes — standing on a bare "
  "flat wooden ledge in a dim barn loft, two or three white eggs resting directly on the "
  "bare surface with no nest material. "
  "Photorealistic wildlife photograph. Soft dim barn light."),
 ("nest-american-robin",
  "Photograph of an American Robin — orange breast — beside its cup nest of grass and "
  "twigs built in a fork of a small tree, a visible smooth mud band under the grass cup "
  "rim, three bright blue eggs inside. "
  "Photorealistic wildlife photograph. Spring daylight."),
 ("nest-brown-thrasher",
  "Photograph of a Brown Thrasher — rufous streaked breast, yellow eye — standing on a "
  "bulky nest of twisted twigs built low in a dense thorny blackberry shrub near the "
  "ground, brown eggs inside the cup. "
  "Photorealistic wildlife photograph. Dappled thicket light."),
 ("nest-great-horned-owl",
  "Photograph of a Great Horned Owl — ear tufts, yellow eyes — standing on a large old "
  "stick platform nest of dry twigs high in a conifer tree, the abandoned hawk nest "
  "structure clearly visible, one or two white eggs in the twig mass. "
  "Photorealistic wildlife photograph. Dusk forest light."),
 ("nest-bald-eagle",
  "Photograph of a Bald Eagle — white head, yellow hooked beak — standing in an enormous "
  "flat platform nest of thick sticks piled high in a tall dead tree near water, a "
  "greenish-white egg and nesting greens visible in the deep stick mass. "
  "Photorealistic wildlife photograph. Bright daylight, lake background."),
 ("nest-barn-swallow",
  "Photograph of a Barn Swallow — glossy blue, rusty throat, forked tail — carrying a "
  "ball of mud in its beak, flying toward its neat cup-shaped nest made entirely of mud "
  "attached under a wooden bridge beam, a second swallow visible on the nest. "
  "Photorealistic wildlife photograph. Bright daylight."),
 ("nest-mourning-dove",
  "Photograph of a Mourning Dove — slender pale grey-brown, long pointed tail — sitting "
  "on a very thin flimsy platform nest of sparse scattered twigs and grass on a horizontal "
  "branch, exactly two white eggs resting on the loose twig platform. "
  "Photorealistic wildlife photograph. Soft sky background."),
],
"mammal-signs": [
 ("bobcat-track",
  "Close-up photograph of a single wild cat track pressed into damp dark soil: a rounded "
  "feline print with four toe pads and a large triangular heel pad, smooth clean edges "
  "with NO claw marks visible anywhere. "
  "Photorealistic field-guide track photograph, raking natural light."),
 ("coyote-track",
  "Close-up photograph of a single coyote track pressed into damp dark soil: an oval "
  "canine print with four toes and distinct claw marks pressed into the soil in front "
  "of the toes. "
  "Photorealistic field-guide track photograph, raking natural light."),
 ("mole-mound",
  "Photograph of a cone-shaped mound of fresh dark soil pushed up in the middle of a "
  "green lawn, loose crumbly dirt heaped in a small volcano shape, tiny open holes "
  "around its base. "
  "Photorealistic nature photograph, soft daylight."),
 ("vole-runway",
  "Photograph close to the ground of a narrow worn runway trod through dead grass and "
  "leaf litter, small open holes at the edges, and a few cleanly gnawed grass roots "
  "and severed stem bits nearby. "
  "Photorealistic nature photograph, soft daylight."),
 ("raccoon-track",
  "Close-up photograph of a raccoon track pressed into soft wet mud: a long-fingered "
  "print that looks like a tiny human hand, five slender toe impressions spreading from "
  "a broad palm pad, glistening wet edges. "
  "Photorealistic field-guide track photograph."),
 ("raccoon-scat",
  "Close-up photograph of raccoon scat resting on a fallen log: a dark twisted tapered "
  "tube of scat studded with visible berry seeds and small bits of shell, on rough bark. "
  "Photorealistic nature photograph, forest light."),
],
}


def submit(workflow):
    body = json.dumps({"prompt": workflow, "client_id": str(uuid.uuid4())}).encode()
    req = urllib.request.Request(API + "/api/prompt", data=body,
                                 headers={"Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.loads(r.read())["prompt_id"]


def wait_done(prompt_id, timeout=1800):
    t0 = time.time()
    while time.time() - t0 < timeout:
        with urllib.request.urlopen(API + f"/api/history/{prompt_id}", timeout=30) as r:
            h = json.loads(r.read())
        if prompt_id in h:
            entry = h[prompt_id]
            status = entry.get("status", {}).get("status_str")
            if status == "success":
                return entry
            raise RuntimeError(f"status={status}")
        time.sleep(3)
    raise RuntimeError("timeout waiting for generation")


def download(node_outputs):
    for node_id, out in node_outputs.items():
        for img in out.get("images", []):
            q = urllib.parse.urlencode({"filename": img["filename"],
                                        "subfolder": img.get("subfolder", ""),
                                        "type": img.get("type", "output")})
            with urllib.request.urlopen(API + "/api/view?" + q, timeout=60) as r:
                return r.read()
    raise RuntimeError("no image in outputs")


def gen(cat, slug, k, prompt, neg):
    wf = json.loads(WORKFLOW.read_text())
    seed = random.randrange(1, 2**31)
    wf["5"]["inputs"]["prompt"] = prompt
    wf["5"]["inputs"]["negative_prompt"] = neg
    wf["9"]["inputs"]["width"] = 1024
    wf["9"]["inputs"]["height"] = 1024
    wf["14"]["inputs"]["seed"] = seed
    wf["16"]["inputs"]["filename_prefix"] = f"{cat}/{slug}-c{k}"
    t0 = time.time()
    pid = submit(wf)
    entry = wait_done(pid)
    img = download(entry.get("outputs", {}))
    path = HERE / cat / "candidates" / f"{slug}-c{k}.png"
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(img)
    return {"slug": slug, "candidate": k, "prompt": prompt,
            "negative_prompt": neg, "seed": seed, "recipe": RECIPE,
            "engine": "comfyui-omni-qwen-image-2.1-v0.2-fp8+turbo-lora",
            "prompt_id": pid, "seconds": round(time.time() - t0),
            "bytes": len(img), "generated": time.strftime("%Y-%m-%d %H:%M")}


def main():
    cats = sys.argv[sys.argv.index("--cat") + 1].split(",") if "--cat" in sys.argv else list(CATEGORIES)
    for cat in cats:
        images = CATEGORIES[cat]
        logpath = HERE / cat / "genlog-comfy.json"
        log = json.loads(logpath.read_text()) if logpath.exists() else []
        done = {(r["slug"], r["candidate"]) for r in log if "error" not in r}
        print(f"== {cat}: {len(images)} slugs, {len(done)} already done", flush=True)
        only = set(sys.argv[sys.argv.index("--slugs") + 1].split(",")) if "--slugs" in sys.argv else None
        for slug, prompt in images:
            if only and slug not in only:
                continue
            for k in range(1, N + 1):
                if (slug, k) in done:
                    continue
                try:
                    rec = gen(cat, slug, k, prompt, NEG)
                except Exception as e:
                    rec = {"slug": slug, "candidate": k, "error": str(e),
                           "generated": time.strftime("%Y-%m-%d %H:%M")}
                log = [r for r in log if not (r["slug"] == slug and r["candidate"] == k)] + [rec]
                logpath.write_text(json.dumps(log, indent=1))
                print(f"{cat}/{slug}-c{k}: {'OK' if 'error' not in rec else 'ERR ' + rec['error']}"
                      f" ({rec.get('seconds', '?')}s)", flush=True)


if __name__ == "__main__":
    main()