// The owner's chessboard, its 3D and «День» with a mocked API: «Объекты» → «Шахматка и 3D» (block tabs, totals, floor sums,
// filters, the apartment card on hover and tap, the deal link), the switch to 3D without a reload (the same engine as the
// site, painted by payment and overdue), «День» (events with who did them, the day totals, the 30/90-day chart). Both themes
// pass AA; screenshots for the PR at 1440 / 375 (and 1920 for the chessboard).
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

const OWNER = { id: 'u1', email: 'owner@example.test', fullName: 'Владелец Тестов', roles: ['Owner'], role: 'Owner', organizationId: 'o1', organizationName: 'Rich Tower', buildingIds: [] };

const unit = (n, slot, status, extra) => Object.assign({ id: 'a' + n, number: n, planSlot: slot, rooms: 1 + (slot % 3), kind: 'Residential', area: 40 + slot * 12.5, price: (40 + slot * 12.5) * 11000, pricePerM2: 11000, currency: 'TJS', status, side: slot < 2 ? 'South' : 'North', outlook: slot % 2 ? 'Street' : 'Courtyard', overdue: false, deal: null, booking: null }, extra || {});
const deal = (id, pct, total, late) => ({ id, stage: 'Payment', customer: 'Джамшед Холов', manager: 'Демо-менеджер', total, paid: Math.round(total * pct / 100), debt: total - Math.round(total * pct / 100), overdue: late || 0, overdueDays: late ? 12 : null, paidPercent: pct, currency: 'TJS' });
function blockA() {
  const floors = [];
  for (let f = 5; f >= 1; f--) {
    const units = [0, 1, 2, 3].map((s) => {
      const n = (f - 1) * 4 + s + 1;
      if (f === 3 && s === 1) return unit(n, s, 'Sold', { overdue: true, deal: deal('dLate', 30, 600000, 45000) });
      if (f === 2 && s === 0) return unit(n, s, 'Sold', { deal: deal('dPaid', 100, 440000) });
      if (f === 4 && s === 2) return unit(n, s, 'Booked', { booking: { id: 'bk1', customer: 'Зарина Юсупова', expiresAt: '2026-12-10T10:00:00Z' } });
      if (f === 5 && s === 3) return unit(n, s, 'OnRequest');
      return unit(n, s, 'Free');
    });
    floors.push({ number: f, total: units.length, sold: units.filter((u) => u.status === 'Sold').length, units });
  }
  floors.push({ number: -1, total: 2, sold: 0, units: [unit(1, 10, 'Free', { kind: 'Parking', rooms: 0, area: 14 }), unit(2, 11, 'Free', { kind: 'Parking', rooms: 0, area: 14 })] });
  return floors;
}
const totals = (k) => ({ total: 22 * k, free: 17 * k, booked: 1 * k, sold: 2 * k, onRequest: 1 * k, area: 1300 * k, freeArea: 1000 * k, bookedArea: 65 * k, soldArea: 105 * k, contractsSum: 1040000 * k, received: 620000 * k, remaining: 420000 * k, overdue: 45000 * k });
function chessboard(q) {
  const A = { id: 'bA', name: 'Блок A', blockCode: 'A', floorsCount: 5, totals: totals(1), floors: blockA() };
  const B = { id: 'bB', name: 'Блок B', blockCode: 'B', floorsCount: 5, totals: totals(1), floors: blockA().map((f) => Object.assign({}, f, { units: f.units.map((u) => Object.assign({}, u, { id: 'b' + u.id })) })) };
  const blocks = q.get('buildingId') === 'bA' ? [A] : [A, B];
  return { asOf: '2026-12-09T09:30:00Z', money: true, currency: 'TJS', blocks, total: totals(blocks.length) };
}
const DAY = {
  date: '2026-12-09', asOf: '2026-12-09T14:10:00Z',
  summary: { soldCount: 2, soldArea: 105, receivedTjs: 620000, receivedUsd: 1200, newBookings: 3, cancellations: 1, debtEndOfDay: 45000 },
  events: [
    { at: '2026-12-09T10:05:00Z', kind: 'payment', actor: 'Бухгалтер Тестов', bySystem: false, subject: 'Джамшед Холов', apartmentNumber: 10, blockCode: 'A', amount: 180000, currency: 'TJS', before: null, after: null, dealId: 'dLate' },
    { at: '2026-12-09T08:40:00Z', kind: 'contract', actor: 'Демо-менеджер', bySystem: false, subject: 'Джамшед Холов', apartmentNumber: 10, blockCode: 'A', amount: 600000, currency: 'TJS', before: null, after: null, dealId: 'dLate' },
    { at: '2026-12-09T07:15:00Z', kind: 'price', actor: 'Админ объекта', bySystem: false, subject: null, apartmentNumber: 7, blockCode: 'A', amount: null, currency: 'TJS', before: 700000, after: 720000, dealId: null },
    { at: '2026-12-09T06:00:00Z', kind: 'bookingCancelled', actor: null, bySystem: true, subject: 'Фарид Каримов', apartmentNumber: 12, blockCode: 'B', amount: null, currency: null, before: null, after: null, dealId: null },
  ],
};
const series = (n) => ({ from: '2026-11-10', to: '2026-12-09', days: Array.from({ length: n }, (_, i) => { const d = new Date(Date.UTC(2026, 11, 9) - (n - 1 - i) * 864e5); return { date: d.toISOString().slice(0, 10), sold: i % 5 === 0 ? 2 : i % 3 === 0 ? 1 : 0, received: i % 2 ? 150000 + i * 1000 : 0, cancelled: i % 11 === 0 ? 1 : 0 }; }) });

