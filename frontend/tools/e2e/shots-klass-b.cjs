// Screenshots of KLASS_REMONT_RAQAM PR Б «Классы» for docs/screens/klass-b/ (not a test): the site's class badges, filter and
// comparison; the CRM «Классы» window and «Описание классов». 1440 and 375, ru and tg. node shots-klass-b.cjs [base]
const { chromium } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const { mockCatalog } = require('./tests/catalog-mock');
const { mockRest, fakeHub } = require('./tests/tour-helpers');
const { crm } = require('./tests/hold-mock');
const OUT = path.resolve(__dirname, '../../../docs/screens/klass-b'), BASE = process.argv[2] || 'http://localhost:5520';
const B = 'b0000000-0000-4000-8000-000000000004', ROOMS = [1, 2, 3, 4], AREA = [42.5, 68, 92, 118.5];
const units = [1, 2].flatMap((floor) => ROOMS.map((rooms, k) => ({ id: `c${floor}${k}-0000-4000-8000-000000000000`, floorId: 'f' + floor, buildingId: B, number: floor * 100 + k + 1,
  rooms, area: AREA[k], pricePerM2: 6500, price: Math.round(AREA[k] * 6500), currency: 'TJS', status: 'Free', planSlot: k, code: `RT-0${floor}-0${k + 1}`, class: floor === 2 ? 'Vip' : 'Comfort' })));
const INFO = { ru: [{ class: 'Comfort', description: 'Потолки 3,0 м\nДва лифта\nОбщий двор' }, { class: 'Vip', description: 'Потолки 3,3 м\nВид на горы\nМесто в паркинге' }],
  tg: [{ class: 'Comfort', description: 'Шифт 3,0 м\nДу лифт\nҲавлии умумӣ' }, { class: 'Vip', description: 'Шифт 3,3 м\nМанзараи кӯҳ\nҶой дар паркинг' }] };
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
      await page.route('**/api/v1/public/*/apartment-classes', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(INFO[lang]) }));
      await go(page, `/apartments?lang=${lang}`);
      await page.locator('.nr-unit-card').first().waitFor({ timeout: 30000 });
      await page.locator('select[name="aptClass"]').scrollIntoViewIfNeeded();
      await shot(page, 'site-classes');
      await page.locator('.nr-class-compare-row button').click();
      await shot(page, 'site-compare');
      await ctx.close();
      ({ ctx, page } = await fresh());
      await crm(page, 'Owner', lang);
      await go(page, `/crm?lang=${lang}#objects`);
      await page.locator('.obj-card').first().click();
      await page.locator('select[name="classFilter"]').waitFor({ timeout: 15000 });
      await page.locator('.toolbar button').filter({ hasText: lang === 'tg' ? 'Синфҳо' : 'Классы' }).click();
      await page.locator('.cls-floors').waitFor();
      await shot(page, 'crm-classes');
      await ctx.close();
      ({ ctx, page } = await fresh());
      await crm(page, 'Owner', lang);
      await go(page, `/crm?lang=${lang}#objects`);
      await page.locator('.toolbar button').filter({ hasText: lang === 'tg' ? 'Тавсифи синфҳо' : 'Описание классов' }).click();
      await page.locator('#clsinfo').waitFor();
      await shot(page, 'crm-describe');
      await ctx.close();
    }
  }
  await browser.close();
})().catch((e) => { console.error(String(e).slice(0, 600)); process.exit(1); });
