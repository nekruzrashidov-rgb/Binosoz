// The pictures of the house are frames of the 3D tour, signed «Визуализация 3D-модели, концепт» (docs/DECISIONS.md, 19.12); the home page and «О проекте» name
// the complex with its number of blocks from the API («Rich Tower — 3 блока»); one building — no such line.
const { test, expect } = require('@playwright/test');
const { mockComplex } = require('./complex-mock');

for (const [path, note] of [['/', 'Визуализация 3D-модели, концепт'], ['/about', 'Визуализация 3D-модели, концепт']]) {
  test(`${path}: «Rich Tower — 3 блока» from the API, the render says «концепт»`, async ({ page }) => {
    await mockComplex(page);
    await page.goto(path);
    await expect(page.locator('.nr-hero-blocks')).toHaveText('Rich Tower — 3 блока');
    await expect(page.locator('.nr-render-note').first()).toHaveText(note);
  });
}

test('without the API there is no blocks line (nothing invented)', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.nr-render-note').first()).toHaveText('Визуализация 3D-модели, концепт');
  await expect(page.locator('.nr-hero-blocks')).toBeHidden();
});

test('the hero: День / Вечер / Ночь change the frame of the tour, the note stays', async ({ page }) => {
  await page.goto('/');
  const img = page.locator('.nr-hero-media img');
  for (const [name, kind] of [['Вечер', 'evening'], ['Ночь', 'night'], ['День', 'day']]) {
    await page.locator('.rt-scenes button', { hasText: name }).click();
    await expect(img).toHaveAttribute('src', '/img/renders/tour-hero-' + kind + '-1600.webp');
    await expect(page.locator('.rt-scenes button', { hasText: name })).toHaveAttribute('aria-pressed', 'true');
    await expect.poll(() => img.evaluate((e) => e.complete && e.naturalWidth > 0)).toBe(true);
    await expect(page.locator('.nr-render-note').first()).toHaveText('Визуализация 3D-модели, концепт');
  }
});

// Every picture on the public pages is a frame of the tour, a drawing or colour plan made from the model's data
// (frontend/tools/blender) or a photo of the city with its author; no illustrations, no other renders of the house.
test('pictures: only frames of the 3D tour and signed photos of Dushanbe', async ({ page }) => {
  await mockComplex(page);
  for (const path of ['/', '/about', '/gallery', '/apartments', '/login']) {
    await page.goto(path);
    await page.waitForLoadState('networkidle');
    const pics = await page.evaluate(() => [...document.querySelectorAll('main img, #app img, #view img')].map((i) => ({ src: new URL(i.currentSrc || i.src, location.href).pathname, credit: !!(i.closest('figure') && i.closest('figure').querySelector('.photo-credit')),
      note: ((i.closest('figure, .nr-planview') || {}).textContent || '') })));
    for (const p of pics) {
      // + the drawings and the apartments' colour plans (frontend/tools/blender), each with its note (drawings.spec.js); no
      // Blender renders of the house (img/estate/house-*): the house is shown only as frames of the 3D tour.
      expect(p.src, path).toMatch(/^\/img\/(renders\/tour-|gallery\/|qr-binosoz\.svg|estate\/[A-Za-z0-9-]+\.(ru|tg|en)\.svg$|plans\/p[0-9a-f]{8}-\d+\.webp$)/);
      if (p.src.startsWith('/img/gallery/')) expect(p.credit, path + ' ' + p.src).toBe(true);
      // A drawing or a colour plan from Blender always says what it is.
      if (/^\/img\/(estate|plans)\//.test(p.src)) expect(p.note, path + ' ' + p.src).toMatch(/Визуализация|концепт/i);
    }
  }
});
