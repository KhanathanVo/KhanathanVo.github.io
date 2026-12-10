# Layout snippets

Copy these patterns rather than inventing new ones, so every page looks the same. All of them are
plain HTML inside the Markdown page; Kramdown passes them through untouched.

Use the shared classes from `_sass/layout/_project-media.scss` instead of writing the same inline
styles again: `img-fill` (image fills its box), `img-center` (centred image; size limit inline, e.g.
`style="max-width:480px;"`), `img-row` (images side by side, 15px gap and 15px below), `img-cell`
(one image + caption in a row; keep its `flex:<ratio> 1 0` inline) and `cap` (small row caption).
Only what's special to one image (its flex ratio, max-width, aspect-ratio) stays inline.

## Contents
1. Main image at the top of a page
2. Captions
3. Side-by-side images at equal height
4. Smaller pair / smaller single image
5. Grid of CAD parts (numbered captions)
6. 2×2 grid
7. Video
8. Click-to-enlarge (lightbox) image, wiring diagrams, posters
9. Equations
10. Layered (stacked) images
11. Excerpt (project selection area) image forms
12. Interactive 3D model

---

## 1. Main image at the top of a page

Either Markdown (full content width):

```markdown
![CAD render of the POBS submersible](/images/portfolioImages/pobs/cadRender/cadRender.png)
```

or, for tall/portrait images, a capped width:

```html
<img src="/images/portfolioImages/hercOpenSourceLeg/openSourceLeg.jpg" alt="…" class="img-center" style="max-width:480px;">
```

## 2. Captions

Under a single image or video:

```html
<p align="center"><em>Actuator test of the HOSL</em></p>
```

Inside a flex cell (side-by-side images):

```html
<em class="cap">Current POBS assembly</em>
```

## 3. Side-by-side images at equal height

Give each cell `flex: <width ÷ height of its image> 1 0` — then images of different shapes end up
the same height. Compute the ratio from the real pixel size (`PIL.Image.open(f).size`), 4 decimals.

```html
<div class="img-row" style="margin-bottom:0;">
  <div class="img-cell" style="flex:1.3003 1 0;">
    <img src="/images/portfolioImages/pobs/conceptDrawing.png" alt="…" class="img-fill">
    <em class="cap">Original concept drawing by an earlier POBS team member</em>
  </div>
  <div class="img-cell" style="flex:1.7817 1 0;">
    <img src="/images/portfolioImages/pobs/chassisAssembly.gif" alt="…" class="img-fill">
    <em class="cap">Current POBS assembly</em>
  </div>
</div>
```

Use `align-items:center` instead when one image is much smaller and should sit in the middle.
When asked to put images "side by side" as squares, square-crop the files first
(`prep_image.py --square`) and use equal `flex:1 1 0` cells.

## 4. Smaller pair / smaller single image

Shrink a pair by capping the flex container:

```html
<div class="img-row" style="max-width:600px; margin-top:0; margin-bottom:0;"> … </div>
```

Shrink one image: lower its `max-width` (e.g. 480px → 432px is "about 10% smaller").

## 5. Grid of CAD parts with numbered captions

Rows of 3 equal square cells; pad the last row with an empty cell so sizes stay equal.

```html
<div style="display:flex; gap:15px; margin-bottom:15px;">
  <div class="img-cell" style="flex:1 1 0;">
    <img src="…/ankleElectronicsCover.png" alt="CAD model of the ankle electronics cover" style="display:block; width:100%; aspect-ratio:1/1; object-fit:contain;">
    <em class="cap">1. Ankle Electronics Cover</em>
  </div>
  … two more cells …
</div>
```

## 6. 2×2 grid

Two of the rows above with two cells each (used for the ANSYS results on the Incubator page).

## 7. Video

