// 3D as a real house (PROMPT_FORMA_CHATGPT v2, PR Б): the facade is the apartments' own windows — on every floor as many panes as
// the floor's apartments have windows (and the corridor's windows at the ends); an apartment's windows in the tour = its
// «windows» on the card; the stairs behind a fire door on the floor and in the lobby, the stairwell with its flights, the
// floor's number and a window; the lift cabin of real size with a mirror; the lobby without a reception desk the data lacks.
const { test, expect } = require('@playwright/test');
const { mockComplex, BLOCKS } = require('./complex-mock');
const { mockRest, watchErrors, ready } = require('./tour-helpers');

const I = (page) => page.evaluate(() => window.RT.interior || {});
const at = (page, name) => expect.poll(async () => (await I(page)).place, { timeout: 40_000 }).toBe(name);
const go = (page, label) => page.locator('#locations button', { hasText: label }).first().evaluate((b) => b.click());

test.describe('3D tour', () => {
  test.setTimeout(240_000);

  test('the facade: every floor has the panes of its apartments\' windows; a flat has its card\'s windows', async ({ page }) => {
    await mockComplex(page, { tour: true }); await mockRest(page);
    const errors = watchErrors(page);
    await page.goto('/tour.html'); await ready(page); await page.waitForFunction(() => window.RT.flat, null, { timeout: 60_000 }); // the apartments come with the city's module
    const res = await page.evaluate((blocks) => {
      const out = [], corridor = window.RT.data.blocks.A.tour && window.RT.data.blocks.A.tour.corridorHasWindow === true ? 2 : 0;
      blocks.forEach((b, i) => {
        for (const f of [3, 9, b.floors]) {
          const units = Object.keys(window.RT.data.units).filter((k) => k.startsWith(b.code + '|' + f + '|')).map((k) => window.RT.data.units[k]);
          const want = units.reduce((t, u) => t + (u.windows || 0), 0) + corridor, got = window.RT.towerCheck(i, f).panes, plan = window.RT.site.windows(i, f).length;
          out.push({ where: b.code + f, want, got, plan: plan + corridor });
        }
      });
      // the apartment inside: its glazing is its plan's windows, as many as the card says
      const flats = [];
      for (const [b, f] of [['A', 5], ['B', 9], ['C', 12]]) {
        const D = window.RT.data.units, keys = Object.keys(D).filter((k) => k.startsWith(b + '|' + f + '|')).slice(0, 4);
        for (const k of keys) { const u = D[k], q = window.RT.flatAt(b, f, u.slot); if (!q) { flats.push({ k, none: true }); continue; } flats.push({ k, card: u.windows, tour: q.windows ? q.windows.length : null }); q.dispose(); }
      }
      return { out, flats };
    }, BLOCKS);
    for (const r of res.out) { expect(r.got, r.where).toBe(r.want); expect(r.plan, r.where).toBe(r.want); }
    for (const f of res.flats) { expect(f.none, f.k).toBeFalsy(); if (f.tour != null) expect(f.tour, f.k).toBe(f.card); }
    expect(errors).toEqual([]);
  });

  test('the camera never stands inside a neighbouring block: every floor and apartment of every block', async ({ page }) => {
    await mockComplex(page, { tour: true }); await mockRest(page);
    await page.goto('/tour.html?embed=1'); await ready(page);
    const res = await page.evaluate((blocks) => {
      const site = window.RT.site, inside = window.S.richSite.inside, bad = []; let seen = 0;
      blocks.forEach((b, i) => {
        for (let f = 3; f <= b.floors; f++) {
          for (const u of site.units(i, f)) {
            window.RT.pick(b.code, f, u.number);
            const [x, y, z] = window.RT.state().camera; seen++;
            const hit = site.blocks.find((q) => q.i !== i && y < 0.36 + q.n * 3.24 + 4 && inside(q.ground, x, z));
            if (hit) bad.push(b.code + ' ' + f + ' №' + u.number + ' in ' + hit.code);
          }
        }
      });
      return { bad, seen };
    }, BLOCKS);
    expect(res.seen).toBeGreaterThan(300);
    expect(res.bad).toEqual([]);
  });

  test('the stairs behind a fire door, the stairwell, the lift cabin of real size, the lobby without a reception desk', async ({ page }) => {
    await mockComplex(page, { tour: true }); await mockRest(page);
    const errors = watchErrors(page);
    await page.goto('/tour.html'); await ready(page);
    await page.evaluate(() => window.RT.select(1, 7, 1));
    await page.locator('#lobbyAlt').evaluate((b) => b.click());
    await at(page, 'lobby');
    let i = await I(page);
    expect(i.stairs).toBe('Enclosed'); expect(i.stairCase).toBeUndefined(); // no open flight in the lobby
    expect(i.reception).toBe(false); expect(i.mailboxes).toBe(true);
    // the floor: the lifts of the data and the fire door of the stairs beside them
    await go(page, 'Этаж'); await at(page, 'hall');
    i = await I(page);
    expect(i.lifts).toEqual(['passenger', 'passenger', 'passenger', 'freight']);
    expect(i.stairDoor).toBe(true);
    // the stairwell
    await go(page, 'Лестница'); await at(page, 'stairs');
    i = await I(page);
    expect(i.well.flights).toBe(2); expect(i.well.number).toBe(7); expect(i.well.window).toBe(true);
    expect(i.well.riser).toBeLessThanOrEqual(0.17); expect(i.well.tread).toBeGreaterThanOrEqual(0.28); expect(i.well.width).toBeGreaterThanOrEqual(1.2);
    // the lift cabin: 2.1 × 1.1 m
    await go(page, 'Лифт'); await at(page, 'lift');
    i = await I(page);
    expect(i.cabin).toBe('passenger'); expect(i.cabinSize).toEqual([2.1, 1.1]);
    expect(errors).toEqual([]);
  });
});
