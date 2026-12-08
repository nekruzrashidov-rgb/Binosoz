// The owner's cabinet in the «Премиум» design (stage 1) with a mocked API: four pages (Обзор, Деньги, Продажи, Объекты),
// one GET /dashboard/owner per screen; the filters change every number and stay in the URL and after a reload; an empty
// period shows an empty state; both themes pass AA. Screenshots for the PR: both themes, 1440 and 375 px.
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

const OWNER = { id: 'u1', email: 'owner@example.test', fullName: 'Владелец Тестов', roles: ['Owner'], role: 'Owner', organizationId: 'o1', organizationName: 'Rich Tower', buildingIds: [] };
const B = [{ id: 'bA', name: 'Блок A', blockCode: 'A' }, { id: 'bB', name: 'Блок B', blockCode: 'B' }];

// The answer depends on the filters: building A has its own numbers; the year 2020 is empty.
function dashboard(q) {
  const a = q.get('buildingId') === 'bA'; const empty = (q.get('from') || '').startsWith('2020');
  const k = empty ? 0 : a ? 0.6 : 1; const usd = q.get('currency') === 'USD';
  const f = (v) => Math.round((v * k) / (usd ? 10.9 : 1));
  const months = ['2026-01', '2026-02', '2026-03', '2026-04', '2026-05', '2026-06', '2026-07', '2026-08', '2026-09', '2026-10', '2026-11', '2026-12'];
  const inc = [0, 0, 0, 0, 0, 437810, 766746, 1155707, 1075988, 1621415, 601322, 49002];
  return {
    asOf: '2026-12-07T09:30:00Z', from: q.get('from') || '2026-01-01', to: q.get('to') || '2026-12-07', currency: usd ? 'USD' : 'TJS', usdRate: 10.9234, usdRateDate: '2026-12-06',
    buildings: B, managers: [{ id: 'm1', name: 'Демо-менеджер' }],
    money: { income: f(5707990), incomePayments: f(5707990), incomeOther: 0, expense: f(948400), balance: f(4759590), collectionPercent: empty ? null : 92.4, dueToDate: f(6200000), paidToDate: f(5729000),
      contractsTotal: f(12800000), received: f(5707990), expected: f(6560000), overdue: f(212000), overdueDeals: empty ? 0 : 1,
      byMonth: months.map((m, i) => ({ month: m, income: f(inc[i]), expense: f(i > 4 ? 80000 : 0), deals: empty ? 0 : i > 4 ? 2 : 0, dealsSum: f(i > 4 ? 900000 : 0) })),
      incomeByCategory: empty ? [] : [{ category: 'ApartmentPayment', amount: f(5707990) }],
      expenseByCategory: empty ? [] : [{ category: 'Salaries', amount: f(472000) }, { category: 'Materials', amount: f(418900) }, { category: 'Construction', amount: f(45000) }, { category: 'Marketing', amount: f(12500) }],
      recent: empty ? [] : [{ date: '2026-12-05', kind: 'payment', title: 'Джамшед Холов, A-105', amount: f(49002), dealId: 'd6' }, { date: '2026-11-30', kind: 'expense', title: 'Зарплата бригады за ноябрь', amount: -f(84000) }],
      upcoming: empty ? [] : [{ date: '2026-11-15', kind: 'due', title: 'Демо-покупатель, A-91', amount: f(1791), dealId: 'd5', overdue: true }, { date: '2026-12-10', kind: 'due', title: 'Зарина Юсупова, A-153', amount: f(5551), dealId: 'd7', overdue: false }] },
    sales: { funnel: [['Lead', 15], ['Showing', 12], ['Booking', 11], ['Contract', 9], ['Payment', 7], ['Completed', 4]].map(([step, n]) => ({ step, count: empty ? 0 : n })),
      sources: empty ? [] : [{ category: 'Website', amount: 4 }, { category: 'Office', amount: 2 }, { category: 'Social', amount: 2 }, { category: 'Phone', amount: 1 }],
      leads: empty ? 0 : 10, leads7Days: 3, openDeals: 8, unassignedLeads: 2, dealsInPeriod: empty ? 0 : 14, dealsSumInPeriod: f(1350000) },
    objects: { buildings: (a ? [B[0]] : B).map((b, i) => ({ id: b.id, name: b.name, blockCode: b.blockCode, total: 224 - i * 16, free: 200 - i * 20, booked: 2, sold: 9 - i * 9, onRequest: 0, soldPercent: i ? 0 : 4, constructionPercent: i ? 60 : 64, stages: 6 - i * 3, materials: i ? 0 : f(11430), contractsSum: i ? 0 : f(12800000) })),
      total: { id: null, name: '', blockCode: null, total: a ? 224 : 432, free: a ? 200 : 380, booked: a ? 2 : 4, sold: 9, onRequest: 0, soldPercent: a ? 4 : 2.1, constructionPercent: 62, stages: 9, materials: f(11430), contractsSum: f(12800000) } },
    attention: { overdueDeals: empty ? 0 : 1, overdueAmount: f(212000), expiringBookings: 1, unassignedLeads: 2 },
  };
}

