// Different layouts and interiors (PROMPT_PLANHO_GUNOGUN, PR А): every position of a block has 2–3 layout variants with the
// kitchen and the bath on the same risers; the apartment takes its own (LayoutCode v1…v3) or the one of its group of floors
// (3–8, 9–14, 15 and up), so two groups one over the other differ; the neighbours on a floor differ in the style of the
// example finish. Checked on the drawings' data (tools/blender/data/plans.json, img/plans/manifest.json) with the site's own
// S.plans.layoutOf; the furniture, the doors and the areas are checked by export_data.mjs when the data is made.
const { test, expect } = require('@playwright/test');
const { BLOCKS } = require('./complex-mock');

test('variants: same wet zone, areas from the API, groups and neighbours differ', async ({ page }) => {
  await page.goto('/404.html');
  await page.addScriptTag({ url: '/js/geometriya-blok-script.js' });
  await page.addScriptTag({ url: '/js/planirovki-data.js' });
  const res = await page.evaluate(async (blocks) => {
    const data = await (await fetch('/tools/blender/data/plans.json')).json(), man = await (await fetch('/img/plans/manifest.json')).json();
    const byKey = Object.fromEntries(data.plans.map((p) => [p.key, p])), bad = [];
    // the risers: the bathroom's place, the ventilation ducts and the kitchen's side by the bathroom (its dry side may be wider)
    const pt = (q) => q.x.toFixed(2) + ',' + q.y.toFixed(2);
    const wet = (p) => p.rooms.filter((r) => r.key === 'bath').map((r) => r.poly.map(pt).join(' ')).concat(p.shafts.filter((q) => /^(kitchen|bath|living)$/.test(p.rooms[q.room].key)).map((q) => q.poly.map(pt).join(' '))).join('|');
    let positions = 0, multi = 0;
    for (const [block, groups] of Object.entries(man.blocks)) for (const g of groups) g.variants.forEach((keys, slot) => {
      positions++; if (keys.length >= 2) multi++;
      const plans = keys.map((k) => byKey[k]);
      if (plans.some((p) => !p)) { bad.push(block + slot + ': no plan'); return; }
      // the wet zone stands on the same risers in every variant; the dry rooms differ
      if (new Set(plans.map(wet)).size !== 1) bad.push(`${block}${g.from}/${slot}: wet zone differs`);
      if (new Set(plans.map((p) => p.rooms.map((r) => r.key + r.area.toFixed(1)).join())).size !== plans.length) bad.push(`${block}${g.from}/${slot}: equal variants`);
      // the rooms are the apartment's area from the API (±3 %)
      plans.forEach((p, i) => { if (Math.abs(p.roomsArea - p.area) / p.area > 0.03) bad.push(`${block}/${slot} v${i + 1}: rooms ${p.roomsArea} ≠ ${p.area}`); if (!p.furniture.length) bad.push(`${block}/${slot} v${i + 1}: no furniture`); });
      // two groups of floors one over the other (8 | 9, 14 | 15) take different variants
      if (keys.length >= 2) for (const [lo, hi] of [[8, 9], [14, 15]]) if (g.floors.includes(lo) && g.floors.includes(hi) && S.plans.layoutOf(null, lo, slot, keys.length) === S.plans.layoutOf(null, hi, slot, keys.length)) bad.push(`${block}/${slot}: floors ${lo} and ${hi} share a variant`);
    });
    // the neighbours on a floor — two apartments with a common wall — have different styles of the example finish
    let pairs = 0;
    for (const [block, groups] of Object.entries(man.blocks)) for (const g of groups) for (const f of g.floors) {
      const plans = g.variants.map((keys, slot) => byKey[keys[S.plans.layoutOf(null, f, slot, keys.length) - 1]]), b = blocks.find((x) => x.code === block);
      const geo = { footprint: b.footprint, setbacks: b.setbacks, wings: b.wings, floors: b.floors };
      const units = S.geom.band(S.geom.footprintOf(geo, f), S.geom.depthOf(geo, f), plans.map((p) => p.area), S.geom.wingsOf(geo, f)).units.map((u) => (u.poly || u.outline || u).map((q) => (Array.isArray(q) ? { x: q[0], y: q[1] } : q)));
      for (let s = 0; s < units.length; s++) for (let t = s + 1; t < units.length; t++) {
        if (S.plans.sharedWall(units[s], units[t]) < S.plans.MIN_SHARED_WALL) continue;
        pairs++; if (plans[s].look.style === plans[t].look.style) bad.push(`${block}${f}: neighbours ${s} and ${t} share the style ${plans[s].look.style}`);
      }
    }
    return { bad, positions, multi, pairs, plans: data.plans.length };
  }, BLOCKS);
  expect(res.bad).toEqual([]);
  expect(res.plans).toBe(74);
  expect(res.pairs).toBeGreaterThan(200); // the wings: 4 pairs a floor at least
  // all but the studios and the one-room flats (9 positions: one room, one order of rooms) have two or three variants
  expect(res.multi).toBeGreaterThanOrEqual(res.positions - 9);
});

