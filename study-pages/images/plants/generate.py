#!/usr/bin/env python3
"""Batch generator for Plants study-page images via local Draw Things API.

Fast recipe (default): app state settings - qwen_image_2.1_q8p, 8 steps,
guidance_scale 1.0, Euler A Trailing (~50 s/image at 1024x768).
Slow recipe (escalation): 35 steps, guidance_scale 5.0, negative " "
(~7 min/image, verified recipe from Draw Things handoff memory).

Writes each image to this directory and appends a record to genlog.json
(prompt, recipe, timing) for provenance. Quality-gate failures are
regenerated with the slow recipe via --escalate slugs.
"""
import json, time, base64, sys, urllib.request, pathlib

HERE = pathlib.Path(__file__).parent
API = "http://127.0.0.1:7860/sdapi/v1/txt2img"

PHOTO = "Photorealistic botanical field-guide photograph."

IMAGES = [
    # slug, prompt, negative (fast recipe; ignored at guidance 1)
    ("black-walnut-leaf",
     f"Close-up photograph of one long Black Walnut compound leaf on a branch: a single central stalk carrying seventeen smooth oval dark-green leaflets arranged in pairs along the stalk with one leaflet at the tip. {PHOTO} Bright natural light, blurred woodland background.",
     "text, watermark, cartoon, illustration, blurry"),
    ("blackberry-fruit",
     f"Macro photograph of a ripe blackberry on the bush: a bumpy aggregate fruit made of many tiny glossy juicy drupelets clustered together, deep purple-black with a few red unripe ones beside it, green compound leaves behind. {PHOTO} Bright sunlight, blurred green background.",
     "text, watermark, cartoon, illustration, blurry, single smooth berry"),
    ("blackberry-cane",
     f"Photograph of a blackberry cane: an arching thorny stem covered with small curved prickles, carrying compound leaves with three to five toothed leaflets each, a few white flowers and ripening berries. {PHOTO} Bright daylight, blurred brush background.",
     "text, watermark, cartoon, illustration, blurry"),
    ("green-ash-branch",
     f"Close-up photograph of a Green Ash twig showing opposite leaf arrangement: pairs of leaves facing each other directly across the stem, each leaf pinnately compound with seven smooth oval leaflets. {PHOTO} Bright natural light, blurred forest background.",
     "text, watermark, cartoon, illustration, blurry, alternate leaves"),
    ("trumpet-creeper-flowers",
     f"Photograph of Trumpet Creeper vine flowers: clusters of bright orange-red trumpet-shaped tubular flowers flaring at the mouth, on a woody vine with green compound leaves. {PHOTO} Bright sunlight, blurred warm background.",
     "text, watermark, cartoon, illustration, blurry"),
    ("trumpet-creeper-pods",
     f"Close-up photograph of long slender bean-like seed pods hanging from a Trumpet Creeper vine, brown elongated capsules splitting open to reveal flat winged seeds, compound leaves behind. {PHOTO} Bright daylight, blurred background.",
     "text, watermark, cartoon, illustration, blurry"),
    ("tulip-poplar-leaf",
     f"Photograph of a single Yellow Poplar Tulip Poplar leaf held against the sky: the distinctive four-lobed leaf with a flat squared-off tip as if cut with scissors, smooth margins, bright green. {PHOTO} Sunny day, soft blue sky background.",
     "text, watermark, cartoon, illustration, blurry, maple-like deeply divided leaf"),
    ("tulip-poplar-flower",
     f"Photograph of a Yellow Poplar Tulip Poplar flower on a branch: a single upright cup-shaped tulip-like flower with yellow-green petals edged in orange, before the leaves unfold. {PHOTO} Spring daylight, blurred tree background.",
     "text, watermark, cartoon, illustration, blurry, fully open petals"),
    ("red-mulberry-leaf",
     f"Close-up photograph of Red Mulberry leaves on a twig: heart-shaped leaves with finely toothed edges and pointed tips, some slightly lobed, bright green. {PHOTO} Bright natural light, blurred background.",
     "text, watermark, cartoon, illustration, blurry"),
    ("red-mulberry-fruit",
     f"Macro photograph of Red Mulberry fruit on a small branch: elongated bumpy mulberry-like fruits ripening from red to deep purple-black, clustered among heart-shaped green leaves. {PHOTO} Bright daylight, blurred background.",
     "text, watermark, cartoon, illustration, blurry, round cherry-like fruit"),
    ("red-oak-leaf",
     f"Close-up photograph of a Southern Red Oak leaf: an oblong leaf with shallow rounded lobes, each lobe tooth tipped with a tiny stiff bristle, glossy green above. {PHOTO} Bright natural light, blurred oak-leaf litter background.",
     "text, watermark, cartoon, illustration, blurry, white oak round lobes"),
    ("red-oak-acorn",
     f"Photograph of a Southern Red Oak acorn resting on an oak leaf: a round sweet acorn sitting in a shallow saucer-like cap of a brown burr, oblong red oak leaf beside it. {PHOTO} Autumn daylight, blurred background.",
     "text, watermark, cartoon, illustration, blurry, deep saucer cap"),
    ("red-cedar-branch",
     f"Close-up photograph of an Eastern Red Cedar branch: sprays of tiny olive-green scale-like foliage overlapping like braid, dotted with small round blue waxy berry-like cones with a pale dusty bloom. {PHOTO} Bright winter daylight, blurred background.",
     "text, watermark, cartoon, illustration, blurry, needles"),
    ("pokeweed",
     f"Photograph of a tall American Pokeweed plant: a thick upright magenta reddish-purple stem with large oval green leaves and drooping clusters of glossy purple-black berries. {PHOTO} Summer daylight, blurred field background.",
     "text, watermark, cartoon, illustration, blurry, tree, woody trunk"),
    ("japanese-honeysuckle",
     f"Close-up photograph of Japanese Honeysuckle vine: twining stem with pairs of fragrant tubular two-lipped flowers white fading to yellow, opposite oval leaves, small black berries. {PHOTO} Bright daylight, blurred background.",
     "text, watermark, cartoon, illustration, blurry, pink flowers"),
    ("coral-honeysuckle",
     f"Close-up photograph of native Coral Honeysuckle: slender tubes of coral-pink flowers with flared sticky red-tipped lobes, on a low native vine with small blue-green leaves. {PHOTO} Bright daylight, blurred background.",
     "text, watermark, cartoon, illustration, blurry, white yellow flowers"),
    ("kudzu",
     f"Photograph of invasive Kudzu vine blanketing a tree: a massive tangle of thick vines draped over branches, huge three-part compound leaves, spikes of fuzzy purple pea-like flowers. {PHOTO} Late summer daylight.",
     "text, watermark, cartoon, illustration, blurry"),
    ("black-cherry-bark",
     f"Close-up photograph of Black Cherry trunk bark: dark reddish-brown bark peeling into papery scales that look like burnt potato chips, exposing rusty orange inner bark. {PHOTO} Natural daylight, blurred forest background.",
     "text, watermark, cartoon, illustration, blurry"),
    ("muscadine",
     f"Photograph of a native Muscadine grape vine: clusters of large thick-skinned round purple-bronze grapes hanging among big round toothed leaves, curling tendrils visible. {PHOTO} Late summer daylight, blurred vineyard background.",
     "text, watermark, cartoon, illustration, blurry, thin-skinned bunch grapes"),
    ("walnut-husked-nut",
     f"Photograph of Black Walnut nuts on a branch: large round yellow-green balls with russet speckles hanging among long pinnate compound leaves, one cracked open showing the deeply ridged brown nut shell inside. {PHOTO} Autumn daylight, blurred background.",
     "text, watermark, cartoon, illustration, blurry, smooth walnut shell"),
    ("sycamore-seed-ball",
     f"Photograph of an American Sycamore branch in winter: dark fuzzy spherical seed balls dangling from long thin strings like ornaments on a bare limb, mottled cream and olive bark behind. {PHOTO} Winter daylight, pale sky background.",
     "text, watermark, cartoon, illustration, blurry, leaves"),
    ("dogwood-bracts",
     f"Close-up photograph of a Flowering Dogwood branch in spring: four showy white petal-like bracts surrounding a tiny cluster of greenish-white true flowers in the center, opposite branching. {PHOTO} Bright spring light, blurred background.",
     "text, watermark, cartoon, illustration, blurry, fully petal flower"),
    ("emerald-ash-borer",
     f"Macro photograph of an emerald ash borer adult on ash bark: a small metallic emerald-green beetle about one centimeter long, coppery under-tail, on flaking gray ash trunk bark with tiny D-shaped exit holes. {PHOTO} Bright daylight, sharp focus.",
     "text, watermark, cartoon, illustration, blurry, longhorn beetle"),
    ("cedar-waxwing",
     f"Photograph of a Cedar Waxwing perched among Eastern Red Cedar branches: a sleek crest-topped brown bird with a yellow-banded tail tip and waxy red wing tips, eating small blue waxy cedar berries. {PHOTO} Winter daylight, soft blurred background.",
     "text, watermark, cartoon, illustration, blurry"),
    ("red-maple-blossoms",
     f"Photograph of a Red Maple in late winter before leaves: bare gray twigs studded with small dangling clusters of deep red flowers against a soft sky. {PHOTO} Late winter daylight, blurred background.",
     "text, watermark, cartoon, illustration, blurry, leaves, foliage"),
]

