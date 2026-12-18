// The living city of the 3D tour (js/rich-city.js, source tools/tour-city; PROMPT_3D_ZINDA, PR Б): people, cars, street, yard and
// the walk. The group is «3D tour» — CI runs it in the 3D jobs. Minutes of city life are played by RT.city.frame(), not waited for.
const { test, expect } = require('@playwright/test');
const { mockComplex } = require('./complex-mock');
const ok = (page, url, body) => page.route(url, (r) => r.fulfill({ status: 200, contentType: 'application/json', body }));
async function open(page, opts) {
  await ok(page, '**/health/live', '{"status":"ok","version":"test"}'); await mockComplex(page, opts || { tour: true });
  const errors = []; page.on('pageerror', (e) => errors.push(String(e))); page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto('/tour.html');
  await page.waitForFunction(() => window.RT && (window.RT.cityReady || window.RT.cityError), null, { timeout: 60_000 });
  expect(await page.evaluate(() => window.RT.cityError || window.RT.city.state().error)).toBeNull();
  return errors;
}
const state = (page) => page.evaluate(() => window.RT.city.state());
test.describe('3D tour', () => { test.describe('living city', () => {
  test.setTimeout(120_000);
  test('people, cars, the yard, shops and ramps from the API; the weight and the number of models on a phone', async ({ page, isMobile }) => {
    const errors = await open(page); const s = await state(page);
    if (isMobile) { expect(s.cars).toBeLessThanOrEqual(6); expect(s.people).toBeGreaterThanOrEqual(8); expect(s.people).toBeLessThanOrEqual(15); expect(s.modelBytes).toBeLessThan(2.5e6); }
    else { expect(s.cars).toBeGreaterThanOrEqual(6); expect(s.people).toBeGreaterThanOrEqual(20); expect(s.people).toBeLessThanOrEqual(40); expect(s.modelBytes).toBeLessThan(6e6); }
    expect(s.football).toBe(true); expect(s.playground).toBe(true); expect(s.shops).toEqual(['A', 'B', 'C']); expect(s.ramps.map((r) => r.side)).toEqual(['S', 'S', 'S']); expect(errors).toEqual([]);
  });
  test('no parameters in the API — no shops and no ramps', async ({ page }) => {
    await open(page, {}); const s = await state(page); expect(s.shops).toEqual([]); expect(s.ramps).toEqual([]);
  });
  test('two minutes: no crash, nobody hit, nobody in a wall or on the roadway off the zebra, the traffic does not stop', async ({ page }) => {
    await open(page);
    const r = await page.evaluate(() => {
      const c = window.RT.city, t = c.traffic, P = t.cars, W = c.people(), B = [[-42, -2], [0, -19], [42, -1]], o = { crash: 0, hit: 0, wall: 0, road: 0, idle: 0 }; let idle = 0;
      for (let i = 0; i < 1800; i++) {
        c.frame(0.066); idle = P.every((a) => a.v < 0.05) ? idle + 1 : 0; o.idle = Math.max(o.idle, idle * 0.066);
        for (const a of P) { const p = a.obj.position; for (const b of P) if (a !== b && a.obj.visible && b.obj.visible && p.distanceTo(b.obj.position) < 2.3) o.crash++;
          if (a.v > 0.5 && a.obj.visible && p.y > -0.5) for (const q of W.list) { if (q.hidden) continue; const dx = q.x - p.x, dz = q.z - p.z, s = Math.sin(a.yaw), k = Math.cos(a.yaw); if (Math.abs(dx * s + dz * k) < a.length / 2 && Math.abs(dx * k - dz * s) < 0.95) o.hit++; } }
        for (const q of W.list) { if (q.hidden) continue; const z = Math.abs(q.z); if (z > 45.6 && z < 56.6 && Math.abs(q.x) > 3.6) o.road++; if (!q.phase && B.some((b) => Math.abs(q.x - b[0]) < 14 && Math.abs(q.z - b[1]) < 11)) o.wall++; }
      } return o;
    });
    expect(r.idle).toBeLessThan(25); delete r.idle; expect(r).toEqual({ crash: 0, hit: 0, wall: 0, road: 0 });
  });
  test('the walk: eyes at 1.65 m, five metres forward, a wall stops, the door leads to the lobby, Esc ends it', async ({ page }) => {
    await open(page);
    await page.locator('#goWalk').evaluate((b) => b.click()); await expect(page.locator('#walkUI')).toBeVisible(); await expect(page.locator('#walkExit')).toBeVisible();
    const go = (code, sec) => page.evaluate(([c, n]) => { const w = window.RT.city.walk; w.keys.add(c); for (let i = 0; i < n * 20; i++) w.update(0.05); w.keys.clear(); for (let i = 0; i < 10; i++) w.update(0.05); return window.RT.city.state().at; }, [code, sec]);
    const a = (await state(page)).at; const b = await page.evaluate(() => { const w = window.RT.city.walk; w.x = 20; w.z = 38; w.yaw = Math.PI / 2; return 0; }).then(() => go('f', 3.2));
    expect(Math.abs(a.y - 1.65)).toBeLessThan(0.05); expect(b.x - 20).toBeGreaterThan(5);
    await page.evaluate(() => { const w = window.RT.city.walk; w.x = 8; w.z = -4; w.yaw = Math.PI; }); const c = await go('f', 6); // straight at block B
    expect(c.z).toBeGreaterThan(-19 + 11.2); expect(c.z).toBeLessThan(-6);
    await page.evaluate(() => { const w = window.RT.city.walk; w.x = 0; w.z = -5; w.update(0.02); }); await expect(page.locator('#walkDoor')).toBeVisible(); await expect(page.locator('#walkDoor')).toContainText('B');
    await page.keyboard.press('Escape'); await expect(page.locator('#walkUI')).toBeHidden(); expect((await state(page)).walking).toBe(false);
  });
  test('reduced motion: people and cars stand still', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' }); await open(page);
    const pos = () => page.evaluate(() => JSON.stringify([window.RT.city.traffic.cars.map((c) => c.obj.position.toArray()), window.RT.city.people().list.map((p) => [p.x, p.z])])); const a = await pos(); await page.evaluate(() => { for (let i = 0; i < 60; i++) window.RT.city.frame(0.05); }); expect(await pos()).toBe(a);
  });
}); });
