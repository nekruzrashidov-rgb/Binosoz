// Screenshots of XONAI_MAN PR 3 «Отделка» for docs/screens/otdelka/ (not a test): the finish switcher of the apartment card,
// the CRM «Дом → Отделка» and the deal's finish, the 3D apartment inside in each look (shell, rough, white box, turnkey).
// node shots-otdelka.cjs [http://localhost:5520] — needs tools/serve-web.mjs; the API is mocked.
const { chromium } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const { mockCatalog } = require('./tests/catalog-mock');
const { mockComplex } = require('./tests/complex-mock');
const { mockRest, fakeHub } = require('./tests/tour-helpers');
const { crm } = require('./tests/hold-mock');
const OUT = path.resolve(__dirname, '../../../docs/screens/otdelka'), BASE = process.argv[2] || 'http://localhost:5520';
const B = 'b0000000-0000-4000-8000-000000000004';
const LEVELS = [
  { id: 'f1', buildingId: B, code: 'rough', name: 'Черновая', includes: ['Штукатурка стен', 'Стяжка пола', 'Электрика по проекту'], pricing: 'PerM2', price: 300, currency: 'TJS', readyMonths: 3, visual: 'Rough', imageUrl: null, sortOrder: 1, isActive: true },
  { id: 'f2', buildingId: B, code: 'turnkey', name: 'Под ключ', includes: ['Ламинат', 'Сантехника', 'Двери'], pricing: 'Fixed', price: 90000, currency: 'TJS', readyMonths: 6, visual: 'Turnkey', imageUrl: null, sortOrder: 2, isActive: true },
];
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({ executablePath: process.env.PW_CHROMIUM_PATH || undefined, args: ['--ignore-gpu-blocklist'] });
  for (const lang of ['ru', 'tg']) {
    for (const [w, h] of [[1440, 900], [375, 812]]) {
      const phone = w < 500;
      const fresh = async () => { const ctx = await browser.newContext({ viewport: { width: w, height: h }, locale: 'ru-RU', isMobile: phone, hasTouch: phone, serviceWorkers: 'block' }); return { ctx, page: await ctx.newPage() }; };
      const shot = async (page, name) => { await page.waitForTimeout(700); await page.screenshot({ path: path.join(OUT, `${name}-${lang}-${w}.jpg`), type: 'jpeg', quality: 80 }); };
      const go = (page, url) => page.goto(BASE + url, { waitUntil: 'domcontentloaded' });

      let { ctx, page } = await fresh();
      await fakeHub(page); await mockCatalog(page); await mockRest(page);
      await page.route('**/api/v1/buildings/*/finish-levels', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(LEVELS) }));
      await go(page, `/apartments?lang=${lang}`);
      const unit = page.locator('.nr-unit').filter({ hasText: '203' }).first();
      await unit.waitFor({ timeout: 30000 });
      await unit.click();
      await page.locator('.nr-finish').scrollIntoViewIfNeeded();
      await shot(page, 'card-finish');
      await ctx.close();

      ({ ctx, page } = await fresh());
      const state = await crm(page, 'Owner', lang);
      state.levels.push(Object.assign({ id: 'l1', buildingId: 'bA', nameRu: 'Черновая', nameTg: 'Сиёҳ', nameEn: 'Rough', name: 'Черновая' }, LEVELS[0]),
        Object.assign({ id: 'l2', buildingId: 'bA', nameRu: 'Под ключ', nameTg: 'Тайёр', nameEn: 'Turnkey', name: 'Под ключ' }, LEVELS[1]));
      state.levels.forEach((l) => { l.id = l.id === 'f1' ? 'l1' : l.id === 'f2' ? 'l2' : l.id; l.nameRu = l.code === 'rough' ? 'Черновая' : 'Под ключ'; });
      await go(page, `/crm?lang=${lang}#objects`);
      await page.locator('.obj-card').first().click();
      await page.locator('.obj-tabs button[data-k="finish"]').click();
      await page.locator('table').first().waitFor({ timeout: 15000 });
      await shot(page, 'crm-levels');
      await go(page, `/crm?lang=${lang}#deals`); await page.reload({ waitUntil: 'domcontentloaded' });
      await page.locator('table tbody tr').filter({ hasText: 'Покупатель Тестов' }).first().click();
      await page.locator('.deal-finish select').waitFor({ timeout: 15000 });
      await page.locator('.deal-finish').scrollIntoViewIfNeeded();
      await shot(page, 'crm-deal-finish');
      await ctx.close();

      if (lang === 'ru' && !phone) {
        for (const look of ['shell', 'rough', 'whitebox', 'turnkey']) {
          ({ ctx, page } = await fresh());
          await mockRest(page); await mockComplex(page, { tour: true });
          await page.addInitScript((v) => { window.__look = v; }, look);
          await go(page, '/tour.html');
          await page.waitForFunction(() => window.RT && window.RT.cityReady && window.RT.flat, null, { timeout: 90000 });
          await page.evaluate(() => { window.S.finishVisual = window.__look; window.RT.select(1, 5, 3); document.getElementById('goFlat').click(); });
          await page.waitForTimeout(3500);
          await page.screenshot({ path: path.join(OUT, `flat-${look}.jpg`), type: 'jpeg', quality: 80 });
          await ctx.close();
        }
      }
    }
  }
  await browser.close();
})().catch((e) => { console.error(String(e).slice(0, 600)); process.exit(1); });