async function mockApi(page) {
  const s = { chess: [], exports: [], series: [] };
  await page.route('**/health/live', (route) => route.fulfill({ status: 200, contentType: 'application/json', body: '{"status":"Healthy"}' }));
  await page.route('**/api/v1/**', (route) => {
    const url = new URL(route.request().url());
    const p = url.pathname.replace(/^\/api\/v1/, '');
    const json = (status, b) => route.fulfill({ status, contentType: status >= 400 ? 'application/problem+json' : 'application/json', body: JSON.stringify(b) });
    if (p === '/auth/me') return json(200, OWNER);
    if (p === '/dashboard/chessboard') { s.chess.push(url.searchParams.toString()); return json(200, chessboard(url.searchParams)); }
    if (p === '/dashboard/chessboard/export') { s.exports.push(url.searchParams.toString()); return route.fulfill({ status: 200, contentType: 'application/pdf', headers: { 'Content-Disposition': 'attachment; filename="shakhmatka.pdf"' }, body: '%PDF-1.4' }); }
    if (p === '/dashboard/day') return json(200, DAY);
    if (p === '/dashboard/day/series') { s.series.push(url.searchParams.get('days')); return json(200, series(+url.searchParams.get('days'))); }
    if (p === '/buildings') return json(200, { items: [{ id: 'bA', nameRu: 'Блок A', name: 'Блок A', blockCode: 'A', floorsCount: 5, isPublished: true }, { id: 'bB', nameRu: 'Блок B', name: 'Блок B', blockCode: 'B', floorsCount: 5, isPublished: true }], page: 1, pageSize: 100, totalCount: 2 });
    if (p.startsWith('/notifications/unread')) return json(200, { count: 0 });
    if (p === '/owner/site-plan') return json(204, null);
    if (/count|summary|stats|overview|status|tariff|brand|settings|pipeline/.test(p)) return json(200, {});
    return json(200, []);
  });
  await page.addInitScript((u) => {
    if (sessionStorage.getItem('seeded')) return;
    const pl = btoa(JSON.stringify({ exp: Math.floor(Date.now() / 1000) + 900 })).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
    localStorage.setItem('sitora.auth', JSON.stringify({ accessToken: 'h.' + pl + '.s', refreshToken: 'r1', user: Object.assign({ name: u.fullName }, u) }));
    localStorage.setItem('binosoz.wizard.done.' + u.organizationId, '1');
    localStorage.setItem('sitora.own.objTab', 'chess');
    sessionStorage.setItem('seeded', '1');
  }, OWNER);
  return s;
}

test('chessboard: blocks, totals, floor sums, filters, the card, export', async ({ page, isMobile }) => {
  const errors = []; page.on('pageerror', (e) => errors.push(e.message));
  const s = await mockApi(page);
  await page.goto('/crm#ownObjects');
  const ch = page.locator('.ch');
  await expect(ch.locator('[data-block=all]')).toHaveAttribute('aria-pressed', 'true');
  await expect(ch.locator('.ch-block')).toHaveCount(2);
  // Totals of «Все» = the response's total; floors go from the top down, parking separately.
  await expect(ch.locator('.ch-totals')).toContainText('44');
  await expect(ch.locator('.ch-totals')).toContainText('2 080 000 TJS');
  await expect(ch.locator('.ch-block').first().locator('.ch-floor').first()).toHaveText('5');
  await expect(ch.locator('.ch-block').first().locator('.ch-below')).toContainText('Паркинг и подвал');
  await expect(ch.locator('.ch-block').first().locator('.ch-fsum').nth(2)).toHaveText('1/4');
  // Overdue — the red frame; sold, booked and not for sale — their own classes.
  await expect(ch.locator('.ch-cell.late')).toHaveCount(2);
  await expect(ch.locator('.ch-cell.st-booked')).toHaveCount(2);
  await expect(ch.locator('.ch-cell.st-onrequest')).toHaveCount(2);

  // Block A only: the same response is filtered on the page.
  await ch.locator('[data-block=bA]').click();
  await expect(ch.locator('.ch-block')).toHaveCount(1);
  await expect(ch.locator('.ch-totals')).toContainText('1 040 000 TJS');

  // «С долгом» leaves one cell bright (the paid-up deal has no debt); the others are dimmed, not removed.
  await ch.getByText('С долгом').click();
  await expect(ch.locator('.ch-cell:not(.off)')).toHaveCount(1);
  await ch.getByText('С долгом').click();
  await ch.locator('select[name=status]').selectOption('overdue');
  await expect(ch.locator('.ch-cell:not(.off)')).toHaveCount(1);
  await ch.locator('select[name=status]').selectOption('');

  // Hover (desktop) — the tooltip card; tap — the card with the deal link.
  const late = ch.locator('.ch-cell.late').first();
  if (!isMobile) {
    await late.hover();
    await expect(ch.locator('.ch-tip')).toBeVisible();
    await expect(ch.locator('.ch-tip')).toContainText('Джамшед Холов');
  }
  await late.click();
  const modal = page.locator('.modal');
  await expect(modal).toContainText('Блок A');
  await expect(modal).toContainText('юг');
  await expect(modal).toContainText('30 %');
  await expect(modal).toContainText('45 000 TJS · 12 дн.');
  await expect(modal).toContainText('Демо-менеджер');
  await expect(modal.getByRole('button', { name: 'Открыть сделку' })).toBeVisible();
  await page.keyboard.press('Escape');

  await ch.getByRole('button', { name: '⬇ PDF' }).click();
  await expect.poll(() => s.exports.join('|')).toContain('format=pdf');
  expect(s.exports[0]).toContain('buildingId=bA');
  expect(errors).toEqual([]);
});

