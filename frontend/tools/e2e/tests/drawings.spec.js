// Drawings and colour plans made by frontend/tools/blender from the site's own data (PROMPT_3D_BLENDER_FULL, stage 1): the
// card's «План / Чертёж / 3D» and «Скачать план (PDF)», the gallery's «Чертежи», the site plan on /about. Every picture keeps
// its honest note: «Визуализация, мебель и отделка — пример», «Концепт, не проектная документация». The house itself is shown only as
// frames of the 3D tour (the owner's decision of 22.12): no Blender renders of the house on the site.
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
  await expect(view.locator('.nr-plan-note')).toHaveText('Визуализация, мебель и отделка — пример');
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

test('the gallery: «Чертежи» signed; the house only as frames of the 3D tour (no Blender renders)', async ({ page }) => {
  await mockComplex(page);
  await page.goto('/gallery');
  await expect(page.locator('.galpg-card img').first()).toHaveAttribute('src', /\/img\/renders\/tour-/);
  await expect(page.getByRole('button', { name: 'Рендеры дома' })).toHaveCount(0);
  const srcs = await page.locator('.galpg-card img').evaluateAll((l) => l.map((i) => i.getAttribute('src') || ''));
  expect(srcs.filter((s) => /\/img\/estate\/house-/.test(s))).toEqual([]);
  await page.getByRole('button', { name: 'Чертежи' }).click();
  const cards = page.locator('.galpg-card');
  // the site plan, 6 floors, 6 entrances 1:50, 6 sheets of facades, 3 of sections — each with its own title
  await expect(cards).toHaveCount(22);
  const titles = await cards.locator('.galpg-title').allTextContents();
  expect(new Set(titles).size).toBe(22);
  expect(titles.filter((s) => /^Подъезд [12] · Блок [ABC]/.test(s))).toHaveLength(6);
  for (const c of await cards.all()) await expect(c.locator('figcaption')).toContainText('Концепт, не проектная документация');
  await cards.first().locator('.galpg-shot').click();
  await expect(page.locator('.lightbox .nr-sheet svg')).toBeVisible();
});

test('/about: the site plan drawing, signed', async ({ page }) => {
  await mockComplex(page);
  await page.goto('/about');
  const sec = page.locator('#genplan');
  await expect(sec).toBeVisible();
  await expect(sec.locator('img')).toHaveAttribute('src', '/img/estate/genplan.ru.svg');
  await expect(sec.locator('figcaption')).toHaveText('Генплан, концепт, не проектная документация');
});
