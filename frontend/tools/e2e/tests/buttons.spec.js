// The owner's decision of 29.11: soft corners from the tokens and the new buttons. The main button: a gradient, 12 px
// corners, ≥ 44 px to tap, 2 px up on hover (not with reduced motion), a copper focus ring 3 px off; cards 18 px;
// the language switch is a pill. Static pages, no API needed.
const { test, expect } = require('@playwright/test');

const style = (loc, props) => loc.evaluate((el, ps) => { const cs = getComputedStyle(el); return Object.fromEntries(ps.map((p) => [p, cs.getPropertyValue(p)])); }, props);

test('tokens and the main button: corners, gradient, height, hover lift, focus ring', async ({ page, isMobile }) => {
  await page.goto('/contact');
  const root = await page.evaluate(() => { const cs = getComputedStyle(document.documentElement); return ['--r-sm', '--r-md', '--r-lg', '--r-pill'].map((k) => cs.getPropertyValue(k).trim()); });
  expect(root).toEqual(['8px', '12px', '18px', '999px']);
  const btn = page.locator('form .btn:not(.ghost)').first();
  await expect(btn).toBeVisible();
  const s = await style(btn, ['border-top-left-radius', 'background-color', 'box-shadow']);
  // Rich Tower (rich.css, the owner's decision 17.12): pill buttons in the solid accent colour instead of the gradient.
  expect(s['border-top-left-radius']).toBe('32px');
  expect(s['background-color']).toBe('rgb(7, 92, 100)');
  expect(s['box-shadow']).toMatch(/inset/);
  expect((await btn.boundingBox()).height).toBeGreaterThanOrEqual(44);
  const wrap = page.locator('.ct-form-wrap').first();
  if (await wrap.count()) expect((await style(wrap, ['border-top-left-radius']))['border-top-left-radius']).toBe('18px');
  if (!isMobile) {
    const seg = page.locator('.lux-top .seg').first();
    expect((await style(seg, ['border-top-left-radius']))['border-top-left-radius']).toBe('999px');
    await btn.hover();
    await expect.poll(async () => (await style(btn, ['transform'])).transform).toMatch(/matrix\(1, 0, 0, 1, 0, -2\)/);
  }
  await btn.focus();
  await page.keyboard.press('Shift+Tab'); await page.keyboard.press('Tab');
  const f = await style(btn, ['outline-style', 'outline-width', 'outline-offset']);
  expect(f).toEqual({ 'outline-style': 'solid', 'outline-width': '2px', 'outline-offset': '3px' });
});

test('reduced motion: no lift on hover', async ({ page, isMobile }) => {
  test.skip(isMobile, 'hover');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/contact');
  const btn = page.locator('form .btn:not(.ghost)').first();
  await btn.hover();
  await page.waitForTimeout(300);
  expect((await style(btn, ['transform'])).transform).toBe('none');
});