test('switch to 3D without a reload, paint by payment and overdue', async ({ page, isMobile }) => {
  test.skip(isMobile, 'the 3D scene is checked on the desktop project');
  const errors = []; page.on('pageerror', (e) => errors.push(e.message));
  const s = await mockApi(page);
  await page.goto('/crm#ownObjects');
  const ch = page.locator('.ch');
  await ch.locator('[data-block=bA]').click();
  const calls = s.chess.length;
  await ch.locator('[data-mode="3d"]').click();
  await expect(ch.locator('.ch-stage canvas')).toBeVisible({ timeout: 30000 });
  expect(s.chess.length).toBe(calls);
  await ch.locator('[data-paint=pay]').click();
  await expect(ch.locator('.ch-legend3d')).toContainText('0–25 %');
  await ch.locator('[data-paint=late]').click();
  await expect(ch.locator('.ch-legend3d')).toContainText('Просрочка');
  await ch.locator('[data-mode=grid]').click();
  await expect(ch.locator('.ch-cell').first()).toBeVisible();
  expect(errors).toEqual([]);
});

test('«День»: events with who did them, the day totals, the 30/90-day chart', async ({ page }) => {
  const errors = []; page.on('pageerror', (e) => errors.push(e.message));
  const s = await mockApi(page);
  await page.goto('/crm#ownDay');
  const pm = page.locator('.pm');
  await expect(pm.locator('.day-ev')).toHaveCount(4);
  await expect(pm.locator('.day-ev').first()).toContainText('Платёж');
  await expect(pm.locator('.day-ev').first()).toContainText('кто: Бухгалтер Тестов');
  await expect(pm.locator('.day-ev').first()).toContainText('+ 180 000 TJS');
  await expect(pm.locator('.day-ev.k-price')).toContainText('700 000 TJS → 720 000 TJS');
  await expect(pm.locator('.day-ev.k-bookingCancelled')).toContainText('автоматически');
  await expect(pm.locator('.day-kpis')).toContainText('620 000 TJS');
  await expect(pm.locator('.day-kpis')).toContainText('$1 200');
  await expect(pm.locator('.day-kpis')).toContainText('45 000 TJS');
  await expect(pm.locator('.pm-chart')).toHaveAttribute('aria-label', /Продажи и поступления по дням/);
  expect(s.series).toEqual(['30']);
  await pm.locator('[data-days="90"]').click();
  await expect.poll(() => s.series.join(',')).toBe('30,90');
  await expect(pm.locator('.pm-bar-g')).toHaveCount(90);
  expect(errors).toEqual([]);
});

for (const theme of ['light', 'dark']) {
  test(`contrast AA and screenshots (${theme} theme)`, async ({ page }, info) => {
    await mockApi(page);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.addInitScript((th) => localStorage.setItem('sitora.theme', th), theme);
    const sizes = info.project.name === 'desktop' ? [[1440, 900], [1920, 1080]] : [[375, 812]];
    for (const [w, hgt] of sizes) {
      await page.setViewportSize({ width: w, height: hgt });
      for (const k of ['ownObjects', 'ownDay']) {
        await page.goto('/crm#' + k); await page.reload();
        await expect(page.locator(k === 'ownDay' ? '.day-ev' : '.ch-cell').first()).toBeVisible();
        await page.waitForTimeout(800);
        await page.addScriptTag({ content: fs.readFileSync(path.join(__dirname, '../../check-contrast.js'), 'utf8') });
        const r = await page.evaluate(() => window.checkContrastDocument(document, window));
        expect(r.fails, k).toEqual([]);
        expect(r.hscroll, k).toBeFalsy();
        await page.screenshot({ path: info.outputPath(`chess-${k}-${theme}-${w}.png`), fullPage: true });
      }
    }
  });
}
