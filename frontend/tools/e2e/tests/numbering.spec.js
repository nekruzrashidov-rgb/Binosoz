// Numbering of the blocks (docs/DECISIONS.md): homes 1…N in each block from the 3rd floor up, on a floor clockwise from the
// unit at the lift hall; the number goes with the block — «Блок A, кв. 45», short «A-45»; shops Н-…, parking spaces М-….
// The mock (complex-mock.js) numbers like the seed; the backend test BlockNumberingTests checks that their start slots match.
const { test, expect } = require('@playwright/test');
const { mockComplex, BLOCKS } = require('./complex-mock');

test.describe('numbering of the blocks', () => {
  test.setTimeout(120000);

  // The form «Мавҷ» (решение владельца 25.12): the numbers stay as they were (start slots of the seed), the wings only change
  // where a position stands: every position once, in one of the two wings, its entrance is its wing's.
  test('every position of a floor stands in one of the two wings; the numbering keeps its start slots', async ({ page }) => {
    await mockComplex(page);
    await page.goto('/apartments');
    await page.waitForFunction(() => window.S && window.S.geom && window.S.geom.floor);
    const res = await page.evaluate((blocks) => blocks.map((b) => {
      const wingsOf = (fp, areas, depth, floor) => {
        const W = window.S.geom.wingsOf({ footprint: b.footprint, setbacks: b.setbacks, wings: b.wings, floorsCount: b.floors }, floor);
        const f = window.S.geom.floor(fp, areas, { depth, lifts: 8, wings: W });
        const cx = (u) => u.poly.reduce((s, p) => s + p.x / u.poly.length, 0);
        const one = f.units.filter((u) => u.entrance === 1), two = f.units.filter((u) => u.entrance === 2);
        return { units: f.units.length, both: one.length > 0 && two.length > 0, all: one.length + two.length, apart: Math.max(...one.map(cx)) < Math.min(...two.map(cx)) };
      };
      return { code: b.code, typ: wingsOf(b.footprint, b.areas, 7, 3), top: wingsOf(b.setbacks[0].footprint, b.topAreas, b.depth, b.floors) };
    }), BLOCKS);
    for (const r of res) {
      const b = BLOCKS.find((x) => x.code === r.code);
      expect(r.typ, r.code).toEqual({ units: 8, both: true, all: 8, apart: true });
      expect(r.top, r.code + ' top').toEqual({ units: 4, both: true, all: 4, apart: true });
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
