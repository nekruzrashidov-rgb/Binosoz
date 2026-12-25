// XONAI_MAN PR 4 «Ремонт на выбор»: in the card with «Под ключ» the buyer opens the configurator, picks a wall material —
// the sum follows the room's area × the price (the server's estimate); a guest sees how to save; a signed-in buyer saves a
// variant, it opens again from the cabinet's link; the manager sees the sent variant among the renovation requests. API mocked.
const { test, expect } = require('@playwright/test');
const { mockCatalog } = require('./catalog-mock');
const { mockRest, fakeHub } = require('./tour-helpers');
const { crm } = require('./hold-mock');

const B = 'b0000000-0000-4000-8000-000000000004';
const LEVELS = [{ id: 'f1', buildingId: B, code: 'turnkey', name: 'Под ключ', includes: [], pricing: 'Fixed', price: 0, currency: 'TJS', visual: 'Turnkey', isActive: true }];
const ROOMS = { rooms: [{ key: 'living', floor: 18.5, walls: 32.4, ceiling: 18.5, windows: 1, doors: 1 }, { key: 'bath', floor: 4.2, walls: 17.1, ceiling: 4.2, windows: 0, doors: 1 }], ceilingHeight: 2.7, heightEstimated: true };
const MATERIALS = [
  { id: 'm1', category: 'WallPaint', name: 'Краска белая', color: '#f2efe8', unit: 'M2', price: 40, currency: 'TJS', inStock: true, style: 'Modern', isActive: true },
  { id: 'm2', category: 'WallPaint', name: 'Краска графит', color: '#4a4c52', unit: 'M2', price: 55, currency: 'TJS', inStock: true, style: 'Dark', isActive: true },
  { id: 'm3', category: 'Floor', name: 'Паркет дуб', color: '#b98a5a', unit: 'M2', price: null, currency: 'TJS', inStock: true, style: 'Classic', isActive: true },
];
// the server's estimate, as RenovationService counts it: walls/floor/ceiling — the plan's area, the rest — the quantity
function estimate(selections) {
  const lines = selections.map((s) => { const m = MATERIALS.find((x) => x.id === s.materialId); const r = ROOMS.rooms.find((x) => x.key === s.room);
    const q = { WallPaint: r.walls, Wallpaper: r.walls, BathTile: r.walls, Floor: r.floor, Ceiling: r.ceiling }[s.category] ?? (s.quantity || 1);
    return { room: s.room, category: s.category, materialId: m.id, material: m.name, unit: m.unit, quantity: q, price: m.price, sum: m.price == null ? null : Math.round(q * m.price * 100) / 100, currency: 'TJS' }; });
  const priced = lines.filter((l) => l.sum != null);
  return { lines, totals: priced.length ? [{ currency: 'TJS', sum: priced.reduce((a, l) => a + l.sum, 0) }] : [], hasOnRequest: lines.some((l) => l.sum == null), ceilingHeight: 2.7, heightEstimated: true };
}
async function mockRenovation(page, state) {
  await page.route('**/api/v1/buildings/*/finish-levels', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(LEVELS) }));
  await page.route('**/api/v1/buildings/*/renovation-materials', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(MATERIALS) }));
  await page.route('**/api/v1/apartments/*/rooms', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(ROOMS) }));
  await page.route('**/api/v1/apartments/*/renovation/estimate', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(estimate(JSON.parse(r.request().postData()).selections)) }));
  await page.route('**/api/v1/cabinet/renovation-variants**', (r) => {
    const req = r.request();
    if (req.method() === 'POST') { const b = JSON.parse(req.postData()); const v = { id: 'v1', apartmentId: b.apartmentId, unit: '201', name: b.name, selections: b.selections, estimate: estimate(b.selections), status: 'Draft', shareToken: 'a'.repeat(32), createdAt: new Date().toISOString() }; state.saved.push(v); return r.fulfill({ status: 201, contentType: 'application/json', body: JSON.stringify(v) }); }
    return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(state.saved) });
  });
}
const sum = (page) => page.locator('.rr-total-sum').first();

