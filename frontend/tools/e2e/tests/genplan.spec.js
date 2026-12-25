// The site plan with its territory (PROMPT_GENPLAN_PODYEZD, PR А): the playground's distance is the server's (genplan-golden.json,
// the same cases as GenplanTests), /about shows the plan with the street and the legend, the tour's top view stands on the
// genplan's data (the streets, the site, the playground — within 0.5 m, compared by data, not by picture), and the CRM editor
// draws, warns and saves.
const fs = require('fs');
const path = require('path');
const { test, expect } = require('@playwright/test');
const { mockComplex, SITE, BLOCKS } = require('./complex-mock');
const { mockRest, watchErrors, ready } = require('./tour-helpers');

const GOLDEN = JSON.parse(fs.readFileSync(path.join(__dirname, '../../../../backend/tests/Sitora.Tests/Catalog/genplan-golden.json'), 'utf8'));

test('the distance from the playground: the site counts as the server (genplan-golden.json)', async ({ page }) => {
  await page.goto('/404.html');
  for (const f of ['/js/komponentho-modal-toast-tabs.js', '/js/geometriya-blok-script.js', '/js/genplan-script.js']) await page.addScriptTag({ url: f });
  const got = await page.evaluate(([cases, site]) => cases.map((c) => Object.assign({ name: c.name }, S.genplan.distances(c.seed ? site : { boundary: site.boundary, zones: c.zones }))), [GOLDEN.cases, SITE]);
  GOLDEN.cases.forEach((c, i) => { expect(got[i].toRoad, c.name).toBe(c.toRoad); expect(got[i].toCars, c.name).toBe(c.toCars); });
  // the seed: no zone outside the site or in a house (as SiteMath.Violations)
  const bad = await page.evaluate(([site, blocks]) => S.genplan.violations(site, S.genplan.housesOf(blocks.map((b) => ({ blockCode: b.code, footprint: b.footprint, sitePosition: b.pos })))), [SITE, BLOCKS]);
  expect(bad).toEqual([]);
});

test('/about: the site plan with its street, the legend and the playground distance; «Генплан, концепт»', async ({ page }) => {
  await mockComplex(page); await mockRest(page);
  const errors = watchErrors(page);
  await page.goto('/about');
  const sec = page.locator('#genplan');
  await expect(sec).toBeVisible({ timeout: 20_000 });
  const legend = sec.locator('.gp-legend');
  await expect(legend).toContainText('Дорога — ул. Немата Карабаева');
  for (const k of ['road', 'driveway', 'sidewalk', 'entrance', 'playground', 'parking_ramp', 'fence']) await expect(legend.locator(`[data-kind="${k}"]`)).toHaveCount(1);
  await expect(sec.locator('.nr-genplan-dist')).toHaveText('Детская площадка — 44 м от дороги');
  await expect(sec.locator('figcaption')).toContainText('Генплан, концепт');
  // the drawing itself carries the street
  const svg = await (await page.request.get('/img/estate/genplan.ru.svg')).text();
  expect(svg).toContain('ул. Немата Карабаева');
  expect(errors).toEqual([]);
});

test('the tour: the top view is the genplan — the streets, the site and the playground within 0.5 m', async ({ page }) => {
  test.setTimeout(180_000);
  await mockComplex(page, { tour: true }); await mockRest(page);
  const errors = watchErrors(page);
  await page.goto('/tour.html'); await ready(page);
  const r = await page.evaluate((site) => {
    const s = window.RT.site, bb = (ring) => { const xs = ring.map((p) => p[0]), ys = ring.map((p) => p[1]); return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) }; };
    const W = (x, y) => ({ x: x - s.cx, z: y - s.cz });
    // the street axes of the data in the tour's frame
    const roads = site.zones.filter((z) => z.kind === 'road').map((z) => bb(z.polygon));
    const axesX = roads.filter((b) => b.x1 - b.x0 < b.y1 - b.y0).map((b) => Math.abs(W((b.x0 + b.x1) / 2, 0).x));
    const axesZ = roads.filter((b) => b.x1 - b.x0 >= b.y1 - b.y0).map((b) => Math.abs(W(0, (b.y0 + b.y1) / 2).z));
    const play = bb(site.zones.find((z) => z.kind === 'playground').polygon), pc = W((play.x0 + play.x1) / 2, (play.y0 + play.y1) / 2);
    const boundary = s.boundary.map((p) => [p.x + s.cx, p.z + s.cz]);
    return {
      roadX: Math.max(...axesX.map((a) => Math.abs(a - window.RT.city.road.x))), roadZ: Math.max(...axesZ.map((a) => Math.abs(a - window.RT.city.road.z))),
      fromGenplan: !!s.road.fromGenplan, play: Math.hypot(s.play.x - pc.x, s.play.z - pc.z),
      boundary: Math.max(...site.boundary.map((p) => Math.min(...boundary.map((q) => Math.hypot(q[0] - p[0], q[1] - p[1]))))),
      entrances: s.entrances.length, doors: s.blocks.map((b) => b.door.fromGenplan),
    };
  }, SITE);
  expect(r.fromGenplan).toBe(true);
  expect(r.roadX).toBeLessThanOrEqual(0.5); expect(r.roadZ).toBeLessThanOrEqual(0.5);
  expect(r.play).toBeLessThanOrEqual(0.5); expect(r.boundary).toBeLessThanOrEqual(0.5);
  expect(r.entrances).toBe(6); // two per block — a wing has its own expect(r.doors).toEqual([true, true, true]);
  expect(errors).toEqual([]);
});

