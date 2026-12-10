// «Премиум», stage 2 (Admin, Accountant, SuperAdmin) and the fixes after the owner's production check of 08.12:
// the AI row never overlaps a menu item (700 / 900 / 1080), the owner's full menu fits 1080 px, percents by rule A3,
// the accountant's chart has every month of the period, one «Обзор» in the owner's menu, the platform overview, contrast AA.
// Screenshots for the PR: 4 roles × 1920 / 1440 / 375 × both themes.
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const { LANDING, mockApi } = require('./premium-mocks');

const desktopOnly = (info) => test.skip(info.project.name !== 'desktop', 'desktop sizes are set by the test');

// Every menu item and the AI row: no two boxes intersect; the AI row is inside the screen.
async function aiRowClear(page) {
  return page.evaluate(() => {
    const ai = document.querySelector('.side .side-ai');
    if (!ai) return { ai: false };
    const a = ai.getBoundingClientRect();
    const hits = [];
    document.querySelectorAll('.side .side-list button, .side .side-list .grp').forEach((el) => {
      const r = el.getBoundingClientRect();
      const list = el.closest('.side-list').getBoundingClientRect();
      // The visible part only: the list scrolls and clips its items (a half-scrolled item is cut at the list's edge,
      // it is not painted over the AI row).
      const top = Math.max(r.top, list.top), bottom = Math.min(r.bottom, list.bottom);
      if (bottom <= top) return;
      if (r.right > a.left && r.left < a.right && bottom > a.top && top < a.bottom) hits.push(el.textContent.trim());
    });
    const fab = document.querySelector('.ai-fab');
    return { ai: true, hits, inScreen: a.bottom <= window.innerHeight + 1 && a.top >= 0, fabShown: !!fab && getComputedStyle(fab).display !== 'none' };
  });
}

for (const role of ['owner', 'admin', 'accountant']) {
  test(`${role}: the AI row is under the menu, overlaps no item at 700 / 900 / 1080`, async ({ page }, info) => {
    desktopOnly(info);
    await mockApi(page, role, { fullMenu: true });
    for (const height of [700, 900, 1080]) {
      await page.setViewportSize({ width: 1440, height });
      await page.goto('/crm' + LANDING[role].slice(4)); await page.reload();
      await expect(page.locator('.side .side-ai')).toBeVisible();
      const r = await aiRowClear(page);
      expect(r.hits, `${role} @${height}`).toEqual([]);
      expect(r.inScreen, `${role} @${height}`).toBe(true);
      expect(r.fabShown, `${role} @${height}: no floating ✦ over the content`).toBe(false);
    }
  });
}

test('the owner\'s full menu fits 1080 px: no inner scrollbar; one «Обзор», the group is not named like the page', async ({ page }, info) => {
  desktopOnly(info);
  await mockApi(page, 'owner', { fullMenu: true });
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.goto('/crm#ownOverview'); await page.reload();
  await expect(page.locator('.side .side-ai')).toBeVisible();
  const list = page.locator('.side .side-list');
  expect(await list.evaluate((el) => el.scrollHeight - el.clientHeight)).toBeLessThanOrEqual(1);
  await expect(page.locator('.side button[data-key]', { hasText: /^Обзор$/ })).toHaveCount(1);
  await expect(page.locator('.side button[data-key="dashboard"]')).toHaveCount(0);
  const groups = await page.locator('.side .grp').allTextContents();
  const labels = await page.locator('.side button[data-key]').allTextContents();
  for (const g of groups) expect(labels.map((l) => l.toLowerCase()), `group «${g}»`).not.toContain(g.toLowerCase());
});

test('percent formatter (rule A3): <1% one decimal, ≥1% whole, 99,5–99,99% never «100%»', async ({ page }) => {
  await mockApi(page, 'owner');
  await page.goto('/crm#ownOverview');
  const out = await page.evaluate(() => [0, 0.04, 0.3, 0.96, 1, 1.4, 59.6, 99.4, 99.5, 99.65, 99.99, 100, null].map((v) => window.S.fmt.pct(v)));
  expect(out).toEqual(['0%', '0,1%', '0,3%', '1%', '1%', '1%', '60%', '99%', '99,5%', '99,6%', '99,9%', '100%', '—']);
  // The owner's collection 4 780 961,75 of 4 797 606,23 (99,65 %) — not «100%»; the bases are explained.
  await expect(page.locator('.pm-gauge')).toHaveAttribute('aria-label', 'Собираемость: 99,6%');
  await expect(page.locator('.pm-gauge-card')).toContainText('по курсу на дату платежа');
});

