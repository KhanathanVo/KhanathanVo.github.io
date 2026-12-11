# Minecraft animations (project click animation)

How the click animation was built and how to change it. Scripts and their README
are in `scripts/minecraftAnimations/`; the animation code is in
`_includes/footer/project-image-interactions.html`.

## What it does (project selection area only, never on the project page)

1. Click the skin: the running avatar runs in from the right edge along the skin's feet and
   stops in front of the middle of the skin (0.75 s), then turns and punches (0.25 s).
   The run always takes 1 s, on any screen; the avatar is always the same size
   (`RUN.scale`, 0.79 screen px per sheet px), whatever it runs to.
2. At 0.7 s (`RUN.deathAt`) the glow switches off at once and the skin dies at double speed
   (`DEATH.speed: 2`): red tint, falls backwards (perspective warp) with a 15 deg lean (was 30), one
   delayed-knockback hop, lands, then vanishes into the smoke puff.
3. The project opens when the smoke clears, about 2.2 s after the click.

It runs on the Gaming History skin (`.mc-stack`) and on every CAD image (`.glow-stack`) in the
Portfolio and Side Projects lists; "skin" above means whichever was clicked. With two images
(Print In-Place) the runner goes for the one clicked. The smoke is sized by the wider of the image's height and width.
An image's stack can set `data-run-to='0.333'` to stop the runner 1/3 of the model's width from
its left instead of at the middle (Hatchling has this). The runner and smoke stay locked to the
image when the page scrolls.
The Bed Wars profile card stays visible. The Back button stands the skin up again. Ctrl/Cmd-click
opens a new tab with no animation; reduced-motion visitors skip it.

## Choices Khanh made (keep them unless asked)

- Name tag removed from the runner, dust kept.
- Runner stops in front of the **middle** of the skin (the middle of its legs, so the sword
  doesn't pull it sideways), feet level with the skin's feet; not beside it.
- Death falls **backwards** (away from the viewer), not sideways; the tilt and lean only ever
  turn one way (a back-and-forth tilt looked wrong). One hop only: the delayed knockback.
- No shake on punch. Glow off immediately at the death start.
- Total click-to-page about 2.2 s.
- Runner the same size on every image (Khanh: "keep the height of the runner static").
- Hatchling: runner stops 1/3 from the model's left (`data-run-to`), not the middle.
- Every CAD image gets the same run, punch and death (asked for after a ground-shadow idea under
  the CAD images was tried and dropped: "the shadows look bad").
- The runner faces left from sheet frame 114 to the end of the punch (frames 114-125 are mirrored
  around the body's middle). The skin falls over to the left, so a left-facing punch "looks more
  fluid". `make-runner-sprites.py --mirror-from 114` (the default) bakes this into the sheet.

## Changing things

| Want | Change |
|---|---|
| Death faster/slower | `DEATH.speed` (1 = the Pig Death clip's own speed) |
| Death starts earlier/later | `RUN.deathAt` (ms after the click) |
| Runner size | `0.3 * skinH / RUN.bodyH` in `runThenGo` |
| Fall shape | the `DEATH` tracks: `[time ms, value, easing]`, at speed 1 |
| A new runner or smoke video | rerun the scripts (see `scripts/minecraftAnimations/README.md`), paste the printed numbers |

## Lessons

- **Key out the background with a median plate** when the camera is fixed: it removes the wall,
  sky, grass and shadow line in one go. A green-only key won't work when the "green screen" has
  shading and sky.
- **Time-based motion, not frame counting**: positions come from the render (`RUN_DX`), so the
  feet don't slide; the run is stretched to 1 s and the first stride loops to start off-screen.
- **Separate tracks for movement and tilt.** One easing for everything made the skin stall in
  mid-air between key poses.
- **Smoke at full 30 fps**; 15 fps visibly steps.
- **Previews**: Playwright's video recorder is 25 fps and drops frames, which looks jerky. Use
  `record-click-preview.js` (pauses the clock, steps 1/60 s). Its fake clock must be *paused*
  (`clock.pauseAt`), otherwise it runs on in real time during slow screenshots.
- Source videos stay out of the repo: the runner render shows a gaming username.
