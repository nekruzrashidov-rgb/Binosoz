// Audit of production 03.12 (PROMPT_HAFTA1_B): one «by month» chart in the CRM overview, the ✦ AI bubble covers no
// clickable element (390 and 1440 px), the phone header keeps the complex's name next to the logo.
const { test, expect } = require('@playwright/test');
const { mockCatalog } = require('./catalog-mock');

const OWNER = { id: 'u1', email: 'owner@example.test', fullName: 'Владелец Тестов', roles: ['Owner'], role: 'Owner', organizationId: 'o1', organizationName: 'Rich Tower', buildingIds: [] };
const jwt = (exp) => 'h.' + Buffer.from(JSON.stringify({ exp })).toString('base64').replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_') + '.s';
const ym = (k) => { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - k); return d.toISOString().slice(0, 7); };
const BUILDINGS = [
  { id: 'b-old', name: 'Старый дом', nameRu: 'Старый дом', floorsCount: 9, isPublished: false, sortOrder: 0 },
  { id: 'b-rt', name: 'Rich Towers', nameRu: 'Rich Towers', floorsCount: 22, isPublished: true, sortOrder: 1 },
];

async function crm(page, user = OWNER) {
  await page.route('**/health/live', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"status":"Healthy"}' }));
  await page.route('**/api/v1/**', (route) => {
    const p = new URL(route.request().url()).pathname.replace(/^\/api\/v1/, '');
    const json = (body) => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(body) });
    if (p === '/auth/refresh') return json({ accessToken: jwt(Math.floor(Date.now() / 1000) + 900), refreshToken: 'r2', user });
    if (p === '/auth/me') return json(user);
    if (p === '/buildings') return json({ items: BUILDINGS, page: 1, pageSize: 100, totalCount: BUILDINGS.length });
    if (p === '/stats/dashboard') return json({ totalApartments: 160, free: 140, booked: 1, sold: 6, onRequest: 13, totalRevenue: { byCurrency: [], tjs: 9628000 }, collectedRevenue: { byCurrency: [], tjs: 2017738 }, remaining: { byCurrency: [], tjs: 7610262 }, overduePayments: 2, overdueDeals: 1, newLeadsThisWeek: 3, leadsThisMonth: 4, newDealsThisMonth: 1, conversionRate: 0.25 });
    if (p === '/stats/sales') return json([5, 4, 3, 2, 1, 0].map((k) => ({ month: ym(k), deals: k % 3, revenue: { byCurrency: [], tjs: 100000 * k } })));
    if (p === '/crm/analytics/sales') return json({ months: Array.from({ length: 12 }, (_, i) => ({ month: ym(11 - i), deals: i % 3, completed: 0, collected: 50000 * i })), funnel: [{ key: 'leads', count: 11, percent: 100 }, { key: 'bookings', count: 8, percent: 72.7 }, { key: 'deals', count: 7, percent: 63.6 }, { key: 'completed', count: 6, percent: 54.5 }] });
    if (p === '/crm/summary') return json({ openLeads: 3, activeBookings: 1, expiringBookings: 0, dealsByStage: { Contract: 2, Completed: 6 } });
    if (p === '/contract-templates') return json(Array.from({ length: 8 }, (_, i) => ({ id: 't' + i, name: 'Шаблон ' + (i + 1), kind: 'Sale', lang: 'ru', isActive: i === 0, version: 1, numberMask: 'ДКП-{yyyy}-{0001}', updatedAt: '2026-12-01T08:00:00Z', body: '' })));
    if (p.startsWith('/notifications')) return json({ unreadCount: 0, items: [] });
    if (/count|summary|stats|dashboard|overview|status|tariff|brand|settings|requisites|rates/.test(p)) return json({});
    return json([]);
  });
  await page.addInitScript((u) => {
    const p = btoa(JSON.stringify({ exp: Math.floor(Date.now() / 1000) + 900 })).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
    localStorage.setItem('sitora.auth', JSON.stringify({ accessToken: 'h.' + p + '.s', refreshToken: 'r1', user: Object.assign({ name: u.fullName }, u) }));
    localStorage.setItem('binosoz.crm.fullMenu', '1');
  }, OWNER);
}

