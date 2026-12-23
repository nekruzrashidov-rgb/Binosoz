// KLASS_REMONT_RAQAM PR В: after the approval the developer's renovation order. The buyer sees the stage, the photos and at
// «Приёмка» signs the acceptance; the CRM «Ремонт» lists the orders, moves the stage, opens the purchase list; /company shows
// only what the developer entered — without data no numbers at all («no invented claims»). API mocked.
const { test, expect } = require('@playwright/test');
const { crm } = require('./hold-mock');
const { mockCatalog } = require('./catalog-mock');

const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');
const BUYER = { id: 'u2', email: 'buyer@example.test', fullName: 'Каримов Фаррух', roles: ['Customer'], role: 'Customer' };
const order = (stage) => ({ id: 'o1', dealId: 'd1', apartmentId: 'a1', unit: 'A-45', apartmentCode: 'RT-A-07-03', customerName: null, variantName: 'Светлый', stage,
  stageChangedAt: '2026-12-20T08:00:00Z', dueDate: '2027-02-01', total: 1296, currency: 'USD',
  lines: [{ room: 'living', category: 'WallPaint', materialId: 'm1', material: 'Краска белая', unit: 'M2', quantity: 32.4, price: 40, sum: 1296, currency: 'USD' }],
  workers: [], photos: [{ id: 'p1', stage: 'Measure', takenOn: '2026-12-18', caption: 'Замер гостиной', url: '/api/v1/cabinet/renovation-orders/o1/photos/p1' }],
  createdAt: '2026-12-15T08:00:00Z', acceptedAt: null, acceptanceDocumentId: null });

async function cabinet(page, stage) {
  const s = { stage, accepted: 0 };
  await page.route('**/health/live', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"status":"Healthy"}' }));
  await page.route('**/api/v1/**', async (route) => {
    const req = route.request();
    const p = new URL(req.url()).pathname.replace(/^\/api\/v1/, '');
    const json = (status, b) => route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(b) });
    if (p === '/auth/me') return json(200, BUYER);
    if (p === '/cabinet/overview') return json(200, { hasDeals: true, customerName: BUYER.fullName, deals: [{ dealId: 'd1', buildingId: 'b1', buildingName: 'Rich Tower', blockCode: 'A', apartmentNumber: 45, rooms: 2, area: 65.4, floor: 7, stage: 'Payment', finalPrice: 120500, currency: 'USD', paid: 60000, remaining: 60500, paidPercent: 50, apartmentId: 'a1' }], contacts: {} });
    if (p === '/cabinet/renovation-orders') return json(200, [Object.assign(order(s.stage), s.stage === 'Done' ? { acceptedAt: '2026-12-23T08:00:00Z', acceptanceDocumentId: 'doc1' } : {})]);
    if (p === '/cabinet/renovation-orders/o1/photos/p1') return route.fulfill({ status: 200, contentType: 'image/png', body: PNG });
    if (p === '/cabinet/renovation-orders/o1/accept') { s.accepted++; s.stage = 'Done'; return json(200, Object.assign(order('Done'), { acceptanceDocumentId: 'doc1' })); }
    if (p.startsWith('/notifications')) return json(200, { unreadCount: 0, items: [], count: 0 });
    if (p === '/profile/notifications') return json(200, { telegram: false, email: true, events: {}, telegramLinked: false, telegramAvailable: false, emailAvailable: true, language: 'ru' });
    if (/count|summary|stats|dashboard|status|tariff|brand|settings/.test(p)) return json(200, {});
    return json(200, []);
  });
  await page.addInitScript((u) => {
    const p = btoa(JSON.stringify({ exp: Math.floor(Date.now() / 1000) + 900 })).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
    localStorage.setItem('sitora.auth', JSON.stringify({ accessToken: 'h.' + p + '.s', refreshToken: 'r1', user: Object.assign({ name: u.fullName }, u) }));
  }, BUYER);
  return s;
}

