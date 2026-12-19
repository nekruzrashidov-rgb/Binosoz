// The one 3D of the site in the catalog (/apartments): the tour in a frame (rich-tour-embed.js, /tour.html?embed=1). The choice
// goes both ways — the catalog's blocks, floors, apartments and time of day drive the tour, a click in the tour picks the
// apartment in the catalog; «Открыть 3D» leads to the whole tour at the same apartment; phones load it on a tap; without WebGL
// or for a house that is not Rich Tower the catalog sells as before. SwiftShader is slow: the tests wait for states, not time.
const { test, expect } = require('@playwright/test');
const { mockComplex, BLOCKS, units, building } = require('./complex-mock');
const { mockCatalog } = require('./catalog-mock');
const { mockRest, watchErrors } = require('./tour-helpers');

const tour = (page) => page.evaluate(() => {
  const f = document.querySelector('.rt-embed-frame'), w = f && f.contentWindow;
  return w && w.RT && w.RT.state ? Object.assign(w.RT.state(), { embed: w.document.body.classList.contains('rt-embed') }) : null;
});
async function load(page, isMobile) {
  if (isMobile) await page.locator('.nr-3d-load').click();
  else await page.locator('.nr-model').scrollIntoViewIfNeeded();
  await page.waitForFunction(() => document.querySelector('.nr-house.is-ready .rt-embed-frame'), null, { timeout: 60_000 });
}
// On software rendering a pointer click waits for a busy frame: the buttons are pressed from the page, the handler is the same.
const press = (page, sel) => page.locator(sel).first().evaluate((b) => b.click());

test.describe('3D in the catalog', () => {
  test.setTimeout(120_000);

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
    for (const b of BLOCKS) expect(asked.filter((p) => p.endsWith('/buildings/' + building(b).id + '/apartments')).length, b.code).toBe(1);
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

  test('a choice in the tour opens the apartment in the catalog; «Открыть 3D» leads to the tour at it', async ({ page, isMobile }) => {
    await mockComplex(page, { tour: true }); await mockRest(page);
    await page.goto('/apartments');
    await load(page, isMobile);
    await page.evaluate(() => document.querySelector('.rt-embed-frame').contentWindow.RT.select(1, 9, 3));
    const s = await tour(page);
    await expect(page.locator('.nr-floorpanel .nr-kicker').first()).toContainText('Блок B');
    await expect(page.locator('.nr-panel-floor')).toContainText('9');
    await expect(page.locator('.nr-detail-kicker')).toContainText('кв. ' + s.number);
    await expect(page.locator('.nr-blocks [data-block="B"]')).toHaveAttribute('aria-pressed', 'true');
    const href = await page.locator('.nr-open3d').getAttribute('href'), q = new URL(href, 'http://x');
    expect([q.pathname, q.searchParams.get('building'), q.searchParams.get('floor'), q.searchParams.get('unit')])
      .toEqual(['/tour.html', building(BLOCKS.find((b) => b.code === 'B')).id, '9', s.number]);
    await page.goto(href);
    await page.waitForFunction(() => window.RT && window.RT.started && window.RT.state && window.RT.state().block >= 0, null, { timeout: 60_000 });
    const w = await page.evaluate(() => window.RT.state());
    expect([w.block, w.floor, w.number]).toEqual([1, 9, s.number]);
    await expect(page.locator('#info')).toBeVisible();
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

  test('/apartments#3d, the old address, opens the tour', async ({ page }) => {
    await mockComplex(page, { tour: true }); await mockRest(page);
    const errors = watchErrors(page);
    await page.goto('/apartments#3d');
    await page.waitForURL(/\/tour\.html\?building=/, { timeout: 30_000 });
    await page.waitForFunction(() => window.RT && window.RT.started, null, { timeout: 60_000 });
    expect(errors).toEqual([]);
  });

  test('no WebGL: the card says so, the list and the panel work', async ({ page, isMobile }) => {
    await page.addInitScript(() => {
      const orig = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (type, ...rest) { return /webgl/i.test(type) ? null : orig.call(this, type, ...rest); };
    });
    await mockComplex(page, { tour: true }); await mockRest(page);
    await page.goto('/apartments');
    if (isMobile) await page.locator('.nr-3d-load').click(); else await page.locator('.nr-model').scrollIntoViewIfNeeded();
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
