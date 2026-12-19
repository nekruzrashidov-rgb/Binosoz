// The rooms of the building, the owner's list of 19.12 (PROMPT_3D_MINUSHO): nothing runs into anything, real sizes, one sign over
// each lift, a call panel at each lift, the flat doors on the walls of the corridor, stairs one could climb, and the interface
// never covers signs and doors. RT.clashes() — the pairs of things that overlap by more than 2 cm; RT.onScreen() — signs, doors
// and lifts as they stand on the screen.
const { test, expect } = require('@playwright/test');
const { mockComplex, BLOCKS } = require('./complex-mock');
const { mockRest, watchErrors, ready } = require('./tour-helpers');

const I = (page) => page.evaluate(() => window.RT.interior || {});
const at = (page, name) => expect.poll(async () => (await I(page)).place, { timeout: 40_000 }).toBe(name);
const place = async (page, n, name) => { await page.locator('#locations button').nth(n).evaluate((b) => b.click()); await at(page, name); };
async function inside(page, block, floor) {
  await mockComplex(page, { tour: true }); await mockRest(page);
  const errors = watchErrors(page);
  await page.goto('/tour.html');
  await ready(page);
  await page.evaluate(([b, f]) => window.RT.select(b, f, 1), [block, floor]);
  await page.locator('#lobbyAlt').evaluate((b) => b.click());
  await at(page, 'lobby');
  return errors;
}
// The things of the room: name → the box of all its parts, metres.
const things = (page) => page.evaluate(() => window.RT.things());

