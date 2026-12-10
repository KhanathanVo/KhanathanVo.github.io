/* Make the link-preview card (images/siteImages/socialPreview.png, 1200x630) that iMessage, Discord,
   LinkedIn etc. show when someone shares a link to the site (set by og_image in _config.yml).

     node scripts/make-social-preview.js        (from the repo root; needs Playwright + Chromium)

   Lays out the site's own colours and heading font (Space Grotesk) with the POBS CAD render, then
   screenshots it. Change the text or image below and run it again. The PNG has no metadata (a plain
   browser screenshot). Built from the CAD render as is: no AI. */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const asData = (p, type) => `data:${type};base64,${fs.readFileSync(path.join(root, p)).toString('base64')}`;

const NAME = 'Khanathan Vo';
const LINE1 = 'Mechanical Engineering · Texas A&amp;M';
const LINE2 = 'Robotics · Mechanical design · CAD';
const DOMAIN = 'khanathanvo.github.io';
const IMAGE = 'images/portfolioImages/pobs/cadRender/cadRender.png';

const html = `<!doctype html><html><head><style>
@font-face { font-family: SG; font-weight: 700; src: url(${asData('assets/fonts/spaceGrotesk/space-grotesk-latin-700-normal.woff2', 'font/woff2')}); }
@font-face { font-family: SG; font-weight: 500; src: url(${asData('assets/fonts/spaceGrotesk/space-grotesk-latin-500-normal.woff2', 'font/woff2')}); }
html, body { margin: 0; }
.card { width: 1200px; height: 630px; box-sizing: border-box; position: relative; overflow: hidden;
  background: #d4fffc; font-family: SG, sans-serif; color: #2f3437;
  background-image: linear-gradient(#c3ebe8 1px, transparent 1px), linear-gradient(90deg, #c3ebe8 1px, transparent 1px);
  background-size: 40px 40px; }
.text { position: absolute; left: 70px; top: 0; bottom: 0; width: 560px; display: flex; flex-direction: column; justify-content: center; }
.bar { width: 90px; height: 8px; background: #0f7c87; border-radius: 4px; margin-bottom: 28px; }
h1 { font-size: 84px; font-weight: 700; line-height: 1; margin: 0 0 26px; letter-spacing: -1px; }
p { font-size: 30px; font-weight: 500; margin: 0 0 12px; color: #3f4a4d; }
.domain { margin-top: 34px; align-self: flex-start; font-size: 26px; font-weight: 700; color: #fff;
  background: #0f7c87; padding: 10px 22px; border-radius: 30px; }
img { position: absolute; right: -40px; top: 50%; transform: translateY(-50%); width: 640px; }
</style></head><body><div class="card">
  <div class="text"><div class="bar"></div><h1>${NAME}</h1><p>${LINE1}</p><p>${LINE2}</p><div class="domain">${DOMAIN}</div></div>
  <img src="${asData(IMAGE, 'image/png')}">
</div></body></html>`;

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.setContent(html);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: path.join(root, 'images/siteImages/socialPreview.png') });
  await browser.close();
  console.log('images/siteImages/socialPreview.png');
})();
