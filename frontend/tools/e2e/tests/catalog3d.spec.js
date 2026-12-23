// The one 3D of the site in the catalog (/apartments): the tour in a frame (rich-tour-embed.js, /tour.html?embed=1). The choice
// goes both ways — the catalog's blocks, floors, apartments and time of day drive the tour, a click in the tour picks the
// apartment in the catalog; «На весь экран» shows the whole tour on the same page; the home page has it under the hero; phones load it on a tap; without WebGL
// or for a house that is not Rich Tower the catalog sells as before. SwiftShader is slow: the tests wait for states, not time.
const { test, expect } = require('@playwright/test');
const { mockComplex, BLOCKS, units, building } = require('./complex-mock');
const { mockCatalog } = require('./catalog-mock');
const { mockRest, watchErrors } = require('./tour-helpers');

const tour = (page) => page.evaluate(() => {
  const f = document.querySelector('.rt-embed-frame'), w = f && f.contentWindow;
  return w && w.RT && w.RT.state ? Object.assign(w.RT.state(), { embed: w.document.body.classList.contains('rt-embed') }) : null;
});
// On a phone — by the button; on a computer it loads by itself near the screen, without a video card (CI) — by the button too.
async function startTour(page, sel, isMobile) {
  const tap = page.locator(sel + ' .nr-3d-load');
  if (isMobile) { await tap.waitFor({ timeout: 30_000 }); } // the button comes with the catalog's data
  else { await page.locator(sel).scrollIntoViewIfNeeded(); await page.waitForFunction((s) => document.querySelector(s + ' .nr-3d-load') || document.querySelector(s + ' .rt-embed-frame') || document.querySelector(s + ' .nr-no3d'), sel, { timeout: 30_000 }); }
  if (await tap.count()) await tap.evaluate((b) => b.click());
}
async function load(page, isMobile) {
  await startTour(page, '.nr-model', isMobile);
  await page.waitForFunction(() => document.querySelector('.nr-house.is-ready .rt-embed-frame'), null, { timeout: 60_000 });
}
// On software rendering a pointer click waits for a busy frame: the buttons are pressed from the page, the handler is the same.
const press = (page, sel) => page.locator(sel).first().evaluate((b) => b.click());

// The button → the whole screen of the same page: the frame has every control of the tour.
async function fullScreen(page, sel) {
  await press(page, sel);
  await expect(page.locator('.nr-house')).toHaveClass(/is-full/);
  await expect.poll(async () => (await tour(page)).embed, { timeout: 20_000 }).toBe(false);
}

