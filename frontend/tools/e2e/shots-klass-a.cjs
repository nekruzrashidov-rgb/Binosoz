// Screenshots of KLASS_REMONT_RAQAM PR А for docs/screens/klass-a/ (not a test): the code in the catalog card and a closed
// apartment grey on the floor plan, the code column and the search in the CRM, /verify by the code. 1440 and 375, ru and tg.
// node shots-klass-a.cjs [http://localhost:5520] — needs tools/serve-web.mjs; the API is mocked.
const { chromium } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const { mockCatalog } = require('./tests/catalog-mock');
const { mockRest, fakeHub } = require('./tests/tour-helpers');
const { crm } = require('./tests/hold-mock');
const OUT = path.resolve(__dirname, '../../../docs/screens/klass-a'), BASE = process.argv[2] || 'http://localhost:5520';
const B = 'b0000000-0000-4000-8000-000000000004', ROOMS = [1, 2, 3, 4], AREA = [42.5, 68, 92, 118.5];
const units = [1, 2].flatMap((floor) => ROOMS.map((rooms, k) => {
  const closed = floor === 2 && k === 0;
  return { id: `c${floor}${k}-0000-4000-8000-000000000000`, floorId: 'f' + floor, buildingId: B, number: floor * 100 + k + 1, rooms, area: AREA[k], pricePerM2: closed ? 0 : 6500,
    price: closed ? 0 : Math.round(AREA[k] * 6500), currency: 'TJS', status: closed ? 'Sold' : 'Free', isClosed: closed, planSlot: k, code: `RT-0${floor}-0${k + 1}` };
}));
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({ executablePath: process.env.PW_CHROMIUM_PATH || undefined });
  for (const lang of ['ru', 'tg']) {
    for (const [w, h] of [[1440, 900], [375, 812]]) {
      const phone = w < 500;
      const fresh = async () => { const ctx = await browser.newContext({ viewport: { width: w, height: h }, locale: 'ru-RU', isMobile: phone, hasTouch: phone, serviceWorkers: 'block' }); return { ctx, page: await ctx.newPage() }; };
      const shot = async (page, name) => { await page.waitForTimeout(700); await page.screenshot({ path: path.join(OUT, `${name}-${lang}-${w}.jpg`), type: 'jpeg', quality: 80 }); };
      const go = (page, url) => page.goto(BASE + url, { waitUntil: 'domcontentloaded' });

      let { ctx, page } = await fresh();
      await fakeHub(page); await mockCatalog(page); await mockRest(page);
      await page.route('**/api/v1/buildings/*/units**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ items: units, page: 1, pageSize: 1000, totalCount: units.length }) }));
      await go(page, `/apartments?lang=${lang}`);
      const unit = (n) => page.locator('.nr-unit').filter({ hasText: String(n) }).first();
      await unit(203).waitFor({ timeout: 30000 });
      await unit(203).click();
      await page.locator('.nr-detail').first().scrollIntoViewIfNeeded();
      await shot(page, 'catalog-code');
      await ctx.close();

      ({ ctx, page } = await fresh());
      await crm(page, 'Owner', lang);
      await go(page, `/crm?lang=${lang}#objects`);
      await page.locator('.obj-card').first().click();
      await page.locator('input[name="q"]').first().waitFor({ timeout: 15000 });
      await page.locator('input[name="q"]').first().fill('RT-A-03');
      await shot(page, 'crm-code-search');
      await ctx.close();

      ({ ctx, page } = await fresh());
      await mockRest(page);
      await page.route('**/api/v1/public/*/apartments/verify**', (r) => r.fulfill({ status: 200, contentType: 'application/json',
        body: JSON.stringify({ unit: 'A-61', status: 'Sold', contractValid: true, contractDate: '2026-11-20', organization: 'ООО «Тест Строй»', code: 'RT-A-12-05' }) }));
      await go(page, `/verify?lang=${lang}`);
      await page.locator('#verify-unit').fill('RT-A-12-05');
      await page.locator('#verify-unit').press('Enter');
      await page.locator('.verify-result article').waitFor({ timeout: 10000 });
      await shot(page, 'verify-code');
      await ctx.close();
    }
  }
  await browser.close();
})().catch((e) => { console.error(String(e).slice(0, 600)); process.exit(1); });
