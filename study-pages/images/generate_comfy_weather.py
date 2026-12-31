#!/usr/bin/env python3
"""Batch generation for Weather or Not study-page images (chunk 08 lane).

Grounded in the official GAESO event description
(`baseline data/Weather or Not Directions 2027.pdf` — "states of water, the
water cycle") and the content the study pages teach. Category 1 of 7:
Water Cycle & States of Water; the other categories get their own runs as
the lane progresses.

Same recipe as the Backyard Biologist batches: chatrlabs Qwen-Image-2.1-Omni
FP8 + turbo LoRA, 8 steps, cfg 1.0 (omni_8step_api.json). 3 candidates per
slug.

Layout (mirrors images/birds/):
  images/<category>/candidates/<slug>-c<k>.png   (working artifacts)
  images/<category>/genlog-comfy.json            (provenance: prompt, seed, timing)

Resumable: candidates already logged are skipped.

Usage:
  python3 generate_comfy_weather.py --cat water-cycle
"""
import json, time, random, sys, urllib.request, urllib.parse, pathlib, uuid

HERE = pathlib.Path(__file__).parent
API = "http://127.0.0.1:8188"
WORKFLOW = pathlib.Path.home() / "ComfyUI/api_workflows/omni_8step_api.json"
N = 3
RECIPE = "comfyui-omni-8step-turbo (8 steps, cfg 1.0, er_sde/simple, turbo LoRA)"
NEG = ("text, watermark, numbers, letters, words, captions, labels, writing, "
       "cartoon, illustration, blurry, deformed, extra limbs")

SCIENCE = ("Photorealistic science textbook photograph. "
           "Clean natural light, sharp focus on the teaching feature.")

