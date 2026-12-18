// The owner's decision of 29.11: no «demo» marks on the public pages. A building with isDemo: true, demo green numbers
// with the seed's demo source — the home page, «О проекте», the catalog (the eco passport, the energy costs of an
// apartment) show no «Демо-данные», «демонстрационн…» or the demo source; the footer keeps the photo credits (CC BY-SA).
// The CRM still marks the demo numbers (the «Сэкономлено бумаги» card).
const { test, expect } = require('@playwright/test');

const B = 'b0000000-0000-4000-8000-000000000004';
const DEMO_SOURCE = 'Демо-значение для показа на конкурсе, не официальные данные';
const apts = (floor) => [1, 2].map((rooms, k) => ({ id: `c${floor}${k}-0000-4000-8000-000000000000`, number: floor * 100 + k + 1, rooms, area: 50 + k * 20, pricePerM2: 6500, price: (50 + k * 20) * 6500, currency: 'TJS', status: 'Free', planSlot: k }));
const eco = { energyClass: 'A', heatingType: 'Central', estimatedKwhPerM2Year: 95, hasLedLighting: true };
const building = { id: B, name: 'Дом', nameRu: 'Дом', address: 'Душанбе', floorsCount: 2, totalApartments: 4, freeApartments: 4, isDemo: true, eco, descriptionRu: 'Жилой дом.' };
const green = { documentsDigital: 120, pagesSaved: 840, onlineActions: 64, co2KgSaved: 4.2, co2Source: DEMO_SOURCE, isDemo: true };
const utility = { area: 50, kwhPerM2Year: 95, tariffKwhTjs: 0.29, kwhPerMonth: 396, kwhPerYear: 4750, costPerMonthTjs: 115, costPerYearTjs: 1378, baselineKwhPerYear: 9000, baselineCostPerYearTjs: 2610, savingKwhPerYear: 4250, savingCostPerYearTjs: 1232, baselineSource: DEMO_SOURCE, isDemo: true };
const OWNER = { id: 'u1', email: 'owner@example.test', fullName: 'Владелец Тестов', roles: ['Owner'], role: 'Owner', organizationId: 'o1', organizationName: 'Тест', buildingIds: [] };

async function mock(page, user = OWNER) {
  await page.addInitScript(() => { try { localStorage.setItem('sitora.3dHint', '1'); } catch (e) { /* private mode */ } });
  await page.route('**/health/live', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"status":"Healthy"}' }));
  await page.route('**/api/v1/**', (route) => {
    const p = new URL(route.request().url()).pathname.replace(/^\/api\/v1/, '');
    const json = (b) => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(b) });
    if (p === '/auth/me') return json(user);
    if (p === '/buildings') return json({ items: [building], totalCount: 1, page: 1, pageSize: 100 });
    if (p === '/buildings/' + B) return json(building);
    if (p === '/buildings/' + B + '/floors') return json({ items: [1, 2].map((n) => ({ id: 'f' + n, buildingId: B, number: n, totalApartments: 2, freeApartments: 2 })), totalCount: 2 });
    const fm = p.match(/^\/floors\/f(\d+)\/apartments$/);
    if (fm) return json({ items: apts(+fm[1]), totalCount: 2 });
    if (/^\/apartments\/[^/]+\/utility$/.test(p)) return json(utility);
    if (p === '/public/green-impact') return json(green);
    if (p === '/stats/green') return json({ totals: green, months: [{ month: '2026-11', pages: 840 }], onlineBookings: 3, onlinePayments: 2, chatMessages: 9 });
    if (p === '/stats/dashboard' || /summary/.test(p)) return json({});
    if (/count|unread/.test(p)) return json({ count: 0 });
    if (p.startsWith('/stats') || p.startsWith('/deals') || p.startsWith('/chats') || p.startsWith('/notifications')) return json([]);
    return route.fulfill({ status: 404, contentType: 'application/json', body: '{"title":"Не найдено"}' });
  });
}
const DEMO_TEXT = /Демо-данные|демонстрацион|Демонстрацион|Демо-значение|не официальные данные|Demo data|намоишӣ/;

test('public pages: no «demo» marks next to the numbers, the photo credits stay', async ({ page }) => {
  await mock(page);
  await page.goto('/');
  await expect(page.locator('.nr-hero-stats')).toBeVisible();
  await expect(page.locator('#green')).toBeVisible();
  await expect(page.locator('#green')).toContainText('840');
  await expect(page.locator('.eco-card').first()).toBeVisible();
  await expect(page.locator('body')).not.toContainText(DEMO_TEXT);
  await expect(page.locator('.demo-badge')).toHaveCount(0);
  await expect(page.locator('.foot-demo')).toContainText('Wikimedia Commons');

  await page.goto('/about');
  await expect(page.locator('.nr-chips li').first()).toBeVisible();
  await expect(page.locator('body')).not.toContainText(DEMO_TEXT);
  await expect(page.locator('.demo-badge')).toHaveCount(0);

  await page.goto('/apartments');
  await page.locator('.nr-unit-card').first().click();
  await expect(page.locator('.util-card')).toBeVisible();
  await expect(page.locator('.util-card')).toContainText('1 378');
  await expect(page.locator('body')).not.toContainText(DEMO_TEXT);
  await expect(page.locator('.demo-badge')).toHaveCount(0);
});

test('CRM: the demo numbers stay marked for the staff', async ({ page }) => {
  // The sales overview with the green card is the manager's: since «Премиум» stage 2 the owner has his own four pages.
  const MANAGER = Object.assign({}, OWNER, { id: 'u2', email: 'manager@example.test', fullName: 'Менеджер Тестов', roles: ['Manager'], role: 'Manager' });
  await mock(page, MANAGER);
  await page.addInitScript((u) => {
    const p = btoa(JSON.stringify({ exp: Math.floor(Date.now() / 1000) + 900 })).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
    localStorage.setItem('sitora.auth', JSON.stringify({ accessToken: 'h.' + p + '.s', refreshToken: 'r1', user: Object.assign({ name: u.fullName }, u) }));
  }, MANAGER);
  await page.goto('/crm#dashboard');
  const card = page.locator('.green-card');
  await expect(card).toBeVisible();
  await expect(card.locator('.demo-badge')).toHaveText('Демо-данные');
});
