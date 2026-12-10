# Images

All site images live here, sorted by where they are used.

| Folder | What goes in it |
|---|---|
| `portfolioImages/<project>/` | Images for one Portfolio project (`_portfolio/`) |
| `sideProjectImages/<project>/` | Images for one Side Project (`_side_projects/`) |
| `archivedProjectImages/<project>/` | Images for one Archived Project (`_archived_projects/`) |
| `siteImages/` | Site-wide images: profile photo, social-media preview, and `favicons/` |
| `templateExamples/` | Leftover Academic Pages template examples (only used by hidden template pages) |

## Naming

- Folders and files use **camelCase**: `gearboxAssembled.jpg`, `mechanicalIncubatorTournament/`.
- Project folders are named after the project's page file, e.g. `_portfolio/hatchling-robot.md` → `portfolioImages/hatchlingRobot/`.
- Names describe the content and don't repeat the project name (`pobs/endCap.png`, not `pobs/pobsEndCap.png`).
- Similar images may end in a number: `robotTeam7.jpg`.
- A video's preview frame is `<videoName>Thumbnail.jpg`, next to `<videoName>.mp4`.
- The favicon files keep their standard names (`favicon-32x32.png`, etc.).

## Hover-glow images

A project's main image that glows in the project selection area (the Portfolio / Side Projects / Archived Projects pages) sits in its own folder, named after the image, together with its glow:

```
portfolioImages/pobs/cadRender/cadRender.png      <- the main image
portfolioImages/pobs/cadRender/cadRenderGlow.png  <- its glow (shown on hover)
```

The Minecraft skin on Gaming History is the same idea with all four of its stacked layers in `sideProjectImages/gamingHistory/minecraftSkin/`.
The hover and click behaviour is in `_includes/footer/project-image-interactions.html`.

## WebP (faster pages)

Upload **PNG, JPG or GIF** only. When the site is published, `scripts/make-webp.py` makes a smaller `.webp`
copy of each one (GIFs become animated WebP, which still plays on iPhones in Low Power Mode) and `_plugins/webp-images.rb` shows the copy on the page. Links around images
(click to enlarge, right-click → save on the enlarged view) still give the original PNG/JPG/GIF.
The `.webp` copies are never committed (`.gitignore`). A copy is skipped when it wouldn't be
clearly smaller, and favicons and `socialPreview.png` are always left as they are.

## 3D models

Interactive models (drag to rotate) are `.glb` files in the project's folder, in their own folder
named after the model, with a poster image (the CAD render) shown while the model loads:

```
portfolioImages/pobs/chassisModel/chassisModel.glb        <- the model
portfolioImages/pobs/chassisModel/chassisModelPoster.png  <- picture shown while it loads
```

Export `.glb` (binary glTF) from the CAD program (Onshape and recent SolidWorks can; otherwise
export STEP/OBJ and convert in Blender), then shrink it before uploading:
`npx @gltf-transform/cli optimize in.glb out.glb --compress draco --texture-compress webp`.
Keep each model under 25 MB (GitHub's web-upload limit); smaller loads faster.
Show it on a page with `_includes/model-viewer.html` (see the comment at the top of that file).

## No generative AI

Images here are only ever edited by scripts (Python, JavaScript, ffmpeg) doing plain operations like cropping, resizing, trimming and re-encoding - never by a generative AI model.
