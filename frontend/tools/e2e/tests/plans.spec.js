// Every apartment of a block has its own plan, built inside its outline on the floor (S.plans.generate, the same as
// PlanGenerator.cs on the server): two apartments of the same type on one floor have different plans; the rooms of every
// home add up to its area from the API (≤ 1 %); the checks hold (the hall ≤ 10 %, a window in every living room, doors);
// the catalog cards draw them; «Посмотреть внутри» in 3D builds the same rooms.
const { test, expect } = require('@playwright/test');
const { mockComplex, BLOCKS, units } = require('./complex-mock');

const homes = (b, f) => units(b, f).map((u) => ({ id: u.id, block: b.code, floor: f, planSlot: u.planSlot, area: u.area, rooms: u.rooms, kind: u.kind.toLowerCase() }));

test('own plan of every apartment: same type, different plans; rooms = the area; the checks hold', async ({ page }) => {
  await mockComplex(page);
  await page.goto('/apartments');
  await expect(page.locator('#apt-grid .nr-unit-card').first()).toBeVisible();
  await page.waitForFunction(() => window.S && S.site && S.site.ownLayout && S.plans && S.plans.check);
  const floors = BLOCKS.flatMap((b) => [homes(b, 5), homes(b, b.floors)]);
  const res = await page.evaluate((list) => list.map((fl) => fl.map((a) => {
    const gen = S.site.ownLayout(a);
    if (!gen) return { id: a.id, none: true };
    const lay = S.plans.layout(a.rooms, a.area, null, gen);
    return { id: a.id, rooms: a.rooms, generated: lay.generated, area: a.area, sum: lay.rooms.reduce((s, r) => s + r.area, 0),
      errors: S.plans.check(lay, a.rooms), sig: lay.rooms.map((r) => r.key + ':' + r.area.toFixed(1)).join('|'),
      outline: lay.outline.map((p) => p.x.toFixed(2) + ',' + p.y.toFixed(2)).join(' ') };
  })), floors);
  for (const fl of res) {
    for (const r of fl) {
      expect(r.none, r.id).toBeFalsy();
      expect(r.generated, r.id).toBe(true);
      expect(Math.abs(r.sum - r.area) / r.area, r.id).toBeLessThanOrEqual(0.01);
      expect(r.errors, r.id).toEqual([]);
    }
    // Different apartments — different plans; in a corridor section (решение владельца 24.12) apartments of the same area and
    // rooms are equal rectangles and get the same plan (the 4 penthouses of B). Two of one type differ in rooms and outline.
    expect(new Set(fl.map((r) => r.sig)).size).toBe(new Set(fl.map((r) => r.rooms + ':' + r.area)).size);
    const byType = {};
    fl.forEach((r) => { (byType[r.rooms] = byType[r.rooms] || []).push(r); });
    Object.values(byType).filter((g) => g.length > 1 && g[0].area !== g[1].area).forEach((g) => { expect(g[0].outline).not.toBe(g[1].outline); expect(g[0].sig).not.toBe(g[1].sig); });
  }
  // At least one floor has two apartments of the same type (the claim «same type, different plans» is really exercised).
  expect(res.some((fl) => fl.some((r, i) => fl.some((q, j) => j !== i && q.rooms === r.rooms)))).toBe(true);
});

test('the plan drawing of two apartments of one type on one floor differs; the same slot on another floor is the same', async ({ page }) => {
  await mockComplex(page);
  await page.goto('/apartments');
  await expect(page.locator('#apt-grid .nr-unit-card').first()).toBeVisible();
  const b = BLOCKS.find((x) => x.code === 'A');
  const f5 = homes(b, 5), f9 = homes(b, 9);
  const type = f5.find((a) => f5.filter((q) => q.rooms === a.rooms).length > 1).rooms;
  const [x, y] = f5.filter((a) => a.rooms === type);
  const same = f9.find((a) => a.planSlot === x.planSlot);
  const imgs = await page.evaluate((list) => list.map((a) => {
    const cv = document.createElement('canvas'); cv.setAttribute('width', 320); cv.setAttribute('height', 180); document.body.appendChild(cv);
    S.site.drawFloorPlan(cv, a.rooms, a.area, null, { gen: S.site.ownLayout(a) });
    const url = cv.toDataURL(); cv.remove(); return url;
  }), [x, y, same]);
  expect(imgs[0]).not.toBe(imgs[1]);
  expect(imgs[0]).toBe(imgs[2]);
});