test.describe('3D tour rooms', () => {
  test.setTimeout(150_000);

  test('nothing runs into anything: the lobby, the corridors of every kind of floor, the parking — in all three blocks', async ({ page }) => {
    const errors = await inside(page, 0, 9);
    for (const [b, B] of BLOCKS.entries()) for (const f of [1, 2, 3, 9, B.floors]) {
      await page.evaluate(([x, y]) => { window.RT.select(x, y, 1); document.getElementById('lobbyAlt').click(); }, [b, f]);
      if (f === 1) { expect(await page.evaluate(() => window.RT.clashes()), B.code + ' lobby').toEqual([]); await place(page, 4, 'garage'); expect(await page.evaluate(() => window.RT.clashes()), B.code + ' parking').toEqual([]); }
      await place(page, 2, 'hall');
      expect(await page.evaluate(() => window.RT.clashes()), B.code + ' floor ' + f).toEqual([]);
    }
    expect(errors).toEqual([]);
  });

  test('the lobby: three lifts of one height with a sign and a call panel each; the stairs have real steps, a landing and a second flight', async ({ page }) => {
    const errors = await inside(page, 1, 9);
    const t = await things(page);
    const lifts = t.filter((x) => /^lift/.test(x.o)), signs = t.filter((x) => /^sign lift/.test(x.o));
    expect(lifts.length).toBe(3); expect(signs.length).toBe(3);
    expect(new Set(signs.map((x) => x.y0.toFixed(2))).size).toBe(1); // on one height
    const i = await I(page);
    expect(i.liftDoors.map((d) => d.h)).toEqual([2.1, 2.1, 2.1]);
    expect(i.liftDoors.map((d) => d.y)).toEqual([0, 0, 0]);
    expect(i.liftDoors.map((d) => d.w)).toEqual([1.1, 1.1, 1.4]);
    expect(i.liftDoors.every((d) => d.leaves === 2 && d.panel && d.display)).toBe(true);
    const s = i.stairCase;
    expect(s.width).toBeGreaterThanOrEqual(1.2);
    expect(s.riser).toBeGreaterThanOrEqual(0.15); expect(s.riser).toBeLessThanOrEqual(0.17);
    expect(s.tread).toBeGreaterThanOrEqual(0.28); expect(s.tread).toBeLessThanOrEqual(0.3);
    expect(s.flights).toBe(2); expect(s.landing).toBeGreaterThanOrEqual(1.2);
    expect(t.some((x) => x.o === 'plant 1')).toBe(true);
    expect(errors).toEqual([]);
  });

  test('the corridor: doors 0.9 × 2.1 m on the walls, 0.6 m from the lifts, with their numbers; at least 1.6 m to walk', async ({ page }) => {
    const errors = await inside(page, 1, 1);
    for (const f of [1, 5, 20]) {
      await page.evaluate((y) => { window.RT.select(1, y, 1); document.getElementById('lobbyAlt').click(); }, f);
      await place(page, 2, 'hall');
      const t = await things(page), doors = t.filter((x) => /^door/.test(x.o)), lifts = t.filter((x) => /^lift/.test(x.o));
      expect(doors.length, 'floor ' + f).toBe(f <= 2 ? 6 : f === 20 ? 4 : 8);
      const x0 = Math.min(...lifts.map((x) => x.x0)), x1 = Math.max(...lifts.map((x) => x.x1));
      for (const d of doors) {
        expect(d.y1 - d.y0, d.o).toBeCloseTo(2.15, 1); expect(d.x1 - d.x0, d.o).toBeCloseTo(1, 1); // with the frame
        expect(Math.min(Math.abs(d.z0), Math.abs(d.z1)), d.o + ' in the plane of the wall').toBeGreaterThan(2.3);
        if (d.z1 < 0) expect(Math.max(x0 - d.x1, d.x0 - x1), d.o + ' from the lifts').toBeGreaterThanOrEqual(0.59);
      }
      expect(t.find((x) => x.o === 'sign floor').z0).toBeGreaterThan(2); // on the wall opposite the lifts
    }
    expect(errors).toEqual([]);
  });

  test('an apartment: every room opens to a view, not to a wall in the face', async ({ page }) => {
    const errors = await inside(page, 0, 5);
    for (const [b, f, u] of [[0, 5, 3], [1, 9, 1], [2, 12, 0], [0, 22, 1], [1, 20, 0]]) {
      await page.evaluate((a) => { window.RT.select(...a); document.getElementById('goFlat').click(); }, [b, f, u]);
      const rooms = await page.evaluate(() => window.RT.rooms());
      expect(rooms.length).toBeGreaterThan(2);
      for (const r of rooms) { expect(r.clear, 'ABC'[b] + f + '-' + u + ' ' + r.name).toBeGreaterThan(r.area < 5 ? 0.7 : 1.4); expect(r.clear).toBeLessThanOrEqual(9); }
    }
    expect(errors).toEqual([]);
  });

  test('the interface never covers signs and doors, and every label is whole', async ({ page, isMobile }) => {
    const sizes = isMobile ? [[375, 812], [360, 640], [812, 375]] : [[1440, 900], [1024, 700], [1366, 620], [1280, 560]];
    const errors = await inside(page, 1, 1);
    for (const [w, h] of sizes) {
      await page.setViewportSize({ width: w, height: h });
      for (const [n, name] of [[0, 'lobby'], [2, 'hall'], [3, 'flat']]) {
        if (name === 'flat') { await page.evaluate(() => { window.RT.select(0, 22, 1); document.getElementById('goFlat').click(); }); await expect(page.locator('#roomNav')).toBeVisible(); } else { await page.evaluate(() => { window.RT.select(1, 1, 1); document.getElementById('lobbyAlt').click(); }); await place(page, n, name); }
        await page.waitForTimeout(400);
        const r = await page.evaluate(() => {
          const box = (s) => { const e = document.querySelector(s); if (!e || e.closest('[hidden]') || getComputedStyle(e).display === 'none') return null; const b = e.getBoundingClientRect(); return { s, x0: b.left, y0: b.top, x1: b.right, y1: b.bottom }; };
          const ui = ['#moveHint', '#locations', '#roomNav', '#roomName', '#pad', '#times', '#full', '#lamps', '.rt-return'].map(box).filter(Boolean), out = [];
          for (const a of ui) for (const b of document.querySelector('#roomNav').hidden ? window.RT.onScreen() : []) { const x = Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0), y = Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0); if (x > 2 && y > 2 && /Hint|locations|roomNav/.test(a.s)) out.push(a.s + ' × ' + b.o); }
          const cut = [...document.querySelectorAll('#locations button, #roomName, #moveHint, #pad small')].filter((e) => !e.closest('[hidden]') && e.offsetParent !== null && e.scrollWidth > e.clientWidth + 1).map((e) => e.id || e.textContent);
          const off = ui.filter((a) => a.x0 < -1 || a.x1 > innerWidth + 1 || a.y0 < -1 || a.y1 > innerHeight + 1).map((a) => a.s);
          const L = document.querySelector('#locations'), on = L.querySelector('.on').getBoundingClientRect(), lb = L.getBoundingClientRect();
          const pairs = []; for (let i = 0; i < ui.length; i++) for (let j = i + 1; j < ui.length; j++) if (Math.min(ui[i].x1, ui[j].x1) - Math.max(ui[i].x0, ui[j].x0) > 1 && Math.min(ui[i].y1, ui[j].y1) - Math.max(ui[i].y0, ui[j].y0) > 1) pairs.push(ui[i].s + ' × ' + ui[j].s);
          return { out, cut, off, pairs, on: on.left >= lb.left - 1 && on.right <= lb.right + 1 };
        });
        expect(r, name + ' ' + w + '×' + h).toEqual({ out: [], cut: [], off: [], pairs: [], on: true });
      }
    }
    expect(errors).toEqual([]);
  });

  test('a call lights the panel of that lift and moves the arrow on its display; the hint is gone in 5 s', async ({ page }) => {
    const errors = await inside(page, 1, 9);
    await page.evaluate(() => { window.__lit = []; const f = () => { const i = window.RT.interior; if (i && i.liftDoors) window.__lit.push(i.liftDoors.map((d) => (d.lit ? 1 : 0)).join('')); requestAnimationFrame(f); }; f(); window.RT.callLift(1); });
    await at(page, 'lift');
    expect(await page.evaluate(() => [...new Set(window.__lit)])).toContain('010');
    await place(page, 0, 'lobby');
    await expect(page.locator('#moveHint')).toBeVisible();
    await expect(page.locator('#moveHint')).toBeHidden({ timeout: 15_000 });
    expect(errors).toEqual([]);
  });
});
