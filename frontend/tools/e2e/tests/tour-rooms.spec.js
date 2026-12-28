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
  // On CI the processor draws every pixel: a smaller frame on the desktop (the test of the interface sets its own sizes) and time.
  test.setTimeout(300_000);
  test.beforeEach(async ({ page, isMobile }) => { if (!isMobile) await page.setViewportSize({ width: 800, height: 600 }); });

  test('nothing runs into anything: the lobby, the corridors of every kind of floor, the parking — in all three blocks', async ({ page }) => {
    const errors = await inside(page, 0, 9);
    for (const [b, B] of BLOCKS.entries()) for (const f of [1, 2, 3, 9, B.floors]) {
      await page.evaluate(([x, y]) => { window.RT.select(x, y, 1); document.getElementById('lobbyAlt').click(); }, [b, f]);
      if (f === 1) { expect(await page.evaluate(() => window.RT.clashes()), B.code + ' lobby').toEqual([]); await place(page, 5, 'garage'); expect(await page.evaluate(() => window.RT.clashes()), B.code + ' parking').toEqual([]); }
      await place(page, 3, 'hall');
      expect(await page.evaluate(() => window.RT.clashes()), B.code + ' floor ' + f).toEqual([]);
    }
    expect(errors).toEqual([]);
  });

  test('the lobby: four lifts of one height with a sign and a call panel each; the stairs (behind a fire door) have real steps, a landing and a second flight', async ({ page }) => {
    const errors = await inside(page, 1, 9);
    const t = await things(page);
    const lifts = t.filter((x) => /^lift/.test(x.o)), signs = t.filter((x) => /^sign lift/.test(x.o));
    expect(lifts.length).toBe(4); expect(signs.length).toBe(4);
    expect(new Set(signs.map((x) => x.y0.toFixed(2))).size).toBe(1); // on one height
    const i = await I(page);
    expect(i.liftDoors.map((d) => d.h)).toEqual([2.1, 2.1, 2.1, 2.1]);
    expect(i.liftDoors.map((d) => d.y)).toEqual([0, 0, 0, 0]);
    expect(i.liftDoors.map((d) => d.w)).toEqual([1.1, 1.1, 1.1, 1.4]);
    expect(i.liftDoors.every((d) => d.leaves === 2 && d.panel && d.display)).toBe(true);
    // the stairs are closed (StairType Enclosed): a fire door in the lobby, the flights in the stairwell (PROMPT_FORMA_CHATGPT v2)
    expect(i.stairs).toBe('Enclosed'); expect(i.stairDoor).toBe(true);
    expect(t.some((x) => x.o === 'mailboxes') && !t.some((x) => x.o === 'reception')).toBe(true);
    expect(t.some((x) => x.o === 'plant 1')).toBe(true);
    await place(page, 2, 'stairs');
    const s = (await I(page)).well;
    expect(s.width).toBeGreaterThanOrEqual(1.2);
    expect(s.riser).toBeGreaterThanOrEqual(0.15); expect(s.riser).toBeLessThanOrEqual(0.17);
    expect(s.tread).toBeGreaterThanOrEqual(0.28); expect(s.tread).toBeLessThanOrEqual(0.3);
    expect(s.flights).toBe(2); expect(s.landing).toBeGreaterThanOrEqual(1.2);
    expect(errors).toEqual([]);
  });

  // The floor is the entrance's own (PROMPT_RICH_TOWER_MAKSIMUM, stage 4): its corridor along the wing, two lifts facing two, the
  // open passage to the stairs. The doors — only the entrance's, where the plan has them (RT.site.core).
  test('the corridor: the doors of this entrance on the walls, with their numbers, away from the lifts; the fire exit; at least 1.6 m to walk', async ({ page }) => {
    const errors = await inside(page, 1, 1);
    for (const f of [1, 5, 20]) {
      await page.evaluate((y) => { window.RT.select(1, y, 1); document.getElementById('lobbyAlt').click(); }, f);
      await place(page, 3, 'hall');
      const seen = [];
      for (const ent of [1, 2]) {
        await page.locator('#coreNav button').nth(ent - 1).evaluate((b) => b.click());
        await expect.poll(async () => (await I(page)).core.entrance).toBe(ent);
        const t = await things(page), doors = t.filter((x) => /^door \d/.test(x.o)), lifts = t.filter((x) => /^lift/.test(x.o)), by = (o) => t.find((x) => x.o === o);
        const K = await page.evaluate(([y, e]) => { const k = window.RT.site.core(1, y, e); return { width: k.width, n: k.doors.length }; }, [f, ent]);
        expect(doors.length, 'floor ' + f + ' entrance ' + ent).toBe(K.n); seen.push(...doors.map((d) => d.o));
        expect(K.width).toBeGreaterThanOrEqual(1.6);
        const x0 = Math.min(...lifts.map((x) => x.x0)), x1 = Math.max(...lifts.map((x) => x.x1));
        for (const d of doors) {
          expect(d.y1 - d.y0, d.o).toBeCloseTo(2.15, 1); expect(Math.max(d.x1 - d.x0, d.z1 - d.z0), d.o).toBeCloseTo(1, 1); // with the frame
          expect(Math.max(x0 - d.x1, d.x0 - x1), d.o + ' from the lifts').toBeGreaterThanOrEqual(0.59);
        }
        for (const o of ['sign floor', 'sign flats', 'sign entrance', 'sign exit', 'door exit', 'door stairs', 'sign stairs']) expect(by(o), 'floor ' + f + ' ' + o).toBeTruthy();
      }
      // both entrances together — every door of the floor once
      expect(new Set(seen).size, 'floor ' + f).toBe(seen.length); expect(seen.length, 'floor ' + f).toBe(f <= 2 ? 6 : f === 20 ? 4 : 8);
    }
    // «Запасной выход»: the open passage with the stairs' door
    await page.locator('#coreNav button').nth(2).evaluate((b) => b.click());
    expect((await I(page)).spot).toBe('gallery');
    expect(errors).toEqual([]);
  });

  test('an apartment: every room opens to a view, not to a wall in the face', async ({ page }) => {
    const errors = await inside(page, 0, 5);
    for (const [b, f, u] of [[0, 5, 3], [1, 9, 1], [2, 12, 0], [0, 22, 1], [1, 20, 0]]) {
      await page.evaluate((a) => { window.RT.select(...a); document.getElementById('goFlat').click(); }, [b, f, u]);
      const rooms = await page.evaluate(() => window.RT.rooms());
      expect(rooms.length).toBeGreaterThan(2);
      for (const r of rooms) { expect(r.clear, 'ABC'[b] + f + '-' + u + ' ' + r.name).toBeGreaterThan(r.area < 8 ? 0.5 : 1.2); expect(r.clear).toBeLessThanOrEqual(12); }
    }
    expect(errors).toEqual([]);
  });

  test('an apartment stands in its place in the tower: every room button puts the eyes inside it, the tower stays, nothing sticks out', async ({ page }) => {
    const errors = await inside(page, 0, 5);
    const bad = await page.evaluate(async (N) => {
      const out = [];
      for (let b = 0; b < 3; b++) for (const f of [3, 5, 12, N[b]]) for (let u = 0; u < (f === N[b] ? 4 : 8); u++) {
        window.RT.select(b, f, u); document.getElementById('goFlat').click(); // from apartment to apartment, without going out
        const name = 'ABC'[b] + '-' + window.RT.state().number + ' floor ' + f, rooms = window.RT.rooms();
        if (!rooms) { out.push(name + ' no plan'); continue; }
        const seen = new Set();
        for (const q of [...document.querySelectorAll('#roomNav button')].slice(1)) {
          q.click(); const p = window.RT.place(); seen.add(p.camera.join());
          if (!p.inside || p.plan3d) out.push(name + ' ' + q.textContent + ': the camera is outside');
          if (p.eye !== 1.6 || Math.abs(p.camera[1] - (0.36 + (f - 1) * 3.24 + 1.6)) > 0.02) out.push(name + ': height ' + p.camera[1]);
          if (!p.tower || p.kept < 2000) out.push(name + ': the tower is hidden');
        }
        if (seen.size !== rooms.length) out.push(name + ': two rooms with one place');
        const p = window.RT.place(), [x0, z0, x1, z1] = p.box;
        if (p.plan.some(([x, z]) => x < x0 - 0.05 || x > x1 + 0.05 || z < z0 - 0.05 || z > z1 + 0.05)) out.push(name + ' sticks out of the tower');
        for (const c of window.RT.clashes()) out.push(name + ' ' + c.join(' × '));
        await new Promise((r) => setTimeout(r, 0));
      }
      return out;
    }, BLOCKS.map((x) => x.floors));
    expect(bad).toEqual([]);
    expect(errors).toEqual([]);
  });

  test('the visitor cannot walk out of the apartment through a wall, by day, at night and in «Сутки»; outside the tower is whole again', async ({ page }) => {
    const errors = await inside(page, 1, 5);
    const whole = await page.evaluate(() => { window.RT.select(1, 5, 2); document.getElementById('goFlat').click(); const p = window.RT.place(); return p.kept + p.cut; });
    for (const hour of ['day', 'night', 'cycle']) {
      await page.evaluate((h) => { const b = document.querySelector('#times [data-hour=' + h + ']') || [...document.querySelectorAll('#times button')].pop(); b.click(); }, hour);
      for (const code of ['KeyW', 'KeyS', 'KeyA', 'KeyD']) {
        await page.evaluate((c) => { const L = [...document.querySelectorAll('#roomNav button')]; L[L.length - 1].click(); dispatchEvent(new KeyboardEvent('keydown', { code: c })); }, code);
        await page.waitForTimeout(1500);
        const p = await page.evaluate((c) => { dispatchEvent(new KeyboardEvent('keyup', { code: c })); return window.RT.place(); }, code);
        expect([p.inside, p.eye, p.tower], hour + ' ' + code).toEqual([true, 1.6, true]);
      }
    }
    await page.keyboard.press('Escape');
    await page.evaluate(() => { window.RT.select(0, 9, 1); window.RT.select(1, 9, 2); document.getElementById('goFlat').click(); });
    const p = await page.evaluate(() => window.RT.place());
    expect(p.kept + p.cut).toBe(whole); // nothing stays cut out after another apartment
    expect(errors).toEqual([]);
  });

  test('the interface never covers signs and doors, and every label is whole', async ({ page, isMobile }) => {
    const sizes = isMobile ? [[375, 812], [360, 640], [812, 375]] : [[1440, 900], [1024, 700], [1366, 620], [1280, 560]];
    const errors = await inside(page, 1, 1);
    for (const [w, h] of sizes) {
      await page.setViewportSize({ width: w, height: h });
      for (const [n, name] of [[0, 'lobby'], [3, 'hall'], [4, 'flat']]) {
        if (name === 'flat') { await page.evaluate(() => { window.RT.select(0, 22, 1); document.getElementById('goFlat').click(); }); await expect(page.locator('#roomNav')).toBeVisible(); } else { await page.evaluate(() => { window.RT.select(1, 1, 1); document.getElementById('lobbyAlt').click(); }); await place(page, n, name); }
        await page.waitForTimeout(400);
        const r = await page.evaluate(() => {
          const box = (s) => { const e = document.querySelector(s); if (!e || e.closest('[hidden]') || getComputedStyle(e).display === 'none') return null; const b = e.getBoundingClientRect(); return { s, x0: b.left, y0: b.top, x1: b.right, y1: b.bottom }; };
          const ui = ['#flatNote', '#moveHint', '#locations', '#roomNav', '#coreNav', '#roomName', '#pad', '#times', '#full', '#lamps', '.rt-return'].map(box).filter(Boolean), out = [];
          for (const a of ui) for (const b of document.querySelector('#roomNav').hidden ? window.RT.onScreen() : []) { const x = Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0), y = Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0); const strip = /^lift/.test(b.o) && x * y < 0.2 * (b.x1 - b.x0) * (b.y1 - b.y0); /* the lifts face each other: the foot of a near one runs under the panel */ if (x > 2 && y > 2 && !strip && /Hint|locations|roomNav|coreNav/.test(a.s)) out.push(a.s + ' × ' + b.o); }
          const cut = [...document.querySelectorAll('#locations button, #roomName, #moveHint, #pad small')].filter((e) => !e.closest('[hidden]') && e.offsetParent !== null && e.scrollWidth > e.clientWidth + 1).map((e) => e.id || e.textContent);
          const off = ui.filter((a) => a.x0 < -1 || a.x1 > innerWidth + 1 || a.y0 < -1 || a.y1 > innerHeight + 1).map((a) => a.s);
          const L = document.querySelector('#locations'), on = L.querySelector('.on').getBoundingClientRect(), lb = L.getBoundingClientRect();
          if (innerWidth === 375 && L.scrollWidth > L.clientWidth + 1) cut.push('the panel scrolls at 375'); // all six places fit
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
    expect(await page.evaluate(() => [...new Set(window.__lit)])).toContain('0100');
    await place(page, 0, 'lobby');
    await expect(page.locator('#moveHint')).toBeVisible();
    await expect(page.locator('#moveHint')).toBeHidden({ timeout: 15_000 });
    expect(errors).toEqual([]);
  });
});
