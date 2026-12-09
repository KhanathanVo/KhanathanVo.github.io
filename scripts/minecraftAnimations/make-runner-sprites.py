#!/usr/bin/env python3
"""Cut the running Minecraft avatar out of a render video and make the sprite sheet that the
Gaming History click animation plays (runPunchSprites.png), plus optional transparent GIFs.

    python3 scripts/minecraftAnimations/make-runner-sprites.py Running_Punch_Render.mp4 \
        images/sideProjectImages/gamingHistory/minecraftSkin/runPunchSprites.png \
        --gif /tmp/runner/runningPunch.gif

It prints the numbers the page needs (RUN and RUN_DX in
_includes/footer/project-image-interactions.html); paste them in if they change.

Made for a render with a FIXED camera, the avatar running right-to-left along the ground near the
horizon, then turning and punching (the Running Punch render, 1920x1080, 60 fps). The defaults
below are for that clip; change the --band / --crop-top options for another one.

How it works:
  1. Reads every frame with ffmpeg.
  2. Builds a clean background plate: the per-pixel median of every 3rd frame. The avatar keeps
     moving, so the median is just the empty scene (wall, sky, grass, shadow line).
  3. Foreground = pixels that differ from the plate by more than --threshold. Specks smaller
     than 3 px (video noise) are dropped and pinholes inside the body are filled. The dust
     trail differs from the plate too, so it is kept.
  4. Removes the name tag: the whitish text above the top of the red suit, plus its dark box.
  5. Follows the avatar with a fixed-size window (its centre smoothed over 21 frames), so the
     avatar stays in frame. Window: --width x --height px, top at --crop-top, the avatar 38 %
     from the left so the dust trail fits behind it.
  6. Cleans the edges: green-tinted pixels touching the body (the floor showing through the
     anti-aliased edge) are removed, and stray specks above the ground that don't touch the
     body (left over from the translucent punch effect) are dropped. Dust near the ground stays.
  7. Sprite sheet: every 2nd frame (30 fps) from --first to --last, all cropped to one shared
     box, 12 per row, 256 colours (about 67 KB).
  8. Measures what the page needs, all in sheet pixels: each frame's offset from the avatar's
     final body centre (RUN_DX), the body height, where the feet are, the body's left edge when
     it stops running, and the running stride used to loop the start.
"""
import argparse, glob, json, os, subprocess, tempfile
import numpy as np
from PIL import Image
from scipy import ndimage as ndi


