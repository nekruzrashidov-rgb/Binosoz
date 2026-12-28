// The entrance and the construction in the 3D tour (PROMPT_GENPLAN_PODYEZD, PR Б): «Подъезд» brings the visitor to the
// genplan's entrance and into the lobby with the lifts of the API; «Подняться на этаж N» — to the door of the chosen apartment,
// the corridor's length marked «оценка»; a block without lifts and stairs in the data has no button. «Ход стройки» shows each
// block by its percent from the API (котлован → … → двор), the date of the last photo; without stages — no button.
const { test, expect } = require('@playwright/test');
const { mockComplex } = require('./complex-mock');
const { mockRest, watchErrors, ready } = require('./tour-helpers');

const PROGRESS = {
  A: { overallPercent: 35, stages: [{ name: 'Котлован', percent: 100 }, { name: 'Каркас', percent: 5 }, { name: 'Фасад', percent: 0 }], lastPhotoAt: '2026-12-12T08:00:00Z' },
  B: { overallPercent: 72, stages: [{ name: 'Каркас', percent: 100 }, { name: 'Стены', percent: 44 }] },
};

test.describe('3D tour', () => {
  test.setTimeout(240_000);

  test('«Подъезд»: the lobby with the lifts of the API, «Подняться на этаж» to the door; no data — no button', async ({ page }) => {
    await mockComplex(page, { tour: true }); await mockRest(page);
    const errors = watchErrors(page);
    await page.goto('/tour.html'); await ready(page);
    await page.evaluate(() => RT.pick('A', 10, 63));
    await expect(page.locator('#entranceGo')).toBeVisible();
    await page.locator('#entranceGo').evaluate((b) => b.click());
    await expect.poll(() => page.evaluate(() => RT.interior && RT.interior.place), { timeout: 40_000 }).toBe('lobby');
    expect(await page.evaluate(() => RT.interior.lifts)).toEqual(['passenger', 'passenger', 'passenger', 'freight']);
    await expect(page.locator('#upFloor')).toHaveText('Подняться на этаж 10');
    await page.locator('#upFloor').evaluate((b) => b.click());
    await expect.poll(() => page.evaluate(() => RT.interior.place), { timeout: 40_000 }).toBe('hall');
    expect(await page.evaluate(() => RT.interior.target)).toBe('63');
    await expect(page.locator('#upNote')).toContainText('Квартира A–63');
    await expect(page.locator('#upNote')).toContainText('коридор ≈ ' + String(await page.evaluate(() => RT.interior.corridorLength)).replace('.', ',') + ' м (оценка)'); // of this entrance, as it is drawn
    expect(errors).toEqual([]);
  });

  test('a block without lifts and stairs in the data: no «Подъезд»', async ({ page }) => {
    await mockComplex(page, { tour: { liftsPerEntrance: null, freightLiftsPerEntrance: null, stairType: null } }); await mockRest(page);
    await page.goto('/tour.html'); await ready(page);
    await page.evaluate(() => RT.pick('B', 9, null));
    await expect(page.locator('#entranceGo')).toBeHidden();
    expect(await page.evaluate(() => RT.entrance())).toBe(false);
  });

  test('«Ход стройки»: the percent of the API, the phases, the future semi-transparent; no stages — no button', async ({ page }) => {
    // (the rest first: the last route answers first, the progress is the complex mock's)
    await mockRest(page); await mockComplex(page, { tour: true, progress: PROGRESS });
    const errors = watchErrors(page);
    await page.goto('/tour.html'); await ready(page);
    // the button is on the block's card (next to «Каркас»)
    await page.evaluate(() => RT.pick('A', 10, null));
    await expect(page.locator('#buildMode')).toBeVisible();
    await page.locator('#buildMode').evaluate((b) => b.click());
    const ui = page.locator('#buildUI');
    await expect(ui).toBeVisible();
    await expect(ui).toContainText('Блок A: мы здесь — 35 % · последнее фото 12.12.2026');
    await expect(ui).toContainText('Блок B: мы здесь — 72 %');
    await expect(ui).toContainText('Блок C: этапов стройки в данных нет');
    const s = await page.evaluate(() => RT.build.state());
    expect(s.blocks.map((b) => [b.block, b.percent, b.phase])).toEqual([['A', 35, 'frame'], ['B', 72, 'walls'], ['C', null, undefined]]);
    // the frame of A: the floors up to its percent of the frame phase ((35 − 20) / 40 of 22 floors)
    expect(s.blocks[0].frameFloors).toBe(Math.round((15 / 40) * 22));
    // the slider ahead: the facade — «будет»
    await page.evaluate(() => { const r = document.getElementById('buildRange'); r.value = "5"; r.dispatchEvent(new Event('input')); });
    await expect(page.locator('#buildPhase')).toHaveText('Фасад — будет');
    expect(await page.evaluate(() => RT.build.state().blocks[0].phase)).toBe('facade');
    await page.locator('#buildMode').evaluate((b) => b.click());
    await expect(ui).toBeHidden();
    expect(errors).toEqual([]);
  });

  test('no stages in the API: no «Ход стройки»', async ({ page }) => {
    await mockComplex(page, { tour: true }); await mockRest(page);
    await page.goto('/tour.html'); await ready(page);
    await page.evaluate(() => RT.pick('A', 10, null));
    await expect(page.locator('#buildMode')).toBeHidden();
  });
});
