// R-11 and R-12 with a mocked API. A demo manager (/auth/me readOnly: true) sees the CRM without the buttons that change
// data — templates, deals, the floor scheme — and a banner «Демо-доступ: только просмотр и чат»; a usual manager sees them.
// «Отправить в Telegram»: a buyer with Telegram, a deal, the preview of the ready text from the server, «Отправить», a toast.
const { test, expect } = require('@playwright/test');

const MANAGER = { id: 'u2', email: 'manager@example.test', fullName: 'Менеджер Тестов', roles: ['Manager'], role: 'Manager', organizationId: 'o1', organizationName: 'Тест', buildingIds: [] };
const DEMO = Object.assign({}, MANAGER, { email: 'demo-manager@binosoz.tj', fullName: 'Демо-менеджер', readOnly: true });
const DEAL = { id: 'd1', apartmentId: 'a1', apartmentNumber: 45, blockCode: 'A', buildingName: 'Rich Tower', customerId: 'c1', customerName: 'Покупатель Тестов', stage: 'Contract', price: 120500, discount: 0, finalPrice: 120500, currency: 'TJS', createdAt: '2026-11-20T08:00:00Z' };
const TEMPLATE = { id: 't1', name: 'Напоминание', text: 'Здравствуйте, {name}! Платёж {amount} по {apt}.', type: 'payment', updatedAt: '2026-11-28T08:00:00Z' };
const READY = 'Здравствуйте, Покупатель Тестов! Платёж 5 000 TJS по кв. 45 в блоке A.';

async function mockApi(page, user) {
  const s = { sent: [] };
  await page.route('**/health/live', (route) => route.fulfill({ status: 200, contentType: 'application/json', body: '{"status":"Healthy"}' }));
  await page.route('**/api/v1/**', async (route) => {
    const req = route.request();
    const url = new URL(req.url());
    const p = url.pathname.replace(/^\/api\/v1/, '');
    const m = req.method();
    const json = (status, b) => route.fulfill({ status, contentType: status >= 400 ? 'application/problem+json' : 'application/json', body: JSON.stringify(b) });
    const page1 = (items) => json(200, { items, page: 1, pageSize: 100, totalCount: items.length });
    if (p === '/auth/me') return json(200, user);
    if (p === '/buildings') return page1([{ id: 'b1', nameRu: 'Rich Tower', name: 'Rich Tower', floorsCount: 1, organizationId: 'o1' }]);
    if (p.startsWith('/notifications/unread')) return json(200, { count: 0 });
    if (p === '/crm/templates') return json(200, [TEMPLATE]);
    if (p === '/deals') return page1([DEAL]);
    if (p === '/deals/d1') return json(200, DEAL);
    if (p === '/deals/d1/schedule') return json(404, { title: 'Нет графика', status: 404 });
    if (p === '/customers' && url.searchParams.get('telegram') === 'true') return page1([{ id: 'c1', fullName: DEAL.customerName, phone: '+992900000001', createdAt: '2026-11-20T08:00:00Z', dealsCount: 1 }]);
    if (p === '/customers/c1') return json(200, { id: 'c1', fullName: DEAL.customerName, phone: '+992900000001' });
    if (p === '/customers/c1/telegram-message' && m === 'POST') {
      const b = JSON.parse(req.postData() || '{}');
      s.sent.push(b);
      return json(200, { text: READY, queued: !b.dryRun, messageId: b.dryRun ? null : 'bm1' });
    }
    if (p === '/buildings/b1/floorplan') return json(200, []);
    if (p === '/buildings/b1/floors') return page1([{ id: 'f1', number: 1, totalApartments: 1 }]);
    if (p === '/floors/f1/apartments') return page1([{ id: 'a7', number: 7, rooms: 2, area: 60, price: 300000, pricePerSqm: 5000, status: 'Free', floorNumber: 1 }]);
    if (/count|summary|stats|dashboard|overview|status|tariff|brand|settings|pipeline/.test(p)) return json(200, {});
    return json(200, []);
  });
  await page.addInitScript((u) => {
    if (sessionStorage.getItem('seeded')) return;
    const p = btoa(JSON.stringify({ exp: Math.floor(Date.now() / 1000) + 900 })).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
    localStorage.setItem('sitora.auth', JSON.stringify({ accessToken: 'h.' + p + '.s', refreshToken: 'r1', user: Object.assign({ name: u.fullName }, u) }));
    sessionStorage.setItem('seeded', '1');
  }, user);
  return s;
}