FAST = {"steps": 8, "guidance_scale": 1.0}
SLOW = {"steps": 35, "guidance_scale": 5.0}


def gen(slug, prompt, neg, recipe, extra_neg=""):
    body = {"prompt": prompt, "negative_prompt": neg + extra_neg,
            "width": 1024, "height": 768, "seed": -1, **recipe}
    req = urllib.request.Request(API, data=json.dumps(body).encode(),
                                 headers={"Content-Type": "application/json"})
    t0 = time.time()
    with urllib.request.urlopen(req, timeout=1200) as r:
        d = json.loads(r.read())
    img = base64.b64decode(d["images"][0])
    path = HERE / f"{slug}.png"
    path.write_bytes(img)
    rec = {"slug": slug, "prompt": prompt, "recipe": recipe,
           "negative_prompt": (neg + extra_neg).strip(),
           "seconds": round(time.time() - t0), "bytes": len(img),
           "generated": time.strftime("%Y-%m-%d %H:%M")}
    return rec


def main():
    escalate = []
    if "--escalate" in sys.argv:
        escalate = sys.argv[sys.argv.index("--escalate") + 1].split(",")
    logpath = HERE / "genlog.json"
    log = json.loads(logpath.read_text()) if logpath.exists() else []
    done = {r["slug"] for r in log}

    jobs = []
    for slug, prompt, neg in IMAGES:
        if slug in escalate or (slug not in done and not escalate):
            jobs.append((slug, prompt, neg))

    for slug, prompt, neg in jobs:
        recipe = SLOW if slug in escalate else FAST
        try:
            rec = gen(slug, prompt, neg, recipe)
        except Exception as e:
            rec = {"slug": slug, "error": str(e), "generated": time.strftime("%Y-%m-%d %H:%M")}
        log = [r for r in log if r["slug"] != slug] + [rec]
        logpath.write_text(json.dumps(log, indent=1))
        print(f"{slug}: {'OK' if 'error' not in rec else 'ERR ' + rec['error']}"
              f" ({rec.get('seconds', '?')}s)", flush=True)


if __name__ == "__main__":
    main()