// Screenshots of KLASS_REMONT_RAQAM PR В for docs/screens/klass-v/ (not a test): the buyer's «Мой ремонт» at «Приёмка»,
// the CRM «Ремонт» order window, /company with the developer's data. ru and tg, 1440 and 375. node shots-klass-v.cjs [base]
const { chromium } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const { crm } = require('./tests/hold-mock');
const { mockCatalog } = require('./tests/catalog-mock');
const OUT = path.resolve(__dirname, '../../../docs/screens/klass-v'), BASE = process.argv[2] || 'http://localhost:5520';
// A plain grey tile instead of a photo: the screenshots show the layout, not someone's renovation.
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mN4+vTpfwAIMgN/kXGy2wAAAABJRU5ErkJggg==', 'base64');
const BUYER = { id: 'u2', email: 'buyer@example.test', fullName: 'Каримов Фаррух', roles: ['Customer'], role: 'Customer' };
const order = (stage, staff) => ({ id: 'o1', dealId: 'd1', apartmentId: 'a1', unit: 'A-45', apartmentCode: 'RT-A-07-03', customerName: staff ? 'Каримов Фаррух' : null, variantName: 'Светлый', stage,
  stageChangedAt: '2026-12-20T08:00:00Z', dueDate: '2027-02-01', total: 3184.6, currency: 'USD',
  lines: [{ room: 'living', category: 'WallPaint', materialId: 'm1', material: 'Краска «Слоновая кость»', unit: 'M2', quantity: 33.6, price: 4.5, sum: 151.2, currency: 'USD' },
    { room: 'living', category: 'Floor', materialId: 'm3', material: 'Ламинат «Дуб»', unit: 'M2', quantity: 21.4, price: 14, sum: 299.6, currency: 'USD' },
    { room: 'kitchen', category: 'KitchenSplash', materialId: 'm7', material: 'Плитка «Белый кабанчик»', unit: 'M2', quantity: 3.2, price: 22, sum: 70.4, currency: 'USD' }],
  workers: staff ? [{ id: 'w1', fullName: 'Усто Шариф', specialty: 'Отделочник' }] : [],
  photos: [{ id: 'p1', stage: 'Measure', takenOn: '2026-12-18', caption: null, url: (staff ? '/api/v1/renovation-orders' : '/api/v1/cabinet/renovation-orders') + '/o1/photos/p1' },
    { id: 'p2', stage: 'Rough', takenOn: '2026-12-21', caption: null, url: (staff ? '/api/v1/renovation-orders' : '/api/v1/cabinet/renovation-orders') + '/o1/photos/p2' }],
  createdAt: '2026-12-15T08:00:00Z', acceptedAt: null, acceptanceDocumentId: null });
const COMPANY = { name: 'Rich Tower', about: 'Строим жильё в Душанбе по проектам, согласованным с городом.\n\nКаждый дом — на платформе: цены, ход стройки и документы покупатель видит онлайн.', foundedYear: 2012,
  stats: { completedBuildings: 2, completedApartments: 340, underConstruction: 3 },
  projects: [{ id: 'p1', name: 'ЖК Навбахор', address: 'ул. Рудаки, 10', year: 2019, apartmentsCount: 180, status: 'Completed', photoUrl: null, onPlatform: false, buildingId: null },
    { id: 'p2', name: 'ЖК Сомон', address: 'ул. Айни, 48', year: 2022, apartmentsCount: 160, status: 'Completed', photoUrl: null, onPlatform: false, buildingId: null },
    { id: null, name: 'Rich Tower — Блок A', address: 'пр. Сомони', year: null, apartmentsCount: 120, status: 'UnderConstruction', photoUrl: null, onPlatform: true, buildingId: 'b1' }] };
