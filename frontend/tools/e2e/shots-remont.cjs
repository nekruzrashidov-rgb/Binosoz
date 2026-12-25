// Screenshots of XONAI_MAN PR 4 «Ремонт на выбор» for docs/screens/remont/ (not a test): the configurator on a real block
// (the 3D apartment of the plan generator with the chosen materials, the estimate), the CRM materials and requests.
// ru and tg, 1440 and 375. node shots-remont.cjs [http://localhost:5520]
const { chromium } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const { mockComplex, BLOCKS, building } = require('./tests/complex-mock');
const { mockRest, fakeHub } = require('./tests/tour-helpers');
const { crm } = require('./tests/hold-mock');
const OUT = path.resolve(__dirname, '../../../docs/screens/remont'), BASE = process.argv[2] || 'http://localhost:5520';
const MAT = [
  { id: 'm1', category: 'WallPaint', name: 'Краска «Слоновая кость»', color: '#efe6d2', unit: 'M2', price: 4.5, currency: 'USD', inStock: true, style: 'Modern', isActive: true },
  { id: 'm2', category: 'WallPaint', name: 'Краска «Графит»', color: '#4a4c52', unit: 'M2', price: 5.2, currency: 'USD', inStock: true, style: 'Dark', isActive: true },
  { id: 'm3', category: 'Floor', name: 'Ламинат «Дуб»', color: '#b98a5a', unit: 'M2', price: 14, currency: 'USD', inStock: true, style: 'Modern', isActive: true },
  { id: 'm4', category: 'Floor', name: 'Паркет «Орех»', color: '#6b4a32', unit: 'M2', price: null, currency: 'USD', inStock: true, style: 'Dark', isActive: true },
  { id: 'm5', category: 'Ceiling', name: 'Натяжной белый', color: '#f7f7f4', unit: 'M2', price: 9, currency: 'USD', inStock: true, style: 'Modern', isActive: true },
  { id: 'm6', category: 'Sockets', name: 'Розетка белая', color: '#ffffff', unit: 'Piece', price: 6, currency: 'USD', inStock: true, style: 'Modern', isActive: true },
];
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({ executablePath: process.env.PW_CHROMIUM_PATH || undefined, args: ['--ignore-gpu-blocklist'] });
  const b = BLOCKS.find((x) => x.code === 'A');
  for (const lang of ['ru', 'tg']) {
    for (const [w, h] of [[1440, 900], [375, 812]]) {
      const phone = w < 500;
      const ctx = await browser.newContext({ viewport: { width: w, height: h }, locale: 'ru-RU', isMobile: phone, hasTouch: phone, serviceWorkers: 'block' });
      const page = await ctx.newPage();
      await fakeHub(page); await mockRest(page); await mockComplex(page, { tour: true, free: true, finishLevels: [{ id: 'f1', buildingId: building(b).id, code: 'turnkey', name: lang === 'tg' ? 'Тайёр' : 'Под ключ', includes: [], pricing: 'Fixed', price: 0, currency: 'USD', visual: 'Turnkey', isActive: true }] });
      let rooms = null;
      await page.route('**/api/v1/buildings/*/renovation-materials', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(MAT) }));
      await page.route('**/api/v1/apartments/*/rooms', async (r) => {
        // the areas the server would give: from the plan generator on the page (the same code)
        rooms = rooms || await page.evaluate(() => ({ rooms: [{ key: 'living', floor: 21.4, walls: 33.6, ceiling: 21.4, windows: 2, doors: 1 }, { key: 'kitchen', floor: 10.2, walls: 22.1, ceiling: 10.2, windows: 1, doors: 1 }, { key: 'bedroom', floor: 14.8, walls: 27.3, ceiling: 14.8, windows: 1, doors: 1 }, { key: 'bath', floor: 4.6, walls: 17.9, ceiling: 4.6, windows: 0, doors: 1 }, { key: 'hall', floor: 8.1, walls: 19.4, ceiling: 8.1, windows: 0, doors: 4 }], ceilingHeight: 2.7, heightEstimated: true }));
        r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(rooms) });
      });
      await page.route('**/api/v1/apartments/*/renovation/estimate', (r) => {
        const sel = JSON.parse(r.request().postData()).selections;
        const R = rooms.rooms;
        const lines = sel.map((s) => { const m = MAT.find((x) => x.id === s.materialId), rr = R.find((x) => x.key === s.room);
          const q = { WallPaint: rr.walls, Floor: rr.floor, Ceiling: rr.ceiling }[s.category] ?? (s.quantity || 1);
          return { room: s.room, category: s.category, materialId: m.id, material: m.name, unit: m.unit, quantity: q, price: m.price, sum: m.price == null ? null : Math.round(q * m.price * 100) / 100, currency: 'USD' }; });
        const p = lines.filter((l) => l.sum != null);
        r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ lines, totals: p.length ? [{ currency: 'USD', sum: Math.round(p.reduce((a, l) => a + l.sum, 0) * 100) / 100 }] : [], hasOnRequest: lines.some((l) => l.sum == null), ceilingHeight: 2.7, heightEstimated: true }) });
      });
      await page.goto(`${BASE}/apartments?lang=${lang}&building=${building(b).id}&floor=5&unit=${b.start ? 17 : 17}`, { waitUntil: 'domcontentloaded' });
      await page.locator('.nr-detail').first().waitFor({ timeout: 60000 });
      await page.locator('.rr-open').first().click();
      await page.locator('.rr').waitFor({ timeout: 20000 });
      if (phone) await page.locator('.rr-view button').click().catch(() => {});
      await page.locator('.rr-styles button').first().click();
      await page.waitForTimeout(3000);
      await page.screenshot({ path: path.join(OUT, `configurator-${lang}-${w}.jpg`), type: 'jpeg', quality: 80 });
      await ctx.close();
      const c2 = await browser.newContext({ viewport: { width: w, height: h }, locale: 'ru-RU', isMobile: phone, hasTouch: phone, serviceWorkers: 'block' });
      const p2 = await c2.newPage();
      await crm(p2, 'Owner', lang);
      await p2.route('**/api/v1/renovation-requests**', (r) => r.fulfill({ status: 200, contentType: 'application/json',
        body: JSON.stringify([{ id: 'v1', dealId: 'd1', customerName: 'Покупатель Тестов', unit: 'A-17', name: lang === 'tg' ? 'Равшан' : 'Светлый', totals: [{ currency: 'USD', sum: 1184.5 }], hasOnRequest: false, status: 'Sent', sentAt: '2026-12-23T08:00:00Z' }]) }));
      await p2.goto(`${BASE}/crm?lang=${lang}#deals`, { waitUntil: 'domcontentloaded' });
      await p2.locator('.toolbar button').filter({ hasText: lang === 'tg' ? 'Дархостҳои таъмир' : 'Заявки на ремонт' }).click();
      await p2.waitForTimeout(800);
      await p2.screenshot({ path: path.join(OUT, `crm-requests-${lang}-${w}.jpg`), type: 'jpeg', quality: 80 });
      await c2.close();
    }
  }
  await browser.close();
})().catch((e) => { console.error(String(e).slice(0, 800)); process.exit(1); });
