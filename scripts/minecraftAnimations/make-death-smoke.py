#!/usr/bin/env python3
"""Cut the white death smoke out of a Minecraft mob-death clip filmed on a green floor.

    python3 scripts/minecraftAnimations/make-death-smoke.py Pig_Death.mp4 /tmp/smoke/deathSmoke.png

Makes two files (write them somewhere outside the repo first):
  deathSmoke.png   sprite sheet of the smoke on a transparent background; copy it to
                   images/sideProjectImages/gamingHistory/minecraftSkin/deathSmoke.png
  deathSmoke.json  frame size, frame count, frames per row, fps, and where the mob was when
                   it vanished (centre + width), so a page can place and scale the smoke on
                   any other image; copy its numbers into SMOKE in
                   _includes/footer/project-image-interactions.html

How it works:
  1. Reads every frame with ffmpeg.
  2. Finds the mob (bright red/pink pixels) in each frame; the smoke starts on the first
     frame after the mob is gone. The mob's box in the frame before that is the anchor.
  3. Keys out the green floor by how green each pixel is, so the smoke keeps its soft,
     see-through edges, and un-mixes the green from those edges so they stay grey/white.
  4. Ignores the sky strip at the top of the frame (pale, would look like smoke).
  5. Crops all smoke frames to one shared box and packs them into a sheet (256 colours).
"""
import argparse, json, os, subprocess, tempfile, glob
import numpy as np
from PIL import Image


def frames_of(video, tmp):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', video, os.path.join(tmp, '%04d.png')], check=True)
    rate = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries',
                           'stream=r_frame_rate', '-of', 'csv=p=0', video],
                          capture_output=True, text=True, check=True).stdout.strip()
    n, d = rate.split('/')
    return sorted(glob.glob(os.path.join(tmp, '*.png'))), float(n) / float(d)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('video')
    ap.add_argument('out_png')
    ap.add_argument('--cols', type=int, default=10, help='frames per row in the sheet')
    ap.add_argument('--every', type=int, default=1, help='keep every Nth frame (1 = every frame; 2 halves the file but the smoke steps)')
    ap.add_argument('--max-width', type=int, default=220, help='shrink frames to at most this width (the page shows the smoke at about 150 px)')
    args = ap.parse_args()

    with tempfile.TemporaryDirectory() as tmp:
        files, fps = frames_of(args.video, tmp)
        F = [np.asarray(Image.open(f).convert('RGB')).astype(np.float32) for f in files]

    H, W, _ = F[0].shape
    # sky strip: top rows that are pale rather than green
    g0 = F[0]
    green_rows = ((g0[..., 1] - np.maximum(g0[..., 0], g0[..., 2])) > 40).mean(1)
    sky = int(np.argmax(green_rows > 0.9)) + 4

    # mob = bright red/pink pixels
    def mob(a):
        return (a[..., 0] > 150) & (a[..., 0] > a[..., 1] + 40)
    counts = [mob(a[sky:]).sum() for a in F]
    first = next(i for i in range(1, len(F)) if counts[i] < 50 and counts[i - 1] >= 50)
    ys, xs = np.where(mob(F[first - 1][sky:]))
    mob_box = (xs.min(), ys.min() + sky, xs.max(), ys.max() + sky)

    # floor colour: median of the green pixels in the last frame
    last = F[-1][sky:].reshape(-1, 3)
    floor = np.median(last[(last[:, 1] - np.maximum(last[:, 0], last[:, 2])) > 40], axis=0)
    floor_green = floor[1] - max(floor[0], floor[2])

    smoke = []
    for a in F[first::args.every]:
        a = a[sky:]
        greenness = a[..., 1] - np.maximum(a[..., 0], a[..., 2])
        alpha = np.clip(1 - greenness / floor_green, 0, 1)
        alpha = np.clip((alpha - 0.15) / 0.85, 0, 1)        # floor texture -> fully clear
        safe = np.maximum(alpha, 1e-3)[..., None]
        rgb = np.clip((a - (1 - alpha[..., None]) * floor) / safe, 0, 255)
        grey = rgb.mean(-1, keepdims=True)                  # smoke is grey/white: drop leftover tint
        smoke.append(np.dstack([np.repeat(grey, 3, -1), alpha * 255]).astype(np.uint8))

    union = np.max([s[..., 3] for s in smoke], axis=0) > 8
    ys, xs = np.where(union)
    x0, y0, x1, y1 = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
    k = min(1.0, args.max_width / (x1 - x0))
    w, h = round((x1 - x0) * k), round((y1 - y0) * k)
    cols = args.cols
    rows = -(-len(smoke) // cols)
    sheet = Image.new('RGBA', (cols * w, rows * h), (0, 0, 0, 0))
    for i, s in enumerate(smoke):
        fr = Image.fromarray(s[y0:y1, x0:x1]).resize((w, h), Image.LANCZOS)
        sheet.paste(fr, ((i % cols) * w, (i // cols) * h))
    os.makedirs(os.path.dirname(os.path.abspath(args.out_png)), exist_ok=True)
    # 256-colour palette (keeps the see-through edges) makes the file several times smaller
    sheet.quantize(colors=256, method=Image.Quantize.FASTOCTREE).save(args.out_png, optimize=True)

    mx0, my0, mx1, my1 = mob_box
    meta = {
        'w': w, 'h': h, 'cols': cols, 'n': len(smoke), 'fps': fps / args.every,
        # where the mob's centre was when it vanished, in sheet-frame pixels
        'cx': round(((mx0 + mx1) / 2 - x0) * k, 1), 'cy': round(((my0 + my1) / 2 - sky - y0) * k, 1),
        # the mob's width then (it is lying on its side), in sheet-frame pixels
        'mobW': round((mx1 - mx0) * k, 1),
    }
    with open(os.path.splitext(args.out_png)[0] + '.json', 'w') as f:
        json.dump(meta, f)
    print(f'smoke starts at frame {first} ({first / fps:.2f} s); {len(smoke)} frames of {w}x{h}')
    print(json.dumps(meta))


if __name__ == '__main__':
    main()