const json = (route, b) => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(b) });

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({ executablePath: process.env.PW_CHROMIUM_PATH || undefined });
  for (const lang of ['ru', 'tg']) {
    for (const [w, hgt] of [[1440, 900], [375, 812]]) {
      const phone = w < 500;
      const opts = { viewport: { width: w, height: hgt }, locale: 'ru-RU', isMobile: phone, hasTouch: phone, serviceWorkers: 'block' };
      // 1. the cabinet
      let ctx = await browser.newContext(opts), page = await ctx.newPage();
      await page.route('**/api/v1/**', (route) => {
        const p = new URL(route.request().url()).pathname.replace(/^\/api\/v1/, '');
        if (p === '/auth/me') return json(route, BUYER);
        if (p === '/cabinet/overview') return json(route, { hasDeals: true, customerName: BUYER.fullName, deals: [{ dealId: 'd1', buildingId: 'b1', buildingName: 'Rich Tower', blockCode: 'A', apartmentNumber: 45, rooms: 2, area: 65.4, floor: 7, stage: 'Payment', finalPrice: 120500, currency: 'USD', paid: 60000, remaining: 60500, paidPercent: 50, apartmentId: 'a1' }], contacts: {} });
        if (p === '/cabinet/renovation-orders') return json(route, [order('Acceptance')]);
        if (/\/photos\/p\d$/.test(p)) return route.fulfill({ status: 200, contentType: 'image/png', body: PNG });
        if (p.startsWith('/notifications')) return json(route, { unreadCount: 0, items: [], count: 0 });
        return json(route, /count|summary|stats|status|brand|settings|profile/.test(p) ? {} : []);
      });
      await page.addInitScript(([u, l]) => {
        const p = btoa(JSON.stringify({ exp: Math.floor(Date.now() / 1000) + 900 })).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
        localStorage.setItem('sitora.auth', JSON.stringify({ accessToken: 'h.' + p + '.s', refreshToken: 'r1', user: Object.assign({ name: u.fullName }, u) }));
        localStorage.setItem('sitora.lang', l);
      }, [BUYER, lang]);
      await page.goto(`${BASE}/cabinet?lang=${lang}`, { waitUntil: 'domcontentloaded' });
      const box = page.locator('.rr-order');
      await box.waitFor({ timeout: 30000 });
      await page.waitForTimeout(800);
      await box.scrollIntoViewIfNeeded();
      await page.screenshot({ path: path.join(OUT, `cabinet-${lang}-${w}.jpg`), type: 'jpeg', quality: 80 });
      await ctx.close();
      // 2. the CRM order window
      ctx = await browser.newContext(opts); page = await ctx.newPage();
      await crm(page, 'Owner', lang);
      await page.route('**/api/v1/renovation-orders**', (route) => {
        const p = new URL(route.request().url()).pathname.replace(/^\/api\/v1/, '');
        if (p === '/renovation-orders') return json(route, [order('Rough', true)]);
        if (p === '/renovation-orders/o1') return json(route, order('Rough', true));
        if (p === '/renovation-orders/o1/workers') return json(route, [{ id: 'w1', fullName: 'Усто Шариф', specialty: 'Отделочник' }, { id: 'w2', fullName: 'Усто Бахтиёр', specialty: 'Плиточник' }]);
        if (/\/photos\/p\d$/.test(p)) return route.fulfill({ status: 200, contentType: 'image/png', body: PNG });
        return json(route, []);
      });
      await page.goto(`${BASE}/crm?lang=${lang}#workers`, { waitUntil: 'domcontentloaded' });
      await page.locator('main .seg button[data-k="rep"]').click();
      await page.locator('main table').waitFor({ timeout: 30000 });
      await page.locator('main table button').first().click();
      await page.getByRole('dialog').locator('.rr-photos img').first().waitFor({ timeout: 10000 }).catch(() => {});
      await page.waitForTimeout(600);
      await page.screenshot({ path: path.join(OUT, `crm-order-${lang}-${w}.jpg`), type: 'jpeg', quality: 80 });
      await ctx.close();
      // 3. /company
      ctx = await browser.newContext(opts); page = await ctx.newPage();
      await mockCatalog(page);
      await page.route('**/api/v1/public/*/company', (route) => json(route, COMPANY));
      await page.goto(`${BASE}/company?lang=${lang}`, { waitUntil: 'domcontentloaded' });
      await page.locator('.co-stats').waitFor({ timeout: 30000 });
      await page.evaluate(() => document.querySelectorAll('.reveal').forEach((x) => x.classList.add('in')));
      await page.waitForTimeout(500);
      await page.screenshot({ path: path.join(OUT, `company-${lang}-${w}.jpg`), type: 'jpeg', quality: 80, fullPage: !phone });
      await ctx.close();
    }
  }
  await browser.close();
})().catch((e) => { console.error(String(e).slice(0, 800)); process.exit(1); });
