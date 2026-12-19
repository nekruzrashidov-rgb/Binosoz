// Screenshots for docs/screens/rich-tower-zinda/ (PROMPT_3D_ZINDA, PR А; not a test): the API runs locally with the tour data
// filled by --fill-tour-defaults (BASE, default http://localhost:5210). node shots-zinda.cjs
const { chromium } = require('@playwright/test');
const path = require('path');
const fs = require('fs');
const OUT = path.resolve(__dirname, '../../../docs/screens/rich-tower-zinda');
const BASE = process.env.BASE || 'http://localhost:5210';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({ executablePath: process.env.PW_CHROMIUM_PATH || undefined });
  for (const [w, h] of [[1440, 900], [375, 812]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, locale: 'ru-RU', isMobile: w < 500, hasTouch: w < 500, bypassCSP: true });
    const page = await ctx.newPage();
    const shot = (n) => page.screenshot({ path: path.join(OUT, `${n}-${w}.png`) });
    await page.goto(BASE + '/tour.html');
    await page.waitForFunction(() => window.RT && RT.started && !RT.data.pending, null, { timeout: 60000 });
    await sleep(2500);
    await shot('overview-compass');
    // the view from above: the ramps into the parking on the API side, the sides of the world on the ground
    await page.locator('#views button').nth(3).click().catch(() => {}); await sleep(3000);
    await shot('top-ramps');
    await page.evaluate(() => RT.select(2, 12, 1)); await sleep(2500);
    await shot('card-windows');
    await page.locator('#winView').click(); await sleep(2500);
    await shot('window-view');
    await page.locator('#winBack').click(); await sleep(800);
    await page.evaluate(() => RT.select(2, 12, 1)); await sleep(800);
    await page.locator('#lobbyAlt').click(); await sleep(2500);
    await shot('lobby-lifts-stairs');
    await page.locator('#locations button', { hasText: 'Этаж' }).click(); await sleep(2500);
    await shot('corridor');
    await ctx.close();
  }
  await browser.close();
  console.log('saved to ' + OUT);
})().catch((e) => { console.error(e); process.exit(1); });
