/* Record a smooth 60 fps video of the click animation (run, punch, death, page load) on a
   project list image, from a locally served build of the site, to check how it looks.

     node scripts/minecraftAnimations/record-click-preview.js http://localhost:8765/side-projects/ out.mp4
     node scripts/minecraftAnimations/record-click-preview.js http://localhost:8765/side-projects/ phone.mp4 --phone
     node scripts/minecraftAnimations/record-click-preview.js http://localhost:8765/portfolio/ pobs.mp4 --image 1

   By default it clicks the Gaming History skin. --image N clicks the N-th CAD image (glow-stack)
   on the page instead, counting from 1 (Print In-Place has two).

   Serve the built site first (see the khanathan-portfolio-website skill: production build, then
   `python3 -m http.server 8765` in the build folder). Needs Playwright and ffmpeg.

   Why not Playwright's own video recording: it records at 25 fps and drops frames on a slow
   machine, which makes smooth motion look jerky. This instead pauses the page's clock, moves it
   forward exactly 1/60 s, takes a screenshot, and repeats, so every frame is exact. Web
   animations are paused too and moved to the same time. Stops when the project page starts
   loading, and prints how long that took. */
const { chromium, devices } = require('playwright');
const fs = require('fs'), os = require('os'), path = require('path'), { execFileSync } = require('child_process');

(async () => {
  const [url, out] = process.argv.slice(2);
  const phone = process.argv.includes('--phone');
  const scroll = process.argv.includes('--scroll');   /* check the runner stays on the image while scrolling */
  const nth = process.argv.indexOf('--image') > 0 ? +process.argv[process.argv.indexOf('--image') + 1] : 0;
  if (!url || !out) { console.log('usage: record-click-preview.js <list url> <out.mp4> [--phone] [--image N] [--scroll]'); process.exit(1); }
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'clickpreview-'));
  const browser = await chromium.launch();
  const ctx = await browser.newContext(phone ? { ...devices['iPhone 13'], viewport: { width: 390, height: 664 } }
                                             : { viewport: { width: 1280, height: 800 } });
  const page = await ctx.newPage();
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  /* fonts/scripts from CDNs may be unreachable when testing offline */
  await page.route(/cdn|jsdelivr|googleapis|cdnjs/, r => r.abort());
  await page.clock.install();
  await page.addInitScript(() => {          /* pause every web animation; we set its time each frame */
    const animate = Element.prototype.animate; window.__anims = [];
    Element.prototype.animate = function (k, o) {
      const a = animate.call(this, k, o); a.pause(); a.__t0 = performance.now(); window.__anims.push(a); return a;
    };
  });
  await page.goto(url);
  await page.addStyleTag({ content: '.page__footer{display:none}' });
  await page.clock.runFor(1500);
  const stack = nth ? page.locator('.archive__item .glow-stack').nth(nth - 1) : page.locator('.archive__item .mc-stack');
  if (nth) await stack.evaluate(st => st.scrollIntoView({ block: 'center', behavior: 'instant' }));   /* clear of the top menu */
  else { await stack.scrollIntoViewIfNeeded(); await page.evaluate(() => window.scrollBy(0, 140)); }
  const startPath = await page.evaluate('location.pathname');
  await page.clock.runFor(300);
  await page.clock.pauseAt((await page.evaluate('Date.now()')) + 50);   /* time only moves when stepped */
  const box = await stack.boundingBox();
  let at = [box.x + box.width / 2, box.y + box.height * 0.72];             /* on the skin's legs */
  if (nth) at = await stack.evaluate(st => {    /* the solid point of the model nearest its centre */
    const img = st.querySelector('.glow-target'), c = document.createElement('canvas');
    const w = c.width = img.naturalWidth, h = c.height = img.naturalHeight, x = c.getContext('2d');
    x.drawImage(img, 0, 0); const d = x.getImageData(0, 0, w, h).data; let best = null, bd = 1e18;
    const solid = (i, y) => { for (let dy = -8; dy <= 8; dy += 4) for (let dx = -8; dx <= 8; dx += 4)
      if (!(d[((y + dy) * w + i + dx) * 4 + 3] > 200)) return false; return true; };   /* not on a thin edge */
    for (let y = 8; y < h - 8; y += 4) for (let i = 8; i < w - 8; i += 4) if (solid(i, y)) {
      const q = (i - w / 2) ** 2 + (y - h / 2) ** 2; if (q < bd) { bd = q; best = [i, y]; } }
    const r = img.getBoundingClientRect();
    return [r.left + best[0] / w * r.width, r.top + best[1] / h * r.height];
  });
  await page.mouse.click(at[0], at[1]);
  let i = 0;
  for (; i < 60 * 8; i++) {
    try {
      await page.evaluate(() => {
        const now = performance.now();
        window.__anims.forEach(a => { a.currentTime = Math.min(now - a.__t0, a.effect.getTiming().duration); });
      });
      if (scroll && i >= 30 && i < 90) await page.evaluate(() => window.scrollBy(0, -3));   /* --scroll: scroll up 180 px during the run and death */
      await page.screenshot({ path: path.join(dir, String(i).padStart(4, '0') + '.png') });
      await page.clock.runFor(1000 / 60);
      if (await page.evaluate('location.pathname') !== startPath) break;
    } catch (e) { break; }                  /* the page navigated away */
  }
  await browser.close();
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', '60', '-i', path.join(dir, '%04d.png'),
    '-vf', phone ? 'scale=390:-2' : 'scale=trunc(iw/2)*2:trunc(ih/2)*2',
    '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-movflags', '+faststart', out]);
  fs.rmSync(dir, { recursive: true, force: true });
  console.log(`wrote ${out}: ${i} frames, project page opened ${(i / 60).toFixed(2)} s after the click; errors: ${errors.length ? errors.join('; ') : 'none'}`);
})();