// The bubble's box against every visible button, link and field of the page (scrolled to the end, where it sits).
async function covered(page) {
  return page.evaluate(() => {
    const fab = document.querySelector('.ai-fab');
    if (!fab || getComputedStyle(fab).display === 'none') return { fab: false, hits: [] };
    const f = fab.getBoundingClientRect();
    const hits = [];
    document.querySelectorAll('main button, main a[href], main input, main select, main textarea, main [role="button"]').forEach((el) => {
      if (el.closest('.ai-panel') || el === fab) return;
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height || getComputedStyle(el).visibility === 'hidden') return;
      if (r.right > f.left && r.left < f.right && r.bottom > f.top && r.top < f.bottom) hits.push((el.textContent || el.getAttribute('aria-label') || el.tagName).trim().slice(0, 40));
    });
    return { fab: true, hits };
  });
}

test.describe('audit 03.12', () => {
  test('CRM overview: one «by month» chart — new deals and receipts', async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop', 'the chart layout is the same on a phone');
    // The sales overview is the managers' (stage 2 «Премиум»: the owner has his four pages, no second «Обзор»).
    await crm(page, Object.assign({}, OWNER, { roles: ['Manager'], role: 'Manager' }));
    await page.goto('/crm#dashboard');
    await expect(page.locator('main h3', { hasText: 'по месяцам' })).toHaveCount(1);
    await expect(page.locator('main h3', { hasText: 'по месяцам' })).toHaveText('Новые сделки и поступления по месяцам');
    await expect(page.locator('main .chart-legend')).toContainText('новые сделки');
    await expect(page.locator('main .chart-legend')).toContainText('поступления');
  });

  for (const [name, path] of [['contracts', '/crm#contracts'], ['overview', '/crm#dashboard']]) {
    test(`the ✦ AI bubble covers no clickable element of «${name}» at the end of the page (390 / 1440)`, async ({ page }, info) => {
      await page.setViewportSize(info.project.name === 'mobile' ? { width: 390, height: 844 } : { width: 1440, height: 900 });
      await crm(page);
      await page.goto(path);
      await page.waitForTimeout(1500);
      // At the end of the page — where «Новый шаблон» and the last cards are; scrolled back a little the bubble returns.
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      await page.waitForTimeout(400);
      await page.mouse.wheel(0, -10);
      await page.waitForTimeout(400);
      const r = await covered(page);
      // Stage 2 «Премиум»: no floating ✦ over the numbers in the CRM at all — the assistant is the row under the menu (on a
      // phone — in the sections drawer) and opens the same panel.
      expect(r.fab).toBe(false);
      if (info.project.name === 'mobile') {
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.locator('.mob-sidebar-toggle').click();
        await expect(page.locator('.ws .side')).toHaveClass(/mob-open/);
        await page.waitForTimeout(400);
        // The drawer fills the screen top to bottom and scrolls inside: its last item is reachable.
        expect(await page.locator('.ws .side').evaluate((s) => Math.round(s.getBoundingClientRect().height))).toBeLessThanOrEqual(844);
      }
      await page.locator('.side .side-ai').click();
      await expect(page.locator('.ai-panel')).toBeVisible();
    });
  }

  test('phone CRM: no floating ☰ over the cards — the sections button is in the top bar', async ({ page }, info) => {
    test.skip(info.project.name !== 'mobile', 'phone only');
    await page.setViewportSize({ width: 390, height: 844 });
    await crm(page);
    await page.goto('/crm#dashboard');
    const toggle = page.locator('.mob-sidebar-toggle');
    await expect(toggle).toHaveCount(1);
    expect(await toggle.evaluate((el) => !!el.closest('header'))).toBe(true);
    await toggle.click();
    await expect(page.locator('.ws .side')).toHaveClass(/mob-open/);
    // The drawer is above its backdrop and fits the screen: an item can be tapped (07.12: the page's entrance animation
    // kept the drawer under the backdrop) and the section opens.
    const item = page.locator('.ws .side button[data-key]:not(.on)').last();
    const key = await item.getAttribute('data-key');
    await item.click();
    await expect(page).toHaveURL(new RegExp('#' + key + '$'));
    await expect(page.locator('.ws .side')).not.toHaveClass(/mob-open/);
  });

  for (const authed of [false, true]) {
    test(`phone header shows the complex's name next to the logo${authed ? ' (signed in)' : ''}`, async ({ page }, info) => {
      test.skip(info.project.name !== 'mobile', 'phone only');
      await page.setViewportSize({ width: 390, height: 844 });
      await mockCatalog(page);
      if (authed) {
        await page.addInitScript((u) => {
          const p = btoa(JSON.stringify({ exp: Math.floor(Date.now() / 1000) + 900 })).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
          localStorage.setItem('sitora.auth', JSON.stringify({ accessToken: 'h.' + p + '.s', refreshToken: 'r1', user: Object.assign({ name: u.fullName }, u) }));
        }, OWNER);
      }
      await page.goto('/');
      const word = page.locator('header .brand .brand-word');
      await expect(word).toBeVisible();
      await expect(word).toContainText(/\S/);
      // The name fits: it is not under the account button or the menu button.
      const [b, m] = await Promise.all([word.boundingBox(), page.locator('header .menu-btn').boundingBox()]);
      expect(b.x + b.width).toBeLessThanOrEqual(m.x);
    });
  }

  test('phone menu is opaque', async ({ page }, info) => {
    test.skip(info.project.name !== 'mobile', 'phone only');
    await mockCatalog(page);
    await page.goto('/');
    await page.locator('header .menu-btn').click();
    const bg = await page.locator('.mob-overlay').evaluate((el) => getComputedStyle(el).backgroundColor);
    expect(bg).toMatch(/^rgb\(/);
  });
});

