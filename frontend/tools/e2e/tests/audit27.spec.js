// The production audit of 27.11: icons in buttons and links keep their size (the Telegram button was 188 px on a phone),
// «О проекте» counts the whole complex of blocks (not block A only), /contact shows the address card from the API.
const { test, expect } = require('@playwright/test');
const { mockComplex, BLOCKS, building } = require('./complex-mock');

test.describe('icons in links and buttons', () => {
  for (const url of ['/apartments', '/', '/contact', '/about']) {
    test(`${url}: no icon in a link or a button is wider than 24 px`, async ({ page }) => {
      await mockComplex(page);
      await page.goto(url);
      await page.waitForLoadState('networkidle');
      // The «Остались вопросы?» Telegram button of the catalog is the one that broke: it must be there to be measured.
      if (url === '/apartments') await expect(page.locator('a.nr-btn', { hasText: 'Telegram' }).first()).toBeAttached();
      // The complex's logo (S.towerLogo, 34 px by design) is a logo, not an icon.
      const wide = await page.evaluate(() => [...document.querySelectorAll('a svg:not(.tower-logo), button svg:not(.tower-logo)')]
        .filter((s) => s.getClientRects().length)
        .map((s) => { const r = s.getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height), in: (s.closest('a, button').className || s.closest('a, button').tagName) + ' ' + (s.closest('a, button').textContent || '').trim().slice(0, 30) }; })
        .filter((x) => x.w > 24 || x.h > 24));
      expect(wide).toEqual([]);
    });
  }
});

test('/about with 3 blocks: the chips count the whole complex', async ({ page }) => {
  await mockComplex(page);
  await page.goto('/about');
  const chips = page.locator('.nr-about-hero li, .nr-chips li');
  const total = BLOCKS.reduce((s, b) => s + building(b).totalApartments, 0); // 156 + 140 + 140
  await expect(page.getByText(`${total} квартир`, { exact: true })).toBeVisible();
  await expect(page.getByText('3 блока', { exact: true })).toBeVisible();
  await expect(page.getByText('20–22 этажа', { exact: true })).toBeVisible();
  await expect(chips.filter({ hasText: '156' })).toHaveCount(0);
});

test('/about with one building and no blocks: as before', async ({ page }) => {
  const one = Object.assign(building(BLOCKS[0]), { blockCode: undefined, footprint: undefined, sitePosition: undefined, setbacks: undefined, name: 'Rich Tower', nameRu: 'Rich Tower' });
  await page.route('**/api/v1/**', (route) => {
    const p = new URL(route.request().url()).pathname.replace(/^\/api\/v1/, '');
    const json = (body) => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(body) });
    if (p === '/buildings') return json({ items: [one], totalCount: 1, page: 1, pageSize: 100 });
    if (p === '/buildings/' + one.id) return json(one);
    if (p === '/public/brand') return json({ organizationId: 'o1', name: 'Rich Tower', slug: 'nekruz', buildings: [one] });
    return route.fulfill({ status: 404, contentType: 'application/json', body: '{"title":"Не найдено"}' });
  });
  await page.goto('/about');
  await expect(page.getByText('156 квартир', { exact: true })).toBeVisible();
  await expect(page.getByText('22 этажа', { exact: true })).toBeVisible();
  await expect(page.getByText(/\d+ блок/)).toHaveCount(0);
});

test('/contact: no point and no key — the card with the address from the API and Google links by the address', async ({ page }) => {
  const ADDRESS = 'г. Душанбе, ул. Примерная, 1';
  await page.route('**/api/v1/**', (route) => {
    const p = new URL(route.request().url()).pathname.replace(/^\/api\/v1/, '');
    if (p === '/public/brand') return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ organizationId: 'o1', name: 'Rich Tower', slug: 'nekruz', address: ADDRESS, buildings: [] }) });
    return route.fulfill({ status: 404, contentType: 'application/json', body: '{"title":"Не найдено"}' });
  });
  await page.goto('/contact');
  const map = page.locator('.nr-map');
  await expect(map).toBeVisible();
  await expect(map.locator('.nr-map-addr')).toHaveText(ADDRESS);
  await expect(map.locator('iframe')).toHaveCount(0);
  await expect(map.locator('.nr-map-show')).toHaveCount(0);
  const q = encodeURIComponent(ADDRESS);
  await expect(map.getByRole('link', { name: 'Открыть в Google Картах' })).toHaveAttribute('href', 'https://www.google.com/maps/search/?api=1&query=' + q);
  await expect(map.getByRole('link', { name: 'Маршрут' })).toHaveAttribute('href', 'https://www.google.com/maps/dir/?api=1&destination=' + q);
});
