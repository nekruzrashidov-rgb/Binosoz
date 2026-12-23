// KLASS_REMONT_RAQAM, PR А: the permanent code of an apartment (RT-A-12-05) and the closed (paid or sold) apartment — it
// stays in its place on the floor plan, grey «Продана», but never in the list, the search or the selection; the code is in
// the card, the CRM (a column and the search) and /verify. The API is mocked.
const { test, expect } = require('@playwright/test');
const { mockCatalog } = require('./catalog-mock');
const { mockRest, fakeHub } = require('./tour-helpers');
const { crm } = require('./hold-mock');

const B = 'b0000000-0000-4000-8000-000000000004';
const ROOMS = [1, 2, 3, 4], AREA = [42.5, 68, 92, 118.5];
// the map of the house (/units): floor 2 — 201 closed (paid), 202 booked, the rest free; every unit has its code
const unitsOf = (floor) => ROOMS.map((rooms, k) => {
  const closed = floor === 2 && k === 0, booked = floor === 2 && k === 1;
  return { id: `c${floor}${k}-0000-4000-8000-000000000000`, floorId: 'f' + floor, buildingId: B, number: floor * 100 + k + 1, rooms, area: AREA[k], pricePerM2: closed ? 0 : 6500,
    price: closed ? 0 : Math.round(AREA[k] * 6500), currency: 'TJS', status: closed ? 'Sold' : booked ? 'Booked' : 'Free', isClosed: closed, planSlot: k, code: `RT-0${floor}-0${k + 1}` };
});

test('closed apartment: grey «Продана» on the floor plan, never in the list (even with «only free» off); the card shows the code', async ({ page }) => {
  await fakeHub(page); await mockCatalog(page); await mockRest(page);
  const items = [1, 2].flatMap(unitsOf);
  await page.route('**/api/v1/buildings/*/units**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ items, page: 1, pageSize: 1000, totalCount: items.length }) }));
  await page.goto('/apartments');
  const unit = (n) => page.locator('.nr-unit').filter({ hasText: String(n) }).first();
  await expect(unit(201)).toBeVisible({ timeout: 30_000 });
  await expect(unit(201).locator('.nr-unit-st')).toHaveText('Продана');
  // the list: «only free» off — booked 202 is there, closed 201 is not
  await page.locator('label.nr-check input[type=checkbox]').first().uncheck();
  await expect(page.locator('.nr-unit-card').filter({ hasText: '202' }).first()).toBeVisible();
  await expect(page.locator('.nr-unit-card').filter({ hasText: '201' })).toHaveCount(0);
  // the card: the permanent code
  await unit(203).click();
  await expect(page.locator('.nr-detail-code')).toContainText('RT-02-03');
});

test('CRM: the code column and the search by code; the deal shows its code', async ({ page }) => {
  await crm(page, 'Owner');
  await page.goto('/crm#objects');
  await page.locator('.obj-card').first().click();
  const search = page.locator('input[name="q"]').first();
  await expect(search).toBeVisible({ timeout: 15_000 });
  await expect(page.locator('table')).toContainText('RT-A-03-01');
  await search.fill('rt-a-03-02');
  await expect(page.locator('table tbody tr')).toHaveCount(1);
  await expect(page.locator('table tbody tr')).toContainText('RT-A-03-02');
  await page.goto('/crm#deals');
  await page.reload();
  await page.locator('table tbody tr').filter({ hasText: 'Покупатель Тестов' }).first().click();
  await expect(page.locator('.code-cell').first()).toHaveText('RT-A-03-01', { timeout: 15_000 });
});

test('/verify by the permanent code: status and the code, no names or sums', async ({ page }) => {
  await mockRest(page);
  await page.route('**/api/v1/public/*/apartments/verify**', (r) => {
    const unit = new URL(r.request().url()).searchParams.get('unit');
    if (unit !== 'RT-A-12-05') return r.fulfill({ status: 404, contentType: 'application/json', body: '{"title":"Квартира не найдена"}' });
    return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ unit: 'A-61', status: 'Sold', contractValid: true, contractDate: '2026-11-20', organization: 'ООО «Тест Строй»', code: 'RT-A-12-05' }) });
  });
  await page.goto('/verify');
  await page.locator('#verify-unit').fill('RT-A-12-05');
  await page.getByRole('button', { name: 'Проверить' }).click();
  await expect(page.getByRole('heading', { name: 'Квартира A-61: Продана' })).toBeVisible();
  await expect(page.locator('.verify-result .code-cell')).toHaveText('RT-A-12-05');
});
