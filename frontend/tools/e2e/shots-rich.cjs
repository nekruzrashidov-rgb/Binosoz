// Screenshots for docs/screens/rich-tower/ (not a test): node shots-rich.cjs, with serve-web on 5510 (npx playwright test starts it).
// The API is the e2e mock of the three blocks, so the tour shows prices and statuses as with the real catalog.
const { chromium } = require('@playwright/test');
const path = require('path');
const { mockComplex } = require('./tests/complex-mock');
const OUT = path.resolve(__dirname, '../../../docs/screens/rich-tower');
const BASE = process.env.BASE || 'http://localhost:5510';
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.PW_CHROMIUM_PATH || undefined, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  for (const [w, h] of [[1440, 900], [375, 812]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, locale: 'ru-RU', isMobile: w < 500, hasTouch: w < 500 });
    const page = await ctx.newPage();
    await mockComplex(page);
    await page.route('**/health/live', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{}' }));
    await page.goto(BASE + '/'); await page.waitForLoadState('networkidle'); await page.waitForTimeout(1500);
    await page.locator('.rt-scenes button').nth(1).click(); await page.waitForTimeout(1200);
    await page.screenshot({ path: path.join(OUT, `home-day-${w}.png`) });
    await page.locator('.rt-scenes button').nth(2).click(); await page.waitForTimeout(1200);
    await page.screenshot({ path: path.join(OUT, `home-night-${w}.png`) });
    await page.goto(BASE + '/tour.html');
    await page.waitForFunction(() => window.RT && RT.started && !RT.data.pending, null, { timeout: 60000 });
    await page.waitForTimeout(2500);
    await page.screenshot({ path: path.join(OUT, `tour-overview-${w}.png`) });
    await page.evaluate(() => RT.select(1, 12, 2)); await page.waitForTimeout(2500);
    await page.screenshot({ path: path.join(OUT, `tour-apartment-${w}.png`) });
    await page.keyboard.press('Escape');
    await page.locator('#times button[data-hour=night]').click(); await page.waitForTimeout(4000);
    await page.screenshot({ path: path.join(OUT, `tour-night-${w}.png`) });
    await ctx.close();
  }
  await browser.close();
  console.log('saved to ' + OUT);
})().catch((e) => { console.error(e); process.exit(1); });
