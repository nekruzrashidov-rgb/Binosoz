// Drawings and renders made by frontend/tools/blender from the site's own data (PROMPT_3D_BLENDER_FULL, stage 1): the card's
// «План / Чертёж / 3D» and «Скачать план (PDF)», the gallery's «Чертежи» and «Рендеры дома», the site plan on /about.
// Every picture keeps its honest note: «Визуализация, мебель — пример», «Концепт, не проектная документация»,
// «Визуализация 3D-модели, концепт».
const { test, expect } = require('@playwright/test');
const { mockComplex } = require('./complex-mock');

test('the apartment card: colour plan, drawing with the stamp, 3D, PDF link', async ({ page }) => {
  await mockComplex(page);
  await page.goto('/apartments');
  await page.locator('.nr-unit, .nr-unit-card').first().click();
  const view = page.locator('.nr-planview').first();
  await expect(view.getByRole('tab', { name: 'План' })).toHaveAttribute('aria-selected', 'true');
  await expect(view.locator('img')).toHaveAttribute('src', /\/img\/plans\/p[0-9a-f]{8}-1600\.webp$/);
  await expect.poll(() => view.locator('img').evaluate((e) => e.complete && e.naturalWidth > 0)).toBe(true);
  await expect(view.locator('.nr-plan-note')).toHaveText('Визуализация, мебель — пример');
  const pdf = view.locator('.nr-planview-pdf');
  await expect(pdf).toHaveText(/Скачать план \(PDF\)/);
  await expect(pdf).toHaveAttribute('href', /\/apartments\/[^/]+\/plan\.pdf\?lang=ru$/);

  await view.getByRole('tab', { name: 'Чертёж' }).click();
  const sheet = view.locator('.nr-sheet svg');
  await expect(sheet).toBeVisible();
  // The stamp: the apartment's number and today's date are put in; no token is left.
  await expect.poll(() => sheet.evaluate((s) => s.textContent)).toMatch(/Квартира № \d+/);
  expect(await sheet.evaluate((s) => s.textContent)).not.toContain('{{');
  await expect(view.locator('.nr-plan-note')).toHaveText('Концепт, не проектная документация');

  // Arrows move between the tabs (a tablist).
  await view.getByRole('tab', { name: 'Чертёж' }).press('ArrowRight');
  await expect(view.getByRole('tab', { name: '3D' })).toHaveAttribute('aria-selected', 'true');
  await expect(view.getByRole('button', { name: 'Показать на 3D-модели' })).toBeVisible();
});

test('the gallery: «Рендеры дома» and «Чертежи», each signed', async ({ page }) => {
  await mockComplex(page);
  await page.goto('/gallery');
  await page.getByRole('button', { name: 'Рендеры дома' }).click();
  const cards = page.locator('.galpg-card');
  await expect(cards).toHaveCount(8);
  for (const c of await cards.all()) await expect(c.locator('figcaption')).toContainText('Визуализация 3D-модели, концепт');
  await page.getByRole('button', { name: 'Чертежи' }).click();
  await expect(cards).toHaveCount(11);
  for (const c of await cards.all()) await expect(c.locator('figcaption')).toContainText('Концепт, не проектная документация');
  await cards.first().locator('.galpg-shot').click();
  await expect(page.locator('.lightbox .nr-sheet svg')).toBeVisible();
});

test('/about: the site plan — the render and the drawing, both signed', async ({ page }) => {
  await mockComplex(page);
  await page.goto('/about');
  const sec = page.locator('#genplan');
  await expect(sec).toBeVisible();
  await expect(sec.locator('figcaption').first()).toHaveText('Визуализация 3D-модели, концепт');
  await expect(sec.locator('figcaption').nth(1)).toHaveText('Концепт, не проектная документация');
});
