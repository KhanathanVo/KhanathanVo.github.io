#!/usr/bin/env python3
"""Make the hover-glow image for a CAD main image shown on the Portfolio / Side Projects lists.

The look recreates Khanh's Photoshop glow on the Minecraft skin: two drop shadows of the same size,
a white one with the normal contour under a black one with the reversed contour (transparent at the
model's edge, opaque further out), 10% spread, soft outer edge. Size ~6.3 screen px on the list.

Usage:
  python3 make_glow.py IMAGE.png --width 500     # excerpt <img width='500'>
  python3 make_glow.py IMAGE.png --height 150    # excerpt image shown at height:150px

Writes IMAGE + 'Glow.png' next to it (cadRender.png -> cadRenderGlow.png) and prints the excerpt
HTML to paste into the project's front matter. The glow is larger than the image by a padding on
each side, so the printed style uses negative left/top percentages - copy it exactly.
"""
import argparse, math, os
import numpy as np
from PIL import Image
from scipy import ndimage

ap = argparse.ArgumentParser()
ap.add_argument("image"); g = ap.add_mutually_exclusive_group(required=True)
g.add_argument("--width", type=int); g.add_argument("--height", type=int)
ap.add_argument("--alt", default="CAD render")
a = ap.parse_args()

img = Image.open(a.image).convert("RGBA")
m = np.array(img)[..., 3] > 10
lab, k = ndimage.label(m); sz = ndimage.sum(m, lab, range(1, k + 1))
m = np.isin(lab, [i + 1 for i, s in enumerate(sz) if s >= 0.002 * m.sum()])   # ignore stray specks
H, W = m.shape
scale = a.width / W if a.width else a.height / H        # screen px per image px
pad = math.ceil(9 / scale)
d = ndimage.distance_transform_edt(~np.pad(m, pad)) * scale   # distance from the model, in screen px

R = 20.5 * 300 / 983    # shadow size in screen px (matches the skin glow on the list, ~6.3 px)
x = np.clip((d - 0.1 * R) / (0.9 * R), 0, 1); x = x * x * (3 - 2 * x)
edge = np.clip((R - d) / (R * 4 / 20.5) + 0.5, 0, 1)
white = (1 - x) * edge; black = x * edge
alpha = black + white * (1 - black)
lum = np.where(alpha > 0, 255 * white * (1 - black) / np.maximum(alpha, 1e-6), 0)
out = np.zeros(d.shape + (4,), np.uint8)
out[..., :3] = lum[..., None].astype(np.uint8); out[..., 3] = (alpha * 255).astype(np.uint8)
stem, _ = os.path.splitext(a.image)
glow = stem + "Glow.png"
Image.fromarray(out).save(glow, optimize=True)

f = lambda v: ("%.3f" % v).rstrip("0").rstrip(".")
web = lambda p: "/" + os.path.relpath(p, start=os.getcwd()).replace(os.sep, "/")
gstyle = (f"position:absolute; left:-{f(100*pad/W)}%; top:-{f(100*pad/H)}%; width:{f(100*(W+2*pad)/W)}%; "
          f"height:{f(100*(H+2*pad)/H)}%; max-width:none; opacity:0; transition:opacity 0.5s; pointer-events:none;")
size = f"width='{a.width}' style='position:relative;'" if a.width else f"style='height:{a.height}px; width:auto; position:relative; display:block;'"
print(glow)
print("\nExcerpt HTML (run from the repo root so paths are right):\n")
print(f"<span class='glow-stack' style='display:inline-block; position:relative; line-height:0;'>"
      f"<img class='glow no-click' src='{web(glow)}' alt='' style='{gstyle}'>"
      f"<img class='glow-target' src='{web(a.image)}' alt='{a.alt}' {size}></span>")
