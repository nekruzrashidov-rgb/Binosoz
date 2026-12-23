// KLASS_REMONT_RAQAM, PR Б «Классы квартир»: a class badge in the card and the list, the «Класс» filter, the comparison from
// the developer's own descriptions, the «Отделка» filter; in the CRM — the class column and filter, a class for floors, the
// developer's descriptions, «Продано по классам». The API is mocked.
const { test, expect } = require('@playwright/test');
const { mockCatalog } = require('./catalog-mock');
const { mockRest, fakeHub } = require('./tour-helpers');
const { crm } = require('./hold-mock');

const B = 'b0000000-0000-4000-8000-000000000004';
const ROOMS = [1, 2, 3, 4], AREA = [42.5, 68, 92, 118.5];
const units = [1, 2].flatMap((floor) => ROOMS.map((rooms, k) => ({ id: `c${floor}${k}-0000-4000-8000-000000000000`, floorId: 'f' + floor, buildingId: B, number: floor * 100 + k + 1,
  rooms, area: AREA[k], pricePerM2: 6500, price: Math.round(AREA[k] * 6500), currency: 'TJS', status: 'Free', planSlot: k, code: `RT-0${floor}-0${k + 1}`, class: floor === 2 ? 'Vip' : 'Comfort' })));

test('site: class badges, the «Класс» filter, the comparison of the developer\'s descriptions, the «Отделка» filter', async ({ page }) => {
  await fakeHub(page); await mockCatalog(page); await mockRest(page);
  await page.route('**/api/v1/buildings/*/units**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ items: units, page: 1, pageSize: 1000, totalCount: units.length }) }));
  await page.route('**/api/v1/public/*/apartment-classes', (r) => r.fulfill({ status: 200, contentType: 'application/json',
    body: JSON.stringify([{ class: 'Comfort', description: 'Потолки 3,0 м' }, { class: 'Vip', description: 'Потолки 3,3 м, своя терраса' }]) }));
  await page.route('**/api/v1/buildings/*/finish-levels', (r) => r.fulfill({ status: 200, contentType: 'application/json',
    body: JSON.stringify([{ id: 'f0', buildingId: B, name: 'Коробка', includes: [], pricing: 'Fixed', price: 0, currency: 'TJS', visual: 'Shell', isActive: true },
      { id: 'f1', buildingId: B, name: 'Под ключ', includes: [], pricing: 'Fixed', price: 50000, currency: 'TJS', visual: 'Turnkey', isActive: true }]) }));
  await page.goto('/apartments');
  const card = (n) => page.locator('.nr-unit-card').filter({ hasText: 'кв. ' + n }).first();
  await expect(card(201)).toBeVisible({ timeout: 30_000 });
  await expect(card(201).locator('.nr-class-badge')).toHaveText('VIP');
  await expect(card(101).locator('.nr-class-badge')).toHaveText('Комфорт');

  await page.locator('select[name="aptClass"]').selectOption('Vip');
  await expect(page.locator('.nr-unit-card').filter({ hasText: 'кв. 101' })).toHaveCount(0);
  await expect(card(204)).toBeVisible();

  // «Отделка» in the filters: the list's prices follow the level (201: 276 250 + 50 000)
  await expect(card(201).locator('.nr-unit-price')).toHaveText(/276\s?250 TJS/);
  await page.locator('select[name="finishFilter"]').selectOption('f1');
  await expect(card(201).locator('.nr-unit-price')).toHaveText(/326\s?250 TJS/);

  await page.getByRole('button', { name: 'Чем отличаются классы' }).click();
  const compare = page.locator('.nr-class-compare');
  await expect(compare).toContainText('Потолки 3,0 м');
  await expect(compare).toContainText('Потолки 3,3 м, своя терраса');
  await expect(compare.locator('.nr-class-badge')).toHaveText(['Комфорт', 'VIP']);
});

test('CRM: the class column and filter, a class for floors, the descriptions, sold by class', async ({ page }) => {
  const state = await crm(page, 'Owner');
  await page.goto('/crm#objects');
  await page.locator('.obj-card').first().click();
  await expect(page.locator('table').first()).toContainText('Бизнес', { timeout: 15_000 });
  await page.locator('select[name="classFilter"]').selectOption('Comfort');
  await expect(page.locator('table tbody tr')).toHaveCount(1);
  await page.getByRole('button', { name: 'Классы' }).click();
  await expect(page.getByText('Продано по классам')).toBeVisible();
  await expect(page.locator('.modal, [role="dialog"]').last()).toContainText('1 500 000');
  await page.locator('.cls-floor input').first().check();
  await page.locator('select[name="bulkClass"]').selectOption('Vip');
  await page.getByRole('button', { name: 'Назначить этажам' }).click();
  await expect.poll(() => state.posted.some((x) => x.startsWith('POST /buildings/bA/class/floors') && x.includes('"class":"Vip"') && x.includes('fA1'))).toBe(true);
  await page.getByRole('button', { name: 'Закрыть' }).last().click();

  await page.goto('/crm#objects'); await page.reload();
  await page.getByRole('button', { name: 'Описание классов' }).click();
  await page.locator('#ci-Business-ru').fill('Потолки 3,2 м, подземный паркинг');
  await page.locator('button[form="clsinfo"]').click();
  await expect.poll(() => state.posted.some((x) => x.startsWith('PUT /owner/apartment-classes') && x.includes('подземный паркинг'))).toBe(true);
});