test('the CRM «Генплан»: the zones over the site, a zone outside warned, the playground moved farther, saved', async ({ page }) => {
  const OWNER = { id: 'u1', email: 'owner@example.test', fullName: 'Владелец Тестов', roles: ['Owner'], role: 'Owner', organizationId: 'o1', organizationName: 'Тест', buildingIds: [] };
  // the playground put next to the ramp (2 m): «Сдвинуть» finds the seed's place in the yard (44 m)
  const plan = JSON.parse(JSON.stringify(SITE));
  plan.zones.find((z) => z.kind === 'playground').polygon = [[36, 1], [54, 1], [54, 15], [36, 15]];
  const saved = [];
  await page.route('**/health/live', (route) => route.fulfill({ status: 200, contentType: 'application/json', body: '{"status":"Healthy"}' }));
  await page.route('**/api/v1/**', async (route) => {
    const req = route.request(), p = new URL(req.url()).pathname.replace(/^\/api\/v1/, '');
    const json = (status, b) => route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(b) });
    if (p === '/auth/me') return json(200, OWNER);
    if (p === '/owner/site-plan' && req.method() === 'PUT') { const b = JSON.parse(req.postData() || '{}'); saved.push(b); return json(200, b); }
    if (p === '/owner/site-plan') return json(200, plan);
    if (p === '/buildings') return json(200, { items: BLOCKS.map((b) => ({ id: 'b' + b.code, nameRu: 'Блок ' + b.code, blockCode: b.code, footprint: b.footprint, sitePosition: b.pos, floorsCount: b.floors })), page: 1, pageSize: 100, totalCount: 3 });
    if (p.startsWith('/notifications/unread')) return json(200, { count: 0 });
    if (/count|summary|stats|dashboard|overview|status|tariff|brand|settings|pipeline/.test(p)) return json(200, {});
    return json(200, []);
  });
  await page.addInitScript((u) => {
    if (sessionStorage.getItem('seeded')) return;
    const p = btoa(JSON.stringify({ exp: Math.floor(Date.now() / 1000) + 900 })).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
    localStorage.setItem('sitora.auth', JSON.stringify({ accessToken: 'h.' + p + '.s', refreshToken: 'r1', user: Object.assign({ name: u.fullName }, u) }));
    sessionStorage.setItem('seeded', '1');
  }, OWNER);
  await page.goto('/crm#genplan');
  const svg = page.locator('.gp-editor svg.gp-svg');
  await expect(svg).toBeVisible({ timeout: 20_000 });
  await expect(svg.locator('.gp-z-road')).toHaveCount(4);
  await expect(svg.locator('.gp-house')).toHaveCount(3);
  // the street's name is edited in the zone's card
  await svg.locator('.gp-z-road').first().dispatchEvent('click');
  await expect(page.locator('.gp-zone h3')).toContainText('Дорога');
  await expect(page.locator('.gp-zone input').first()).toHaveValue('ул. Немата Карабаева');
  // a minimum of 20 m: the playground (2 m from the ramp) is too near — the warning and «Сдвинуть»
  const min = page.getByLabel('Мин. расстояние от детской площадки до дороги и рампы, м');
  await min.fill('20'); await min.dispatchEvent('change');
  await expect(page.locator('.gp-warn .gp-bad')).toContainText('Детская площадка — 2 м');
  await page.getByRole('button', { name: 'Сдвинуть дальше от машин' }).click();
  await expect(page.locator('.gp-warn')).toContainText('Детская площадка — 44 м', { timeout: 30_000 });
  await expect(page.getByRole('button', { name: 'Сдвинуть дальше от машин' })).toHaveCount(0);
  // a new zone drawn over a house is warned
  await page.locator('.gp-tools select').selectOption('lawn');
  await page.getByRole('button', { name: 'Нарисовать' }).click();
  await svg.evaluate((e) => e.scrollIntoView({ block: 'center' }));
  const box = await svg.boundingBox();
  const at = async (x, y) => { const pt = await svg.evaluate((s, [x, y]) => { const m = s.getScreenCTM(); return { x: m.a * x + m.c * y + m.e, y: m.b * x + m.d * y + m.f }; }, [x, y]); await page.mouse.click(pt.x, pt.y); };
  for (const [x, y] of [[-10, -62], [10, -62], [10, -45], [-10, -45]]) { await svg.evaluate((e) => e.scrollIntoView({ block: 'center' })); await at(x, y); }
  await expect(page.locator('.gp-hint')).toContainText('поставлено: 4');
  await page.getByRole('button', { name: 'Готово' }).click();
  await expect(page.locator('.gp-warn')).toContainText('заходит в дом');
  expect(box).toBeTruthy();
  // delete it again, save
  await page.getByRole('button', { name: 'Удалить зону' }).click();
  await page.getByRole('button', { name: 'Сохранить' }).click();
  await expect.poll(() => saved.length).toBe(1);
  expect(saved[0].playgroundMinDistanceM).toBe(20);
  expect(saved[0].zones.length).toBe(SITE.zones.length);
  const d = await page.evaluate((b) => S.genplan.distances(b).toCars, saved[0]);
  expect(d).toBe(44);
});
