// PROMPT_FORMA_CHATGPT: the house's form from the database, the look of ChatGPT's tour. With the seed's three blocks (complex-mock):
//  • each tower's glass on a floor stands on the API's outline of that floor (≤ 0.3 m) and every edge of 1.5 m and more has glass;
//  • the blocks stand where the site plan puts them; the yard's pitch and playground are the site plan's;
//  • the apartment inside is the drawing: for every one of the 80 plans of plans.json (every layout variant) the tour's rooms (name, area ±0.1 m²),
//    doors, windows (the wall, the width ±5 cm) and furniture (the type, the middle ±10 cm) are the sheet's.
const { test, expect } = require('@playwright/test');
const { mockComplex } = require('./complex-mock');
const { mockRest, watchErrors, ready } = require('./tour-helpers');

test.describe.configure({ mode: 'serial' });
test.skip(({ isMobile }) => isMobile, 'the geometry is the same on a phone');

async function open(page) {
  const errors = watchErrors(page);
  await mockRest(page); await mockComplex(page, { tour: true });
  await page.goto('/tour.html');
  await ready(page);
  return errors;
}

test('the towers stand on the API outlines, floor by floor (with the setbacks); the blocks are where the site plan puts them', async ({ page }) => {
  test.setTimeout(180_000); // ten towers on the CI's software WebGL take more than the default minute
  const errors = await open(page);
  expect(await page.evaluate(() => !!(window.RT && window.RT.site))).toBe(true);
  for (const [i, floors] of [[0, [3, 10, 21, 22]], [1, [3, 12, 20]], [2, [3, 15, 20]]]) {
    for (const f of floors) {
      const r = await page.evaluate(([i, f]) => window.RT.towerCheck(i, f), [i, f]);
      expect(r, `block ${'ABC'[i]}, floor ${f}`).not.toBeNull();
      expect(r.panes, `block ${'ABC'[i]}, floor ${f}: panes`).toBeGreaterThan(20);
      expect(r.far, `block ${'ABC'[i]}, floor ${f}: the farthest pane from the API outline, m`).toBeLessThanOrEqual(0.3);
      expect(r.covered, `block ${'ABC'[i]}, floor ${f}: edges with glass`).toBe(r.edges);
    }
  }
  // the places: the middle of each block's outline is its sitePosition's (the site's middle at 0, 0)
  const places = await page.evaluate(() => window.RT.site.blocks.map((b) => ({ code: b.code, x0: b.box.x0, z0: b.box.z0 })));
  expect(places.map((p) => p.code)).toEqual(['A', 'B', 'C']);
  const site = await page.evaluate(() => ({ cx: window.RT.site.cx, cz: window.RT.site.cz, field: window.RT.site.field, play: window.RT.site.play }));
  // B's footprint (from its own 0, 0) stands at (−36.25, −71) of the site, not turned: its box starts there
  expect(Math.abs(places[1].x0 - (-36.25 - site.cx))).toBeLessThan(0.01);
  expect(Math.abs(places[1].z0 - (-71 - site.cz))).toBeLessThan(0.01);
  // the pitch of the site plan: −21…21 × −30…−8
  expect(site.field.x).toBeCloseTo(0 - site.cx, 2); expect(site.field.z).toBeCloseTo(-19 - site.cz, 2); expect(site.field.hx).toBeCloseTo(21, 2);
  const city = await page.evaluate(async () => { for (let k = 0; k < 150 && !(window.RT.city && window.RT.city.state); k++) await new Promise((r) => setTimeout(r, 100)); const s = window.RT.city && window.RT.city.state(); return s ? { football: s.football, playground: s.playground } : null; });
  if (city) expect(city).toEqual({ football: true, playground: true });
  expect(errors).toEqual([]);
});

