// The merge of apartments (PROMPT_PLANHO_GUNOGUN, PR Б): the card of an apartment says «Можно объединить с № …», «Посмотреть
// объединение» shows its plan (the generator's — the same the server draws into the PDF), area, the prices and the discount on
// its own line, the PDF link; one booking books the merge — both apartments «Забронирована» in the catalog.
const { test, expect } = require('@playwright/test');
const { mockComplex, mergeOf } = require('./complex-mock');
const { mockRest, watchErrors } = require('./tour-helpers');

test('card → «Посмотреть объединение» → booking → both apartments booked in the catalog', async ({ page }) => {
  const merge = mergeOf('A', 10, [2, 6], -2000);
  const merges = { list: [merge], booked: [] };
  await mockComplex(page, { free: true, merges }); await mockRest(page);
  const errors = watchErrors(page);
  await page.goto('/apartments');
  await expect(page.locator('#apt-grid .nr-unit-card').first()).toBeVisible({ timeout: 30_000 });
  await expect.poll(() => page.evaluate((id) => S.site && S.site.openApt(id), merge.apartments[0].id)).toBe(true);
  const block = page.locator('.nr-detail .nr-merge');
  await expect(block).toContainText('Можно объединить с № ' + merge.apartments[1].number);
  await block.getByRole('button', { name: 'Посмотреть объединение' }).click();
  const md = page.getByRole('dialog');
  await expect(md).toContainText('Объединение квартир № ');
  await expect(md).toContainText('концепт, требуется согласование проекта');
  await expect(md).toContainText('Скидка · Скидка за объединение');
  await expect(md).toContainText('−$2 000');
  // the plan: both apartments' rooms in one drawing (a second kitchen is a dining room)
  const cv = md.locator('canvas.nr-merge-plan');
  await expect(cv).toHaveCount(1);
  await expect.poll(() => cv.evaluate((c) => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 16) if (d[i] < 120) n++; return n; })).toBeGreaterThan(200);
  await expect(md.getByRole('link', { name: 'План объединения в PDF' })).toHaveAttribute('href', new RegExp('/merges/' + merge.id + '/plan\\.pdf\\?lang=ru$'));
  await md.getByRole('button', { name: 'Забронировать объединение' }).click();
  const form = page.getByRole('dialog');
  await form.getByLabel('Ваше имя').fill('Покупатель Объединения');
  await form.getByLabel('Телефон').fill('+992 90 123 45 67');
  await form.getByRole('button', { name: 'Забронировать', exact: true }).click();
  await expect(page.getByRole('dialog')).toContainText('забронировано');
  expect(merges.booked).toHaveLength(1);
  expect(merges.booked[0].body.name).toBe('Покупатель Объединения');
  // both apartments are booked in the catalog now
  await page.getByRole('dialog').getByRole('button').first().press('Escape');
  const status = await page.evaluate((ids) => ids.map((id) => { S.site.openApt(id); return !!document.querySelector('.nr-detail .nr-detail-off'); }), merge.apartments.map((a) => a.id));
  expect(status).toEqual([true, true]);
  expect(errors).toEqual([]);
});

test('a two-level merge: two levels, the stair on both', async ({ page }) => {
  const merge = mergeOf('B', 9, [3, 3], 0, 'Vertical');
  await mockComplex(page, { free: true, merges: { list: [merge], booked: [] } }); await mockRest(page);
  await page.goto('/apartments');
  await expect(page.locator('#apt-grid .nr-unit-card').first()).toBeVisible({ timeout: 30_000 });
  await expect.poll(() => page.evaluate((id) => S.site && S.site.openApt(id), merge.apartments[0].id)).toBe(true);
  await page.locator('.nr-detail .nr-merge').getByRole('button', { name: 'Посмотреть объединение' }).click();
  const md = page.getByRole('dialog');
  await expect(md.locator('canvas.nr-merge-plan')).toHaveCount(2);
  await expect(md).toContainText('Уровень 1');
  await expect(md).toContainText('Уровень 2');
  expect(await md.locator('canvas.nr-merge-plan').evaluateAll((l) => l.map((c) => c.dataset.stair))).toEqual(['1', '1']);
  await expect(md).not.toContainText('Скидка');
});

test('the tour: the card says «Можно объединить», the merge is one outline', async ({ page }) => {
  test.setTimeout(180_000);
  const merge = mergeOf('A', 10, [2, 6], -2000);
  await mockComplex(page, { tour: true, free: true, merges: { list: [merge], booked: [] } }); await mockRest(page);
  const errors = watchErrors(page);
  await page.goto('/tour.html');
  await page.waitForFunction(() => window.RT && RT.started && RT.state && !RT.data.pending, null, { timeout: 120_000 });
  expect(await page.evaluate(() => RT.data.merges.length)).toBe(1);
  await page.evaluate(([b, f, n]) => RT.pick(b, f, n), ['A', 10, merge.apartments[0].number]);
  const note = page.locator('#mergeNote');
  await expect(note).toContainText('Можно объединить с № ' + merge.apartments[1].number);
  await note.getByRole('button', { name: 'Посмотреть объединение' }).evaluate((b) => b.click());
  // the neighbours in a row: one rectangle around both
  await expect.poll(() => page.evaluate(() => RT.merged && RT.merged.corners), { timeout: 30_000 }).toBe(4); // (software rendering in CI: one frame can take seconds)
  expect(await page.evaluate(() => RT.merged.slots)).toEqual([2, 6]);
  expect(errors).toEqual([]);
});
