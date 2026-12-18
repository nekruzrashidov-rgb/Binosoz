// Owner control and the CRM top bar (PROMPT_NAZORATI_OWNER, PR Б) with a mocked API: the header has no public-site links,
// the house switch and «Поиск… Ctrl K» (sections and API hits, arrows and Enter); «Контроль» — approve / reject a request,
// the settings save; a critical action waiting for approval (202) says so and is not reported as an error; «Журнал
// действий» — filters go to the API, IP and device shown. Both themes pass AA; screenshots at 1440 / 375.
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

const OWNER = { id: 'u1', email: 'owner@example.test', fullName: 'Владелец Тестов', roles: ['Owner'], role: 'Owner', organizationId: 'o1', organizationName: 'Rich Tower', buildingIds: [] };
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36';

async function mockApi(page) {
  const s = { decided: [], settings: null, audit: [], search: [] };
  let approvals = [
    { id: 'ap1', kind: 'PaymentReversal', status: 'Pending', summary: 'Блок A, кв. 45: сторно платежа 2 500 TJS от 05.12.2026 (Джамшед Холов)', buildingId: 'bA', requestedById: 'acc', requestedBy: 'Бухгалтер Тестов', createdAt: '2026-12-09T08:00:00Z', decidedById: null, decidedBy: null, decidedAt: null, decisionNote: null },
    { id: 'ap2', kind: 'Discount', status: 'Pending', summary: 'Блок B, кв. 12: скидка 90 000 TJS (10 %, порог 5 %)', buildingId: 'bB', requestedById: 'm1', requestedBy: 'Демо-менеджер', createdAt: '2026-12-09T09:00:00Z', decidedById: null, decidedBy: null, decidedAt: null, decisionNote: null },
  ];
  await page.route('**/health/live', (route) => route.fulfill({ status: 200, contentType: 'application/json', body: '{"status":"Healthy"}' }));
  await page.route('**/api/v1/**', async (route) => {
    const req = route.request(); const url = new URL(req.url());
    const p = url.pathname.replace(/^\/api\/v1/, '');
    const json = (status, b) => route.fulfill({ status, contentType: status >= 400 ? 'application/problem+json' : 'application/json', body: JSON.stringify(b) });
    if (p === '/auth/me') return json(200, OWNER);
    if (p === '/approvals') return json(200, approvals);
    const m = /^\/approvals\/(\w+)\/(approve|reject)$/.exec(p);
    if (m) {
      s.decided.push(m[1] + ':' + m[2]);
      approvals = approvals.map((a) => (a.id === m[1] ? Object.assign({}, a, { status: m[2] === 'approve' ? 'Approved' : 'Rejected', decidedBy: 'Владелец Тестов', decidedAt: '2026-12-09T10:00:00Z', decisionNote: (req.postDataJSON() || {}).note || null }) : a));
      return json(200, approvals.find((a) => a.id === m[1]));
    }
    if (p === '/owner/control-settings') {
      if (req.method() === 'PUT') { s.settings = req.postDataJSON(); return json(200, s.settings); }
      return json(200, s.settings || { discountPercent: 5, cashAmountTjs: 50000, requireApproval: ['PaymentReversal'], dailySummary: true, dailySummaryHour: 20 });
    }
    if (p === '/payments/p1/reverse') return json(202, { approvalId: 'ap9', kind: 'PaymentReversal', summary: 'сторно', code: 'approval_required', message: 'Действие отправлено владельцу на одобрение' });
    if (p === '/search') { s.search.push(url.searchParams.get('q')); return json(200, [{ kind: 'customer', id: 'c1', title: 'Джамшед Холов', subtitle: '+992 90 123 45 67', dealId: null, buildingId: null }, { kind: 'apartment', id: 'a45', title: 'Блок A, кв. 45', subtitle: null, dealId: null, buildingId: 'bA', building: 'Блок A', floor: 5, status: 'Sold' }]); }
    if (p === '/audit') {
      s.audit.push(url.searchParams.toString());
      return json(200, { items: [{ id: 'l1', userId: 'acc', userEmail: 'acc@example.test', userName: 'Бухгалтер Тестов', entity: 'Payment', entityId: 'p1', action: 'Reversed', before: '{"Amount":2500}', after: '{"Amount":-2500}', at: '2026-12-09T08:00:00Z', ip: '10.0.0.7', userAgent: UA, entityName: 'Джамшед Холов', apartmentNumber: 45, apartmentCode: 'A-45' }], page: 1, pageSize: 100, totalCount: 1 });
    }
    if (p === '/users') return json(200, { items: [{ id: 'acc', email: 'acc@example.test', fullName: 'Бухгалтер Тестов', roles: ['Accountant'], isActive: true }], page: 1, pageSize: 100, totalCount: 1 });
    if (p === '/buildings') return json(200, { items: [{ id: 'bA', nameRu: 'Блок A', name: 'Блок A', blockCode: 'A', isPublished: true }, { id: 'bB', nameRu: 'Блок B', name: 'Блок B', blockCode: 'B', isPublished: true }], page: 1, pageSize: 100, totalCount: 2 });
    if (p.startsWith('/notifications/unread')) return json(200, { count: 0 });
    if (/count|summary|stats|overview|status|tariff|brand|settings|pipeline|dashboard/.test(p)) return json(200, {});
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

test('top bar: no site links, the house switch, «Открыть сайт» in the profile menu', async ({ page, isMobile }) => {
  await mockApi(page);
  await page.goto('/crm#ownControl');
  const top = page.locator('header.top');
  await expect(top.locator('.brand')).toHaveAttribute('href', '/crm');
  await expect(top.locator('nav.nav')).toHaveCount(0);
  await expect(top.getByRole('link', { name: 'Главная' })).toHaveCount(0);
  await expect(top.getByRole('link', { name: 'Управление' })).toHaveCount(0);
  if (!isMobile) {
    await expect(top.locator('select[name=house] option')).toHaveCount(3);
    await expect(top.locator('.srch-btn')).toContainText('Поиск…');
    await top.locator('.userchip').click();
    await expect(top.getByRole('menuitem', { name: 'Открыть сайт' })).toBeVisible();
    await top.locator('select[name=house]').selectOption('bA');
    await expect(page).toHaveURL(/building=bA/);
  }
});

test('Ctrl+K: sections and API hits, arrows and Enter', async ({ page }) => {
  const s = await mockApi(page);
  await page.goto('/crm#ownControl');
  await expect(page.locator('.ctl-req').first()).toBeVisible();
  await page.keyboard.press('Control+k');
  const dlg = page.getByRole('dialog', { name: 'Поиск' });
  await expect(dlg).toBeVisible();
  const input = dlg.locator('.srch-input');
  await expect(input).toBeFocused();
  await input.fill('Холов');
  await expect(dlg.locator('.srch-item')).toHaveCount(2);
  await expect(dlg.locator('.srch-item').first()).toContainText('Джамшед Холов');
  expect(s.search).toContain('Холов');
  await expect(dlg.locator('.srch-item').nth(1)).toContainText('Блок A · 5 этаж');
  await page.keyboard.press('Escape');
  await page.keyboard.press('Control+k');
  await page.locator('.srch-input').fill('Деньг');
  await expect(page.locator('.srch-item').first()).toContainText('Деньги');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#ownMoney/);
});

test('«Контроль»: approve and reject, settings saved; 202 is «sent for approval», not an error', async ({ page }) => {
  const s = await mockApi(page);
  await page.goto('/crm#ownControl');
  const req1 = page.locator('.ctl-req[data-id=ap1]');
  await expect(req1).toContainText('сторно платежа 2 500 TJS');
  await expect(req1).toContainText('Запросил: Бухгалтер Тестов');
  await req1.getByRole('button', { name: 'Одобрить' }).click();
  await expect(page.locator('.ctl-req[data-id=ap1]')).toContainText('Одобрено · Владелец Тестов');
  await page.locator('.ctl-req[data-id=ap2]').getByRole('button', { name: 'Отклонить' }).click();
  await page.locator('#reason-input').fill('Слишком большая скидка');
  await page.locator('.modal .actions .btn:not(.ghost)').click();
  await expect(page.locator('.ctl-req[data-id=ap2]')).toContainText('Отклонено');
  expect(s.decided).toEqual(['ap1:approve', 'ap2:reject']);

  await page.locator('[data-tab=settings]').click();
  await page.locator('#ctl-k-DealCancel').check();
  await page.locator('input[name=discountPercent]').fill('7');
  await page.getByRole('button', { name: 'Сохранить' }).click();
  await expect.poll(() => s.settings && s.settings.requireApproval.join(',')).toBe('DealCancel,PaymentReversal');
  expect(s.settings.discountPercent).toBe(7);

  const r = await page.evaluate(() => window.S.api.reversePayment('p1', 'тест').then(() => 'ok', (e) => (e.approval ? 'approval' : 'error')));
  expect(r).toBe('approval');
  await expect(page.locator('.toast').last()).toContainText('Отправлено владельцу на одобрение');
});

test('«Журнал действий»: filters go to the API; IP and device', async ({ page }) => {
  const s = await mockApi(page);
  await page.goto('/crm#audit');
  await expect(page.locator('.jr-dev').first()).toContainText('10.0.0.7');
  await expect(page.locator('.jr-dev').first()).toContainText('Chrome · Windows');
  await expect(page.locator('.pm')).toContainText('изменить или удалить запись нельзя');
  await page.locator('select[name=kind]').selectOption('money');
  await expect.poll(() => s.audit[s.audit.length - 1]).toContain('kind=money');
  await page.locator('select[name=userId]').selectOption('acc');
  await expect.poll(() => s.audit[s.audit.length - 1]).toContain('userId=acc');
  await page.locator('select[name=buildingId]').selectOption('bA');
  await expect.poll(() => s.audit[s.audit.length - 1]).toContain('buildingId=bA');
});

for (const theme of ['light', 'dark']) {
  test(`contrast AA and screenshots (${theme} theme)`, async ({ page }, info) => {
    await mockApi(page);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.addInitScript((th) => localStorage.setItem('sitora.theme', th), theme);
    for (const k of ['ownControl', 'audit']) {
      await page.goto('/crm#' + k); await page.reload();
      await expect(page.locator(k === 'audit' ? '.jr-dev' : '.ctl-req').first()).toBeVisible();
      await page.waitForTimeout(600);
      await page.addScriptTag({ content: fs.readFileSync(path.join(__dirname, '../../check-contrast.js'), 'utf8') });
      const r = await page.evaluate(() => window.checkContrastDocument(document, window));
      expect(r.fails, k).toEqual([]);
      expect(r.hscroll, k).toBeFalsy();
      await page.screenshot({ path: info.outputPath(`control-${k}-${theme}-${info.project.name}.png`), fullPage: true });
    }
    await page.locator('.srch-btn').click();
    await page.locator('.srch-input').fill('Холов');
    await expect(page.locator('.srch-item')).toHaveCount(2);
    await page.screenshot({ path: info.outputPath(`control-search-${theme}-${info.project.name}.png`) });
  });
}
