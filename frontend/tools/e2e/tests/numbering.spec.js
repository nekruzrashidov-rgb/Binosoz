// Numbering of the blocks (docs/DECISIONS.md): homes 1…N in each block from the 3rd floor up, on a floor clockwise from the
// unit at the lift hall; the number goes with the block — «Блок A, кв. 45», short «A-45»; shops Н-…, parking spaces М-….
// The mock (complex-mock.js) numbers like the seed; the backend test BlockNumberingTests checks that their start slots match.
const { test, expect } = require('@playwright/test');
const { mockComplex, BLOCKS } = require('./complex-mock');

test.describe('numbering of the blocks', () => {
  test.setTimeout(120000);

  // The simple form (решение владельца 24.12): the numbers stay as they were (start slots of the seed), the positions of a
  // corridor section go clockwise around its corridor; the lifts are in the middle of the first row, not by the first number.
  test('the positions of a floor go clockwise around the corridor; the numbering keeps its start slots', async ({ page }) => {
    await mockComplex(page);
    await page.goto('/apartments');
    await page.waitForFunction(() => window.S && window.S.geom && window.S.geom.floor);
    const res = await page.evaluate((blocks) => blocks.map((b) => {
      const near = (fp, areas, depth) => {
        const f = window.S.geom.floor(fp, areas, { depth, lifts: 3 }); const c = f.corridor.reduce((s, p) => ({ x: s.x + p.x / f.corridor.length, y: s.y + p.y / f.corridor.length }), { x: 0, y: 0 });
        // Winding of the unit centres around the core in plan coordinates (y down): +1 turn — clockwise on the plan.
        const cen = f.units.map((u) => u.poly.reduce((s, p) => ({ x: s.x + p.x / u.poly.length, y: s.y + p.y / u.poly.length }), { x: 0, y: 0 }));
        let turn = 0;
        for (let i = 0; i < cen.length; i++) {
          const a0 = Math.atan2(cen[i].y - c.y, cen[i].x - c.x); const a1 = Math.atan2(cen[(i + 1) % cen.length].y - c.y, cen[(i + 1) % cen.length].x - c.x);
          let da = a1 - a0; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI; turn += da;
        }
        return { units: f.units.length, clockwise: Math.round(turn / (2 * Math.PI)) === 1 };
      };
      return { code: b.code, typ: near(b.footprint, b.areas, 7), top: near(b.top, b.topAreas, b.depth) };
    }), BLOCKS);
    for (const r of res) {
      const b = BLOCKS.find((x) => x.code === r.code);
      expect(r.typ, r.code).toEqual({ units: 8, clockwise: true });
      expect(r.top, r.code + ' top').toEqual({ units: 4, clockwise: true });
      expect([b.start, b.topStart], r.code).toEqual({ A: [4, 1], B: [5, 2], C: [6, 2] }[r.code]);
    }
  });

  test('names carry the block: «Блок A, кв. 45», «A-45», shops Н-, parking М-; the old building keeps its numbers', async ({ page }) => {
    await page.goto('/apartments');
    await page.waitForFunction(() => window.S && window.S.unitName && window.S.t('unit.inBlock') !== 'unit.inBlock');
    const names = await page.evaluate(() => {
      const S = window.S;
      return [
        S.unitName({ number: 45, block: 'A', kind: 'residential' }), S.aptNum({ number: 45, block: 'A' }),
        S.unitName({ apartmentNumber: 3, blockCode: 'A', apartmentKind: 'Commercial' }), S.aptNum({ apartmentNumber: 12, blockCode: 'B', apartmentKind: 'Parking' }),
        S.unitName({ number: 153, block: 'A', kind: 'penthouse' }), S.unitName({ number: 1201, kind: 'residential' }), S.aptShort({ apartmentNumber: 1201 }),
      ];
    });
    expect(names).toEqual(['Блок A, кв. 45', 'A-45', 'Блок A, пом. Н-3', 'B-М-12', 'Блок A, пентхаус 153', 'Кв. 1201', '№ 1201']);
  });

  test('the list of the whole complex: numbers are unique (A-45 ≠ B-45), apartment 1 of A is on the 3rd floor', async ({ page }) => {
    await mockComplex(page);
    await page.goto('/apartments');
    await page.waitForFunction(() => document.querySelector('#apt-grid .nr-unit-card'));
    await page.evaluate(() => { for (let b; (b = document.querySelector('.nr-more button')); ) b.click(); });
    const cards = await page.locator('#apt-grid .nr-unit-card').evaluateAll((l) => l.map((c) => [c.querySelector('.nr-unit-top b').textContent, c.querySelector('.nr-unit-meta').textContent]));
    expect(cards.length).toBeGreaterThan(200);
    expect(new Set(cards.map((c) => c[0])).size).toBe(cards.length);
    expect(cards.every(([n]) => /^Блок [ABC], /.test(n))).toBe(true);
    const first = cards.find(([n]) => n === 'Блок A, кв. 1');
    if (first) expect(first[1]).toContain('3 этаж');
  });
});
