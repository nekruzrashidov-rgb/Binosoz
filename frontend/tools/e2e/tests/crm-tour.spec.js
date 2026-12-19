// CRM «Параметры дома для 3D-тура» (PROMPT_3D_ZINDA, PR А) with a mocked API: the leader sees the plate «заполнены автоматически —
// проверьте» until «Проверено», saves the whole set (PUT /buildings/{id}/tour); Content sees the values read-only.
const { test, expect } = require('@playwright/test');

const user = (role) => ({ id: 'u1', email: role.toLowerCase() + '@example.test', fullName: 'Сотрудник Тестов', roles: [role], role, organizationId: 'o1', organizationName: 'Тест', buildingIds: [] });
const TOUR = { facadeAzimuthDeg: 180, entrancesCount: 1, liftsPerEntrance: 2, freightLiftsPerEntrance: 1, stairType: 'Enclosed', corridorHasWindow: true,
  ceilingHeightM: 3.0, parkingUnderground: true, parkingSpaces: 56, parkingEntranceSide: 'S', groundFloorCommercial: true, corridorLengthM: 96 };

async function mockApi(page, role) {
  const s = { tour: Object.assign({}, TOUR), puts: [], verified: 0 };
  const building = () => ({ id: 'b1', name: 'Блок A', nameRu: 'Блок A', nameTg: 'Блоки A', address: 'Душанбе', floorsCount: 22, blockCode: 'A', amenities: [], isPublished: true, tour: s.tour });
  await page.route('**/health/live', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"status":"Healthy"}' }));
  await page.route('**/api/v1/**', async (route) => {
    const req = route.request();
    const p = new URL(req.url()).pathname.replace(/^\/api\/v1/, '');
    const m = req.method();
    const json = (status, b) => route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(b) });
    if (p === '/auth/me') return json(200, user(role));
    if (p === '/buildings') return json(200, { items: [building()], page: 1, pageSize: 100, totalCount: 1 });
    if (p === '/buildings/b1') return json(200, building());
    if (p === '/buildings/b1/floors') return json(200, { items: [{ id: 'f3', buildingId: 'b1', number: 3, totalApartments: 0, freeApartments: 0 }], totalCount: 1 });
    if (p === '/buildings/b1/tour' && m === 'PUT') {
      const b = JSON.parse(req.postData() || '{}'); s.puts.push(b);
      s.tour = Object.assign({}, b, { corridorLengthM: 96 }); Object.keys(s.tour).forEach((k) => s.tour[k] == null && delete s.tour[k]);
      return json(200, building());
    }
    if (p === '/buildings/b1/tour/verify' && m === 'POST') { s.verified++; s.tour = Object.assign({}, s.tour, { verifiedAt: '2026-12-18T10:00:00Z' }); return json(200, building()); }
    if (p.startsWith('/notifications/unread')) return json(200, { count: 0 });
    if (/count|summary|stats|dashboard|overview|status|tariff|brand|settings|site-plan/.test(p)) return json(200, {});
    return json(200, []);
  });
  await page.addInitScript((u) => {
    const pl = btoa(JSON.stringify({ exp: Math.floor(Date.now() / 1000) + 900 })).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
    localStorage.setItem('sitora.auth', JSON.stringify({ accessToken: 'h.' + pl + '.s', refreshToken: 'r1', user: Object.assign({ name: u.fullName }, u) }));
  }, user(role));
  return s;
}

test('owner: the plate «проверьте» until «Проверено», the whole set is saved', async ({ page }) => {
  const s = await mockApi(page, 'Owner');
  await page.goto('/crm#catalog');
  const form = page.locator('form.tour-form');
  await expect(form).toBeVisible({ timeout: 15_000 });
  await expect(form.locator('.tourf-check')).toContainText('Значения заполнены автоматически — проверьте');
  await expect(form).toContainText('≈ 96 м');
  await expect(form.locator('[name=liftsPerEntrance]')).toHaveValue('2');
  await expect(form.locator('[name=stairType]')).toHaveValue('Enclosed');
  await expect(form.locator('[name=parkingEntranceSide]')).toHaveValue('S');

  await form.locator('[name=liftsPerEntrance]').fill('3');
  await form.locator('[name=parkingEntranceSide]').selectOption('E');
  await form.locator('[name=corridorHasWindow]').selectOption('');
  await form.locator('button[type=submit]').click();
  await expect.poll(() => s.puts.length).toBe(1);
  expect(s.puts[0]).toEqual({ facadeAzimuthDeg: 180, entrancesCount: 1, liftsPerEntrance: 3, freightLiftsPerEntrance: 1, stairType: 'Enclosed', corridorHasWindow: null,
    ceilingHeightM: 3, parkingUnderground: true, parkingSpaces: 56, parkingEntranceSide: 'E', groundFloorCommercial: true });

  const again = page.locator('form.tour-form');
  await again.getByRole('button', { name: 'Проверено' }).click();
  await expect.poll(() => s.verified).toBe(1);
  await expect(page.locator('form.tour-form .tourf-check')).toBeHidden();
});

test('content manager: the values read-only, no «Сохранить» and no «Проверено»', async ({ page }) => {
  await mockApi(page, 'Content');
  await page.goto('/crm#catalog');
  const form = page.locator('form.tour-form');
  await expect(form).toBeVisible({ timeout: 15_000 });
  await expect(form.locator('[name=liftsPerEntrance]')).toBeDisabled();
  await expect(form.locator('button[type=submit]')).toBeHidden();
  await expect(form.getByRole('button', { name: 'Проверено' })).toHaveCount(0);
});
