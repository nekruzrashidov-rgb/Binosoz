// XONAI_MAN PR 3 «Продажа квартир с разной отделкой»: the buyer picks a level in the apartment card — the price is the
// apartment's plus the finish, the calculator follows, a level without a picture says so; the booking request carries the
// level. In the CRM the developer keeps the levels («Дом → Отделка») and the manager sets the level of a deal. API mocked.
const { test, expect } = require('@playwright/test');
const { mockCatalog } = require('./catalog-mock');
const { mockRest, fakeHub } = require('./tour-helpers');
const { crm } = require('./hold-mock');

const B = 'b0000000-0000-4000-8000-000000000004';
const LEVELS = [
  { id: 'f1', buildingId: B, code: 'rough', name: 'Черновая', includes: ['Штукатурка', 'Стяжка'], pricing: 'PerM2', price: 300, currency: 'TJS', readyMonths: 3, visual: 'Rough', imageUrl: null, sortOrder: 1, isActive: true },
  { id: 'f2', buildingId: B, code: 'turnkey', name: 'Под ключ', includes: ['Ламинат', 'Сантехника'], pricing: 'Fixed', price: 90000, currency: 'TJS', readyMonths: null, visual: 'Turnkey', imageUrl: null, sortOrder: 2, isActive: true },
];

test('the card: a finish switcher, the price is the apartment plus the finish, the request carries the level', async ({ page }) => {
  await fakeHub(page); await mockCatalog(page); await mockRest(page);
  await page.route('**/api/v1/buildings/*/finish-levels', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(LEVELS) }));
  let booked = null;
  await page.route('**/api/v1/apartments/*/bookings', (r) => { booked = JSON.parse(r.request().postData()); return r.fulfill({ status: 201, contentType: 'application/json', body: JSON.stringify({ id: 'bk', status: 'Active', expiresAt: new Date(Date.now() + 864e5).toISOString() }) }); });
  await page.goto('/apartments');
  const unit = page.locator('.nr-unit').filter({ hasText: '201' }).first();
  await unit.waitFor({ timeout: 30_000 });
  await unit.click();
  const finish = page.locator('.nr-finish');
  await expect(finish).toBeVisible();
  // 201: 42,5 m² × 6 500 = 276 250 TJS; «Черновая» 300 TJS/m² × 42,5 = 12 750
  await expect(finish.locator('.nr-finish-opt').first()).toContainText('12 750');
  await expect(page.locator('.nr-detail-price')).toHaveText(/289\s?000 TJS/);
  await expect(page.locator('.nr-finish-noimg')).toHaveText('Изображение уровня появится позже');
  await finish.getByText('Под ключ').click();
  await expect(page.locator('.nr-detail-price')).toHaveText(/366\s?250 TJS/);
  await expect(page.locator('.nr-finish-list')).toContainText('Ламинат');
  expect(await page.evaluate(() => window.S.finishVisual)).toBe('turnkey');

  await page.locator('.nr-detail').getByRole('button', { name: /Забронировать/ }).click();
  await page.locator('#bookform input[name="name"]').fill('Гость');
  await page.locator('#bookform input[name="phone"]').fill('+992900000003');
  await page.locator('button[form="bookform"]').click();
  await expect.poll(() => booked && booked.comment).toBe('Отделка: Под ключ');
});

test('CRM: «Дом → Отделка» adds a level; the deal gets a finish level', async ({ page }) => {
  const state = await crm(page, 'Owner');
  await page.goto('/crm#objects');
  await page.locator('.obj-card').first().click();
  await page.getByRole('tab', { name: 'Отделка' }).click();
  await expect(page.getByText('Уровней отделки пока нет')).toBeVisible({ timeout: 15_000 });
  await page.getByRole('button', { name: 'Добавить уровень' }).click();
  await page.locator('#finform input[name="code"]').fill('rough');
  await page.locator('#finform input[name="nameRu"]').fill('Черновая');
  await page.locator('#finform input[name="price"]').fill('300');
  await page.locator('button[form="finform"]').click();
  await expect(page.locator('table').first()).toContainText('Черновая', { timeout: 10_000 });
  expect(state.posted.some((x) => x.startsWith('POST /buildings/bA/finish-levels') && x.includes('"pricing":"PerM2"'))).toBe(true);
  await expect(page.getByText('Продано по уровням отделки')).toBeVisible();

  await page.goto('/crm#deals');
  await page.reload();
  await page.locator('table tbody tr').filter({ hasText: 'Покупатель Тестов' }).first().click();
  const card = page.locator('.deal-finish');
  await expect(card.locator('select[name="finish"]')).toBeVisible({ timeout: 15_000 });
  await card.locator('select[name="finish"]').selectOption('l1');
  await card.getByRole('button', { name: 'Сохранить отделку' }).click();
  await expect.poll(() => state.posted.some((x) => x.startsWith('PUT /deals/d1/finish') && x.includes('"finishLevelId":"l1"'))).toBe(true);
});
