#!/usr/bin/env python3
"""Write a README.md into every project image folder that shows all its images as a grid on
GitHub, with each file's name under its picture. Videos are listed below the grid as links.

    python3 scripts/make-image-readmes.py

Run from the repo root after adding, renaming or removing images. It rewrites the README.md
in each folder under images/portfolioImages, images/sideProjectImages and
images/archivedProjectImages (sub-folders such as cadRender/ are included in their project's
grid). Each picture fits in a 220 px box and is labelled with its file name. The READMEs are only for browsing on GitHub; the site doesn't
use them.
"""
import os

from PIL import Image

ROOTS = ["images/portfolioImages", "images/sideProjectImages", "images/archivedProjectImages"]
IMAGES = (".png", ".jpg", ".jpeg", ".gif", ".svg")
VIDEOS = (".mp4", ".mov", ".webm")
COLS, WIDTH = 3, 220


def files_in(folder):
    """All files under folder, as paths relative to it, sorted (top level first)."""
    out = []
    for dirpath, _, names in os.walk(folder):
        for n in names:
            rel = os.path.relpath(os.path.join(dirpath, n), folder).replace(os.sep, "/")
            out.append(rel)
    return sorted(out, key=lambda p: (p.count("/"), p.lower()))


def size(folder, f):
    """width= for wide pictures, height= for tall ones, so every picture fits a WIDTH-px box"""
    try:
        with Image.open(os.path.join(folder, f)) as im:
            w, h = im.size
    except Exception:                 # e.g. SVG
        return f'width="{WIDTH}"'
    return f'height="{WIDTH}"' if h > w else f'width="{WIDTH}"'


def readme(folder):
    files = files_in(folder)
    images = [f for f in files if f.lower().endswith(IMAGES)]
    videos = [f for f in files if f.lower().endswith(VIDEOS)]
    title = os.path.basename(folder)
    lines = [f"# {title}", "",
             "All images in this folder (made by `scripts/make-image-readmes.py`; rerun it after changing images).", ""]
    if images:
        lines.append("<table>")
        for i in range(0, len(images), COLS):
            lines.append("<tr>")
            for f in images[i:i + COLS]:
                lines.append(f'<td align="center" valign="bottom"><a href="{f}"><img src="{f}" {size(folder, f)} alt="{f}"></a><br><sub>{os.path.basename(f)}</sub></td>')
            lines.append("</tr>")
        lines.append("</table>")
        lines.append("")
    if videos:
        lines.append("## Videos")
        lines.append("")
        lines += [f"- [{f}]({f})" for f in videos]
        lines.append("")
    if not images and not videos:
        lines += ["No images yet.", ""]
    return "\n".join(lines)


def main():
    for root in ROOTS:
        for name in sorted(os.listdir(root)):
            folder = os.path.join(root, name)
            if not os.path.isdir(folder):
                continue
            with open(os.path.join(folder, "README.md"), "w") as fh:
                fh.write(readme(folder))
            print(folder)


if __name__ == "__main__":
    main()