async function mockApi(page) {
  const s = { queries: [] };
  await page.route('**/health/live', (route) => route.fulfill({ status: 200, contentType: 'application/json', body: '{"status":"Healthy"}' }));
  await page.route('**/api/v1/**', (route) => {
    const url = new URL(route.request().url());
    const p = url.pathname.replace(/^\/api\/v1/, '');
    const json = (status, b) => route.fulfill({ status, contentType: status >= 400 ? 'application/problem+json' : 'application/json', body: JSON.stringify(b) });
    if (p === '/auth/me') return json(200, OWNER);
    if (p === '/dashboard/owner') { s.queries.push(url.searchParams.toString()); return json(200, dashboard(url.searchParams)); }
    if (p === '/buildings') return json(200, { items: B.map((b) => ({ id: b.id, nameRu: b.name, name: b.name, blockCode: b.blockCode, isPublished: true })), page: 1, pageSize: 100, totalCount: 2 });
    if (p.startsWith('/notifications/unread')) return json(200, { count: 0 });
    if (/count|summary|stats|overview|status|tariff|brand|settings|pipeline/.test(p)) return json(200, {});
    return json(200, []);
  });
  await page.addInitScript((u) => {
    if (sessionStorage.getItem('seeded')) return;
    const pl = btoa(JSON.stringify({ exp: Math.floor(Date.now() / 1000) + 900 })).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
    localStorage.setItem('sitora.auth', JSON.stringify({ accessToken: 'h.' + pl + '.s', refreshToken: 'r1', user: Object.assign({ name: u.fullName }, u) }));
    localStorage.setItem('binosoz.wizard.done.' + u.organizationId, '1');
    sessionStorage.setItem('seeded', '1');
  }, OWNER);
  return s;
}

