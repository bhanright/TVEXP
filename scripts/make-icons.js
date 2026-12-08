// Renders the app icons (icon.png 80x80, largeIcon.png 130x130) from an SVG.
// Usage: node scripts/make-icons.js   (needs Playwright with Chromium)
const path = require('path');
const { chromium } = require('playwright');

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
  <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#6ec1ff"/><stop offset="1" stop-color="#8f5bff"/></linearGradient></defs>
  <rect width="100" height="100" rx="22" fill="url(#g)"/>
  <path d="M0 82 Q 30 66 60 78 T 100 74 V100 H0 Z" fill="#6cc44f"/>
  <path d="M22 50 L50 26 L78 50 V78 H22 Z" fill="#fff"/>
  <path d="M44 78 V62 a6 6 0 0 1 12 0 V78 Z" fill="#ff5d8f"/>
  <path d="M50 33 l3.5 7.2 8 1.1 -5.8 5.6 1.4 7.9 -7.1-3.8 -7.1 3.8 1.4-7.9 -5.8-5.6 8-1.1 Z" fill="#ffd84d"/>
</svg>`;

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  for (const [file, size] of [['icon.png', 80], ['largeIcon.png', 130]]) {
    await page.setViewportSize({ width: size, height: size });
    await page.setContent(`<html><body style="margin:0;background:transparent">
      <div style="width:${size}px;height:${size}px">${svg.replace('<svg ', `<svg width="${size}" height="${size}" `)}</div></body></html>`);
    await page.screenshot({ path: path.join(__dirname, '..', 'kids-home', file), omitBackground: true });
  }
  await browser.close();
  console.log('icons written');
})();
