// The living city of the 3D tour (js/rich-city.js, source tools/tour-city; PROMPT_3D_ZINDA, PR Б): people, cars, street, yard and
// the walk. The group is «3D tour» — CI runs it in the 3D jobs. Minutes of city life are played by RT.city.frame(), not waited for.
const { test, expect } = require('@playwright/test');
const { mockComplex } = require('./complex-mock');
const ok = (page, url, body) => page.route(url, (r) => r.fulfill({ status: 200, contentType: 'application/json', body }));
async function open(page, opts) {
  await ok(page, '**/health/live', '{"status":"ok","version":"test"}'); await mockComplex(page, opts || { tour: true });
  const errors = []; page.on('pageerror', (e) => errors.push(String(e))); page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text() + ' ' + (m.location().url || '')); });
  await page.goto('/tour.html');
  await page.waitForFunction(() => window.RT && (window.RT.cityReady || window.RT.cityError), null, { timeout: 60_000 });
  expect(await page.evaluate(() => window.RT.cityError || window.RT.city.state().error)).toBeNull();
  return errors;
}
const state = (page) => page.evaluate(() => window.RT.city.state());
test.describe('3D tour', () => { test.describe('living city', () => {
  test.setTimeout(120_000);
  test('people, cars, the yard, shops and ramps from the API; the weight and the number of models on a phone', async ({ page, isMobile }) => {
    const errors = await open(page); const s = Object.assign(await state(page)); Object.assign(s, s.placed); // on a slow machine part of them leaves later
    if (isMobile) { expect(s.cars).toBeLessThanOrEqual(6); expect(s.people).toBeGreaterThanOrEqual(8); expect(s.people).toBeLessThanOrEqual(15); expect(s.modelBytes).toBeLessThan(2.5e6); }
    else { expect(s.cars).toBeGreaterThanOrEqual(6); expect(s.people).toBeGreaterThanOrEqual(20); expect(s.people).toBeLessThanOrEqual(40); expect(s.modelBytes).toBeLessThan(6e6); }
    expect(s.football).toBe(true); expect(s.playground).toBe(true); expect(s.shops).toEqual(['A', 'B', 'C']); expect(s.ramps.length).toBe(1); // the one ramp of the site plan (PROMPT_FORMA_CHATGPT) expect(errors).toEqual([]);
  });
  test('no parameters in the API — no shops and no ramps', async ({ page }) => {
    await open(page, {}); const s = await state(page); expect(s.shops).toEqual([]); expect(s.ramps).toEqual([]);
  });
  test('two minutes: no crash, nobody hit, nobody in a wall or on the roadway off the zebra, the traffic does not stop', async ({ page }) => {
    await open(page);
    const r = await page.evaluate(() => {
      // in a wall — inside a block's own outline (RT.site), 0.3 m in from its facade
      const inside = (g, x, z) => { let k = false; for (let i = 0, j = g.length - 1; i < g.length; j = i++) if (g[i].z > z !== g[j].z > z && x < ((g[j].x - g[i].x) * (z - g[i].z)) / (g[j].z - g[i].z) + g[i].x) k = !k; return k && g.every((a, i) => { const b = g[(i + 1) % g.length], L = Math.hypot(b.x - a.x, b.z - a.z) || 1; return Math.abs((x - a.x) * (b.z - a.z) - (z - a.z) * (b.x - a.x)) / L > 0.3; }); };
      const G = window.RT.site.blocks.map((b) => b.ground);
      const c = window.RT.city, t = c.traffic, P = t.cars, W = c.people(), RZ = c.road.z, o = { crash: 0, hit: 0, wall: 0, road: 0, idle: 0 }; let idle = 0;
      for (let i = 0; i < 1800; i++) {
        c.frame(0.066); idle = P.every((a) => a.v < 0.05) ? idle + 1 : 0; o.idle = Math.max(o.idle, idle * 0.066);
        for (const a of P) { const p = a.obj.position; for (const b of P) if (a !== b && a.obj.visible && b.obj.visible && Math.abs(Math.cos(a.yaw - b.yaw)) > 0.9 && (() => { const dx = b.obj.position.x - p.x, dz = b.obj.position.z - p.z, s = Math.sin(a.yaw), k = Math.cos(a.yaw); return Math.abs(dx * s + dz * k) < ((a.length + b.length) / 2) * 0.96 && Math.abs(dx * k - dz * s) < a.half + b.half - 0.35; })()) o.crash++;
          if (a.v > 0.5 && a.obj.visible && p.y > -0.5) for (const q of W.list) { if (q.hidden) continue; const dx = q.x - p.x, dz = q.z - p.z, s = Math.sin(a.yaw), k = Math.cos(a.yaw); if (Math.abs(dx * s + dz * k) < a.length / 2 && Math.abs(dx * k - dz * s) < 0.95) o.hit++; } }
        for (const q of W.list) { if (q.hidden) continue; const z = Math.abs(q.z); if (!q.phase && z > RZ - 5.4 && z < RZ + 5.6 && Math.abs(q.x) > 3.6) o.road++; // (a phase — getting on or off at the stop)
           if (!q.phase && G.some((g) => inside(g, q.x, q.z))) o.wall++; }
      } return o;
    });
    expect(r.idle).toBeLessThan(25); delete r.idle; expect(r).toEqual({ crash: 0, hit: 0, wall: 0, road: 0 });
  });
  test('the stop: buses and minibuses pull in, people get on and off', async ({ page }) => {
    await open(page);
    const r = await page.evaluate(() => { const c = window.RT.city, t = c.traffic, w = c.people(), o = { bus: 0, mini: 0, on: 0, off: 0, kerb: 9 }, was = new Map(); let last = null;
      for (let i = 0; i < 9000; i++) { c.frame(0.05); const v = t.atStop(); if (v) { if (v !== last) o[v.length > 8 ? 'bus' : 'mini']++; o.kerb = Math.min(o.kerb, v.obj.position.z - v.half - (c.road.z - 6)); } last = v; for (const p of w.list) { if (p.phase !== was.get(p) && (p.phase === 'on' || p.phase === 'off')) o[p.phase]++; was.set(p, p.phase); } } return o; });
    expect(r.bus).toBeGreaterThan(0); expect(r.mini).toBeGreaterThan(0); expect(r.on).toBeGreaterThan(0); expect(r.off).toBeGreaterThan(0); expect(r.kerb).toBeGreaterThan(0.1); expect(r.kerb).toBeLessThan(1.6);
  });
  // Real doors (the owner's wish 19.12): the visitor walks, nothing is teleported. b — the block's number, (x, z) — from its middle.
  // in the block's own frame (c.blocks: the door along local +z), whatever its place and turn on the site
  const stroll = (page, b, x, z, until) => page.evaluate(([n, dx, dz, u]) => {
    const c = window.RT.city, w = c.walk, rot = c.blocks[n].rot, L = () => c.toLocal(n, w.x, w.z); if (!w.on) c.startWalk(n);
    if (dx != null) [w.x, w.z] = c.toWorld(n, dx, dz); const fwd = u > L()[1]; w.yaw = rot + (fwd ? 0 : Math.PI); w.v = 0;
    const out = { max: {}, jump: 0 }; let px = w.x, pz = w.z; w.keys.add('f');
    for (let i = 0; i < 900 && (fwd ? L()[1] < u : L()[1] > u); i++) {
      c.frame(0.05); out.jump = Math.max(out.jump, Math.hypot(w.x - px, w.z - pz)); px = w.x; pz = w.z;
      for (const d of c.rooms.state()) if (Math.hypot(d.x - w.x, d.z - w.z) < 2.4 && 'ABC'[n] === d.block) out.max[d.kind] = Math.max(out.max[d.kind] || 0, d.open);
    }
    w.keys.clear(); for (let i = 0; i < 6; i++) c.frame(0.05);
    const [lx, lz] = L();
    return Object.assign(out, { x: +lx.toFixed(2), z: +lz.toFixed(2), floor: +w.floor.toFixed(2), room: c.rooms.roomAt(w.x, w.z), near: w.exit });
  }, [b, x, z, until]);
  const wait = (page, sec) => page.evaluate((n) => { for (let i = 0; i < n * 20; i++) window.RT.city.frame(0.05); return window.RT.city.rooms.state(); }, sec);

  test('the entrance: the door opens by itself, the vestibule, the lobby with the lifts — on foot; it closes behind; and back to the street', async ({ page }) => {
    const errors = await open(page);
    await page.evaluate(() => { window.RT.city.people().list.length = 0; }); // only the visitor opens the doors here
    expect((await wait(page, 1)).every((d) => d.open === 0)).toBe(true);
    const far = await stroll(page, 0, 0, 17, 12.8);
    expect(far.max.entrance || 0).toBe(0); // 2.2 m away — still closed
    const vest = await stroll(page, 0, null, null, 9.4);
    expect(vest.max.entrance).toBe(1);
    expect(vest.floor).toBeCloseTo(0.36, 1);
    const lobby = await stroll(page, 0, null, null, 4);
    expect(lobby.max.lobby).toBe(1);
    expect(lobby.jump).toBeLessThan(0.25); // no teleport: steps only
    expect(lobby.near).toEqual({ block: 0, kind: 'lift', ent: 1 });
    await expect(page.locator('#walkDoor')).toHaveText('Сесть в лифт');
    expect((await wait(page, 2)).filter((d) => d.open > 0)).toEqual([]);
    const street = await stroll(page, 0, null, null, 15);
    expect(street.z).toBeGreaterThan(14.5);
    await stroll(page, 0, 0, 8.4, 4);
    await page.locator('#walkDoor').evaluate((b) => b.click());
    await page.waitForFunction(() => window.RT.interior && window.RT.interior.place === 'lift', null, { timeout: 30_000 });
    expect(errors).toEqual([]);
  });

  test('every shop: in through its door, to the counter, and out again; the kinds are signed «пример»', async ({ page }) => {
    const errors = await open(page);
    const doors = (await wait(page, 0.1)).filter((d) => d.kind === 'shop');
    expect(doors.length).toBe(6);
    expect([...new Set(doors.map((d) => d.shop))].sort()).toEqual(['cafe', 'food', 'pharmacy']);
    // each shop stands in a facade of its block: its door is on the podium's glass line, 1.62 m out of the block's outline
    const at = await page.evaluate(() => { const c = window.RT.city, E = (g, x, z) => Math.min(...g.map((a, i) => { const b = g[(i + 1) % g.length], ux = b.x - a.x, uz = b.z - a.z, q = Math.max(0, Math.min(1, ((x - a.x) * ux + (z - a.z) * uz) / (ux * ux + uz * uz))); return Math.hypot(x - a.x - ux * q, z - a.z - uz * q); }));
      return c.rooms.doors.filter((d) => d.kind === 'shop').map((d) => ({ b: d.block, x: d.lx, z: d.lz, out: E(window.RT.site.blocks[d.block].ground, d.x, d.z) })); });
    for (const { b, x, z, out } of at) {
      expect(Math.abs(out - 1.62), 'ABC'[b] + x).toBeLessThan(0.05);
      const i = await stroll(page, b, x, z + 3.4, z - 2.4);
      expect(i.max.shop, 'ABC'[b] + x).toBe(1);
      expect(i.room, 'ABC'[b] + x).not.toBeNull();
      const o = await stroll(page, b, null, null, z + 2.4);
      expect(o.room).toBeNull();
      expect(o.z).toBeGreaterThan(z + 1.9);
    }
    expect(errors).toEqual([]);
  });

  test('not through the glass, the walls or the furniture; a closed door does not let in', async ({ page }) => {
    const errors = await open(page);
    for (const [b, x] of [[0, 4.4], [0, -4.4], [0, 8.8], [0, 18], [1, 20], [1, 8.8], [2, -12]] /* between the doors of both entrances and the shops */) {
      const r = await stroll(page, b, x, 14, -1); expect(r.room, 'ABC'[b] + ' x=' + x).toBeNull();
      // stopped by the glass of the podium, not by the outline 1.6 m behind it
      expect(await page.evaluate(() => { const w = window.RT.city.walk; return window.RT.site.blocks.some((q) => { const g = q.ground; let k = false; for (let i = 0, j = g.length - 1; i < g.length; j = i++) if (g[i].z > w.z !== g[j].z > w.z && w.x < ((g[j].x - g[i].x) * (w.z - g[i].z)) / (g[j].z - g[i].z) + g[i].x) k = !k; return k || g.some((a, i) => { const b = g[(i + 1) % g.length], ux = b.x - a.x, uz = b.z - a.z, t = Math.max(0, Math.min(1, ((w.x - a.x) * ux + (w.z - a.z) * uz) / (ux * ux + uz * uz))); return Math.hypot(w.x - a.x - ux * t, w.z - a.z - uz * t) < 1.6; }); }); }), 'ABC'[b] + ' x=' + x).toBe(false);
    }
    // the same door with its leaves held shut
    const z = await page.evaluate(() => { const c = window.RT.city, w = c.walk, d = c.rooms.doors.find((q) => q.kind === 'entrance' && q.block === 1); d.update = () => {}; d.open = 0; [w.x, w.z] = c.toWorld(1, 0, 14); w.yaw = c.blocks[1].rot + Math.PI; w.keys.add('f'); for (let i = 0; i < 200; i++) c.frame(0.05); w.keys.clear(); return c.toLocal(1, w.x, w.z)[1]; });
    expect(z).toBeGreaterThan(10.8);
    // the mailboxes on the lobby's wall (there is no reception desk: the house's data has none)
    const desk = await page.evaluate(() => { const c = window.RT.city, w = c.walk; [w.x, w.z] = c.toWorld(0, 0, 2.2); w.yaw = c.blocks[0].rot + Math.PI / 2; w.keys.add('f'); for (let i = 0; i < 200; i++) c.frame(0.05); w.keys.clear(); return c.toLocal(0, w.x, w.z)[0]; });
    expect(desk).toBeLessThan(4.35);
    expect(errors).toEqual([]);
  });

  test('the passers-by use the same doors: they open for them, nobody goes through a closed leaf', async ({ page }) => {
    await open(page);
    const r = await page.evaluate(() => {
      const c = window.RT.city, W = c.people(), D = c.rooms.doors, o = { in: 0, out: 0, through: 0 }, was = new Map();
      // send the first ones to the doors: the town is slow, the test is not
      W.list.filter((p) => !p.o.push).slice(0, 6).forEach((p, i) => { const q = W.places.filter((x) => x.kind === 'door' || x.kind === 'shop')[i]; Object.assign(p, { hidden: false, riding: false, waits: 0, wait: 0, x: q.x, z: q.z, to: q, phase: 'in' }); p.obj.visible = true; });
      for (let i = 0; i < 4000; i++) {
        c.frame(0.05);
        for (const p of W.list) {
          if (p.phase !== was.get(p)) { if (o[p.phase] != null) o[p.phase]++; was.set(p, p.phase); }
          if (!p.hidden && (p.phase === 'in' || p.phase === 'out')) for (const d of D) if (Math.abs(p.x - d.x) < 1.1 && Math.abs(p.z - d.z) < 0.12 && !d.pass) o.through++;
        }
      }
      return o;
    });
    expect(r.in).toBeGreaterThan(3); expect(r.out).toBeGreaterThan(3); expect(r.through).toBe(0);
  });
  test('the walk: eyes at 1.65 m, five metres forward, a wall stops, Esc ends it', async ({ page }) => {
    await open(page);
    await page.locator('#goWalk').evaluate((b) => b.click()); await expect(page.locator('#walkUI')).toBeVisible(); await expect(page.locator('#walkExit')).toBeVisible();
    const go = (code, sec) => page.evaluate(([c, n]) => { const w = window.RT.city.walk; w.keys.add(c); for (let i = 0; i < n * 20; i++) w.update(0.05); w.keys.clear(); for (let i = 0; i < 10; i++) w.update(0.05); return window.RT.city.state().at; }, [code, sec]);
    const a = (await state(page)).at; const start = await page.evaluate(() => { const c = window.RT.city, w = c.walk; [w.x, w.z] = c.toWorld(1, 0, 22); w.yaw = c.blocks[1].rot + Math.PI / 2; return [w.x, w.z]; }); const b = await go('f', 3.2);
    expect(Math.abs(a.y - 1.65)).toBeLessThan(0.05); expect(Math.hypot(b.x - start[0], b.z - start[1])).toBeGreaterThan(5);
    await page.evaluate(() => { const c = window.RT.city, w = c.walk; [w.x, w.z] = c.toWorld(1, 20, 11); w.yaw = c.blocks[1].rot + Math.PI; }); const c0 = await go('f', 6); // straight at the wall of block B
    const c = await page.evaluate(([x, z]) => { const [lx, lz] = window.RT.city.toLocal(1, x, z); return { x: lx, z: lz }; }, [c0.x, c0.z]);
    expect(c.z).toBeGreaterThan(7.1); expect(c.z).toBeLessThan(9); // the podium's glass of the wing is at 7.1
    await page.keyboard.press('Escape'); await expect(page.locator('#walkUI')).toBeHidden(); expect((await state(page)).walking).toBe(false);
  });
  test('the apartment: rooms of the generator, windows to the API side, the sun by the side and the hour, walls stop', async ({ page }) => {
    const errors = await open(page); await page.evaluate(() => { document.querySelector('#times [data-hour=day]').click(); window.RT.select(0, 9, 1); document.getElementById('goFlat').click(); });
    await page.waitForFunction(() => window.RT.interior && window.RT.interior.place === 'flat' && window.RT.interior.sun);
    const r = await page.evaluate(() => { const k = Object.keys(window.RT.data.units).find((q) => q.startsWith('A|9|') && q.endsWith('|' + window.RT.state().number)); return { i: window.RT.interior, u: window.RT.data.units[k], nav: document.querySelectorAll('#roomNav button').length }; });
    expect(r.i.generated).toBe(true); expect(r.i.side).toBe(r.u.windowSides[0]); expect(r.i.rooms.filter((q) => /^(living|bedroom)/.test(q.key)).length).toBe(Math.max(1, r.u.rooms)); expect(r.nav).toBe(r.i.rooms.length + 1);
    expect(Math.abs(r.i.rooms.filter((x) => x.key !== 'balcony').reduce((q, x) => q + x.area, 0) - r.u.area) / r.u.area).toBeLessThan(0.05);
    // at noon a flat to the south is sunny, the same flat turned to the north is not
    // the flat stands where it is in its block (PROMPT_FORMA_CHATGPT): the sun from the side of its windows meets them, from the
    // opposite side it does not
    const meets = await page.evaluate(() => { const D = window.RT.data.units, k = Object.keys(D).find((q) => q.startsWith('A|9|')), q = window.RT.flat('A', 9, { api: D[k] }, { x: 0, z: 0, bx: 0, bz: 0, front: true });
      const dirs = [[0, 0.86], [0.86, 0], [0, -0.86], [-0.86, 0]].map(([x, z]) => ({ x, y: 0.5, z })), m = dirs.map((d) => q.sun(d).meets), i = m.indexOf(Math.max(...m)), op = m[(i + 2) % 4];
      const [x, z] = q.move(q.rooms[0].x, q.rooms[0].z); q.dispose(); return [[m[i], op], Number.isFinite(x + z)]; });
    expect(meets[0][0]).toBeGreaterThan(0.7); expect(meets[0][1]).toBeLessThan(0.7); expect(meets[1]).toBe(true); expect(errors).toEqual([]);
  });
  test('reduced motion: people and cars stand still', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' }); await open(page);
    const pos = () => page.evaluate(() => JSON.stringify([window.RT.city.traffic.cars.map((c) => c.obj.position.toArray()), window.RT.city.people().list.map((p) => [p.x, p.z])])); const a = await pos(); await page.evaluate(() => { for (let i = 0; i < 60; i++) window.RT.city.frame(0.05); }); expect(await pos()).toBe(a);
  });
}); });