test('layoutOf: the groups of floors, the own code of an apartment', async ({ page }) => {
  await page.goto('/404.html');
  await page.addScriptTag({ url: '/js/geometriya-blok-script.js' });
  await page.addScriptTag({ url: '/js/planirovki-data.js' });
  const r = await page.evaluate(() => ({ v9: S.plans.layoutOf(null, 9, 0, 3), v8: S.plans.layoutOf(null, 8, 0, 3), own: S.plans.layoutOf('v3', 8, 0, 3), tooBig: S.plans.layoutOf('v3', 8, 0, 2), group: [2, 3, 8, 9, 14, 15, 25].map((f) => S.plans.groupOf(f)) }));
  expect(r.group).toEqual([0, 0, 0, 1, 1, 2, 2]);
  expect(r.v8).not.toBe(r.v9);
  expect(r.own).toBe(3);
  expect(r.tooBig).toBeLessThanOrEqual(2);
});

// CRM → «Каталог» → квартира: «Вариант планировки» с превью; «По этажу» — код не задаётся, вариант — v1…v3 (Content).
test('the CRM: the layout variant of an apartment, previews, the code saved', async ({ page }) => {
  const CONTENT = { id: 'u3', email: 'content@example.test', fullName: 'Контент Тестов', roles: ['Content'], role: 'Content', organizationId: 'o1', organizationName: 'Тест', buildingIds: [] };
  const FP = [[10, 0], [38, 0], [38, 18], [19, 18], [19, 34], [0, 34], [0, 0, 6]];
  const B = { id: 'b1', nameRu: 'Блок A', name: 'Блок A', blockCode: 'A', floorsCount: 22, footprint: FP, setbacks: [], organizationId: 'o1' };
  const AREAS = [41.7, 154, 67.6, 47.9, 158.7, 32, 60.5, 153], ROOMS = [1, 4, 2, 1, 4, 0, 2, 4];
  const APTS = AREAS.map((a, k) => ({ id: 'a' + k, number: 1000 + k, rooms: ROOMS[k], area: a, pricePerM2: 1000, price: a * 1000, currency: 'TJS', status: 'Free', planSlot: k, floorNumber: 10, kind: 'Residential', layoutCode: null }));
  const saved = [];
  await page.route('**/health/live', (route) => route.fulfill({ status: 200, contentType: 'application/json', body: '{"status":"Healthy"}' }));
  await page.route('**/api/v1/**', async (route) => {
    const req = route.request(), url = new URL(req.url()), p = url.pathname.replace(/^\/api\/v1/, '');
    const json = (status, b) => route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(b) });
    const page1 = (items) => json(200, { items, page: 1, pageSize: 100, totalCount: items.length });
    if (p === '/auth/me') return json(200, CONTENT);
    if (p === '/buildings') return page1([B]);
    if (p === '/buildings/b1') return json(200, B);
    if (p === '/buildings/b1/floors') return page1([{ id: 'f10', number: 10, totalApartments: 8 }]);
    if (p === '/floors/f10/apartments') return page1(APTS);
    if (p === '/apartments/a6' && req.method() === 'PUT') { const b = JSON.parse(req.postData() || '{}'); saved.push(b); return json(200, Object.assign({}, APTS[6], b)); }
    if (p.startsWith('/notifications/unread')) return json(200, { count: 0 });
    if (/count|summary|stats|dashboard|overview|status|tariff|brand|settings|pipeline/.test(p)) return json(200, {});
    return json(200, []);
  });
  await page.addInitScript((u) => {
    if (sessionStorage.getItem('seeded')) return;
    const p = btoa(JSON.stringify({ exp: Math.floor(Date.now() / 1000) + 900 })).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
    localStorage.setItem('sitora.auth', JSON.stringify({ accessToken: 'h.' + p + '.s', refreshToken: 'r1', user: Object.assign({ name: u.fullName }, u) }));
    sessionStorage.setItem('seeded', '1');
  }, CONTENT);
  await page.goto('/crm#catalog');
  const row = page.locator('tr', { hasText: '1006' });
  await row.getByRole('button', { name: 'Изменить' }).click();
  const group = page.getByRole('radiogroup', { name: 'Вариант планировки' });
  await expect(group).toBeVisible();
  const radios = group.getByRole('radio');
  expect(await radios.count()).toBeGreaterThanOrEqual(3);
  await expect(radios.first()).toHaveAttribute('aria-checked', 'true');
  await expect(radios.first()).toContainText('По этажу');
  // the previews are drawn
  await expect.poll(() => group.locator('canvas').first().evaluate((c) => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i]) n++; return n; })).toBeGreaterThan(500);
  // the arrows move the choice; saving sends its code
  await radios.first().focus();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  await expect(radios.nth(2)).toHaveAttribute('aria-checked', 'true');
  await page.getByRole('dialog').getByRole('button', { name: 'Сохранить' }).click();
  await expect.poll(() => saved.length).toBe(1);
  expect(saved[0].layoutCode).toBe('v2');
});
