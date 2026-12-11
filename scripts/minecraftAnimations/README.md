# Minecraft animations (project click animation)

Everything used to make the click animation in the project lists: clicking the Gaming History
Minecraft skin or any CAD image makes a running avatar run up and punch it, the image dies like a
Minecraft mob (red, falls backwards, knockback hop, puff of smoke), and then the project opens.

| File | What it does | Makes |
|---|---|---|
| `make-runner-sprites.py` | Cuts the running avatar out of the Running Punch render (removes the background and the name tag, keeps the dust) and packs the frames into a sprite sheet. Prints the numbers the page needs. `--gif` also makes transparent GIFs (normal and 2x speed). | `images/sideProjectImages/gamingHistory/minecraftSkin/runPunchSprites.png` |
| `make-death-smoke.py` | Cuts the white death smoke out of a mob-death clip on a green floor (the Pig Death clip). Prints the numbers the page needs. | `images/sideProjectImages/gamingHistory/minecraftSkin/deathSmoke.png` |
| `record-click-preview.js` | Records a smooth 60 fps video of the whole click animation from a local build, to check it. | a preview `.mp4` (not committed) |
| `alternatives/death-sideways.js` | An earlier version of the death where the skin tips over onto its side instead of falling backwards. Not used on the site; kept for reference. | - |
| `alternatives/death-lean-right.js` | The death leaning 15° right with the hop also going right. Saved for later; the site leans 15° left. | - |

The animation itself (run, punch, death timing) lives in
`_includes/footer/project-image-interactions.html`: `RUN` / `RUN_DX` for the runner, `DEATH`
(including `speed`) and `SMOKE` for the death. It runs on every `.mc-stack` (the skin) and
`.glow-stack` (CAD images) in an excerpt; the two sprite sheets are loaded from the folder in
`SHEETS` in that script.

## Remaking the sprite sheets

The source videos are not in the repo: the Running Punch render shows a Minecraft name tag
(a gaming username), which stays off the public site. Keep them somewhere private.

```bash
python3 scripts/minecraftAnimations/make-runner-sprites.py Running_Punch_Render.mp4 \
    images/sideProjectImages/gamingHistory/minecraftSkin/runPunchSprites.png --gif /tmp/runner/runningPunch.gif
python3 scripts/minecraftAnimations/make-death-smoke.py Pig_Death.mp4 /tmp/smoke/deathSmoke.png
cp /tmp/smoke/deathSmoke.png images/sideProjectImages/gamingHistory/minecraftSkin/deathSmoke.png
```

If the printed numbers change (a different video), paste them into `RUN` / `RUN_DX` or `SMOKE`
in the interactions script. With the original videos, both scripts recreate the committed
sheets exactly.

## Checking it

Build the site, serve it, and record a preview (laptop and phone sizes):

```bash
JEKYLL_ENV=production bundle exec jekyll build -d /tmp/site
(cd /tmp/site && python3 -m http.server 8765 &)
node scripts/minecraftAnimations/record-click-preview.js http://localhost:8765/side-projects/ /tmp/laptop.mp4
node scripts/minecraftAnimations/record-click-preview.js http://localhost:8765/side-projects/ /tmp/phone.mp4 --phone
# a CAD image instead of the skin: --image N = the N-th CAD image on that page, from 1
node scripts/minecraftAnimations/record-click-preview.js http://localhost:8765/portfolio/ /tmp/pobs.mp4 --image 1
```

## Requirements

- Python 3 with numpy, Pillow and scipy (`pip install numpy pillow scipy`)
- ffmpeg
- For the preview: Node.js with Playwright