// Hotfix: «График» of a deal stayed a skeleton for the owner, the building admin and the accountant —
// remindersCard was declared inside the apartment panel and called from the deal drawer (ReferenceError).
for (const role of ['Manager', 'Accountant']) {
  test(`deal «График»: the schedule table and the reminders show, no console errors (${role})`, async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop', 'the same drawer on a phone');
    const user = Object.assign({}, OWNER, { id: 'u-' + role, roles: [role], role, fullName: role + ' Тестов' });
    const DEAL = { id: 'd1', apartmentId: 'a1', apartmentNumber: 45, buildingName: 'Rich Towers', customerId: 'c1', customerName: 'Покупатель Тестов', stage: 'Payment', price: 120000, discount: 0, finalPrice: 120000, currency: 'TJS', createdAt: '2026-11-20T08:00:00Z' };
    const items = [0, 1, 2].map((k) => ({ id: 'i' + k, kind: k ? 'Monthly' : 'DownPayment', dueDate: ym(1 - k) + '-10', amountDue: 40000, amountPaid: k ? 0 : 40000, status: k ? 'Pending' : 'Paid', isOverdue: false }));
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    await page.route('**/health/live', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"status":"Healthy"}' }));
    await page.route('**/api/v1/**', (route) => {
      const p = new URL(route.request().url()).pathname.replace(/^\/api\/v1/, '');
      const json = (body) => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(body) });
      if (p === '/auth/me') return json(user);
      if (p === '/buildings') return json({ items: BUILDINGS, page: 1, pageSize: 100, totalCount: BUILDINGS.length });
      if (p === '/deals') return json({ items: [DEAL], page: 1, pageSize: 100, totalCount: 1 });
      if (p === '/deals/d1') return json(DEAL);
      if (p === '/deals/d1/schedule') return json({ dealId: 'd1', currency: 'TJS', total: 120000, paid: 40000, remaining: 80000, overdue: 0, downPaymentPct: 33, months: 2, paymentDay: 10, startDate: items[0].dueDate, items, payments: [] });
      if (p === '/deals/d1/reminders') return json([{ id: 'm1', event: 'payment_due_soon', channel: 'InApp', status: 'Sent', createdAt: '2026-12-01T05:00:00Z', dueDate: items[1].dueDate, createdBy: null }]);
      if (p.startsWith('/notifications')) return json({ unreadCount: 0, items: [] });
      if (/count|summary|stats|dashboard|status|tariff|brand|settings|rates/.test(p)) return json({});
      return json([]);
    });
    await page.addInitScript((u) => {
      const t = btoa(JSON.stringify({ exp: Math.floor(Date.now() / 1000) + 900 })).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
      localStorage.setItem('sitora.auth', JSON.stringify({ accessToken: 'h.' + t + '.s', refreshToken: 'r1', user: Object.assign({ name: u.fullName }, u) }));
    }, user);
    await page.goto('/crm#deals');
    await page.getByText('Покупатель Тестов').first().click();
    await page.getByRole('button', { name: 'График', exact: true }).click();
    await expect(page.locator('.rem-card h3')).toHaveText('Напоминания покупателю');
    await expect(page.locator('.rem-card .rem-log')).toHaveCount(1);
    await expect(page.locator('.drawer table, .modal table').first()).toBeVisible();
    expect(errors.filter((e) => /ReferenceError|is not defined/.test(e))).toEqual([]);
  });
}
