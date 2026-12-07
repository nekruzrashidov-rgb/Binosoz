// The cabinet of a new buyer (no deal yet) with a mocked API: right after the e-mail code the buyer lands in the same
// cabinet as the demo buyer — the greeting with three numbers and the tabs (no «Отзыв» without a deal), each tab says
// honestly what will appear there. A booking from the site is in the greeting and in «Квартира»; «Написать менеджеру»
// sends a request (a lead with the source «Кабинет») that the CRM lists with that source.
const { test, expect } = require('@playwright/test');
const { openCabinetTab } = require('./cabinet-tabs');

const EMAIL = 'new.buyer@example.test';
const USER = { id: 'u9', email: EMAIL, fullName: 'Мадина Саидова', roles: ['Customer'], role: 'Customer' };
const TABS = ['Квартира', 'Платежи', 'Кошелёк', 'Документы', 'Материалы', 'Ход стройки', 'Чат', 'Настройки'];
const BOOKING = { bookingId: 'k1', apartmentId: 'a45', buildingId: 'bA', buildingName: 'Блок A', blockCode: 'A', apartmentKind: 'Residential',
  apartmentNumber: 45, floor: 7, rooms: 2, area: 67.6, price: 81100, currency: 'USD', expiresAt: new Date(Date.now() + 30 * 3600e3).toISOString() };

async function mockApi(page, o = {}) {
  const s = { requests: [], posted: [], confirmed: 0 };
  const tokens = () => ({ accessToken: 'access-1', accessTokenExpiresAt: new Date(Date.now() + 9e5).toISOString(), refreshToken: 'refresh-1', refreshTokenExpiresAt: new Date(Date.now() + 30 * 864e5).toISOString(), user: USER });
  await page.route('**/health/live', (route) => route.fulfill({ status: 200, contentType: 'text/plain', body: 'Healthy' }));
  await page.route('**/api/v1/**', (route) => {
    const req = route.request();
    const p = new URL(req.url()).pathname.replace(/^\/api\/v1/, '');
    const json = (status, body) => route.fulfill({ status, contentType: status >= 400 ? 'application/problem+json' : 'application/json', body: JSON.stringify(body) });
    if (p === '/auth/methods') return json(200, { pin: true, email: true, sms: false, demo: false, telegram: false });
    if (p === '/auth/customer/register') return json(202, { email: EMAIL });
    if (p === '/auth/customer/confirm') { s.confirmed++; return json(200, tokens()); }
    if (p === '/auth/me') return json(200, USER);
    if (p === '/auth/sessions') return json(200, [{ id: 's1', device: 'Chrome · Windows', startedAt: '2026-12-01T08:00:00Z', lastActiveAt: '2026-12-06T08:00:00Z', expiresAt: '2027-01-05T08:00:00Z', current: true }]);
    if (p === '/cabinet/overview') return json(200, { hasDeals: false, customerName: USER.fullName, deals: [], contacts: {}, bookings: o.booking ? [BOOKING] : [],
      buildings: [{ id: 'bA', name: 'Блок A', blockCode: 'A' }, { id: 'bB', name: 'Блок B', blockCode: 'B' }] });
    if (p === '/public/buildings/bA/progress') return json(200, { overallPercent: 64, stages: [{ name: 'Котлован и фундамент', percent: 100, updatedAt: '2026-06-26T13:00:00Z' }, { name: 'Каркас: 11–22 этажи', percent: 55, updatedAt: '2026-11-27T13:00:00Z' }] });
    if (p === '/public/buildings/bB/progress') return json(200, { overallPercent: 0, stages: [] });
    if (p === '/cabinet/wallet') return json(200, { cardMask: '**** **** **** 4821', expiryMonth: 12, expiryYear: 2029, holderName: USER.fullName, balance: 50000, currency: 'TJS', hasPin: false, lockedUntil: null, lastOperationAt: null, canPay: true });
    if (p === '/cabinet/wallet/operations') return json(200, []);
    if (p === '/cabinet/requests' && req.method() === 'GET') return json(200, s.requests);
    if (p === '/cabinet/requests' && req.method() === 'POST') {
      const b = req.postDataJSON(); s.posted.push(b);
      const r = { id: 'r' + s.posted.length, text: b.text, status: 'New', createdAt: new Date().toISOString() };
      s.requests.unshift(r); return json(201, r);
    }
    if (p === '/profile/notifications') return json(200, { email: true, telegram: true, emailAvailable: true, telegramLinked: false, telegramAvailable: false, events: { payments: true, bookings: true, deal: true, documents: true, chat: true }, language: 'ru' });
    return json(404, { title: 'Не найдено' });
  });
  return s;
}

