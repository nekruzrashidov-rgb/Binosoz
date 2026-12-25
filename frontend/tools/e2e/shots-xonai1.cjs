// Screenshots of XONAI_MAN PR 1 «Блок проданных» for docs/screens/xonai-1/ (not a test): the catalog after a live «sold»,
// the CRM deal with the hold (manager) and «Сменить квартиру» (owner), /verify by the apartment number. Desktop 1440 and
// phone 375, ru and tg. node shots-xonai1.cjs [http://localhost:5510] — needs tools/serve-web.mjs; the API is mocked.
const { chromium } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const { mockCatalog } = require('./tests/catalog-mock');
const { mockRest, fakeHub, push } = require('./tests/tour-helpers');
const { crm } = require('./tests/hold-mock');
const OUT = path.resolve(__dirname, '../../../docs/screens/xonai-1'), BASE = process.argv[2] || 'http://localhost:5510';
const B = 'b0000000-0000-4000-8000-000000000004';
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({ executablePath: process.env.PW_CHROMIUM_PATH || undefined });
  for (const lang of ['ru', 'tg']) {
    for (const [w, h] of [[1440, 900], [375, 812]]) {
      const phone = w < 500;
      const fresh = async () => { const ctx = await browser.newContext({ viewport: { width: w, height: h }, locale: 'ru-RU', isMobile: phone, hasTouch: phone, serviceWorkers: 'block' }); return { ctx, page: await ctx.newPage() }; };
      const shot = async (page, name) => { await page.waitForTimeout(700); await page.screenshot({ path: path.join(OUT, `${name}-${lang}-${w}.jpg`), type: 'jpeg', quality: 80 }); };

      // the catalog: 201 booked, then sold — in its place, without a price
      let { ctx, page } = await fresh();
      await fakeHub(page); await mockCatalog(page); await mockRest(page);
      await page.goto(`${BASE}/apartments?lang=${lang}`, { waitUntil: 'domcontentloaded' });
      const unit = page.locator('.nr-unit').filter({ hasText: '201' }).first();
      await unit.waitFor({ timeout: 30000 });
      await page.waitForFunction(() => Array.isArray(window.__watched), null, { timeout: 15000 });
      await unit.click();
      await push(page, { apartmentId: 'c20-0000-4000-8000-000000000000', buildingId: B, floorNumber: 2, number: 201, status: 'Sold', price: null, currency: 'TJS' });
      await page.locator('.nr-detail').first().scrollIntoViewIfNeeded();
      await shot(page, 'catalog-sold');
      await ctx.close();

      // the CRM: a manager sees why he cannot release the deal and asks for a change; the owner changes the apartment
      for (const role of ['Manager', 'Owner']) {
        ({ ctx, page } = await fresh());
        await crm(page, role, lang);
        await page.goto(`${BASE}/crm?lang=${lang}#deals`, { waitUntil: 'domcontentloaded' });
        await page.locator('table tbody tr').filter({ hasText: 'Покупатель Тестов' }).first().click();
        await page.locator('.apt-change').waitFor({ timeout: 15000 });
        await page.locator('.apt-change').scrollIntoViewIfNeeded();
        await shot(page, role === 'Owner' ? 'crm-owner-card' : 'crm-manager-hold');
        await page.locator('.apt-change button').first().click();
        await page.locator('#aptchange select[name="apartment"]').waitFor();
        await page.waitForFunction(() => !document.querySelector('#aptchange select[name="apartment"]').disabled, null, { timeout: 10000 });
        await page.locator('#aptchange select[name="apartment"]').selectOption('a2');
        await page.locator('#aptchange input[name="reason"]').fill(lang === 'tg' ? 'Харидор фикрашро иваз кард' : 'Покупатель передумал');
        await shot(page, role === 'Owner' ? 'crm-owner-change' : 'crm-manager-request');
        await ctx.close();
      }

      // /verify by the number
      ({ ctx, page } = await fresh());
      await mockRest(page);
      await page.route('**/api/v1/public/*/apartments/verify**', (r) => r.fulfill({ status: 200, contentType: 'application/json',
        body: JSON.stringify({ unit: 'A-61', status: 'Sold', contractValid: true, contractDate: '2026-11-20', organization: 'ООО «Тест Строй»' }) }));
      await page.goto(`${BASE}/verify?lang=${lang}`, { waitUntil: 'domcontentloaded' });
      await page.locator('#verify-unit').fill('A-61');
      await page.locator('#verify-unit').press('Enter');
      await page.locator('.verify-result article').waitFor({ timeout: 10000 });
      await shot(page, 'verify-apartment');
      await ctx.close();
    }
  }
  await browser.close();
})().catch((e) => { console.error(String(e).slice(0, 600)); process.exit(1); });