Always MP4 (not GIF) for clips from a phone: much smaller. Encode with
`ffmpeg -i IN -vf scale=540:-2 -c:v libx264 -crf 28 -an -map_metadata -1 -movflags +faststart OUT.mp4`
`-an` removes the sound: always keep it, every video on the site is silent (Khanh's rule). For a
240 fps slow-motion clip add `-r 30`. Then grab a thumbnail frame: `ffmpeg -i OUT.mp4 -frames:v 1 -q:v 3 <name>Thumbnail.jpg`.

```html
<video src="/images/…/legTest.mp4" poster="/images/…/legTestThumbnail.jpg" controls autoplay loop muted playsinline aria-label="…" class="img-center" style="max-width:360px;"></video>
<p align="center"><em>Actuator test of the HOSL</em></p>
```

Chrome pauses muted autoplay videos that are off-screen; that's normal, not a bug.

## 8. Click-to-enlarge (lightbox)

Wrap the image in a link to itself; the theme's lightbox opens it.

```markdown
[![POBS project poster](/images/portfolioImages/pobs/projectPoster.jpg)](/images/portfolioImages/pobs/projectPoster.jpg)
<p align="center"><em>Project poster (click to enlarge)</em></p>
```

Wiring diagrams (made as in SKILL.md, "Wiring diagrams") are linked the same way:

```markdown
[![Wiring diagram of the Hatchling robot](/images/portfolioImages/hatchlingRobot/wiringDiagram.svg)](/images/portfolioImages/hatchlingRobot/wiringDiagram.svg)
<p align="center"><em>Wiring diagram (click to enlarge)</em></p>
```

## 9. Equations

MathJax is loaded on every page (`_includes/footer/mathjax.html`). Write display equations as

```markdown
$$m\ddot{x} + c\dot{x} + kx = F$$
```

on their own line with a blank line before and after.

## 10. Layered (stacked) images

Images meant to overlap are exported at the same canvas size — never crop or resize them.
Stack them in one positioned box with the image's aspect ratio; later images are on top:

```html
<div class="mc-stack" style="position:relative; width:100%; max-width:400px; aspect-ratio:983/1203; margin:0 auto;">
  <img src="…/minecraftSkinShadow.png" alt="" style="position:absolute; top:0; left:0; width:100%; height:100%; max-width:none;">
  <img class="mc-glow no-click" src="…/minecraftSkinGlow.png" alt="" style="position:absolute; top:0; left:0; width:100%; height:100%; max-width:none; opacity:0; transition:opacity 0.5s;">
  …
</div>
```

In an excerpt, use `<span style='display:block; …'>` instead of `<div>` — a `<div>` in the middle
of the excerpt line gets printed as text in the project selection area.

## 11. Excerpt (project selection area) image forms

Plain image (photos):

```yaml
excerpt: "One-line summary.<br/><img src='/images/…/tournamentArena.jpg' alt='…' width='500'>"
```

Tall photo: `style='height:300px; width:auto; display:inline-block'`.
Two small images in a row: each `style='height:150px; width:auto; display:inline-block; margin-right:10px;'`.

CAD render with a hover glow: the `<span class='glow-stack'>…</span>` that `scripts/make_glow.py`
prints. Paste it as is; the percentages in the glow's style line it up with the render.
Three-column grid of small CAD images (Cypress Falls Science Olympiad), drawn by Khanh: a tall
render in the left and right columns (2 rows high), and two wide renders stacked in the middle,
the bottom one pushed right. Glow-stacks from `make_glow.py --height 140`, then:
- outer `<span style='display:flex; align-items:flex-end; gap:min(28px, 4vw); line-height:0;'>`
- row height `h = min(125px, 18.5vw)` (shrinks on phones); tall renders use
  `height:calc(2.3 * h + 12px)`, the car `height:h`, the Robot Tour vehicle `height:calc(1.3 * h)`
  (it looked too small at `h`)
- middle column `<span style='display:flex; flex-direction:column; align-items:flex-start; gap:12px; line-height:0;'>`,
  its bottom stack with `margin-left:calc(-0.01 * h)` (equal gaps: launcher to vehicle = vehicle to tower jig, Khanh's request); the top stack (Scrambler car) with
  `margin-left:calc(-1 * min(28px, 4vw) - 0.901 * h - 0.35px)` (recompute if the tall height changes), which puts the middle of the car right above the
  launcher's right edge (Khanh's request), over the launcher's empty top-right corner without touching it
Khanh found a big sideways offset between plain rows too much. Each image glows and gets the
click animation on its own.

## 12. Interactive 3D model

Drag to rotate, scroll/pinch to zoom, turns slowly on its own. Project pages only (not excerpts:
the project selection area keeps the CAD render with its glow). Prepare the file with `scripts/prep_model.sh`.

```liquid
{% include model-viewer.html src="/images/portfolioImages/pobs/chassisModel/chassisModel.glb"
   poster="/images/portfolioImages/pobs/chassisModel/chassisModelPoster.png"
   alt="3D model of the POBS chassis" %}
<p align="center"><em>3D model of the chassis (drag to rotate)</em></p>
```

Optional settings: `height="300px"` (default 420px), `max_width="600px"`, `rotate="false"`,
`orbit="45deg 70deg 105%"` (starting view). Several models on one page load the script once.
Test locally by routing `**/model-viewer.min.js` to `node_modules/@google/model-viewer/dist/model-viewer.min.js`
and, for Draco files, `**/draco/versioned/decoders/1.5.6/*` to `node_modules/three/examples/jsm/libs/draco/gltf/`;
launch Chromium with `--use-gl=swiftshader --enable-unsafe-swiftshader` and wait for `modelViewer.loaded`.
