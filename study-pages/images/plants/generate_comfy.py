#!/usr/bin/env python3
"""Re-roll batch for Plants study-page images via local ComfyUI API.

Model/recipe: chatrlabs Qwen-Image-2.1-Omni FP8 + turbo LoRA, 8 steps,
cfg 1.0, er_sde/simple — the preferred recipe recorded in the Chat-project
handoff memory (omni_8step_api.json). Same prompts as generate.py (imported
from its IMAGES list) so candidates are directly comparable to the Draw
Things set.

Writes 3 candidates per slug to candidates/<slug>-c<k>.png and appends a
record to genlog-comfy.json (slug, candidate, prompt, seed, recipe, timing)
for provenance. Resumable: existing candidate files are skipped.

Usage:
  python3 generate_comfy.py                 # generate all missing candidates
  python3 generate_comfy.py --slugs a,b     # only these slugs
"""
import json, time, random, sys, urllib.request, urllib.parse, pathlib, uuid

HERE = pathlib.Path(__file__).parent
sys.path.insert(0, str(HERE))
from generate import IMAGES  # same 25 script-era prompts

# The 4 sample-era images (pre-dated generate.py): same subjects, prompts
# authored here so the re-roll covers all 29 page images.
EXTRA = [
    ("poison-ivy",
     "Close-up photograph of an Eastern Poison Ivy sprig: ONE compound leaf with "
     "exactly three leaflets — a larger terminal leaflet on its own short stalk "
     "plus two smaller side leaflets — glossy toothed green leaflets with reddish "
     "petioles, and a small cluster of dull whitish berries nearby. "
     "Photorealistic botanical field-guide photograph. Bright natural light, blurred woodland background.",
     "text, watermark, cartoon, illustration, blurry, five leaflets, four leaflets, shiny white berries"),
    ("sycamore-bark",
     "Close-up photograph of an American Sycamore trunk: bark exfoliating in "
     "irregular patches to reveal a camouflage mosaic of creamy white, olive-green "
     "and tan plates, like a puzzle of shedding plates. "
     "Photorealistic botanical field-guide photograph. Natural daylight, blurred forest background.",
     "text, watermark, cartoon, illustration, blurry, deeply furrowed ridged bark"),
    ("maple-samaras",
     "Macro photograph of a pair of maple samaras: two papery veined winged seeds "
     "joined wing-to-wing at the center on a reddish stalk, each wing spreading like "
     "a helicopter blade, dried tan-paper texture. "
     "Photorealistic botanical field-guide photograph. Soft daylight, blurred background.",
     "text, watermark, cartoon, illustration, blurry, green leaf, maple leaf"),
    ("loblolly-pine",
     "Macro photograph of a Loblolly pine fascicle: a bundle of exactly three long "
     "soft yellow-green needles emerging together from one small papery brown sheath "
     "at the tip of a twig, sharp detail on the sheath scales. "
     "Photorealistic botanical field-guide photograph. Bright natural light, blurred pine background.",
     "text, watermark, cartoon, illustration, blurry, two needles, four needles, five needles, needle fan without sheath"),
]
IMAGES = IMAGES + EXTRA

# Quality-gate overrides: muscadine c1-c3 (and the old Draw Things version)
# all rendered dense European-style bunches; muscadines hang in small loose
# clusters of a few very large thick-skinned berries. Re-rolled with the
# corrected prompt below (old candidates kept in candidates/old-muscadine/).
OVERRIDES = {
    "muscadine": (
     "Photograph of a native Muscadine grape vine: small loose clusters of only "
     "a few very large thick-skinned round purple-bronze grapes, each berry the "
     "size of a marble with a dusty gray bloom, hanging separately among big "
     "round toothed leaves, curling tendrils visible. "
     "Photorealistic botanical field-guide photograph. Late summer daylight, blurred background.",
     "text, watermark, cartoon, illustration, blurry, dense compact bunch, dozens of small grapes, wine grapes, thin-skinned bunch grapes"),
}

API = "http://127.0.0.1:8188"
WORKFLOW = pathlib.Path.home() / "ComfyUI/api_workflows/omni_8step_api.json"
CANDIDATES = HERE / "candidates"
N = 3
RECIPE = "comfyui-omni-8step-turbo (8 steps, cfg 1.0, er_sde/simple, turbo LoRA)"


def submit(workflow):
    body = json.dumps({"prompt": workflow, "client_id": str(uuid.uuid4())}).encode()
    req = urllib.request.Request(API + "/api/prompt", data=body,
                                 headers={"Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.loads(r.read())["prompt_id"]


def wait_done(prompt_id, timeout=1200):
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
    """Fetch the first saved image of a completed run."""
    for node_id, out in node_outputs.items():
        for img in out.get("images", []):
            q = urllib.parse.urlencode({"filename": img["filename"],
                                        "subfolder": img.get("subfolder", ""),
                                        "type": img.get("type", "output")})
            with urllib.request.urlopen(API + "/api/view?" + q, timeout=60) as r:
                return r.read()
    raise RuntimeError("no image in outputs")


def gen(slug, k, prompt, neg):
    wf = json.loads(WORKFLOW.read_text())
    seed = random.randrange(1, 2**31)
    wf["5"]["inputs"]["prompt"] = prompt
    wf["5"]["inputs"]["negative_prompt"] = neg
    wf["9"]["inputs"]["width"] = 1024
    wf["9"]["inputs"]["height"] = 1024
    wf["14"]["inputs"]["seed"] = seed
    wf["16"]["inputs"]["filename_prefix"] = f"plants/{slug}-c{k}"
    t0 = time.time()
    pid = submit(wf)
    entry = wait_done(pid)
    img = download(entry.get("outputs", {}))
    path = CANDIDATES / f"{slug}-c{k}.png"
    path.write_bytes(img)
    return {"slug": slug, "candidate": k, "prompt": prompt,
            "negative_prompt": neg, "seed": seed, "recipe": RECIPE,
            "engine": "comfyui-omni-qwen-image-2.1-v0.2-fp8+turbo-lora",
            "prompt_id": pid, "seconds": round(time.time() - t0),
            "bytes": len(img), "generated": time.strftime("%Y-%m-%d %H:%M")}


def main():
    CANDIDATES.mkdir(exist_ok=True)
    only = None
    if "--slugs" in sys.argv:
        only = set(sys.argv[sys.argv.index("--slugs") + 1].split(","))
    logpath = HERE / "genlog-comfy.json"
    log = json.loads(logpath.read_text()) if logpath.exists() else []
    done = {(r["slug"], r["candidate"]) for r in log if "error" not in r}

    for slug, prompt, neg in IMAGES:
        if only and slug not in only:
            continue
        if slug in OVERRIDES:
            prompt, neg = OVERRIDES[slug]
        for k in range(1, N + 1):
            if (slug, k) in done:
                continue
            try:
                rec = gen(slug, k, prompt, neg)
            except Exception as e:
                rec = {"slug": slug, "candidate": k, "error": str(e),
                       "generated": time.strftime("%Y-%m-%d %H:%M")}
            log = [r for r in log if not (r["slug"] == slug and r["candidate"] == k)] + [rec]
            logpath.write_text(json.dumps(log, indent=1))
            print(f"{slug}-c{k}: {'OK' if 'error' not in rec else 'ERR ' + rec['error']}"
                  f" ({rec.get('seconds', '?')}s)", flush=True)


if __name__ == "__main__":
    main()