def body_mask(rgb, alpha):
    """Red suit and dark visor/cape pixels (the avatar itself, not dust)."""
    r, g, b = [rgb[..., k].astype(int) for k in range(3)]
    return alpha & ((r > g + 30) | ((r + g + b) < 120))


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('video')
    ap.add_argument('out_png', help='sprite sheet to write')
    ap.add_argument('--gif', help='also write a transparent GIF of the cropped clip (plus a 2x-speed copy)')
    ap.add_argument('--band', type=int, nargs=2, default=[380, 700], metavar=('TOP', 'BOTTOM'),
                    help='rows of the frame the avatar moves in (default 380 700)')
    ap.add_argument('--crop-top', type=int, default=490, help='top row of the follow window')
    ap.add_argument('--width', type=int, default=200, help='follow-window width')
    ap.add_argument('--height', type=int, default=116, help='follow-window height')
    ap.add_argument('--threshold', type=int, default=28, help='difference from the plate that counts as avatar')
    ap.add_argument('--first', type=int, default=56, help='first frame in the sheet (avatar fully in view)')
    ap.add_argument('--last', type=int, default=306, help='last frame in the sheet (punch finished)')
    ap.add_argument('--mirror-from', type=int, default=114,
                    help='sheet frame from which the avatar is mirrored to face left (the end of the punch)')
    args = ap.parse_args()
    Y0, Y1 = args.band
    W, H = args.width, args.height

    with tempfile.TemporaryDirectory() as tmp:
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', args.video, os.path.join(tmp, '%04d.png')], check=True)
        files = sorted(glob.glob(os.path.join(tmp, '*.png')))
        frames = [np.asarray(Image.open(f).convert('RGB'))[Y0:Y1] for f in files]
    vid_w = int(subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width',
                                '-of', 'csv=p=0', args.video], capture_output=True, text=True).stdout.strip())

    # 2. background plate
    plate = np.median(np.stack(frames[::3]), axis=0).astype(int)

    # 3-4. foreground mask per frame, name tag removed; avatar centre for tracking
    masks, cx = [], []
    for fr in frames:
        m = np.abs(fr.astype(int) - plate).max(-1) > args.threshold
        lab, n = ndi.label(m, structure=np.ones((3, 3)))
        if n:
            sz = ndi.sum(m, lab, range(1, n + 1))
            m = np.isin(lab, np.where(sz >= 3)[0] + 1)
        m = ndi.binary_fill_holes(m)
        r, g, b = [fr[..., k].astype(int) for k in range(3)]
        red = (r > g + 30) & m
        ys, xs = np.where(red)
        if len(ys):
            top = ys.min()
            text = (r > 170) & (g > 170) & (b > 170) & m
            text[top - 1:] = False
            ty, tx = np.where(text)
            if len(ty):
                m[max(0, ty.min() - 4):top - 1, max(0, tx.min() - 5):tx.max() + 6] = False
            cx.append(np.median(xs))
        else:
            cx.append(np.nan)
        masks.append(m)

    # 5. smoothed follow window
    cx = np.array(cx); ok = ~np.isnan(cx)
    cx = np.interp(np.arange(len(cx)), np.where(ok)[0], cx[ok])
    cxs = np.convolve(np.pad(cx, 10, mode='edge'), np.ones(21) / 21, 'valid')
    yt = args.crop_top - Y0
    x0s, crops = [], []
    for i, (fr, m) in enumerate(zip(frames, masks)):
        x0 = min(max(int(round(cxs[i] - 0.38 * W)), 0), vid_w - W)
        x0s.append(x0)
        crops.append(np.dstack([fr, (m * 255).astype(np.uint8)])[yt:yt + H, x0:x0 + W].copy())

    # 6. edge clean-up
    for a in crops:
        rgb = a[..., :3].astype(int); m = a[..., 3] > 0
        r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
        body = body_mask(rgb, m)
        near = ndi.binary_dilation(body, iterations=4)
        m2 = m & ~(((g * 10 > r * 8) & (g > b + 10)) & near)
        lab, n = ndi.label(m2, structure=np.ones((3, 3)))
        if n:
            sz = ndi.sum(m2, lab, range(1, n + 1))
            hasbody = ndi.maximum(body, lab, range(1, n + 1))
            ymax = np.array([s[0].stop for s in ndi.find_objects(lab)])
            keep = (sz >= 2) & ((hasbody > 0) | (ymax >= 70))
            m2 = np.isin(lab, np.where(keep)[0] + 1)
        a[..., 3] = m2 * 255

    # optional GIFs (whole clip, every 2nd frame, 2x nearest-neighbour)
    if args.gif:
        os.makedirs(os.path.dirname(os.path.abspath(args.gif)), exist_ok=True)
        for speed, path in ((1, args.gif), (2, os.path.splitext(args.gif)[0] + '_2x.gif')):
            with tempfile.TemporaryDirectory() as tmp:
                for j, a in enumerate(crops[::2 * speed]):
                    Image.fromarray(a).resize((W * 2, H * 2), Image.NEAREST).save(os.path.join(tmp, f'{j:04d}.png'))
                subprocess.run(['ffmpeg', '-v', 'error', '-y', '-framerate', '30', '-i', os.path.join(tmp, '%04d.png'),
                                '-filter_complex', '[0:v]split[a][b];[a]palettegen=reserve_transparent=1:stats_mode=full[p];'
                                '[b][p]paletteuse=dither=none:alpha_threshold=128', '-loop', '0', path], check=True)
            print('wrote', path)

    # 7. sprite sheet
    F = list(range(args.first, args.last + 1, 2))
    last = crops[F[-1]]
    ys, xs = np.where(body_mask(last[..., :3], last[..., 3] > 0))
    cx_end = x0s[F[-1]] + (xs.min() + xs.max()) / 2
    cy_end = args.crop_top + (ys.min() + ys.max()) / 2
    union = np.stack([crops[i][..., 3] for i in F]).max(0)
    yy, xx = np.where(union > 0)
    ty0, ty1, tx0, tx1 = yy.min(), yy.max() + 1, xx.min(), xx.max() + 1
    w, h, cols = tx1 - tx0, ty1 - ty0, 12
    sheet = Image.new('RGBA', (cols * w, -(-len(F) // cols) * h), (0, 0, 0, 0))
    # frames from --mirror-from on are flipped left-right around the body's middle in that frame,
    # so the avatar punches facing left, towards where the skin falls over (Khanh's choice)
    m0 = crops[F[args.mirror_from]][ty0:ty1, tx0:tx1]
    mx = np.where(body_mask(m0[..., :3], m0[..., 3] > 0))[1]
    axis = int(round((mx.min() + mx.max()) / 2))
    for k, i in enumerate(F):
        cell = Image.fromarray(crops[i][ty0:ty1, tx0:tx1])
        if k >= args.mirror_from:
            flipped = Image.new('RGBA', (w, h), (0, 0, 0, 0))
            flipped.paste(cell.transpose(Image.FLIP_LEFT_RIGHT), (2 * axis - (w - 1), 0))
            cell = flipped
        sheet.paste(cell, ((k % cols) * w, (k // cols) * h))
    os.makedirs(os.path.dirname(os.path.abspath(args.out_png)), exist_ok=True)
    sheet.quantize(colors=256, method=Image.Quantize.FASTOCTREE).save(args.out_png, optimize=True)

    # 8. numbers for the page
    dx = [int(x0s[i] + tx0 - cx_end) for i in F]
    dy = int(round(args.crop_top + ty0 - cy_end))

    def bbox(k):
        a = crops[F[k]][ty0:ty1, tx0:tx1]
        yy, xx = np.where(body_mask(a[..., :3], a[..., 3] > 0))
        return xx.min(), xx.max(), yy.min(), yy.max()
    bx0, bx1, by0, by1 = bbox(len(F) - 1)
    centre_x, centre_y = -dx[-1], -dy
    stop_k = int(np.argmin([dx[k] + bbox(k)[0] for k in range(len(F))]))   # furthest-left body edge
    stop_left = int(dx[stop_k] + bbox(stop_k)[0])

    # running stride: the shortest lag at which the body silhouette repeats, early in the run
    def sil(k):
        a = crops[F[k]][ty0:ty1, tx0:tx1]
        m = body_mask(a[..., :3], a[..., 3] > 0)
        xs_ = np.where(m.any(0))[0]
        out = np.zeros((h, 80), bool); sub = m[:, xs_.min():xs_.min() + 80]; out[:, :sub.shape[1]] = sub
        return out
    S = [sil(k) for k in range(40)]
    errs = {L: np.mean([np.mean(S[i] != S[i + L]) for i in range(2, 12)]) for L in range(5, 12)}
    stride = min(errs, key=errs.get)

    print(f'wrote {args.out_png}: {len(F)} frames of {w}x{h}, {os.path.getsize(args.out_png) // 1024} KB')
    print('RUN = { w: %d, h: %d, cols: %d, n: %d, dy: %d, bodyH: %d, feet: %d, stopLeft: %d, '
          'runEnd: %d, loopStart: 2, loopLen: %d }' % (w, h, cols, len(F), dy, by1 - by0,
                                                       by1 - centre_y, stop_left, stop_k, stride))
    print('RUN_DX = ' + json.dumps(dx).replace(' ', ''))
    print('(runEnd is the frame where the body reaches furthest left; the page uses the next frame,\n'
          ' runEnd 112 - either works. stopLeft is not used by the page any more: the runner now\n'
          ' stops in front of the middle of the skin)')


if __name__ == '__main__':
    main()
