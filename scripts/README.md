# scripts/

Utility scripts for the Academic Pages template.

## `make-social-preview.py`

Generates the default Open Graph / social preview image at
`images/siteImages/socialPreview.png` (1200x630 PNG) used by `_includes/seo.html` when a page
does not define its own header image.

```
python3 scripts/make-social-preview.py
```

Requirements:

- Python 3 with [Pillow](https://python-pillow.org) (`pip install Pillow`)
- A TrueType font; defaults to DejaVu Sans (`/usr/share/fonts/truetype/dejavu`),
  override with the `FONT_DIR` environment variable
- The site favicon at `images/siteImages/favicons/favicon-512x512.png` (already in the template);
  it is composited as the card logo

The output is byte-reproducible for a given Pillow/font version and is committed
to the repo, so the build itself does not need Pillow.

## `make-image-readmes.py`

Writes a `README.md` into every project image folder (`images/portfolioImages/…`,
`images/sideProjectImages/…`, `images/archivedProjectImages/…`) showing all its images as a grid
on GitHub, each with its file name underneath; videos are listed as links. Run
`python3 scripts/make-image-readmes.py` from the repo root after adding, renaming or removing images.

## `minecraftAnimations/`

Scripts for the click animation in the project lists (Gaming History skin and CAD images) (running avatar,
punch, Minecraft-style death and smoke): `make-runner-sprites.py`, `make-death-smoke.py` and
`record-click-preview.js`. See [`minecraftAnimations/README.md`](minecraftAnimations/README.md).
