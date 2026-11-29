// Audit of 29.11: the catalog loads the apartments with one request per building (not one per floor), with the floor-by-floor
// path kept for an older API; the home page counts the blocks of the complex and does not mix in an old house without a block.
const { test, expect } = require('@playwright/test');
const { mockComplex } = require('./complex-mock');

const aptRequests = (page) => {
  const seen = [];
  page.on('request', (r) => { const p = new URL(r.url()).pathname; if (/\/api\/v1\/.*\/apartments$/.test(p)) seen.push(p); });
  return seen;
};

test('catalog: one request per building, ≤ 6 /apartments requests for the whole complex', async ({ page }) => {
  await mockComplex(page);
  const seen = aptRequests(page);
  await page.goto('/apartments');
  await expect(page.locator('.nr-unit-grid > *').first()).toBeVisible({ timeout: 30_000 });
  await page.waitForLoadState('networkidle');
  expect(seen.length, seen.join('\n')).toBeLessThanOrEqual(6);
  expect(seen.every((p) => /\/buildings\/[^/]+\/apartments$/.test(p))).toBe(true);
});

test('catalog: an older API without the new endpoint — the floor-by-floor path still shows the apartments', async ({ page }) => {
  await mockComplex(page, { legacy: true });
  const seen = aptRequests(page);
  await page.goto('/apartments');
  await expect(page.locator('.nr-unit-grid > *').first()).toBeVisible({ timeout: 30_000 });
  expect(seen.some((p) => /\/floors\/[^/]+\/apartments$/.test(p))).toBe(true);
});

test('home: the blocks of the complex, not the old house in TJS', async ({ page }) => {
  await mockComplex(page, { oldHouse: true });
  await page.goto('/');
  const layouts = page.locator('#layouts');
  await expect(layouts).toBeVisible({ timeout: 30_000 });
  await expect(layouts).not.toContainText('TJS');
  await expect(layouts).not.toContainText('318');
  await expect(layouts.locator('.nr-layout-price').first()).toContainText('$');
  // The hero: floors as the range of the blocks, the homes of the three blocks (no parking spaces or shops).
  const stats = page.locator('.nr-hero-stats');
  await expect(stats).toContainText('20–22');
  await expect(stats).not.toContainText('160');
  await expect(page.locator('#installment')).not.toContainText('TJS');
});
