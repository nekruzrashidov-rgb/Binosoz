// The complex's address only from the API (the owner's decision of 29.11): GET /public/brand → address is shown in the
// footer, on /contact, in the home page contacts, on the sign-in page and in the Schema.org data; without it — no address
// anywhere (nothing from config.js or the texts).
const { test, expect } = require('@playwright/test');

const ADDRESS = 'г. Душанбе, ул. Немата Карабаева, 22';
const OLD = /Борбад|Borbad/;

async function brand(page, body) {
  await page.route('**/api/v1/**', (route) => {
    const p = new URL(route.request().url()).pathname.replace(/^\/api\/v1/, '');
    if (p === '/public/brand' && body) return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(Object.assign({ organizationId: 'o1', name: 'Rich Tower', slug: 'nekruz', buildings: [] }, body)) });
    return route.fulfill({ status: 404, contentType: 'application/json', body: '{"title":"Не найдено"}' });
  });
}
const ld = (page) => page.evaluate(() => JSON.parse(document.querySelector('script[type="application/ld+json"]').textContent));

test('the address from the API: footer, /contact, home, sign-in page, Schema.org', async ({ page }) => {
  await brand(page, { address: ADDRESS });
  await page.goto('/contact');
  await expect(page.locator('.ct-card', { hasText: 'Адрес офиса' })).toContainText(ADDRESS);
  await expect(page.locator('footer .foot-col', { hasText: ADDRESS })).toHaveCount(1);
  await expect.poll(async () => (await ld(page))['@graph'][0].address && (await ld(page))['@graph'][0].address.streetAddress).toBe(ADDRESS);

  await page.goto('/');
  await expect(page.locator('.nr-contact-lines li', { hasText: ADDRESS })).toBeVisible();

  await page.goto('/login');
  await expect(page.locator('.lg-facts li', { hasText: ADDRESS })).toBeAttached();
  await expect(page.locator('body')).not.toContainText(OLD);
});

test('no address from the API: no address anywhere, nothing from config or the texts', async ({ page }) => {
  await brand(page, null);
  for (const url of ['/contact', '/', '/about', '/login']) {
    await page.goto(url);
    await page.waitForLoadState('networkidle');
    await expect(page.locator('body'), url).not.toContainText(OLD);
  }
  await page.goto('/contact');
  await page.waitForLoadState('networkidle');
  await expect(page.locator('.ct-card', { hasText: 'Адрес офиса' })).toBeHidden();
  expect((await ld(page))['@graph'][0].address).toBeUndefined();
  const meta = await page.locator('meta[name="description"]').getAttribute('content');
  expect(meta).not.toMatch(OLD);
});