# (slug, prompt) per category — prompts name the exact feature each image
# teaches so the quality gate has a checkable target.
CATEGORIES = {
"water-cycle": [
 # --- the three states of water ---
 # Re-rolled 2026-12-29 (Robb): first set read as ice + one big crystal, not snow.
 ("state-ice",
   "Photograph of fresh snow: soft white snow blanketing a tree branch and "
   "windowsill, fine powdery snowflake texture, cold blue winter light, many "
   "small crystals rather than one large one. "
   "Pure photograph with no text, captions or writing anywhere. " + SCIENCE),
 ("state-water",
  "Photograph of liquid water: a sunlit lake surface with gentle ripples and "
  "light reflections, clear fresh water. Teaches: water in its LIQUID state. "
  + SCIENCE),
 ("state-vapor",
  "Photograph of water vapor: a plume of steam rising from a hot spring or kettle "
  "against a dark background, wispy translucent white vapor curling upward. "
  "Teaches: water in its GASEOUS state (water vapor rises and is invisible in "
  "normal air). " + SCIENCE),
 # --- phase changes ---
 ("melting",
  "Photograph of melting ice: an ice cube on a sunny windowsill collapsing into "
  "a puddle of liquid water, meltwater streaming down the side. Teaches: MELTING "
  "— solid ice turning into liquid water at 0 degrees Celsius. " + SCIENCE),
 ("freezing",
  "Photograph of freezing water: an ice cube tray in a freezer, water turning "
  "cloudy then solid with ice crystals forming from the edges inward. Teaches: "
  "FREEZING — liquid water turning into solid ice at 0 degrees Celsius. " + SCIENCE),
 ("evaporation",
  "Photograph of evaporation: heat shimmer and faint wisps of vapor rising from "
  "a shallow puddle drying on sun-baked pavement, strong midday sun. Teaches: "
  "EVAPORATION — the sun turning liquid water into invisible water vapor that "
  "rises. " + SCIENCE),
 ("condensation",
  "Macro photograph of condensation: round water droplets beading up on the "
  "outside of a cold drinking glass on a table. Teaches: CONDENSATION — water "
  "vapor cooling and turning back into liquid droplets. " + SCIENCE),
 ("sublimation",
  "Photograph of sublimation: a chunk of dry ice in a glass bowl releasing a "
  "thick rolling cloud of cold white fog that spills over the edge. Teaches: "
  "SUBLIMATION — ice or snow turning directly into water vapor, skipping the "
  "liquid phase. " + SCIENCE),
 ("deposition",
  "Macro photograph of deposition: delicate feathery frost crystals growing on "
  "a dark windowpane on a winter morning, sharp hexagonal ice needles. Teaches: "
  "DEPOSITION — water vapor turning directly into ice crystals, skipping the "
  "liquid phase. " + SCIENCE),
 # --- the water cycle journey ---
 ("precipitation",
  "Photograph of precipitation: heavy rain falling in visible streaks over a "
  "green landscape, rain hitting a puddle with splashes and ripple rings. "
  "Teaches: PRECIPITATION — water falling from clouds as rain, snow, sleet or "
  "hail. " + SCIENCE),
 ("collection",
  "Aerial photograph of collection: a wide river delta flowing into a large blue "
  "lake meeting the ocean, water gathering in low ground. Teaches: COLLECTION — "
  "precipitation gathering in oceans, lakes and rivers. " + SCIENCE),
 ("runoff",
  "Photograph of surface runoff: a clear stream of water running downhill over "
  "a rocky hillside after rain, small rills converging into a creek below. "
  "Teaches: RUNOFF — water flowing over land downhill back to streams and "
  "oceans. " + SCIENCE),
 ("infiltration",
  "Cross-section photograph of infiltration: rain soaping into dark garden soil, "
  "water droplets visibly soaking downward between soil crumbs and grass roots. "
  "Teaches: INFILTRATION — precipitation seeping down into the ground. " + SCIENCE),
 # Re-rolled 2026-12-29 (Robb): spring looked fake with nothing behind the
 # Re-rolled 2026-12-29 (Robb): keep c1 composition, add believable mountainside.
 ("groundwater",
   "Photograph of groundwater emerging: a clear freshwater spring bubbling out "
   "from between large mossy rocks into a small pool, with a forested "
   "mountainside rising in the background under a blue sky, natural believable "
   "landscape. "
   "Pure photograph with no text, captions or writing anywhere. " + SCIENCE),
 ("transpiration",
  "Photograph of transpiration: a leafy potted plant sealed inside a clear "
  "plastic bag taped round the stem, condensation droplets collecting inside "
  "the bag on a sunny windowsill. Teaches: TRANSPIRATION — plants releasing "
  "water vapor from their leaves into the air. " + SCIENCE),
 # --- falling water: precipitation types & near-ground condensation ---
 # Re-rolled 2026-12-29 (Robb): no big snowflake in the middle.
 ("snow",
   "Photograph of snowfall: many small soft snowflakes drifting through the air "
   "over a winter scene, gentle white accumulation on a branch below, dark blue "
   "winter sky, no single large snowflake in focus. "
   "Pure photograph with no text, captions or writing anywhere. " + SCIENCE),
 ("sleet",
  "Photograph of sleet: small translucent ice pellets bouncing and scattering "
  "off a windowsill during a winter storm, tiny frozen raindrops. Teaches: SLEET "
  "— raindrops that freeze into ice pellets before reaching the ground. " + SCIENCE),
 # Re-rolled 2026-12-29 (Robb): balls too round — mix irregular lumpy stones.
 ("hail",
   "Photograph of hail: dozens of ice stones scattered on grass after a "
   "thunderstorm, close-up showing a mix of irregular lumpy chunks and rounder "
   "stones of different sizes, some jagged, not perfectly spherical. "
   "Pure photograph with no text, captions or writing anywhere. " + SCIENCE),
 ("dew",
  "Macro photograph of dew: morning dew droplets covering spiderweb threads and "
  "grass blades in golden early light. Teaches: DEW — water vapor condensing "
  "onto cool surfaces near the ground at night. " + SCIENCE),
 # Re-rolled 2026-12-29 (Robb): first set had weird writing on it — no text.
 ("fog",
   "Photograph of fog: thick low fog rolling through a valley, tree trunks "
   "fading into the mist, soft morning light. "
   "Pure photograph with no text, captions or writing anywhere. " + SCIENCE),
],
"instruments": [
  # --- the six standard surface instruments (weather.gov handout) ---
  # Re-rolled 2026-12-29 (Robb): first set had strange numbers on the scale.
  ("thermometer",
    "Close-up photograph of a classic liquid-in-glass laboratory thermometer "
    "standing upright, a bright red alcohol column rising along a clean glass "
    "scale with simple thin tick marks and no readable numbers or letters, soft "
    "neutral background. "
    "Pure photograph with no text, captions or writing anywhere. " + SCIENCE),
  # Re-rolled 2026-12-29 (Robb): first set had strange numbers on the dial.
  ("barometer",
    "Photograph of a vintage mercury barometer weather instrument: a tall sealed "
    "glass tube in a wooden frame with a plain brass dial and a single pointer, "
    "the dial face clean with no readable numbers or letters. "
    "Pure photograph with no text, captions or writing anywhere. " + SCIENCE),
  ("anemometer",
   "Photograph of a cup anemometer on top of a metal weather-station mast: "
   "three curved cups on horizontal arms spinning in the wind against a blue "
   "sky. Teaches: ANEMOMETER — measures wind SPEED; the cups spin faster as "
   "the wind blows harder. " + SCIENCE),
  ("wind-vane",
   "Photograph of a wind vane on a rooftop or mast: a flat arrow-shaped vane "
   "with a wide tail fin, mounted free to swing and pointing into the wind. "
   "Teaches: WIND VANE — shows the direction the wind is coming FROM. "
   + SCIENCE),
  # Re-rolled 2026-12-29 (Robb): first set had strange numbers on the cylinder.
  ("rain-gauge",
    "Photograph of a rain gauge: a tall clear collecting cylinder with simple "
    "thin measurement tick lines and no readable numbers or letters, standing "
    "upright on a stand in a grass yard. "
    "Pure photograph with no text, captions or writing anywhere. " + SCIENCE),
  # Re-rolled 2026-12-29 (Robb): first set had strange numbers on the dial.
  ("hygrometer",
    "Close-up photograph of a round dial hygrometer with a single needle gauge "
    "and a clean simple dial face with no readable numbers or letters, mounted "
    "on a wooden panel. "
    "Pure photograph with no text, captions or writing anywhere. " + SCIENCE),
  # --- supporting scenes ---
  ("weather-balloon",
   "Photograph of a large white weather balloon rising into the sky with a "
   "small instrument box (radiosonde) hanging beneath it on a string, tiny "
   "clouds around, low angle looking up. Teaches: WEATHER BALLOON — carries "
   "instruments up through the atmosphere gathering data until it bursts. "
   + SCIENCE),
  ("weather-station",
   "Photograph of a small home weather station on a green lawn: a white "
   "louvered Stevenson-style instrument screen box on a post beside a cup "
   "anemometer and rain collector, suburban backyard, morning light. Teaches: "
   "a WEATHER STATION combines many instruments — thermometer screen, anemometer "
   "and rain gauge — in one place. " + SCIENCE),
],
# Category 3 of 7 — The Atmosphere (PDF: "the atmosphere"). Prompt style per
# the 2026-12-29 re-roll lesson: pure visual description, NO "Teaches:"
# sentence (at 35 steps the model burns it into the frame as a caption),
# explicit no-text instruction. Grounded in NASA Space Place layer pages
# (troposphere/stratosphere/mesosphere/thermosphere/exosphere, aurora,
# ionosphere — URLs verified 200 on 2026-12-30).
"atmosphere": [
 ("layer-troposphere",
  "Photograph looking up at big puffy white cumulus clouds and a small "
  "airplane far away in a deep blue sky — the lowest layer of the "
  "atmosphere where weather lives. "
  "Pure photograph with no text, captions or writing anywhere. " + SCIENCE),
 ("layer-stratosphere",
  "Photograph from a high-altitude weather balloon camera: a vast sea of "
  "white clouds far below and a smooth deepening blue sky above — calm, "
  "stable air with no storms. "
  "Pure photograph with no text, captions or writing anywhere. " + SCIENCE),
 ("layer-mesosphere",
  "Photograph of a bright meteor streak — a shooting star with a glowing "
  "tail — burning up across a dark night sky above silhouetted trees. "
  "Pure photograph with no text, captions or writing anywhere. " + SCIENCE),
 ("layer-thermosphere",
  "Photograph of the International Space Station orbiting high above "
  "Earth's curved horizon, solar panels catching sunlight, thin blue "
  "atmosphere line beneath, black space beyond. "
  "Pure photograph with no text, captions or writing anywhere. " + SCIENCE),
 ("layer-exosphere",
  "Photograph of a small communications satellite very high above Earth, "
  "the planet's blue curve and thin glowing atmosphere edge far below, "
  "space almost black around it. "
  "Pure photograph with no text, captions or writing anywhere. " + SCIENCE),
 ("ozone-layer",
  "Photograph of the sky at sunset seen from high altitude: a distinct "
  "deep blue band of atmosphere glowing above a thin orange-red edge of "
  "Earth — the protective ozone shield rendered as a blue arc. "
  "Pure photograph with no text, captions or writing anywhere. " + SCIENCE),
 ("aurora",
  "Photograph of green aurora borealis curtains rippling over a snowy "
  "dark landscape with a few stars, northern lights night scene. "
  "Pure photograph with no text, captions or writing anywhere. " + SCIENCE),
 ("atmosphere-jacket",
  "Photograph of Earth seen from space: the whole planet's curved limb "
  "wrapped in a paper-thin glowing blue line of atmosphere against the "
  "black of space — a jacket barely thicker than an orange peel. "
  "Pure photograph with no text, captions or writing anywhere. " + SCIENCE),
],
# Category 4 of 7 — Clouds & Weather Terms (PDF: "basic weather terms",
# "cloud charts", "weather terminology"). De-captioned prompt style per the
# 2026-12-29 re-roll lesson. Cloud facts from NOAA NESDIS "Types of Clouds"
# (verified 200, 2026-12-30).
"clouds": [
 ("cirrus",
  "Photograph of delicate feathery wispy cirrus clouds streaked across a "
  "bright blue sky, thin strands of ice crystals twisted by high wind "
  "currents. "
  "Pure photograph with no text, captions or writing anywhere. " + SCIENCE),
 ("cumulus",
  "Photograph of fluffy white cotton-ball cumulus clouds with flat bottoms "
  "scattered across a bright blue sky on a fair-weather afternoon. "
  "Pure photograph with no text, captions or writing anywhere. " + SCIENCE),
 ("stratus",
  "Photograph of a flat uniform grey-white stratus cloud sheet covering "
  "the entire sky like a featureless blanket over a quiet field, gloomy "
  "fair-weather light. "
  "Pure photograph with no text, captions or writing anywhere. " + SCIENCE),
 ("stratocumulus",
  "Photograph of patchy grey-white stratocumulus clouds in a honeycomb "
  "pattern of rounded masses with small dark gaps between them, afternoon "
  "sky. "
  "Pure photograph with no text, captions or writing anywhere. " + SCIENCE),
 ("altocumulus",
  "Photograph of rows of small white or grey ripple-like altocumulus "
  "cloudlets in a mid-height sky, many small fluffy rolls lined up in rows "
  "with blue sky showing between. "
  "Pure photograph with no text, captions or writing anywhere. " + SCIENCE),
 ("cumulonimbus",
  "Photograph of a towering cumulonimbus thunderstorm cloud rising like a "
  "huge mountain toward an anvil-shaped top, dark base, bright sunlit "
  "upper anvil, distant landscape below. "
  "Pure photograph with no text, captions or writing anywhere. " + SCIENCE),
 ("lenticular",
  "Photograph of a smooth lens-shaped lenticular cloud hovering above a "
  "mountain peak, saucer-like smooth edges, clear sky around it. "
  "Pure photograph with no text, captions or writing anywhere. " + SCIENCE),
 ("halo",
  "Photograph of a thin veil of cirrostratus cloud covering the sky with "
  "a bright circular halo ring of light around the sun, winter afternoon. "
  "Pure photograph with no text, captions or writing anywhere. " + SCIENCE),
],
# Category 5 of 7 — Weather Patterns & Seasons (PDF: "weather patterns",
# "seasonal changes in weather"). De-captioned prompt style. Seasons facts from
# NASA Space Place "What Causes the Seasons?" (verified 200, 2026-12-30); front
# weather from CK-12 flexi fronts + LibreTexts Air Masses/Fronts.
"weather-patterns": [
 ("earth-tilt",
  "Illustration-style render of planet Earth glowing in sunlight against the "
  "black of space, a clearly tilted rotation axis through the poles marked by "
  "a thin glowing line, summer side bathed in warm light. "
  "Pure image with no text, captions or writing anywhere. " + SCIENCE),
 ("cold-front-storm",
  "Photograph of a line of towering dark thunderstorm clouds advancing across "
  "a flat green landscape on the horizon, bright clear sky behind, dramatic "
  "cold front weather. "
  "Pure photograph with no text, captions or writing anywhere. " + SCIENCE),
 ("warm-front-drizzle",
  "Photograph of a quiet grey drizzly day with light rain falling on a wet "
  "empty road, flat grey sky, water droplets on a window edge, soft gentle "
  "warm-front weather. "
  "Pure photograph with no text, captions or writing anywhere. " + SCIENCE),
 ("stationary-rain",
  "Photograph of a rain-soaked countryside scene under a uniformly overcast "
  "grey sky, puddles and dripping leaves, endless rainy days weather. "
  "Pure photograph with no text, captions or writing anywhere. " + SCIENCE),
 ("summer-sun",
  "Photograph of a bright summer scene: high golden sun over a lush green "
  "field with long shadows short and warm light, vivid blue sky. "
  "Pure photograph with no text, captions or writing anywhere. " + SCIENCE),
 ("autumn-colors",
  "Photograph of autumn deciduous trees in vivid red orange and gold foliage "
  "along a quiet path, a few leaves fallen on the ground, crisp seasonal "
  "light. "
  "Pure photograph with no text, captions or writing anywhere. " + SCIENCE),
 ("winter-snow",
  "Photograph of a quiet winter landscape with bare snow-covered trees and "
  "low pale winter sun, cold blue light, snow blanketing the ground. "
  "Pure photograph with no text, captions or writing anywhere. " + SCIENCE),
 ("spring-bloom",
  "Photograph of a spring meadow in bloom with colorful wildflowers and "
  "fresh green buds on trees, soft morning light, gentle warm sunshine. "
  "Pure photograph with no text, captions or writing anywhere. " + SCIENCE),
],
# Category 6 of 7 — Severe Weather (PDF: "types of severe weather", "severe
# weather photographs", "major weather events or disasters"). De-captioned
# prompt style. Quality bar: no burned-in text/numbers/logos, believable
# scenery, irregular natural shapes (hail, damage).
"severe-weather": [
 ("lightning-strike",
  "Photograph of a bright forked lightning bolt striking down from a dark "
  "storm cloud to a flat rural field at night, vivid electric-blue channel "
  "branched like a tree, faint glow on the horizon. "
  "Pure photograph with no text, captions or writing anywhere. " + SCIENCE),
 ("tornado-funnel",
  "Photograph of a slender grey tornado funnel descending from a dark "
  "rotating storm base to touch open farmland, swirling dust at its base, "
  "green-brown fields and a road stretching to the horizon. "
  "Pure photograph with no text, captions or writing anywhere. " + SCIENCE),
 ("hailstones",
  "Photograph of dozens of irregular lumpy ice hailstones scattered on dark "
  "wet grass, translucent chunks of different sizes with rough melted "
  "surfaces, overcast daylight, close ground-level view. "
  "Pure photograph with no text, captions or writing anywhere. " + SCIENCE),
 ("shelf-cloud",
  "Photograph of a long low wedge-shaped shelf cloud advancing across the "
  "horizon beneath a dark thunderstorm, smooth dark arc rising from the "
  "ground, turbulent storm sky above and bright sky behind. "
  "Pure photograph with no text, captions or writing anywhere. " + SCIENCE),
 ("downburst-trees",
  "Photograph of storm damage in a grove of trees all snapped and bent "
  "down in one direction like windblown combers, scattered debris on the "
  "ground, dark broken cloud overhead, straight-line wind aftermath. "
  "Pure photograph with no text, captions or writing anywhere. " + SCIENCE),
 ("flood-street",
  "Photograph of a residential street turned into a muddy brown river, "
  "water covering the road and lapping at front yards, mailboxes and "
  "fences standing in water, heavy grey sky. "
  "Pure photograph with no text, captions or writing anywhere. " + SCIENCE),
 ("blizzard-road",
  "Photograph of a snow-covered country road during a blizzard, dense "
  "blowing snow streaming horizontally in the wind, bare trees bending, "
  "whiteout conditions swallowing the horizon, dim overcast light. "
  "Pure photograph with no text, captions or writing anywhere. " + SCIENCE),
 ("hurricane-space",
  "Orbital photograph looking down at a huge rotating hurricane from above, "
  "spiral bands of white cloud wrapping around a small clear eye, deep blue "
  "ocean visible between the bands, curvature of the Earth at the edge. "
  "Pure photograph with no text, captions or writing anywhere. " + SCIENCE),
],
# Category 7 of 7 — Watches, Warnings & Safety (PDF: "weather safety",
# "watches/warnings"). De-captioned prompt style. Quality bar: no burned-in
# text/numbers/logos (radio dials, gauges), believable scenery, no people.
"watches-warnings": [
 ("watch-sky",
  "Photograph of a dark rotating storm base on the horizon over open green "
  "farmland in late afternoon, turbulent greenish-grey sky, tense calm "
  "before the storm, wide fields and a dirt road. "
  "Pure photograph with no text, captions or writing anywhere. " + SCIENCE),
 ("warning-supercell-town",
  "Photograph of a large severe thunderstorm with a heavy dark rain shaft "
  "approaching a small town at dusk, flattened anvil cloud overhead, "
  "streets and rooftops in the foreground under deepening storm light. "
  "Pure photograph with no text, captions or writing anywhere. " + SCIENCE),
 ("lightning-night-house",
  "Photograph of a cozy two-story house on a grassy hill at night with a "
  "bright forked lightning bolt striking near a distant tree line, electric "
  "blue glow lighting the clouds, warm light in one window. "
  "Pure photograph with no text, captions or writing anywhere. " + SCIENCE),
 ("flooded-road-car",
  "Photograph of a passenger car driving through a flooded road, muddy "
  "brown water covering the street deep enough to splash over the wheels, "
  "bow wave in front of the bumper, submerged lane markings barely visible, "
  "overcast sky. "
  "Pure photograph with no text, captions or writing anywhere. " + SCIENCE),
 ("snow-stranded-car",
  "Photograph of a car partially buried in deep snow on a rural road during "
  "a blizzard, dense blowing snow streaming horizontally, drifts piled "
  "against the doors, taillights glowing dimly in the whiteout. "
  "Pure photograph with no text, captions or writing anywhere. " + SCIENCE),
 ("hurricane-wind-town",
  "Photograph of a coastal town in strong hurricane-force winds, palm trees "
  "bending nearly horizontal, litter blowing across the street, dark "
  "storm bands overhead, rough grey sea visible in the distance. "
  "Pure photograph with no text, captions or writing anywhere. " + SCIENCE),
 ("emergency-kit",
  "Photograph of emergency supplies neatly arranged on a wooden table: a "
  "backpack, sealed water bottles, a flashlight, batteries, canned food, "
  "a first aid kit and a small battery radio with a plain dial, soft warm "
  "indoor light. "
  "Pure photograph with no text, captions or writing anywhere. " + SCIENCE),
 ("storm-window-view",
  "Photograph looking out from a warm dry room through a rain-speckled "
  "window at a dark thunderstorm, rain streaking down the glass, a folded "
  "blanket on the windowsill inside, dim stormy daylight outside. "
  "Pure photograph with no text, captions or writing anywhere. " + SCIENCE),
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


STEPS = 8  # overridden by --steps (Robb offered 35 for quality; test first)


def gen(cat, slug, k, prompt, neg):
    wf = json.loads(WORKFLOW.read_text())
    seed = random.randrange(1, 2**31)
    wf["5"]["inputs"]["prompt"] = prompt
    wf["5"]["inputs"]["negative_prompt"] = neg
    wf["14"]["inputs"]["steps"] = STEPS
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
            "negative_prompt": neg, "seed": seed, "steps": STEPS,
            "recipe": RECIPE if STEPS == 8 else f"{RECIPE} @ {STEPS} steps",
            "engine": "comfyui-omni-qwen-image-2.1-v0.2-fp8+turbo-lora",
            "prompt_id": pid, "seconds": round(time.time() - t0),
            "bytes": len(img), "generated": time.strftime("%Y-%m-%d %H:%M")}


def main():
    global STEPS
    if "--steps" in sys.argv:
        STEPS = int(sys.argv[sys.argv.index("--steps") + 1])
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