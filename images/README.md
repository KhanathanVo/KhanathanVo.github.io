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

A project's main image that glows on the Portfolio / Side Projects lists sits in its own folder, named after the image, together with its glow:

```
portfolioImages/pobs/cadRender/cadRender.png      <- the main image
portfolioImages/pobs/cadRender/cadRenderGlow.png  <- its glow (shown on hover)
```

The Minecraft skin on Gaming History is the same idea with all four of its stacked layers in `sideProjectImages/gamingHistory/minecraftSkin/`.
The hover and click behaviour is in `_includes/footer/project-image-interactions.html`.
