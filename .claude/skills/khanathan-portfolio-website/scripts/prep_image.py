#!/usr/bin/env python3
"""Prepare an uploaded image for the site: strip metadata, fix rotation, resize, and optionally trim.

Usage:
  python3 prep_image.py SRC DST [--photo] [--trim alpha|white] [--pad 25] [--max 1600] [--square] [--crop-bottom N]

  --photo        JPEG photo: apply EXIF rotation, convert to RGB, fit in --max px, save quality 85.
  --trim alpha   CAD render with a transparent background: trim to the model + --pad px, dropping
                 tiny stray specks (< 0.2% of the model's pixels).
  --trim white   CAD render on a white background: trim to non-white content + --pad px.
  --square       Center-crop to a square (photos placed side by side as squares).
  --crop-bottom  Remove N px from the bottom (e.g. leftover UI text).
Without --photo the pixels are re-saved as PNG, which drops all metadata. Never crop or resize
layered images (images meant to overlap) - pass none of the trim/square/crop options for those.
"""
import argparse
import numpy as np
from PIL import Image, ImageOps
from scipy import ndimage

ap = argparse.ArgumentParser()
ap.add_argument("src"); ap.add_argument("dst")
ap.add_argument("--photo", action="store_true")
ap.add_argument("--trim", choices=["alpha", "white"])
ap.add_argument("--pad", type=int, default=25)
ap.add_argument("--max", type=int, default=1600)
ap.add_argument("--square", action="store_true")
ap.add_argument("--crop-bottom", type=int, default=0)
a = ap.parse_args()

im = Image.open(a.src)
if a.photo:
    im = ImageOps.exif_transpose(im).convert("RGB")
else:
    im = im.convert("RGBA")
if a.crop_bottom:
    im = im.crop((0, 0, im.width, im.height - a.crop_bottom))
if a.trim:
    arr = np.array(im.convert("RGBA"))
    if a.trim == "alpha":
        m = arr[..., 3] > 10
        lab, k = ndimage.label(ndimage.binary_dilation(m, iterations=6))
        sizes = ndimage.sum(m, lab, range(1, k + 1))
        keep = np.isin(lab, [i + 1 for i, s in enumerate(sizes) if s >= 0.002 * m.sum()])
        arr[~keep] = 0
        m = arr[..., 3] > 10
    else:
        m = (np.abs(arr[..., :3].astype(int) - 255).sum(-1) > 30) & (arr[..., 3] > 10)
    ys, xs = np.where(m)
    P = a.pad
    box = (max(xs.min() - P, 0), max(ys.min() - P, 0), min(xs.max() + P + 1, arr.shape[1]), min(ys.max() + P + 1, arr.shape[0]))
    im = Image.fromarray(arr).crop(box)
    if a.photo:
        im = im.convert("RGB")
if a.square:
    s = min(im.size); l = (im.width - s) // 2; t = (im.height - s) // 2
    im = im.crop((l, t, l + s, t + s))
if a.photo:
    im.thumbnail((a.max, a.max))
    im.save(a.dst, "JPEG", quality=85)
else:
    clean = Image.frombytes(im.mode, im.size, im.tobytes())  # pixels only: no metadata
    clean.save(a.dst, optimize=True)
print(a.dst, im.size)
