// A buyer who signed up on the site has no building yet: the head of one building (ObjectAdmin) still sees them in
// «Клиенты», tab «Новые · N» (#clients/new), with the label «Без дома»; once the buyer books from the cabinet they move to
// «Покупатели» by themselves. The card lets the head pick the building; the cabinet request is in «Заявки» with the
// same label. The API is mocked and shared by both pages; «buyer» = a booking, a deal or a lead (computed per request).
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

const EMAIL = 'akmal.new@example.test';
const BUYER = { id: 'u7', email: EMAIL, fullName: 'Акмал Ардашер', roles: ['Customer'], role: 'Customer' };
const ADMIN = { id: 'oa1', email: 'objectadmin@example.test', fullName: 'Админ Блока A', roles: ['ObjectAdmin'], role: 'ObjectAdmin',
  organizationId: 'o1', organizationName: 'Rich Tower', buildingIds: ['bA'] };
const BUILDINGS = [{ id: 'bA', nameRu: 'Блок A', name: 'Блок A', blockCode: 'A', organizationId: 'o1', floorsCount: 16 }];
const OLD = { id: 'c1', fullName: 'Нигина Каримова', phone: '+992900000011', email: null, createdAt: '2026-11-20T08:00:00Z', dealsCount: 1, homeBuildingId: 'bA', isBuyer: true };

function mockApi(page, s) {
  const tokens = () => ({ accessToken: 'access-1', accessTokenExpiresAt: new Date(Date.now() + 9e5).toISOString(), refreshToken: 'refresh-1', refreshTokenExpiresAt: new Date(Date.now() + 30 * 864e5).toISOString(), user: BUYER });
  const page1 = (items) => ({ items, page: 1, pageSize: 100, total: items.length });
  return Promise.all([
    page.route('**/health/live', (route) => route.fulfill({ status: 200, contentType: 'text/plain', body: 'Healthy' })),
    page.route('**/api/v1/**', (route) => {
      const req = route.request();
      const p = new URL(req.url()).pathname.replace(/^\/api\/v1/, '');
      const json = (status, body) => route.fulfill({ status, contentType: status >= 400 ? 'application/problem+json' : 'application/json', body: JSON.stringify(body) });
      if (p === '/auth/methods') return json(200, { pin: true, email: true, sms: false, demo: false, telegram: false });
      if (p === '/auth/customer/register') {
        const b = req.postDataJSON();
        s.customers.unshift({ id: 'c9', fullName: b.name, phone: b.phone, email: b.email, createdAt: new Date(Date.now() - 3 * 864e5).toISOString(), dealsCount: 0, homeBuildingId: null, isBuyer: false });
        return json(202, { email: EMAIL });
      }
      if (p === '/auth/customer/confirm') return json(200, tokens());
      if (p === '/auth/me') return json(200, s.me);
      if (p === '/cabinet/overview') return json(200, { hasDeals: false, customerName: BUYER.fullName, deals: [], contacts: {}, bookings: [], buildings: [{ id: 'bA', name: 'Блок A', blockCode: 'A' }] });
      if (p === '/buildings') return json(200, page1(BUILDINGS));
      if (p === '/customers') {
        const u = new URL(req.url()); const seg = u.searchParams.get('segment');
        s.segments.push(seg);
        return json(200, page1(s.customers.filter((c) => (u.searchParams.get('noBuilding') !== 'true' || !c.homeBuildingId)
          && (!seg || (seg === 'new' ? !c.isBuyer : c.isBuyer)))));
      }
      const book = p.match(/^\/apartments\/([^/]+)\/bookings$/);
      if (book && req.method() === 'POST') { const c = s.customers.find((x) => x.id === 'c9'); c.isBuyer = true; c.homeBuildingId = 'bA'; return json(201, { id: 'k1', apartmentId: book[1], status: 'Active', expiresAt: new Date(Date.now() + 48 * 3600e3).toISOString() }); }
      const one = p.match(/^\/customers\/([^/]+)$/);
      if (one) { const c = s.customers.find((x) => x.id === one[1]); return c ? json(200, { ...c, passportData: null, userId: c.id === 'c9' ? BUYER.id : null, deals: [] }) : json(404, { title: 'Клиент не найден' }); }
      const home = p.match(/^\/customers\/([^/]+)\/building$/);
      if (home && req.method() === 'PUT') { const c = s.customers.find((x) => x.id === home[1]); c.homeBuildingId = req.postDataJSON().buildingId; s.set.push([c.id, c.homeBuildingId]); return json(200, c); }
      if (p === '/leads') return json(200, page1(s.leads));
      if (p === '/notifications') return json(200, { unreadCount: 1, items: [{ id: 'n1', title: 'Новый покупатель', text: 'Новый покупатель: Акмал Ардашер, +992900007777', kind: 'new_customer', dealId: null, isRead: false, createdAt: new Date().toISOString() }] });
      if (p === '/deals' || p === '/users' || p === '/invitations' || p.startsWith('/stats') || p.startsWith('/pipeline')) return json(200, page1([]));
      return json(404, { title: 'Не найдено' });
    }),
  ]);
}