test.describe('3D in the catalog', () => {
  test.setTimeout(240_000); // the processor of CI draws the scene

  test('the tour loads near the stage (on a phone — on a tap), asks the API nothing twice, shows the chosen apartment', async ({ page, isMobile }) => {
    await mockComplex(page, { tour: true }); await mockRest(page);
    const errors = watchErrors(page), asked = [];
    page.on('request', (r) => asked.push(new URL(r.url()).pathname));
    await page.goto('/apartments');
    await expect(page.locator('.nr-concept-note')).toHaveText('Визуализация, концепт — не проектная документация');
    await expect(page.locator('.nr-legend')).toContainText('Свободна');
    if (isMobile) {
      await expect(page.locator('.nr-3d-load')).toBeVisible();
      expect(asked.some((p) => /rich-tour|rich-city|tour\.html/.test(p))).toBe(false);
    }
    await load(page, isMobile);
    const s = await tour(page);
    expect(s.embed).toBe(true);
    expect(s.data).toBe(true);
    expect(s.units).toBeGreaterThan(400);
    // the same apartment as in the panel
    await expect(page.locator('.nr-detail-kicker')).toContainText(String(s.number));
    // the catalog's data is handed over: the apartments of each building are asked for once
    // the site takes the map of the house (/units, KLASS_REMONT_RAQAM PR А) once per block, and not the list as well
    for (const b of BLOCKS) expect(asked.filter((p) => p.endsWith('/buildings/' + building(b).id + '/units')).length, b.code).toBe(1);
    for (const b of BLOCKS) expect(asked.filter((p) => p.endsWith('/buildings/' + building(b).id + '/apartments')).length, b.code).toBe(0);
    expect(asked.some((p) => /three\.min|modeli-3d-bino/.test(p))).toBe(false);
    expect(errors).toEqual([]);
  });

  test('the catalog drives the tour: the block, the floor, the apartment, the time of day, the whole complex', async ({ page, isMobile }) => {
    await mockComplex(page, { tour: true }); await mockRest(page);
    const errors = watchErrors(page);
    await page.goto('/apartments');
    await load(page, isMobile);
    await press(page, '.nr-blocks [data-block="C"]');
    await expect.poll(async () => (await tour(page)).block).toBe(2);
    await page.locator('.nr-rail-btn', { hasText: /^7$/ }).evaluate((b) => b.click());
    await expect.poll(async () => (await tour(page)).floor).toBe(7);
    const unit = units(BLOCKS.find((b) => b.code === 'C'), 7)[3];
    await page.locator('.nr-unit', { hasText: 'кв. ' + unit.number }).first().evaluate((b) => b.click());
    await expect.poll(async () => (await tour(page)).number).toBe(String(unit.number));
    // the colour of the unit in 3D is its status in the API
    const COL = { Free: 0x2fd6a3, Booked: 0xffb030, Sold: 0x252c3b };
    expect((await tour(page)).boxes.find((b) => b.number === String(unit.number)).color).toBe(COL[unit.status]);
    for (const [k, lo, hi] of [['day', 12.9, 13.1], ['night', 22.9, 23.1], ['dusk', 14, 21]]) {
      await press(page, `.nr-seg [data-k="${k}"]`);
      await expect.poll(async () => { const h = (await tour(page)).hour; return h >= lo && h <= hi; }, { timeout: 30_000 }).toBe(true);
    }
    await press(page, '.nr-blocks [data-block="all"]');
    await expect.poll(async () => (await tour(page)).block).toBe(-1);
    expect(errors).toEqual([]);
  });

  test('a choice in the tour opens the apartment in the catalog; «На весь экран» — the same page, all the controls, and back', async ({ page, isMobile }) => {
    await mockComplex(page, { tour: true }); await mockRest(page);
    const errors = watchErrors(page);
    await page.goto('/apartments');
    await load(page, isMobile);
    await page.evaluate(() => document.querySelector('.rt-embed-frame').contentWindow.RT.select(1, 9, 3));
    const s = await tour(page);
    await expect(page.locator('.nr-floorpanel .nr-kicker').first()).toContainText('Блок B');
    await expect(page.locator('.nr-panel-floor')).toContainText('9');
    await expect(page.locator('.nr-detail-kicker')).toContainText('кв. ' + s.number);
    await expect(page.locator('.nr-blocks [data-block="B"]')).toHaveAttribute('aria-pressed', 'true');
    await fullScreen(page, '.nr-open3d');
    const frame = page.frameLocator('.rt-embed-frame');
    await expect(frame.locator('#info')).toBeVisible();
    await expect(frame.locator('#views')).toBeAttached();
    expect((await tour(page)).number).toBe(s.number);
    // another apartment chosen on the whole screen is chosen in the catalog too; the link of the card returns to it
    await page.evaluate(() => document.querySelector('.rt-embed-frame').contentWindow.RT.select(0, 12, 2));
    const n = (await tour(page)).number;
    await frame.locator('#inList').evaluate((a) => a.click());
    await expect(page.locator('.nr-house')).not.toHaveClass(/is-full/);
    await expect(page.locator('.nr-detail-kicker')).toContainText('кв. ' + n);
    expect(new URL(page.url()).pathname).toBe('/apartments');
    // and the tour's own buttons leave the whole screen
    await fullScreen(page, '.nr-open3d');
    await frame.locator('#tour-return').evaluate((a) => a.click());
    await expect(page.locator('.nr-house')).not.toHaveClass(/is-full/);
    expect((await tour(page)).embed).toBe(true);
    expect(errors).toEqual([]);
  });

  test('the home page: the live tour under the hero, День / Закат / Ночь, the whole screen, the film — without leaving the page', async ({ page, isMobile }) => {
    await mockComplex(page, { tour: true }); await mockRest(page);
    const errors = watchErrors(page);
    await page.goto('/');
    await startTour(page, '#tour3d', isMobile);
    await page.waitForFunction(() => document.querySelector('#tour3d .nr-house.is-ready .rt-embed-frame'), null, { timeout: 60_000 });
    expect((await tour(page)).units).toBeGreaterThan(400);
    const box = await page.locator('.nr-tour-stage').boundingBox();
    expect(box.width).toBeGreaterThan(page.viewportSize().width * 0.9);
    await press(page, '#tour3d [data-k="night"]');
    await expect.poll(async () => Math.abs((await tour(page)).hour - 23), { timeout: 30_000 }).toBeLessThan(0.2);
    await expect(page.locator('#tour3d a[href="/apartments"]')).toBeVisible();
    await fullScreen(page, '#tour3d button.nr-btn--dark');
    await page.frameLocator('.rt-embed-frame').locator('#full').evaluate((b) => b.click());
    await expect(page.locator('.nr-house')).not.toHaveClass(/is-full/);
    await page.locator('.rich-tour-links a').nth(1).evaluate((a) => a.click()); // «Кинотур»
    await expect.poll(async () => (await tour(page)).film, { timeout: 30_000 }).toBe(true);
    await page.frameLocator('.rt-embed-frame').locator('#endFilm').evaluate((b) => b.click());
    expect(new URL(page.url()).pathname).toBe('/');
    expect(await page.evaluate(() => [...document.querySelectorAll('a[href*="tour.htm"]')].length)).toBe(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    expect(errors).toEqual([]);
  });

  test('where the browser gives no full screen (iPhone), the tour takes the whole window', async ({ page, isMobile }) => {
    await page.addInitScript(() => { delete Element.prototype.requestFullscreen; });
    await mockComplex(page, { tour: true }); await mockRest(page);
    await page.goto('/apartments');
    await load(page, isMobile);
    await press(page, '.nr-open3d');
    await expect(page.locator('.nr-house')).toHaveClass(/is-pinned/);
    const b = await page.locator('.nr-house').boundingBox(), v = page.viewportSize();
    expect([Math.round(b.x), Math.round(b.y), Math.round(b.width), Math.round(b.height)]).toEqual([0, 0, v.width, v.height]);
    expect(await page.evaluate(() => document.elementFromPoint(innerWidth / 2, 30).className)).toContain('rt-embed-frame');
    await page.frameLocator('.rt-embed-frame').locator('#tour-return').evaluate((a) => a.click());
    await expect(page.locator('.nr-house')).not.toHaveClass(/is-pinned/);
  });

  test('a phone: the page scrolls over the model until «Взаимодействовать», nothing is wider than the screen', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'phone only');
    await mockComplex(page, { tour: true }); await mockRest(page);
    await page.goto('/apartments');
    await load(page, isMobile);
    await page.locator('.nr-house').scrollIntoViewIfNeeded();
    const top = () => page.evaluate(() => { const r = document.querySelector('.nr-house').getBoundingClientRect(); return document.elementFromPoint(r.left + r.width / 2, Math.min(innerHeight - 90, r.top + r.height / 2)).className; });
    expect(await top()).toContain('nr-3d-touch');
    expect(await page.locator('.nr-3d-touch').evaluate((e) => getComputedStyle(e).touchAction)).toBe('pan-y');
    await press(page, '.nr-3d-touch');
    expect(await top()).toContain('rt-embed-frame');
    expect((await page.locator('.nr-3d-done').boundingBox()).height).toBeGreaterThanOrEqual(44);
    await press(page, '.nr-3d-done');
    expect(await top()).toContain('nr-3d-touch');
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  });

  test('/apartments#3d, the old address: the tour on the whole window of the catalog; /tour and /tour.htm — the spare address', async ({ page }) => {
    await mockComplex(page, { tour: true }); await mockRest(page);
    const errors = watchErrors(page);
    await page.goto('/apartments#3d');
    await page.waitForFunction(() => document.querySelector('.nr-house.is-ready.is-full'), null, { timeout: 60_000 });
    expect(new URL(page.url()).pathname).toBe('/apartments');
    expect((await tour(page)).embed).toBe(false);
    expect(errors).toEqual([]);
    for (const a of ['/tour', '/tour.htm']) { const r = await page.request.get(a + '?floor=9', { maxRedirects: 0 }); expect(r.status()).toBe(302); expect(r.headers().location).toBe('/tour.html?floor=9'); }
  });

  test('no WebGL: the card says so, the list and the panel work', async ({ page, isMobile }) => {
    await page.addInitScript(() => {
      const orig = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (type, ...rest) { return /webgl/i.test(type) ? null : orig.call(this, type, ...rest); };
    });
    await mockComplex(page, { tour: true }); await mockRest(page);
    await page.goto('/apartments');
    await startTour(page, '.nr-model', isMobile);
    await expect(page.locator('.nr-no3d')).toContainText('не поддерживает 3D', { timeout: 30_000 });
    await expect(page.locator('.nr-open3d')).toBeHidden();
    await page.locator('.nr-rail-btn', { hasText: /^7$/ }).click();
    await expect(page.locator('.nr-panel-floor')).toContainText('7');
    await expect(page.locator('#apt-grid .nr-unit-card').first()).toBeVisible();
  });

  test('a house that is not Rich Tower: no foreign model, the catalog works', async ({ page }) => {
    await mockCatalog(page); await mockRest(page);
    const asked = []; page.on('request', (r) => asked.push(r.url()));
    await page.goto('/apartments');
    await expect(page.locator('.nr-no3d')).toContainText('3D-модели этого дома пока нет');
    await expect(page.locator('.nr-open3d')).toBeHidden();
    await expect(page.locator('.nr-unit').first()).toBeVisible();
    expect(asked.some((u) => /rich-tour/.test(u))).toBe(false);
  });
});

test('the catalog of the complex when its 3D does not load: the blocks, the rail, the list by block', async ({ page }) => {
  await mockComplex(page);
  await page.route('**/js/rich-tour-embed.js', (r) => r.abort());
  await page.goto('/apartments');
  await page.locator('.nr-blocks [data-block="B"]').click();
  await expect(page.locator('.nr-floorpanel .nr-kicker').first()).toContainText('Блок B');
  await expect(page.locator('.nr-rail-btn')).toHaveCount(22);
  await page.locator('.nr-block-pills [data-block="C"]').click();
  const cards = page.locator('#apt-grid .nr-unit-card');
  await expect(cards.first()).toBeVisible();
  for (const c of (await cards.all()).slice(0, 5)) await expect(c).toContainText('Блок C');
});
