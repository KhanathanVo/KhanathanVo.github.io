#!/usr/bin/env python3
"""Make a WebP copy of every PNG/JPG/GIF in images/ so pages load faster.

Run by the deploy workflow before the site is built; the copies are not committed (.gitignore).
_plugins/webp-images.rb then points each <img> at the .webp copy, while links (click to enlarge,
downloads) keep pointing at the original PNG/JPG.

GIFs become animated WebP (same frames and timing, loops forever): usually several times smaller,
and unlike an MP4 an iPhone in Low Power Mode still plays it, because it is an image, not a video.

A copy is only kept when it is clearly smaller than the original. Transparency is kept exactly
(lossless alpha), which the hover glow and click-to-open hit testing rely on.

    python3 scripts/make-webp.py            # convert what is missing or out of date
    python3 scripts/make-webp.py --force    # redo everything
"""
import os
import sys
from PIL import Image, ImageSequence

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "images")
SKIP_DIRS = {"favicons"}                       # browsers expect these exact files
SKIP_FILES = {"socialPreview.png"}             # link previews (Discord, LinkedIn…) want PNG
KEEP_IF_SMALLER = 0.9                          # keep the WebP only if it is ≤ 90 % of the original
force = "--force" in sys.argv

made = kept_original = up_to_date = 0
saved = 0
for folder, dirs, files in os.walk(ROOT):
    dirs[:] = [d for d in dirs if d not in SKIP_DIRS]
    for name in files:
        base, ext = os.path.splitext(name)
        if ext.lower() not in (".png", ".jpg", ".jpeg", ".gif") or name in SKIP_FILES:
            continue
        src = os.path.join(folder, name)
        dst = os.path.join(folder, base + ".webp")
        if not force and os.path.exists(dst) and os.path.getmtime(dst) >= os.path.getmtime(src):
            up_to_date += 1
            continue
        im = Image.open(src)
        if ext.lower() == ".gif" and getattr(im, "n_frames", 1) > 1:
            frames, durations = [], []
            for frame in ImageSequence.Iterator(im):
                frames.append(frame.convert("RGBA"))
                durations.append(frame.info.get("duration", im.info.get("duration", 100)) or 100)
            frames[0].save(dst, "WEBP", save_all=True, append_images=frames[1:], duration=durations,
                           loop=0, quality=80, method=4, minimize_size=True)
        else:
            if im.mode == "P":
                im = im.convert("RGBA")
            elif im.mode not in ("RGB", "RGBA"):
                im = im.convert("RGBA" if "A" in im.getbands() else "RGB")
            quality = 82 if ext.lower() in (".jpg", ".jpeg") else 90
            im.save(dst, "WEBP", quality=quality, method=4, alpha_quality=100, exact=True)
        a, b = os.path.getsize(src), os.path.getsize(dst)
        if b > a * KEEP_IF_SMALLER:
            os.remove(dst)
            kept_original += 1
        else:
            made += 1
            saved += a - b

print(f"WebP: {made} made ({saved / 1e6:.1f} MB smaller), {kept_original} kept as original, {up_to_date} up to date")
