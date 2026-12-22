// XONAI_MAN PR 1 «Блок проданных и забронированных»: a booking or a sale repaints the catalog at once (S.live, hub
// /hubs/catalog — here a stub plays the server), a sold apartment has no price for a guest, in the CRM a manager cannot
// release a deal's hold and asks for an apartment change, the leader changes the apartment (payments stay with the deal),
// /verify checks an apartment by its number. The API is mocked.
const { test, expect } = require('@playwright/test');
const { mockCatalog } = require('./catalog-mock');
const { mockRest, fakeHub, push } = require('./tour-helpers');
const { crm } = require('./hold-mock');

const B = 'b0000000-0000-4000-8000-000000000004';
const card = (page, n) => page.locator('.nr-unit-card').filter({ hasText: String(n) }).first();
// a unit of the floor panel (the panel shows every status; the list below shows only free ones by default)
const unit = (page, n) => page.locator('.nr-unit').filter({ hasText: String(n) }).first();

test.describe('live statuses in the catalog', () => {
  test.beforeEach(async ({ page }) => { await fakeHub(page); await mockCatalog(page); await mockRest(page); });

  test('a booking in another tab shows as «Бронь» in ≤ 3 s; a sale hides the price', async ({ page }) => {
    await page.goto('/apartments');
    await expect(unit(page, 201)).toBeVisible({ timeout: 30_000 });
    await page.waitForFunction((b) => Array.isArray(window.__watched) && window.__watched.includes(b), B, { timeout: 15_000 });
    await unit(page, 201).click();
    await expect(page.locator('.nr-detail-price')).toBeVisible();
    await expect(unit(page, 201).locator('.nr-unit-st')).toHaveText('Свободна');
    await expect(card(page, 201)).toBeVisible();

    const started = Date.now();
    await push(page, { apartmentId: 'c20-0000-4000-8000-000000000000', buildingId: B, floorNumber: 2, number: 201, status: 'Booked', price: 276250, currency: 'TJS' });
    await expect(unit(page, 201).locator('.nr-unit-st')).toHaveText('Бронь', { timeout: 3_000 });
    expect(Date.now() - started).toBeLessThan(3_000);
    // booked: no «Забронировать», the list of free ones no longer has it
    await expect(page.locator('.nr-detail').getByRole('button', { name: 'Забронировать' })).toHaveCount(0);
    await expect(page.locator('.nr-unit-card').filter({ hasText: 'кв. 201' })).toHaveCount(0);

    await push(page, { apartmentId: 'c20-0000-4000-8000-000000000000', buildingId: B, floorNumber: 2, number: 201, status: 'Sold', price: null, currency: 'TJS' });
    await expect(unit(page, 201).locator('.nr-unit-st')).toHaveText('Продана', { timeout: 3_000 });
    // sold: in its place, without a price
    await expect(page.locator('.nr-detail-price')).toHaveCount(0);
    await expect(page.locator('.nr-detail-off')).toContainText('продана');
  });
});

// ---------- CRM ----------
async function openDeal(page) {
  await page.goto('/crm#deals');
  await page.locator('table tbody tr').filter({ hasText: 'Покупатель Тестов' }).first().click();
  await expect(page.locator('.apt-change')).toBeVisible({ timeout: 15_000 });
}

test.describe('CRM: the hold and the apartment change', () => {
  test('a manager cannot release the deal (no «Отменена», 403 explained) and requests a change', async ({ page }) => {
    const state = await crm(page, 'Manager');
    await openDeal(page);
    const options = await page.locator('select[name="stage"] option').evaluateAll((os) => os.map((o) => o.value));
    expect(options).not.toContain('Cancelled');
    expect(options).not.toContain('Showing');
    await expect(page.getByText('Сделка держит квартиру')).toBeVisible();
    // Forced anyway (an old tab): the server's 403 comes back in words.
    const err = await page.evaluate(() => window.S.api.setStage('d1', 'Cancelled', 'Передумал').then(() => null, (e) => ({ status: e.status, message: e.message })));
    expect(err.status).toBe(403);
    expect(err.message).toContain('только руководитель дома');

    await page.getByRole('button', { name: 'Запросить смену квартиры' }).click();
    const sel = page.locator('#aptchange select[name="apartment"]');
    await expect(sel).toBeEnabled({ timeout: 10_000 });
    await sel.selectOption('a2');
    await page.locator('#aptchange input[name="reason"]').fill('Нужна квартира с тремя комнатами');
    await page.locator('button[form="aptchange"]').click();
    await expect(page.getByText('Заявка на смену: A-1 → A-2')).toBeVisible({ timeout: 10_000 });
    expect(state.posted.some((x) => x.startsWith('POST /deals/d1/apartment-change-requests') && x.includes('"newApartmentId":"a2"'))).toBe(true);
    expect(state.posted.some((x) => x.includes('/change-apartment'))).toBe(false);
  });

  test('the owner changes the apartment: the deal moves, the payment stays with it', async ({ page }) => {
    const state = await crm(page, 'Owner');
    await openDeal(page);
    await page.locator('.apt-change').getByRole('button', { name: 'Сменить квартиру' }).click();
    const sel = page.locator('#aptchange select[name="apartment"]');
    await expect(sel).toBeEnabled({ timeout: 10_000 });
    // only free apartments, not the deal's own one
    const values = await sel.locator('option').evaluateAll((os) => os.map((o) => o.value).filter(Boolean));
    expect(values).toEqual(['a2']);
    await sel.selectOption('a2');
    await page.locator('#aptchange input[name="reason"]').fill('Покупатель передумал');
    await page.locator('button[form="aptchange"]').click();
    await expect(page.getByText('Квартира в сделке изменена')).toBeVisible({ timeout: 10_000 });
    expect(state.apartmentId).toBe('a2');
    expect(state.posted.some((x) => x.startsWith('POST /deals/d1/change-apartment') && x.includes('Покупатель передумал'))).toBe(true);
    // the drawer shows the new apartment's price and the same payment
    await expect(page.locator('.drawer, .modal, [role="dialog"]').last()).toContainText('574');
    await page.getByRole('button', { name: /Платежи/ }).first().click();
    await expect(page.getByText('50 000').first()).toBeVisible({ timeout: 10_000 });
  });
});

// ---------- /verify by the apartment number ----------
test('/verify: an apartment by its number — status and contract, no names or sums', async ({ page }) => {
  await mockRest(page);
  await page.route('**/api/v1/public/*/apartments/verify**', (r) => {
    const unit = new URL(r.request().url()).searchParams.get('unit');
    if (unit !== 'A-61') return r.fulfill({ status: 404, contentType: 'application/json', body: '{"title":"Квартира не найдена","code":"apartment_not_found"}' });
    return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ unit: 'A-61', status: 'Sold', contractValid: true, contractDate: '2026-11-20', organization: 'ООО «Тест Строй»' }) });
  });
  await page.route('**/api/v1/**', (r) => r.fallback());
  await page.goto('/verify');
  await page.locator('#verify-unit').fill('А-61'); // the Cyrillic «А» is the block letter too
  await page.getByRole('button', { name: 'Проверить' }).click();
  await expect(page.getByRole('heading', { name: 'Квартира A-61: Продана' })).toBeVisible();
  await expect(page.getByText('действителен')).toBeVisible();
  await expect(page.locator('#app')).not.toContainText('TJS');
  await page.locator('#verify-unit').fill('A-99');
  await page.getByRole('button', { name: 'Проверить' }).click();
  await expect(page.getByText('Квартира не найдена')).toBeVisible();
});