const state = () => ({ me: BUYER, set: [], segments: [], customers: [{ ...OLD }],
  leads: [{ id: 'l9', name: 'Акмал Ардашер', phone: '+992900007777', comment: 'Подберите 2-комнатную', apartmentId: null, buildingId: null, source: 'Cabinet', status: 'New', managerId: null, createdAt: new Date().toISOString() },
    { id: 'l1', name: 'Нигина Каримова', phone: '+992900000011', comment: '', apartmentId: null, buildingId: 'bA', source: 'Website', status: 'InProgress', managerId: null, createdAt: '2026-11-20T08:00:00Z' }] });

async function asAdmin(page, s, theme) {
  s.me = ADMIN;
  await page.addInitScript(([u, th]) => {
    localStorage.setItem('sitora.auth', JSON.stringify({ accessToken: 'a', refreshToken: 'r', user: u }));
    if (th) localStorage.setItem('sitora.theme', th);
  }, [ADMIN, theme || null]);
}

test('registration → «Новые» under ObjectAdmin with «Без дома»; booking from the cabinet → «Покупатели»', async ({ browser }, info) => {
  // Three pages (the buyer, the head of the building, the buyer again): more than the default minute under a full run.
  test.setTimeout(120_000);
  test.skip(info.project.name === 'mobile', 'the registration form is checked on a desktop; the CRM list on a phone — in the screenshots test');
  const s = state();
  const errors = [];

  // The buyer signs up on the site.
  const buyerPage = await browser.newPage({ locale: 'ru-RU' });
  await mockApi(buyerPage, s);
  await buyerPage.goto('/login');
  await buyerPage.getByRole('button', { name: 'Регистрация' }).click();
  await buyerPage.locator('input[name=firstName]').fill('Акмал');
  await buyerPage.locator('input[name=lastName]').fill('Ардашер');
  await buyerPage.locator('input[name=email]').fill(EMAIL);
  await buyerPage.locator('input[name=phone]').fill('+992900007777');
  await buyerPage.locator('.pin-cell[data-pin="pin"]').first().click();
  await buyerPage.keyboard.type('482915');
  await buyerPage.keyboard.type('482915');
  await buyerPage.getByRole('button', { name: 'Продолжить' }).click();
  await buyerPage.locator('.pin-cell[data-pin="code"]').first().click();
  await buyerPage.keyboard.type('123456');
  await expect(buyerPage).toHaveURL(/\/cabinet/);
  await buyerPage.close();
  expect(s.customers[0].phone).toBe('+992900007777');

  // The head of Блок A signs in to the CRM: «Покупатели» is open by default, the new buyer is not there.
  const page = await browser.newPage({ locale: 'ru-RU' });
  page.on('pageerror', (e) => errors.push(e.message));
  await mockApi(page, s);
  await asAdmin(page, s);
  await page.goto('/crm#clients');
  const table = page.locator('table');
  const tabs = page.getByRole('tablist', { name: 'Клиенты' });
  await expect(tabs.getByRole('tab', { name: 'Покупатели' })).toHaveAttribute('aria-selected', 'true');
  await expect(tabs.getByRole('tab', { name: 'Новые · 1' })).toBeVisible();
  await expect(table).toContainText('Нигина Каримова');
  await expect(table).not.toContainText('Акмал Ардашер');

  // «Новые · 1»: the buyer with «Без дома», the date, days without contact and the three buttons; the tab is in the address.
  await tabs.getByRole('tab', { name: /Новые/ }).click();
  await expect(page).toHaveURL(/#clients\/new$/);
  const row = table.locator('tr', { hasText: 'Акмал Ардашер' });
  await expect(row.locator('.chip.warn')).toHaveText('Без дома');
  await expect(row).toContainText('3');
  await expect(row.getByRole('link', { name: 'Позвонить' })).toHaveAttribute('href', 'tel:+992900007777');
  await expect(row.getByRole('button', { name: 'Создать заявку' })).toBeVisible();
  await expect(row.getByRole('button', { name: 'Назначить менеджера' })).toBeVisible();
  await expect(table).not.toContainText('Нигина Каримова');
  // A reload keeps the tab.
  await page.reload();
  await expect(page.getByRole('tablist', { name: 'Клиенты' }).getByRole('tab', { name: /Новые/ })).toHaveAttribute('aria-selected', 'true');
  await expect(table).toContainText('Акмал Ардашер');

  // The card: «Дом — Без дома», a hint and the picker; the head picks Блок A.
  await table.locator('tr', { hasText: 'Акмал Ардашер' }).locator('td').first().click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toContainText('Новый покупатель: зарегистрировался сам');
  await dialog.locator('select[name=homeBuildingId]').selectOption('bA');
  await dialog.getByRole('button', { name: 'Выбрать дом' }).click();
  await expect.poll(() => s.set).toEqual([['c9', 'bA']]);
  await page.keyboard.press('Escape');

  // The buyer books from the cabinet → «Покупатели», and «Новые» is empty.
  const again = await browser.newPage({ locale: 'ru-RU' });
  s.me = BUYER;
  await mockApi(again, s);
  await again.addInitScript((u) => { localStorage.setItem('sitora.auth', JSON.stringify({ accessToken: 'access-1', refreshToken: 'refresh-1', user: u })); }, BUYER);
  await again.goto('/cabinet');
  await again.evaluate(() => window.S.api.book('a45', { name: 'Акмал Ардашер', phone: '+992900007777' }));
  await again.close();
  s.me = ADMIN;
  await page.reload();
  await expect(page.getByRole('tablist', { name: 'Клиенты' }).getByRole('tab', { name: 'Новые · 0' })).toBeVisible();
  await expect(table).toContainText('Новых нет');
  await page.getByRole('tablist', { name: 'Клиенты' }).getByRole('tab', { name: 'Покупатели' }).click();
  await expect(page).toHaveURL(/#clients$/);
  await expect(table).toContainText('Акмал Ардашер');

  // «Заявки»: the cabinet request without a building carries the label «Без дома» and the same filter.
  await page.goto('/crm#leads');
  await page.reload();
  await expect(page.locator('table tr', { hasText: 'Подберите 2-комнатную' }).locator('.chip.warn')).toHaveText('Без дома');
  await page.getByRole('button', { name: 'Без дома' }).click();
  await expect(page.locator('table')).not.toContainText('Нигина Каримова');
  expect(errors).toEqual([]);
});

// Screenshots for the PR: «Клиенты» under ObjectAdmin on a desktop and a phone, light and dark — and contrast AA.
for (const theme of ['light', 'dark']) {
  test(`«Клиенты» under ObjectAdmin: screenshot and contrast AA (${theme} theme)`, async ({ page }, info) => {
    const s = state();
    s.customers.unshift({ id: 'c9', fullName: 'Акмал Ардашер', phone: '+992900007777', email: EMAIL, createdAt: new Date(Date.now() - 3 * 864e5).toISOString(), dealsCount: 0, homeBuildingId: null, isBuyer: false });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await mockApi(page, s);
    await asAdmin(page, s, theme);
    for (const tab of ['clients/new', 'clients']) {
      await page.goto('/crm#' + tab);
      await page.reload();
      await expect(page.locator('table tbody tr').first()).toBeVisible();
      await page.waitForTimeout(800);
      await page.screenshot({ path: info.outputPath(`crm-${tab.replace('/', '-')}-objectadmin-${theme}-${info.project.name}.png`), fullPage: true });
      await page.addScriptTag({ content: fs.readFileSync(path.join(__dirname, '../../check-contrast.js'), 'utf8') });
      const r = await page.evaluate(() => window.checkContrastDocument(document, window));
      expect(r.fails).toEqual([]);
      expect(r.hscroll).toBeFalsy();
    }
  });
}
