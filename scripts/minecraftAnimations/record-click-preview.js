/* Record a smooth 60 fps video of the Gaming History click animation (run, punch, death, page
   load) from a locally served build of the site, to check how it looks.

     node scripts/minecraftAnimations/record-click-preview.js http://localhost:8765/side-projects/ out.mp4
     node scripts/minecraftAnimations/record-click-preview.js http://localhost:8765/side-projects/ phone.mp4 --phone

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
  if (!url || !out) { console.log('usage: record-click-preview.js <side-projects url> <out.mp4> [--phone]'); process.exit(1); }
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
  const stack = page.locator('.archive__item .mc-stack');
  await stack.scrollIntoViewIfNeeded();
  await page.evaluate(() => window.scrollBy(0, 140));
  await page.clock.runFor(300);
  await page.clock.pauseAt((await page.evaluate('Date.now()')) + 50);   /* time only moves when stepped */
  const box = await stack.boundingBox();
  await page.mouse.click(box.x + box.width / 2, box.y + box.height * 0.72);   /* on the skin's legs */
  let i = 0;
  for (; i < 60 * 8; i++) {
    try {
      await page.evaluate(() => {
        const now = performance.now();
        window.__anims.forEach(a => { a.currentTime = Math.min(now - a.__t0, a.effect.getTiming().duration); });
      });
      await page.screenshot({ path: path.join(dir, String(i).padStart(4, '0') + '.png') });
      await page.clock.runFor(1000 / 60);
      if (await page.evaluate('location.pathname.includes("gaming-history")')) break;
    } catch (e) { break; }                  /* the page navigated away */
  }
  await browser.close();
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', '60', '-i', path.join(dir, '%04d.png'),
    '-vf', phone ? 'scale=390:-2' : 'scale=trunc(iw/2)*2:trunc(ih/2)*2',
    '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-movflags', '+faststart', out]);
  fs.rmSync(dir, { recursive: true, force: true });
  console.log(`wrote ${out}: ${i} frames, project page opened ${(i / 60).toFixed(2)} s after the click; errors: ${errors.length ? errors.join('; ') : 'none'}`);
})();