for (const [who, user, ro] of [['demo manager', DEMO, true], ['usual manager', MANAGER, false]]) {
  test(`${who}: buttons that change data ${ro ? 'are hidden' : 'are shown'}`, async ({ page }) => {
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await mockApi(page, user);
    const banner = page.locator('.ro-banner');

    // «Шаблоны»: «Скопировать» у всех; создать, изменить, удалить и отправить — только не в демо.
    await page.goto('/crm#templates');
    await expect(page.locator('.tpl-card')).toContainText('Напоминание');
    await expect(page.locator('.tpl-card').getByRole('button', { name: 'Скопировать' })).toBeVisible();
    for (const name of ['Новый шаблон', 'Изменить', 'Удалить', 'Отправить в Telegram'])
      await expect(page.getByRole('button', { name, exact: true })).toHaveCount(ro ? 0 : 1);
    await expect(banner).toHaveCount(ro ? 1 : 0);
    if (ro) await expect(banner).toHaveText(/Демо-доступ: только просмотр и чат/);

    // «Сделки»: новая сделка и смена этапа; чат сделки остаётся.
    await page.goto('/crm?s=deals#deals');
    await expect(page.getByText('Покупатель Тестов').first()).toBeVisible();
    await expect(page.getByRole('button', { name: 'Новая сделка' })).toHaveCount(ro ? 0 : 1);
    await page.getByText('Покупатель Тестов').first().click();
    const drawer = page.getByRole('dialog');
    await expect(drawer.getByRole('button', { name: 'Чат' })).toBeVisible();
    await expect(drawer.getByRole('button', { name: 'Перевести' })).toHaveCount(ro ? 0 : 1);
    await page.keyboard.press('Escape');

    // Схема этажа: свободная квартира открывает бронь только не в демо.
    await page.goto('/crm?s=plan#plan');
    const apt = page.locator('.fp-apt[data-number="7"]');
    await expect(apt).toBeVisible();
    await apt.click();
    if (ro) {
      await expect(page.getByRole('dialog')).toHaveCount(0);
      await expect(page.getByText('Демо-доступ: только просмотр и чат').last()).toBeVisible();
    } else {
      await expect(page.getByRole('dialog').getByRole('button', { name: 'Забронировать' })).toBeVisible();
    }
    expect(errors).toEqual([]);
  });
}

test('manager: «Отправить в Telegram» — buyer, deal, preview of the ready text, send, toast', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const s = await mockApi(page, MANAGER);
  await page.goto('/crm#templates');
  await page.getByRole('button', { name: 'Отправить в Telegram' }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('heading', { name: 'Отправить в Telegram: Напоминание' })).toBeVisible();
  const send = dialog.getByRole('button', { name: 'Отправить', exact: true });
  await expect(send).toBeDisabled();

  await dialog.getByRole('option', { name: /Покупатель Тестов/ }).click();
  await expect(dialog.locator('.tg-preview')).toHaveText(READY);
  expect(s.sent[0]).toMatchObject({ templateId: 't1', dealId: 'd1', dryRun: true });

  await send.click();
  await expect(page.getByText('Отправлено в Telegram: Покупатель Тестов')).toBeVisible();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  expect(s.sent[s.sent.length - 1]).toMatchObject({ templateId: 't1', dealId: 'd1', dryRun: false });
  expect(errors).toEqual([]);
});