test('four pages: Обзор → Деньги → Продажи → Объекты, real numbers from one request each', async ({ page }) => {
  const errors = []; page.on('pageerror', (e) => errors.push(e.message));
  await mockApi(page);
  await page.goto('/crm#ownOverview');
  const pm = page.locator('.pm');
  await expect(pm.locator('.pm-hero')).toContainText('Сальдо за период');
  await expect(pm.locator('.pm-hero-value')).toHaveText('+ 4 759 590 TJS');
  await expect(pm.locator('.pm-hero')).toContainText('+ 5 707 990 TJS');
  await expect(pm.locator('.pm-hero')).toContainText('− 948 400 TJS');
  await expect(pm.locator('.pm-gauge')).toHaveAttribute('aria-label', /Собираемость: 92,4 %/);
  await expect(pm.locator('.pm-live')).toContainText('данные на');
  await expect(pm.locator('.pm-alert')).toHaveCount(3);

  // A card leads to its page.
  await pm.getByRole('button', { name: /Ждём от покупателей/ }).click();
  await expect(page).toHaveURL(/#ownMoney/);
  await expect(page.locator('.pm .pm-chart').first()).toHaveAttribute('aria-label', /Поступления по месяцам: .*ноября 2026 601 322 TJS.*Итого 5 707 990 TJS.*Сумма договоров 12 800 000 TJS/);
  await expect(page.locator('.pm')).toContainText('Зарплата бригады за ноябрь');
  await expect(page.locator('.pm .pm-feed li.late')).toContainText('просрочено');

  await page.goto('/crm#ownSales'); await page.reload();
  await expect(page.locator('.pm .pm-hbars').first()).toHaveAttribute('aria-label', /Путь клиента: Заявки 15; Показ 12 · 80%/);
  await expect(page.locator('.pm')).toContainText('Сайт');

  await page.goto('/crm#ownObjects'); await page.reload();
  await expect(page.locator('.pm .pm-obj')).toHaveCount(3);
  await expect(page.locator('.pm .pm-obj').first()).toContainText('Блок A');
  await expect(page.locator('.pm .pm-obj-total')).toContainText('Итог по ЖК');
  expect(errors).toEqual([]);
});

test('filters: period and building change the numbers, stay in the URL and after a reload; «Сбросить»; empty period', async ({ page }) => {
  const s = await mockApi(page);
  await page.goto('/crm#ownMoney');
  const pm = page.locator('.pm');
  await expect(pm.locator('.pm-sums')).toContainText('+ 5 707 990 TJS');

  await pm.locator('select[name=building]').selectOption('bA');
  await expect(pm.locator('.pm-sums')).toContainText('+ 3 424 794 TJS');
  expect(s.queries[s.queries.length - 1]).toContain('buildingId=bA');
  await expect(page).toHaveURL(/building=bA/);

  await pm.locator('[data-period=quarter]').click();
  await expect(page).toHaveURL(/period=quarter/);
  expect(s.queries[s.queries.length - 1]).toMatch(/from=2\d{3}-(01|04|07|10)-01/);

  await pm.locator('[data-currency=USD]').click();
  await expect(pm.locator('.pm-note')).toContainText('оценочно по курсу НБТ 10,9234');
  await expect(pm.locator('.pm-sums')).toContainText('$');

  await page.reload();
  await expect(page.locator('.pm select[name=building]')).toHaveValue('bA');
  await expect(page.locator('.pm [data-period=quarter]')).toHaveAttribute('aria-pressed', 'true');

  // The filters are shared by the four pages: «Объекты» opens with building A.
  await page.goto('/crm?building=bA#ownObjects'); await page.reload();
  await expect(page.locator('.pm .pm-obj')).toHaveCount(1);

  await page.goto('/crm#ownMoney'); await page.reload();
  await page.locator('.pm').getByRole('button', { name: 'Сбросить' }).click();
  await expect(page.locator('.pm select[name=building]')).toHaveValue('');
  await expect(page).not.toHaveURL(/building=/);

  await page.locator('.pm [data-period=custom]').click();
  await page.locator('.pm input[name=from]').fill('2020-01-01');
  await page.locator('.pm input[name=from]').dispatchEvent('change');
  await page.locator('.pm input[name=to]').fill('2020-03-31');
  await page.locator('.pm input[name=to]').dispatchEvent('change');
  await expect(page.locator('.pm')).toContainText('За период поступлений нет');
  await expect(page.locator('.pm')).toContainText('За период операций нет');
});

for (const theme of ['light', 'dark']) {
  test(`contrast AA and screenshots (${theme} theme)`, async ({ page }, info) => {
    await mockApi(page);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.addInitScript((th) => localStorage.setItem('sitora.theme', th), theme);
    for (const k of ['ownOverview', 'ownMoney', 'ownSales', 'ownObjects']) {
      await page.goto('/crm#' + k); await page.reload();
      await expect(page.locator('.pm .pm-card').first()).toBeVisible();
      await page.waitForTimeout(1200);
      await page.addScriptTag({ content: fs.readFileSync(path.join(__dirname, '../../check-contrast.js'), 'utf8') });
      const r = await page.evaluate(() => window.checkContrastDocument(document, window));
      expect(r.fails, k).toEqual([]);
      expect(r.hscroll, k).toBeFalsy();
      await page.screenshot({ path: info.outputPath(`owner-${k}-${theme}-${info.project.name}.png`), fullPage: true });
    }
  });
}