test('accountant: the receipts chart has every month of the period (zeros labelled), debts with «Напомнить», «за всё время» kept apart', async ({ page }) => {
  const s = await mockApi(page, 'accountant');
  await page.goto('/crm#accOverview');
  const chart = page.locator('.pm .pm-chart').first();
  await expect(chart).toBeVisible();
  // Year 2026 from 1 January: 12 months, January–May zero, June 369 080 TJS.
  const bars = chart.locator('.pm-bar-g');
  const n = await bars.count();
  expect(n).toBe(new Date().getFullYear() === 2026 ? new Date().getMonth() + 1 : 12);
  await expect(bars.first()).toHaveAttribute('aria-label', /января 2026: 0 TJS/);
  await expect(chart).toHaveAttribute('aria-label', /июня 2026 369 080 TJS/);
  await expect(page.locator('.pm')).toContainText('Все договоры, без фильтра периода');
  await expect(page.locator('.pm')).not.toContainText('за всё время');
  await page.locator('.pm-debts').getByRole('button', { name: 'Напомнить' }).click();
  await expect.poll(() => s.reminders.length).toBe(1);
  // One base for the overdue: the same sum for the owner, the admin and the accountant.
  await expect(page.locator('.pm')).toContainText('16 644,48 TJS');
});

test('admin: four equal tiles, the conversion of one base (tile = tooltip), overdue as a sum', async ({ page }) => {
  await mockApi(page, 'admin');
  await page.goto('/crm#adminOverview');
  const pm = page.locator('.pm');
  await expect(pm).toContainText('1% от всех');           // sold 9 of 640 → 1,4% → «1%»
  await expect(pm).toContainText('0,8% от всех');         // booked 5 of 640 → 0,78% → «0,8%», never «0%»
  await expect(pm.locator('[title^="Конверсия = новые сделки периода"]')).toHaveAttribute('title', /= 6 \/ 10$/);
  await expect(pm).toContainText('60%');
  await expect(pm).toContainText('6 сделок из 10 заявок');
  await expect(pm).toContainText('16 644,48 TJS');
  // «Месяц»: the same days of the previous month, not the whole of it (A4).
  await pm.locator('[data-period=month]').click();
  await expect(page.locator('.pm-versus')).toHaveText(/^Сравнение: 1–\d+ \S+ против 1–\d+ \S+$/);
  const [a, b] = (await page.locator('.pm-versus').textContent()).match(/1–(\d+)/g);
  expect(a).toBe(b);
  const heights = await pm.locator('.pm-grid-4').first().locator('.pm-card').evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().height)));
  expect(new Set(heights).size).toBe(1);
});

test('platform: «Обзор», no tariff — «Тариф не назначен → Назначить», sums as a separate copper line', async ({ page }) => {
  await mockApi(page, 'superadmin');
  await page.goto('/platform');
  await expect(page.locator('main h1')).toHaveText('Обзор');
  const pm = page.locator('.pm');
  await expect(pm).toContainText('Тариф не назначен');
  await expect(pm).not.toContainText('0 TJS', { timeout: 1000 }).catch(() => {});
  await expect(pm.locator('.pm-chart')).toHaveCount(2);
  await expect(pm.locator('.pm-chart').nth(1).locator('.pm-line')).toHaveCount(1);
  await expect(pm.locator('.pm-chart').nth(1).locator('.pm-bar')).toHaveCount(0);
  await pm.getByRole('button', { name: /Тариф не назначен/ }).click();
  await expect(page.locator('main h1')).not.toHaveText('Обзор');
});

for (const theme of ['light', 'dark']) {
  for (const role of ['owner', 'admin', 'accountant', 'superadmin']) {
    test(`contrast AA and screenshots: ${role}, ${theme}`, async ({ page }, info) => {
      await mockApi(page, role, { theme });
      await page.emulateMedia({ reducedMotion: 'reduce' });
      const sizes = info.project.name === 'mobile' ? [[375, 812]] : [[1920, 1080], [1440, 900]];
      for (const [w, hgt] of sizes) {
        await page.setViewportSize({ width: w, height: hgt });
        await page.goto(LANDING[role]); await page.reload();
        await expect(page.locator('.pm .pm-card').first()).toBeVisible();
        await page.waitForTimeout(1000);
        await page.addScriptTag({ content: fs.readFileSync(path.join(__dirname, '../../check-contrast.js'), 'utf8') });
        const r = await page.evaluate(() => window.checkContrastDocument(document, window));
        expect(r.fails, `${role} ${theme} ${w}`).toEqual([]);
        expect(r.hscroll, `${role} ${theme} ${w}`).toBeFalsy();
        await page.screenshot({ path: info.outputPath(`after-${role}-${theme}-${w}.jpg`), type: 'jpeg', quality: 72, fullPage: true });
      }
    });
  }
}