test('guest: the configurator counts walls by the plan\'s area × the price; saving is in the buyer\'s cabinet', async ({ page }) => {
  await fakeHub(page); await mockCatalog(page); await mockRest(page); await mockRenovation(page, { saved: [] });
  await page.goto('/apartments');
  const unit = page.locator('.nr-unit').filter({ hasText: '201' }).first();
  await unit.waitFor({ timeout: 30_000 });
  await unit.click();
  await page.getByRole('button', { name: 'Подобрать ремонт' }).click();
  await expect(page.locator('.rr')).toBeVisible({ timeout: 15_000 });
  await page.locator('.rr-swatch').filter({ hasText: 'Краска белая' }).click();
  await expect(sum(page)).toHaveText(/1\s?296 TJS/); // 32,4 m² × 40
  await page.locator('.rr-swatch').filter({ hasText: 'Краска графит' }).click();
  await expect(sum(page)).toHaveText(/1\s?782 TJS/); // 32,4 m² × 55
  await page.locator('.rr-cats').getByRole('tab', { name: 'Пол' }).click();
  await page.locator('.rr-swatch').filter({ hasText: 'Паркет дуб' }).click();
  await expect(page.locator('.rr-sum')).toContainText('цена по запросу');
  await expect(page.locator('.rr-sum')).toContainText('Смета предварительная');
  await expect(page.locator('.rr-actions')).toContainText('в кабинете покупателя');
});

test('buyer: saves a variant; the cabinet\'s link opens it again', async ({ page }) => {
  const state = { saved: [] };
  await fakeHub(page); await mockCatalog(page); await mockRest(page); await mockRenovation(page, state);
  await page.route('**/api/v1/auth/me', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ id: 'c1', fullName: 'Покупатель', roles: ['Customer'], role: 'Customer' }) }));
  await page.addInitScript(() => {
    const p = btoa(JSON.stringify({ exp: Math.floor(Date.now() / 1000) + 900 })).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
    localStorage.setItem('sitora.auth', JSON.stringify({ accessToken: 'h.' + p + '.s', refreshToken: 'r1', user: { id: 'c1', name: 'Покупатель', fullName: 'Покупатель', roles: ['Customer'], role: 'Customer' } }));
  });
  await page.goto('/apartments');
  const unit = page.locator('.nr-unit').filter({ hasText: '201' }).first();
  await unit.waitFor({ timeout: 30_000 });
  await unit.click();
  await page.getByRole('button', { name: 'Подобрать ремонт' }).click();
  await page.locator('.rr-styles').getByRole('button', { name: 'Модерн' }).click();
  // the «Модерн» set paints every room: (32,4 + 17,1) m² × 40
  await expect(sum(page)).toHaveText(/1\s?980 TJS/);
  await page.locator('.rr-actions input[name="variantName"]').fill('Светлый');
  await page.getByRole('button', { name: 'Сохранить вариант' }).click();
  await expect(page.getByRole('button', { name: 'Отправить застройщику' })).toBeVisible();
  expect(state.saved[0].name).toBe('Светлый');

  // the cabinet's «Открыть»: the same apartment, the configurator with the saved choice
  await page.goto('/apartments?building=' + B + '&floor=2&unit=201&remont=1&variant=v1');
  await expect(page.locator('.rr')).toBeVisible({ timeout: 30_000 });
  await expect(page.locator('.rr-swatch.on')).toContainText('Краска белая');
  await expect(sum(page)).toHaveText(/1\s?980 TJS/);
});

test('manager: the sent variant is among the renovation requests', async ({ page }) => {
  await crm(page, 'Manager');
  await page.route('**/api/v1/renovation-requests**', (r) => r.fulfill({ status: 200, contentType: 'application/json',
    body: JSON.stringify([{ id: 'v1', dealId: 'd1', customerName: 'Покупатель Тестов', unit: 'A-1', name: 'Светлый', totals: [{ currency: 'TJS', sum: 1296 }], hasOnRequest: false, status: 'Sent', sentAt: '2026-12-23T08:00:00Z' }]) }));
  await page.goto('/crm#deals');
  await page.getByRole('button', { name: 'Заявки на ремонт' }).click();
  const dialog = page.locator('.modal, [role="dialog"]').last();
  await expect(dialog).toContainText('Светлый');
  await expect(dialog).toContainText('1 296');
  await expect(dialog.getByRole('button', { name: 'Согласовать' })).toBeVisible();
});
