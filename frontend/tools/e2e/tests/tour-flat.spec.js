// The apartment inside (PROMPT_3D_KVARTIRA, 20.12): the windows of the facade, furniture on the floor and at the walls, the first
// look at every room, shadows only of the apartment itself, the note «Мебель и отделка — пример»; the yard's hint, the sky and the compass.
// RT.furniture() — the things and the windows of the apartment, RT.place() — where the visitor is and whose shadows are drawn.
const { test, expect } = require('@playwright/test');
const { mockComplex, BLOCKS } = require('./complex-mock');
const { mockRest, watchErrors, ready } = require('./tour-helpers');

async function open(page) {
  await mockComplex(page, { tour: true }); await mockRest(page);
  const errors = watchErrors(page);
  await page.goto('/tour.html'); await ready(page);
  await page.waitForFunction(() => window.RT.flat, null, { timeout: 60_000 }); // the plans are here
  return errors;
}
const FLATS = [[0, 5, 1], [0, 5, 3], [0, 12, 0], [1, 10, 4], [1, 20, 0], [2, 12, 0], [2, 5, 3], [0, 22, 1]]; // studio … penthouse, every block

test.describe('3D tour flat', () => {
  test.setTimeout(300_000); // the processor of CI draws the scene
  test.beforeEach(async ({ page, isMobile }) => { if (!isMobile) await page.setViewportSize({ width: 800, height: 600 }); });

  // Windows as in a real house (PROMPT_FORMA_CHATGPT v2): the plan's own openings — 1 on a wall up to 4.8 m, 2 on a longer one,
  // 0.6–2.4 m wide (the glass of a room is a share of its floor: norms.json), piers ≥ 0.9 m; no window in a bathroom or the hall.
  test('the windows are the plan\'s openings: 1–2 a wall, 0.6–2.4 m, piers ≥ 0.9 m, none in the bath', async ({ page }) => {
    const errors = await open(page);
    const all = await page.evaluate((L) => L.map((a) => { window.RT.select(...a); document.getElementById('goFlat').click(); return window.RT.furniture().windows; }), FLATS);
    for (const [i, W] of all.entries()) {
      const W1 = W.filter((w) => !w.frosted); expect(W1.length, String(FLATS[i])).toBeGreaterThan(0);
      expect(W.filter((w) => /^(bath|wc|hall)/.test(w.key)), String(FLATS[i])).toEqual([]);
      for (const w of W1) { expect(w.width, String(FLATS[i])).toBeGreaterThanOrEqual(0.59); expect(w.width, String(FLATS[i])).toBeLessThanOrEqual(2.41); }
      for (const k of new Set(W1.map((w) => w.room + '|' + w.wall))) { const own = W1.filter((w) => w.room + '|' + w.wall === k); expect(own.length, FLATS[i] + ' wall ' + k).toBeLessThanOrEqual(2); expect(own[0].wall - own.reduce((q, w) => q + w.width, 0), FLATS[i] + ' piers ' + k).toBeGreaterThanOrEqual(0.9 * own.length - 0.01); }
    }
    expect(errors).toEqual([]);
  });

  test('every room has its furniture, on the floor and at the walls, nothing runs into anything; an apartment is built within a second', async ({ page }) => {
    const errors = await open(page);
    const bad = await page.evaluate((N) => {
      const need = { kitchen: ['kitchen'], bedroom: ['bed'], bath: ['sink'], wc: ['toilet'] }, out = [], times = [];
      for (let b = 0; b < 3; b++) for (const f of [3, 12, N[b]]) for (let u = 0; u < (f === N[b] ? 4 : 8); u++) {
        window.RT.select(b, f, u); const t = performance.now(); document.getElementById('goFlat').click(); const ms = performance.now() - t, name = 'ABC'[b] + '-' + window.RT.state().number;
        times.push(ms);
        // a hall of 2 m² has a door in each of its four walls: only the entrance, the mat and the lamp fit there
        const rooms = window.RT.rooms(), F = window.RT.furniture().items; for (const c of window.RT.clashes()) out.push(name + ' ' + c.join(' × '));
        const has = (o, k) => F.some((q) => q.o === o && rooms.some((r) => r.i === q.room && k.test(r.key))), any = (k) => rooms.some((r) => k.test(r.key));
        // the toilet: in the bathroom or in a room of its own; a studio sleeps in the living room — the bed instead of the sofa
        if (!has('toilet', /^(bath|wc)/)) out.push(name + ' no toilet');
        if (any(/^living/) && !has('sofa', /^living/) && !(!any(/^bedroom/) && has('bed', /^living/))) out.push(name + ' no sofa');
        for (const r of rooms) { const own = F.filter((q) => q.room === r.i).map((q) => q.o); for (const o of need[r.key.replace(/\d/, '')] || []) if (!own.includes(o)) out.push(name + ' ' + r.name + ': no ' + o); if (/^bath$/.test(r.key) && !own.includes('tub') && !own.includes('shower')) out.push(name + ' no bath and no shower'); if (r.key === 'hall' && r.area > 3 && !own.length && !any(/^dressing/)) out.push(name + ': the hall is empty'); }
      }
      times.sort((x, y) => x - y); if (times[times.length >> 1] > 1000) out.push('an apartment takes ' + Math.round(times[times.length >> 1]) + ' ms'); // the middle one: a busy machine stumbles now and then
      return out;
    }, BLOCKS.map((x) => x.floors));
    expect(bad).toEqual([]); expect(errors).toEqual([]);
  });

  test('the first look at a room: from the floor 1.6 m, 70–75°, not into a wall or a wardrobe', async ({ page }) => {
    const errors = await open(page);
    for (const a of FLATS) {
      const r = await page.evaluate((x) => { window.RT.select(...x); document.getElementById('goFlat').click(); const p = window.RT.place(); return { eye: p.eye, fov: p.fov, rooms: window.RT.rooms() }; }, a);
      expect(r.eye).toBe(1.6); expect(r.fov).toBeGreaterThanOrEqual(70); expect(r.fov).toBeLessThanOrEqual(75);
      for (const q of r.rooms) { if (q.area > 8) expect(q.free, a + ' ' + q.name).toBeGreaterThanOrEqual(0.45); expect(q.clear, a + ' ' + q.name).toBeGreaterThan(q.area < 8 ? 0.4 : 1.1); }
    }
    expect(errors).toEqual([]);
  });

  test('no shadows of the street, of the lobby or of another apartment inside: the map is drawn again for this one', async ({ page }) => {
    const errors = await open(page);
    await page.evaluate(() => { window.RT.select(1, 10, 4); document.getElementById('lobbyAlt').click(); });
    await page.waitForFunction(() => window.RT.interior && window.RT.interior.place === 'lobby'); await page.waitForTimeout(600);
    for (const u of [4, 2]) {
      await page.evaluate((k) => { window.RT.select(1, 10, k); document.getElementById('goFlat').click(); }, u);
      await page.waitForFunction(() => { const p = window.RT.place(); return p && p.shade; }, null, { timeout: 30_000 });
      expect((await page.evaluate(() => window.RT.place())).casters).toBe(0); // nothing but the apartment casts there
    }
    expect(errors).toEqual([]);
  });

  test('«Мебель и отделка — пример» is in sight in every room and on the 3D plan, not in the lobby', async ({ page }) => {
    const errors = await open(page);
    await page.evaluate(() => { window.RT.select(1, 10, 4); document.getElementById('goFlat').click(); });
    for (const i of [1, 0]) { await page.locator('#roomNav button').nth(i).evaluate((b) => b.click()); await expect(page.locator('#flatNote')).toBeVisible(); await expect(page.locator('#flatNote')).toContainText('Мебель и отделка — пример'); }
    await page.locator('#locations button').first().evaluate((b) => b.click()); await expect(page.locator('#flatNote')).toBeHidden();
    expect(errors).toEqual([]);
  });

  test('the yard: the hint over «Закончить прогулку», clear of the hours, gone in 5 s; the compass is whole; the sky closes without a line', async ({ page }) => {
    const errors = await open(page); await page.waitForFunction(() => window.RT.cityReady, null, { timeout: 90_000 });
    const box = (s) => page.evaluate((q) => { const b = document.querySelector(q).getBoundingClientRect(); return { x0: b.left, y0: b.top, x1: b.right, y1: b.bottom }; }, s);
    const apart = (a, b) => a.x1 <= b.x0 || b.x1 <= a.x0 || a.y1 <= b.y0 || b.y1 <= a.y0, whole = async (s) => { const b = await box(s), v = page.viewportSize(); expect([b.x0 >= 0, b.y0 >= 0, b.x1 <= v.width, b.y1 <= v.height], s).toEqual([true, true, true, true]); };
    expect(await page.evaluate(() => innerWidth)).toBe(page.viewportSize().width); // a phone: the page is not wider than the screen
    await whole('#compass'); await whole('#compass b'); const c = await box('#compass'), n = await box('#compass b'); expect(n.y0).toBeGreaterThanOrEqual(c.y0 - 1);
    await page.locator('#goWalk').evaluate((b) => b.click()); await expect(page.locator('#walkHint')).toBeVisible();
    const h = await box('#walkHint'), e = await box('#walkExit'); expect(h.y1).toBeLessThanOrEqual(e.y0); for (const s of ['#times', '#walkExit', '#compass']) expect(apart(h, await box(s)), s).toBe(true);
    await whole('#compass b'); await expect(page.locator('#walkHint')).toBeHidden({ timeout: 20_000 });
    expect(await page.evaluate(() => { let t = null; window.RT.env.scene.traverse((o) => { if (o.material && o.material.uniforms && o.material.uniforms.skyPic) t = o.material.uniforms.skyPic.value; }); return t && [t.generateMipmaps, t.minFilter]; })).toEqual([false, 1006]);
    expect(errors).toEqual([]);
  });
});
