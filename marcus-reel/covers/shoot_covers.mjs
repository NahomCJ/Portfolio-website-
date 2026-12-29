import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)('playwright');
const dir = process.argv[2];
const b = await chromium.launch();
for (const [id, w, h, out, dpr] of [['li', 1920, 1080, 'linkedin-thumbnail-1920x1080.png', 1], ['ig', 1080, 1920, 'instagram-cover-1080x1920.png', 1]]) {
  const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: dpr });
  await p.goto('file://' + dir + '/cover.html');
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(300);
  await p.locator('#' + id).screenshot({ path: dir + '/' + out });
}
await b.close();
