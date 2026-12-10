# scripts/

Utility scripts for the Academic Pages template.

## `make-social-preview.js`

Makes the link-preview card `images/siteImages/socialPreview.png` (1200x630) that iMessage,
Discord, LinkedIn etc. show when the site is shared (`og_image` in `_config.yml`): name, two lines
about Khanh and the POBS CAD render on the site's aqua grid, in the site's Space Grotesk font.

```
node scripts/make-social-preview.js
```

Needs Node with Playwright (Chromium). Edit the text or image at the top of the script and rerun.
The home page's preview title comes from `og_title` in `_pages/about.md`.

## `make-image-readmes.py`

Writes a `README.md` into every project image folder (`images/portfolioImages/…`,
`images/sideProjectImages/…`, `images/archivedProjectImages/…`) showing all its images as a grid
on GitHub, each with its file name underneath; videos are listed as links. Run
`python3 scripts/make-image-readmes.py` from the repo root after adding, renaming or removing images.

## `minecraftAnimations/`

Scripts for the click animation in the project lists (Gaming History skin and CAD images) (running avatar,
punch, Minecraft-style death and smoke): `make-runner-sprites.py`, `make-death-smoke.py` and
`record-click-preview.js`. See [`minecraftAnimations/README.md`](minecraftAnimations/README.md).