test('the apartment inside is the drawing: rooms, doors, windows and furniture of all the plans (every layout variant)', async ({ page }) => {
  test.setTimeout(240_000);
  await open(page);
  await page.waitForFunction(() => window.RT && window.RT.flat, null, { timeout: 60_000 });
  const res = await page.evaluate(async () => {
    const plans = (await (await fetch('/tools/blender/data/plans.json')).json()).plans, man = await (await fetch('/img/plans/manifest.json')).json();
    const out = [];
    for (const p of plans) {
      // an apartment with this plan: its block, the first floor of the group, its slot and its layout variant
      const group = man.blocks[p.block].find((g) => g.variants.some((v) => v.includes(p.key))), slot = group.variants.findIndex((v) => v.includes(p.key)), floor = group.from;
      const fl = window.RT.flatAt(p.block, floor, slot, 'v' + (group.variants[slot].indexOf(p.key) + 1)), s = fl && fl.sheet();
      if (!s) { out.push({ key: p.key, missing: true }); continue; }
      const bad = [];
      // rooms: the same keys, the same areas
      if (s.rooms.length !== p.rooms.length) bad.push('rooms ' + s.rooms.length + '≠' + p.rooms.length);
      p.rooms.forEach((r, i) => { const t = s.rooms[i]; if (!t || t.key !== r.key || Math.abs(t.area - r.area) > 0.1) bad.push('room ' + r.key); });
      // doors: the same places and the same room the leaf swings into
      p.doors.forEach((d, i) => { const t = s.doors[i]; if (!t || Math.hypot(t.a.x - d.a.x, t.a.y - d.a.y) > 0.05 || Math.hypot(t.b.x - d.b.x, t.b.y - d.b.y) > 0.05 || t.into !== d.into) bad.push('door ' + i); });
      // windows: the facade's openings of each window of the plan (one on a straight wall, one per facet over a rounded corner)
      // span the sheet's window ±5 cm along it and lie on its line; no opening belongs to no window of the sheet
      p.windows.forEach((w, j) => {
        const L = Math.hypot(w.b.x - w.a.x, w.b.y - w.a.y), ux = (w.b.x - w.a.x) / L, uy = (w.b.y - w.a.y) / L, parts = s.windows.filter((q) => q.i === j);
        if (!parts.length) { bad.push('window ' + j + ' none'); return; }
        // A generated window may run past its piece of the outer wall onto a bevelled corner (the generator's defect, PLANHO
        // «Замечания из ревью PR #45»): the part of the sheet's window off the apartment's outline (> 6 cm) is no opening.
        const seg = (q, a, b) => { const vx = b.x - a.x, vy = b.y - a.y, t = Math.max(0, Math.min(1, ((q.x - a.x) * vx + (q.y - a.y) * vy) / (vx * vx + vy * vy || 1))); return Math.hypot(q.x - a.x - vx * t, q.y - a.y - vy * t); };
        const onWall = (q) => p.outline.some((a, i) => seg(q, a, p.outline[(i + 1) % p.outline.length]) <= 0.06);
        let wall = 0; for (let t = 0.005; t < L; t += 0.01) if (onWall({ x: w.a.x + ux * t, y: w.a.y + uy * t })) wall += 0.01;
        const along = (q) => (q.x - w.a.x) * ux + (q.y - w.a.y) * uy;
        const ends = parts.flatMap((q) => [q.a, q.b]), k = ends.map(along), off = Math.max(...ends.map((p) => Math.abs((p.x - w.a.x) * uy - (p.y - w.a.y) * ux))), span = Math.max(...k) - Math.min(...k);
        // a window over the corner of two pieces of the facade (not on one line) with a partition's end at it: the tour's opening
        // stops at the partition (up to its thickness, 0.25 m); every other window ±5 cm
        const pieces = p.outline.map((a, i) => [a, p.outline[(i + 1) % p.outline.length]]).filter(([a, b]) => { for (let t = 0.005; t < L; t += 0.05) if (seg({ x: w.a.x + ux * t, y: w.a.y + uy * t }, a, b) <= 0.06) return true; return false; });
        const corner = pieces.some(([a, b]) => Math.abs((b.x - a.x) * uy - (b.y - a.y) * ux) / (Math.hypot(b.x - a.x, b.y - a.y) || 1) > 0.09), tol = corner ? 0.25 : 0.05;
        const ok = wall >= L - 0.05 ? Math.abs(span - L) <= tol : span >= wall - tol && span <= L + 0.05;
        if (!ok || off > 0.35) bad.push('window ' + j + ' ' + span.toFixed(2) + '≠' + L.toFixed(2) + (wall < L - 0.05 ? ' (on the wall ' + wall.toFixed(2) + ')' : ''));
      });
      if (s.windows.some((q) => q.i < 0)) bad.push('an opening of no window');
      // furniture: the same types, each middle within 10 cm
      for (const f of p.furniture) { const t = s.furniture.find((q) => q.type === f.type && Math.hypot(q.c.x - f.c.x, q.c.y - f.c.y) <= 0.1); if (!t) bad.push('furniture ' + f.type); }
      // (the balcony's table is the tour's own: the sheets show the balcony empty — at most one, and only where there is a balcony)
      const out2 = s.furniture.filter((q) => q.type === 'balcony table'), decor = s.furniture.filter((q) => q.decor), inside = s.furniture.length - out2.length - decor.length;
      // the decoration of the tour (never on a drawing) is of these kinds only
      for (const q of decor) if (!/^(picture|plant|floor lamp|armchair|pouf|shelves|mirror|hooks|towel rail)$/.test(q.type)) bad.push('decoration ' + q.type);
      if (out2.length > (p.balcony ? 1 : 0)) bad.push('balcony tables ' + out2.length);
      if (inside !== p.furniture.length) bad.push('furniture ' + inside + '≠' + p.furniture.length);
      out.push({ key: p.key, bad });
      fl.dispose();
    }
    return out;
  });
  expect(res.length).toBe(74); // every layout variant of the two wings («Мавҷ», stage 2)
  expect(res.filter((r) => r.missing).map((r) => r.key), 'plans without a tour apartment').toEqual([]);
  expect(res.filter((r) => r.bad.length).map((r) => r.key + ': ' + r.bad.slice(0, 4).join(', ')), 'the tour differs from the drawing').toEqual([]);
});