test('cabinet: the order\'s stages and dated photos; at «Приёмка» the buyer signs, the act appears', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const s = await cabinet(page, 'Acceptance');
  await page.goto('/cabinet');
  const box = page.locator('.rr-order');
  await expect(box).toContainText('Мой ремонт', { timeout: 20_000 });
  await expect(box.locator('.rr-steps li.on')).toHaveText(/Приёмка/);
  await expect(box.locator('.rr-steps li.done')).toHaveCount(4);
  await expect(box.locator('figcaption')).toContainText('Замер гостиной');
  await expect(box.locator('img')).toHaveAttribute('src', /^blob:/);
  await box.getByRole('button', { name: 'Подписать приёмку' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Подписать приёмку' }).click();
  await expect.poll(() => s.accepted).toBe(1);
  await expect(box.locator('.rr-steps li.on')).toHaveText(/Ремонт принят/);
  await expect(box.getByRole('button', { name: /Акт приёма ремонта/ })).toBeVisible();
  expect(errors).toEqual([]);
});

test('cabinet: before «Приёмка» there is nothing to sign', async ({ page }) => {
  await cabinet(page, 'Rough');
  await page.goto('/cabinet');
  const box = page.locator('.rr-order');
  await expect(box.locator('.rr-steps li.on')).toHaveText(/Черновые работы/, { timeout: 20_000 });
  await expect(box.getByRole('button', { name: 'Подписать приёмку' })).toHaveCount(0);
});

test('CRM «Рабочие» → «Ремонт»: the order list, the stage moves, the purchase list goes to «Материалы»', async ({ page }) => {
  const state = await crm(page, 'Owner');
  const o = Object.assign(order('Measure'), { customerName: 'Покупатель Тестов', photos: [], lines: order('Measure').lines });
  let materials = false;
  await page.route('**/api/v1/renovation-orders**', (route) => {
    const req = route.request();
    const p = new URL(req.url()).pathname.replace(/^\/api\/v1/, '');
    const json = (b) => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(b) });
    if (req.method() !== 'GET') state.posted.push(req.method() + ' ' + p + ' ' + (req.postData() || ''));
    if (p === '/renovation-orders') return json([o]);
    if (p === '/renovation-orders/o1') return json(o);
    if (p === '/renovation-orders/o1/workers') return json([{ id: 'w1', fullName: 'Усто Шариф', specialty: 'Отделочник' }]);
    if (p === '/renovation-orders/o1/stage') { o.stage = JSON.parse(req.postData()).stage; return json(o); }
    if (p === '/renovation-orders/o1/purchase-list') return json({ orderId: 'o1', unit: 'A-45', lines: [{ materialId: 'm1', material: 'Краска белая', category: 'WallPaint', unit: 'M2', quantity: 32.4, price: 40, sum: 1296, currency: 'USD', addedToMaterials: materials }], totals: [{ currency: 'USD', sum: 1296 }] });
    if (p === '/renovation-orders/o1/purchase-list/to-materials') { materials = true; return json({ orderId: 'o1', unit: 'A-45', lines: [{ materialId: 'm1', material: 'Краска белая', category: 'WallPaint', unit: 'M2', quantity: 32.4, price: 40, sum: 1296, currency: 'USD', addedToMaterials: true }], totals: [{ currency: 'USD', sum: 1296 }] }); }
    return json([]);
  });
  // the owner finds the orders as a tab of «Рабочие» (the crew), not as one more menu item
  await page.goto('/crm#workers');
  await page.getByRole('tab', { name: 'Ремонт' }).click();
  await expect(page.locator('main')).toContainText('Покупатель Тестов', { timeout: 20_000 });
  await page.getByRole('button', { name: 'Открыть' }).first().click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toContainText('Краска белая');
  await expect(dialog).toContainText('Усто Шариф');
  await dialog.getByRole('button', { name: 'Черновые работы' }).click();
  await expect.poll(() => state.posted.some((x) => x.includes('/renovation-orders/o1/stage') && x.includes('Rough'))).toBe(true);
  await expect(dialog.getByRole('button', { name: 'Черновые работы' })).toHaveAttribute('aria-pressed', 'true');
  // «Принят» in the CRM is not a button: only the buyer's signature
  await expect(dialog.getByRole('button', { name: 'Ремонт принят' })).toHaveCount(0);
  await dialog.getByRole('button', { name: 'Лист закупки' }).click();
  const list = page.getByRole('dialog', { name: 'Лист закупки' });
  await list.getByRole('button', { name: 'Перенести в «Материалы»' }).click();
  await expect(list).toContainText('Перенесено в «Материалы» квартиры');
});

test('/company with the developer\'s data: description, numbers and projects', async ({ page }) => {
  await mockCatalog(page);
  await page.route('**/api/v1/public/*/company', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({
    name: 'ООО «Рич Строй»', about: 'Строим жильё в Душанбе.\n\nВторой абзац.', foundedYear: 2012, stats: { completedBuildings: 2, completedApartments: 340, underConstruction: 1 },
    projects: [{ id: 'p1', name: 'ЖК Навбахор', address: 'ул. Рудаки, 10', year: 2019, apartmentsCount: 180, status: 'Completed', photoUrl: null, onPlatform: false, buildingId: null },
      { id: null, name: 'Блок A', address: 'пр. Сомони', year: null, apartmentsCount: 120, status: 'UnderConstruction', photoUrl: null, onPlatform: true, buildingId: 'b1' }] }) }));
  await page.goto('/company');
  await expect(page.locator('h1')).toHaveText('О компании');
  await expect(page.locator('.co-about')).toContainText('Строим жильё в Душанбе.');
  await expect(page.locator('.co-founded')).toHaveText('На рынке с 2012 года');
  await expect(page.locator('.co-stats')).toContainText('340');
  await expect(page.locator('.co-card')).toHaveCount(2);
  await expect(page.locator('.co-card').filter({ hasText: 'Блок A' }).locator('a')).toHaveAttribute('href', '/apartments?building=b1');
  // the header and the footer lead here
  await expect(page.locator('.lux-nav a[href="/company"]')).toHaveAttribute('aria-current', 'page');
  await expect(page.locator('footer a[href="/company"]')).toBeVisible();
});

test('/company and the home page without data: no invented numbers, no company block', async ({ page }) => {
  await mockCatalog(page);
  await page.route('**/api/v1/public/*/company', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ name: 'ООО «Рич Строй»', about: null, foundedYear: null, stats: null, projects: [] }) }));
  await page.goto('/company');
  await expect(page.locator('.co-body')).toContainText('Застройщик ещё не рассказал о компании');
  await expect(page.locator('.co-stats, .co-card, .co-about')).toHaveCount(0);
  // no digits in the page's content at all (the crumbs and the heading are words)
  expect(await page.locator('.co-page > section').allInnerTexts()).not.toEqual(expect.arrayContaining([expect.stringMatching(/\d/)]));
  await page.goto('/');
  await page.locator('#about').waitFor({ state: 'attached', timeout: 20_000 });
  await expect(page.locator('#company')).toBeHidden();
});