async function signedIn(page) {
  await page.addInitScript((u) => { if (!sessionStorage.getItem('seeded')) { localStorage.setItem('sitora.auth', JSON.stringify({ accessToken: 'access-1', refreshToken: 'refresh-1', user: u })); sessionStorage.setItem('seeded', '1'); } }, USER);
}

test('registration → e-mail code → the same cabinet, empty: greeting, 8 tabs, every tab honest, the hint once', async ({ page }) => {
  const s = await mockApi(page);
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/login');
  await page.getByRole('button', { name: 'Регистрация' }).click();
  await page.locator('input[name=firstName]').fill('Мадина');
  await page.locator('input[name=lastName]').fill('Саидова');
  await page.locator('input[name=email]').fill(EMAIL);
  await page.locator('input[name=phone]').fill('+992900001234');
  await page.locator('.pin-cell[data-pin="pin"]').first().click();
  await page.keyboard.type('482915');
  await page.keyboard.type('482915');
  await page.getByRole('button', { name: 'Продолжить' }).click();
  await page.locator('.pin-cell[data-pin="code"]').first().click();
  await page.keyboard.type('123456');
  await expect(page).toHaveURL(/\/cabinet/);
  expect(s.confirmed).toBe(1);

  // The greeting: the name, «Квартира ещё не выбрана», three honest numbers, «Выбрать квартиру».
  await expect(page.locator('.cab-welcome-name')).toHaveText('Здравствуйте, Мадина Саидова!');
  await expect(page.locator('.cab-welcome-sub')).toHaveText('Квартира ещё не выбрана');
  const stats = page.locator('.cab-stat');
  await expect(stats).toHaveCount(3);
  await expect(stats.nth(0)).toContainText('не выбрана');
  await expect(stats.nth(1)).toContainText('0 %');
  await expect(stats.nth(2)).toContainText('появится после договора');
  await expect(page.getByRole('link', { name: 'Выбрать квартиру' })).toHaveAttribute('href', '/apartments');

  // «Квартира» is open; no «Отзыв» without a deal.
  await expect(page.locator('.cab-panel')).toContainText('Вы ещё не выбрали квартиру');
  await expect(page.locator('.cab-panel').getByRole('link', { name: 'Выбрать на 3D-модели' })).toHaveAttribute('href', '/apartments#3d');
  await expect(page.getByRole('tab', { name: /Отзыв/ })).toHaveCount(0);

  // The three-step hint: closed once — not shown again.
  await expect(page.locator('.cab-tour')).toContainText('Забронируйте онлайн');
  await page.getByRole('button', { name: 'Понятно' }).click();
  await expect(page.locator('.cab-tour')).toHaveCount(0);

  const expected = {
    'Платежи': 'График платежей появится после подписания договора',
    'Кошелёк': '4821',
    'Документы': 'Договор, график и акт сверки появятся здесь',
    'Материалы': 'Материалы вашей квартиры появятся после покупки',
    'Ход стройки': 'Каркас: 11–22 этажи',
    'Чат': 'Написать менеджеру',
    'Настройки': 'Уведомления',
    'Квартира': 'Вы ещё не выбрали квартиру',
  };
  for (const name of TABS.slice(1).concat('Квартира')) {
    await openCabinetTab(page, new RegExp(name));
    await expect(page.locator('.cab-panel')).toContainText(expected[name]);
    await expect(page.locator('.cab-panel .skel')).toHaveCount(0);
  }
  // «Ход стройки»: the building without stages is not shown as empty data, the other one is.
  await openCabinetTab(page, /Ход стройки/);
  await expect(page.locator('.cab-panel')).toContainText('64%');
  await expect(page.locator('.cab-panel')).not.toContainText('Блок B');
  // Payments: the calculator of the site.
  await openCabinetTab(page, /Платежи/);
  await expect(page.locator('.cab-panel').getByRole('link', { name: 'Калькулятор рассрочки' })).toHaveAttribute('href', '/apartments#calc');

  await page.reload();
  await expect(page.locator('.cab-welcome-name')).toBeVisible();
  await expect(page.locator('.cab-tour')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('a booking without a deal: in the greeting and in «Квартира», with the time left and «Написать менеджеру»', async ({ page }) => {
  await mockApi(page, { booking: true });
  await signedIn(page);
  await page.goto('/cabinet');
  await expect(page.locator('.cab-welcome-sub')).toContainText('Бронь Блок A, кв. 45 до');
  await expect(page.locator('.cab-welcome-sub')).toContainText('менеджер свяжется для договора');
  await expect(page.locator('.cab-welcome .cab-countdown')).toContainText(/До конца брони: (29|30) ч/);
  await expect(page.locator('.cab-stat').first()).toContainText('A-45');
  await openCabinetTab(page, /Квартира/);
  const panel = page.locator('.cab-panel');
  await expect(panel).toContainText('Блок A, кв. 45');
  await expect(panel).toContainText('$');
  await expect(panel.locator('.cab-countdown')).toBeVisible();
  await panel.getByRole('button', { name: /Написать менеджеру/ }).click();
  await expect(page.locator('#cab-req-text')).toBeVisible();
});

test('«Написать менеджеру» without a deal sends a request and lists it', async ({ page }) => {
  const s = await mockApi(page);
  await signedIn(page);
  await page.goto('/cabinet');
  await openCabinetTab(page, /Чат/);
  await page.getByRole('button', { name: 'Отправить' }).click();
  await expect(page.locator('.cab-req-form')).toContainText('Напишите сообщение');
  expect(s.posted).toHaveLength(0);
  await page.locator('#cab-req-text').fill('Хочу посмотреть 2-комнатную на 7 этаже');
  await page.getByRole('button', { name: 'Отправить' }).click();
  await expect(page.locator('.cab-sent')).toContainText('Менеджер свяжется с вами');
  expect(s.posted).toEqual([{ text: 'Хочу посмотреть 2-комнатную на 7 этаже' }]);
  await expect(page.locator('.cab-req-list li')).toHaveCount(1);
  await expect(page.locator('.cab-req-list')).toContainText('отправлено');
});

test('CRM «Заявки»: a request from the cabinet shows the source «Кабинет»', async ({ page }) => {
  const STAFF = { id: 'm1', email: 'manager@example.test', fullName: 'Менеджер', roles: ['Manager'], role: 'Manager', organizationId: 'o1' };
  await page.route('**/health/live', (route) => route.fulfill({ status: 200, contentType: 'text/plain', body: 'Healthy' }));
  await page.route('**/api/v1/**', (route) => {
    const p = new URL(route.request().url()).pathname.replace(/^\/api\/v1/, '');
    const json = (status, body) => route.fulfill({ status, contentType: status >= 400 ? 'application/problem+json' : 'application/json', body: JSON.stringify(body) });
    if (p === '/auth/me') return json(200, STAFF);
    if (p === '/leads') return json(200, { items: [{ id: 'l1', name: 'Мадина Саидова', phone: '+992900001234', comment: 'Хочу посмотреть 2-комнатную', apartmentId: null, source: 'Cabinet', status: 'New', managerId: null, createdAt: new Date().toISOString() }], page: 1, pageSize: 100, total: 1 });
    if (p === '/buildings') return json(200, { items: [], page: 1, pageSize: 100, total: 0 });
    return json(404, { title: 'Не найдено' });
  });
  await page.addInitScript((u) => { localStorage.setItem('sitora.auth', JSON.stringify({ accessToken: 'a', refreshToken: 'r', user: u })); }, STAFF);
  await page.goto('/crm#leads');
  await expect(page.locator('table')).toContainText('Мадина Саидова');
  await expect(page.locator('table')).toContainText('Кабинет');
});

// Screenshots for the PR: the new empty cabinet on a desktop and a phone (not a check of pixels).
for (const booked of [false, true]) {
  test('screenshots of the empty cabinet' + (booked ? ' with a booking' : ''), async ({ page }, info) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await mockApi(page, { booking: booked });
    await signedIn(page);
    await page.goto('/cabinet');
    await expect(page.locator('.cab-panel h2, .cab-panel .empty').first()).toBeVisible();
    await page.waitForTimeout(1500);
    await page.screenshot({ path: info.outputPath('cabinet-' + (booked ? 'booking' : 'empty') + '-' + info.project.name + '.png'), fullPage: true });
  });
}

// Contrast AA of the empty cabinet with a booking (the greeting, the countdown, «Квартира»), both themes.
const fs = require('fs');
const path = require('path');
for (const theme of ['light', 'dark']) {
  test(`contrast AA of the cabinet with a booking (${theme} theme)`, async ({ page }) => {
    await mockApi(page, { booking: true });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.addInitScript(([u, th]) => { localStorage.setItem('sitora.auth', JSON.stringify({ accessToken: 'access-1', refreshToken: 'refresh-1', user: u })); localStorage.setItem('sitora.theme', th); }, [USER, theme]);
    await page.goto('/cabinet');
    await expect(page.locator('.cab-panel .cab-countdown')).toBeVisible();
    await page.waitForTimeout(1200);
    await page.addScriptTag({ content: fs.readFileSync(path.join(__dirname, '../../check-contrast.js'), 'utf8') });
    const r = await page.evaluate(() => window.checkContrastDocument(document, window));
    expect(r.fails).toEqual([]);
    expect(r.hscroll).toBeFalsy();
  });
}
