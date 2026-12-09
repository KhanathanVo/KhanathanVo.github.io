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

## `extract_death_smoke.py`

Cuts the white death smoke out of a Minecraft mob-death clip filmed on a green floor (such as
the Pig Death render) and saves it as a transparent sprite sheet plus a small `.json` of
settings. The Gaming History skin uses it when it dies on the Side Projects page.

```
python3 scripts/extract_death_smoke.py Pig_Death.mp4 /tmp/smoke/deathSmoke.png
```

It finds the frame where the mob vanishes, keys out the green floor (keeping the smoke's
see-through edges) and skips the sky strip at the top. Copy the PNG to
`images/sideProjectImages/gamingHistory/minecraftSkin/deathSmoke.png` and the `.json` numbers
into `SMOKE` in `_includes/footer/project-image-interactions.html`.

Requirements: Python 3 with numpy and Pillow, and ffmpeg.
