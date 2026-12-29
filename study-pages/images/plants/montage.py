#!/usr/bin/env python3
"""Build side-by-side comparison strips for candidate review.

One strip per slug: c1 | c2 | c3 scaled to 640px wide each (1920x640),
labelled with the candidate suffix. Review reads land in montages/.
Uses the ComfyUI venv (has Pillow): ~/ComfyUI/venv/bin/python montage.py
"""
import pathlib, sys
from PIL import Image, ImageDraw

# Optional --dir <path> to build strips for another category folder
# (e.g. ../birds); defaults to this script's own directory (plants).
_args = sys.argv[1:]
BASE = pathlib.Path(__file__).parent
if _args and _args[0] == "--dir":
    BASE = pathlib.Path(_args[1])
    _args = _args[2:]
HERE = BASE
CAND = HERE / "candidates"
OUT = HERE / "montages"
W = 640

def strip(slug):
    files = [CAND / f"{slug}-c{k}.png" for k in (1, 2, 3)]
    imgs = []
    for f in files:
        if not f.exists():
            return None
        im = Image.open(f).convert("RGB")
        h = round(im.height * W / im.width)
        imgs.append(im.resize((W, h)))
    H = max(i.height for i in imgs)
    canvas = Image.new("RGB", (W * 3 + 8, H + 28), "white")
    d = ImageDraw.Draw(canvas)
    for k, im in enumerate(imgs):
        x = k * (W + 4)
        canvas.paste(im, (x, 28))
        d.text((x + 8, 8), f"{slug} c{k+1}", fill="black")
    path = OUT / f"{slug}.png"
    canvas.save(path)
    return path

def main():
    OUT.mkdir(exist_ok=True)
    slugs = _args or sorted({f.name.rsplit("-c", 1)[0] for f in CAND.glob("*-c?.png")})
    for slug in slugs:
        p = strip(slug)
        print(f"{slug}: {'OK' if p else 'MISSING candidates'}")

if __name__ == "__main__":
    main()