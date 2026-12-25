// The 3D tour of Rich Tower (tour.html, rich-tour.js + rich-tour-boot.js): loading, block → floor → apartment, the data
// equal to the API (prices, areas, statuses, the colour of a unit in 3D), the film tour, no WebGL, 375 px, no console errors.
// The API is mocked (complex-mock.js: the three blocks of the seed, numbering as in the seed). SwiftShader is slow:
// the tests wait for the tour's own state (window.RT.state()), never for time.
const { test, expect } = require('@playwright/test');
const { mockComplex, BLOCKS, units, building, TOUR } = require('./complex-mock');

const { mockRest, watchErrors, ready, fakeHub, push } = require('./tour-helpers');
const state = (page) => page.evaluate(() => window.RT.state());

// The whole file is one group «3D tour»: CI runs it in the 3D jobs (one worker), not with the site's tests.
test.describe('3D tour', () => {
test.describe('with the API', () => {
  // On CI there is no video card: every pixel of the scene is drawn by the processor, and a slow GitHub machine did not finish
  // in time. A smaller frame and more time; nothing here depends on the width (the layout has its own test).
  test.setTimeout(150_000);
  test.beforeEach(async ({ page, isMobile }) => { if (!isMobile) await page.setViewportSize({ width: 960, height: 600 }); });
  test.beforeEach(async ({ page }) => { await mockComplex(page); await mockRest(page); });

  test('loads: a real progress bar, then the scene; no console errors', async ({ page }) => {
    const errors = watchErrors(page);
    await page.goto('/tour.html');
    await expect(page.locator('#wait .rt-progress')).toBeAttached();
    await ready(page);
    await expect(page.locator('#wait')).toBeHidden();
    await expect(page.locator('#no3d')).toBeHidden();
    const s = await state(page);
    expect(s.data).toBe(true);
    expect(s.units).toBeGreaterThan(400);
    expect(errors).toEqual([]);
  });

  test('block → floor → apartment: the card, the colour in 3D and the catalog link come from the API', async ({ page }) => {
    await page.goto('/tour.html');
    await ready(page);
    await page.evaluate(() => window.RT.select(0, 5, 2));
    await expect(page.locator('#info')).toBeVisible();
    const b = BLOCKS.find((x) => x.code === 'A');
    const api = units(b, 5);
    const s = await state(page);
    // the floor's units in 3D: one box per API unit, the colour is the status
    const COL = { free: 0x2fd6a3, booked: 0xffb030, sold: 0x252c3b, onrequest: 0x6f8bff };
    expect(s.boxes.length).toBe(api.length);
    const byNumber = Object.fromEntries(api.map((u) => [String(u.number), u]));
    for (const box of s.boxes) expect(box.color, 'unit ' + box.number).toBe(COL[byNumber[box.number].status.toLowerCase()]);
    // the card: number, area, price of the chosen unit, exactly as in the API
    const chosen = byNumber[s.number];
    expect(chosen).toBeTruthy();
    await expect(page.locator('#flat strong')).toHaveText('Квартира A–' + chosen.number);
    await expect(page.locator('#size')).toHaveText(String(chosen.area).replace('.', ',') + ' м²');
    await expect(page.locator('#total')).toHaveText('$' + chosen.price.toLocaleString('ru-RU').replace(/\s/g, ' '));
    await expect(page.locator('#eq')).toContainText('оценочно по курсу');
    const href = new URL(await page.locator('#inList').getAttribute('href'), 'http://x');
    expect(href.pathname).toBe('/apartments');
    expect(href.searchParams.get('building')).toBe(building(b).id);
    expect(href.searchParams.get('floor')).toBe('5');
    expect(href.searchParams.get('unit')).toBe(String(chosen.number));
    expect(await page.locator('#purchase').getAttribute('href')).toBe(await page.locator('#inList').getAttribute('href'));
    // the legend says it in words, not in colour alone
    await expect(page.locator('#legend')).toContainText('Свободна');
    await expect(page.locator('#legend')).toContainText('Продана');
  });

  test('the link opens the same apartment in the catalog', async ({ page }) => {
    await page.goto('/tour.html');
    await ready(page);
    await page.evaluate(() => window.RT.select(1, 7, 3));
    const href = await page.locator('#inList').getAttribute('href');
    const number = new URL(href, 'http://x').searchParams.get('unit');
    await page.goto(href);
    const kicker = page.locator('.nr-detail-kicker').first();
    await expect(kicker).toBeVisible({ timeout: 30_000 });
    await expect(kicker).toContainText('B');
    await expect(kicker).toContainText(number);
    await expect(kicker).toContainText('7');
  });

  test('night: windows lit only in sold units', async ({ page }) => {
    await page.goto('/tour.html');
    await ready(page);
    const w = await page.evaluate(() => window.RT.windows());
    expect(w.lit).toBeGreaterThan(0);
    expect(w.litNotSold).toBe(0);
  });

  test('the film tour runs the whole route, «Пропустить» ends it and the camera is back at the overview', async ({ page }) => {
    test.setTimeout(300_000);
    const errors = watchErrors(page);
    // every shot caption the film shows, recorded from the first frame on
    await page.addInitScript(() => {
      window.__shots = [];
      document.addEventListener('DOMContentLoaded', () => {
        const el = document.getElementById('cinemaText');
        const note = () => { const n = parseInt(el.textContent, 10); if (n && window.__shots[window.__shots.length - 1] !== n) { window.__shots.push(n); if (n === 1) window.__first = el.textContent; } };
        new MutationObserver(note).observe(el, { childList: true, characterData: true, subtree: true });
      });
    });
    await page.goto('/tour.html?film=1');
    await ready(page);
    await expect(page.locator('body')).toHaveClass(/film/);
    // the first shot's caption, as it was shown: on slow software rendering (CI) the film can already be at shot 2 here
    await page.waitForFunction(() => window.__shots.length > 0, null, { timeout: 30_000 });
    expect(await page.evaluate(() => window.__first || '')).toContain('Rich Tower');
    // the whole route, all six shots in order (on slow software rendering the film's clock is moved on), then it ends by itself
    for (let shot = 1; shot < 6; shot++) {
      await page.evaluate((t) => window.RT.filmSeek(t), shot * 6 + 0.5);
      // the caption of the shot itself, not only the film's clock: the next seek waits until it is on screen
      await page.waitForFunction((k) => (window.__shots[window.__shots.length - 1] || 0) >= k + 1 || !window.RT.state().film, shot, { timeout: 30_000 });
    }
    await page.evaluate(() => window.RT.filmSeek(35.9));
    await page.waitForFunction(() => !window.RT.state().film, null, { timeout: 60_000 });
    expect(await page.evaluate(() => window.__shots)).toEqual([1, 2, 3, 4, 5, 6]);
    let s = await state(page);
    expect(s.block).toBe(-1);
    expect(s.view).toBe(0);
    // again, and skip. The buttons are pressed from the page: on software rendering (CI) a pointer click waits for a busy
    // frame and can time out — the handler is the same.
    await page.locator('#movie').evaluate((b) => b.click());
    await expect(page.locator('body')).toHaveClass(/film/);
    await page.locator('#endFilm').evaluate((b) => b.click());
    await expect(page.locator('body')).not.toHaveClass(/film/);
    s = await state(page);
    expect(s.film).toBe(false);
    expect(errors).toEqual([]);
  });
});

test('empty API: a model without prices and «Продажи скоро откроются», no invented numbers', async ({ page }) => {
  await mockRest(page);
  await page.route('**/api/v1/**', (r) => (new URL(r.request().url()).pathname.endsWith('/buildings')
    ? r.fulfill({ status: 200, contentType: 'application/json', body: '{"items":[],"totalCount":0,"page":1,"pageSize":100}' })
    : r.fulfill({ status: 404, contentType: 'application/json', body: '{}' })));
  await page.goto('/tour.html');
  await ready(page);
  await page.evaluate(() => window.RT.select(0, 5, 1));
  await expect(page.locator('#soon')).toBeVisible();
  await expect(page.locator('#total')).toHaveText('');
  const text = await page.evaluate(() => document.body.innerText);
  expect(text).not.toMatch(/\$\s?\d|\d\s?TJS|намунавӣ/);
  await expect(page.locator('#unit button').first()).toContainText('Нет данных');
  await expect(page.locator('#purchase')).toHaveAttribute('aria-disabled', 'true');
});

test('no WebGL: the card «3D недоступно на этом устройстве» with the catalog link, not a white page', async ({ page }) => {
  await page.addInitScript(() => {
    const orig = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...rest) { return /webgl/i.test(type) ? null : orig.call(this, type, ...rest); };
  });
  await page.goto('/tour.html');
  await expect(page.locator('#no3d')).toBeVisible();
  await expect(page.locator('#no3d h1')).toHaveText('3D недоступно на этом устройстве');
  await expect(page.locator('#no3d a')).toHaveAttribute('href', '/apartments');
  await expect(page.locator('#wait')).toBeHidden();
});

test('a lost WebGL context shows the same card', async ({ page }) => {
  await mockComplex(page); await mockRest(page);
  await page.goto('/tour.html');
  await ready(page);
  await page.evaluate(() => document.getElementById('view').dispatchEvent(new Event('webglcontextlost', { cancelable: true })));
  await expect(page.locator('#no3d')).toBeVisible();
});

test('desktop and 375: the card and the bars do not overlap; on a phone controls ≥ 44 px', async ({ page, isMobile }) => {
  await mockComplex(page); await mockRest(page);
  await page.goto('/tour.html');
  await ready(page);
  const small = await page.evaluate(() => [...document.querySelectorAll('#times button, #tool button, #quick button, #views button, #full, .rt-return')]
    .filter((b) => b.offsetParent && getComputedStyle(b).visibility !== 'hidden')
    .map((b) => [b.id || b.textContent.trim(), b.getBoundingClientRect()]).filter(([, r]) => r.width < 44 || r.height < 44).map(([n, r]) => n + ' ' + r.width + '×' + r.height));
  if (isMobile) expect(small).toEqual([]);
  // the panels and bars that float over the scene (fixed: no offsetParent, so visibility comes from the box itself)
  const overlaps = () => page.evaluate(() => {
    const vis = (el) => { if (!el) return false; const cs = getComputedStyle(el); const r = el.getBoundingClientRect(); return cs.display !== 'none' && cs.visibility !== 'hidden' && r.width > 0 && r.height > 0 && !el.closest('[hidden]'); };
    const sel = ['#info', '#times', '#full', '#quick', '#tool', '#views', 'footer .group', '.rt-return', '#tour-help'];
    const boxes = sel.map((s) => [s, document.querySelector(s)]).filter(([, el]) => vis(el)).map(([s, el]) => [s, el.getBoundingClientRect()]);
    const out = [];
    for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
      const [a, A] = boxes[i], [b, B] = boxes[j];
      if (A.left < B.right - 1 && B.left < A.right - 1 && A.top < B.bottom - 1 && B.top < A.bottom - 1) out.push(a + ' × ' + b);
    }
    return out;
  });
  expect(await overlaps(), 'overview').toEqual([]);
  await page.evaluate(() => window.RT.select(2, 9, 1));
  await expect(page.locator('#info')).toBeVisible();
  expect(await overlaps(), 'the card is open').toEqual([]);
  const btn = await page.locator('#info .actions .rt-act').first().boundingBox();
  if (isMobile) expect(btn.height).toBeGreaterThanOrEqual(44);
});

test('no console errors on /, /apartments, /tour.html and /tour.html?film=1', async ({ page }) => {
  test.setTimeout(150_000);
  await mockComplex(page); await mockRest(page);
  const errors = watchErrors(page);
  for (const url of ['/', '/apartments', '/tour.html', '/tour.html?film=1']) {
    await page.goto(url);
    if (url.startsWith('/tour')) await ready(page);
    else await page.waitForLoadState('networkidle');
    expect(errors, url).toEqual([]);
  }
});
// PROMPT_3D_ZINDA, PR А: what a buyer asks — windows and their sides, lifts, stairs, corridor, parking — only from the API.
test.describe('answers for buyers', () => {
  test.beforeEach(async ({ page }) => { await mockRest(page); });
  const SIDE = { N: 'север', E: 'восток', S: 'юг', W: 'запад' };

  test('the card: windows and their sides, the building facts; the compass, the sides on the ground, the ramp on the API side', async ({ page }) => {
    const errors = watchErrors(page);
    await mockComplex(page, { tour: true });
    await page.goto('/tour.html');
    await ready(page);
    await page.evaluate(() => window.RT.select(0, 5, 2));
    const s = await state(page);
    const u = units(BLOCKS.find((x) => x.code === 'A'), 5).find((x) => String(x.number) === s.number);
    const sides = u.planSlot < 4 ? ['S', 'E'] : ['N', 'W'];
    await expect(page.locator('#winfo')).toHaveText('Окна: ' + (u.rooms + 1) + ' · ' + sides.map((k) => SIDE[k]).join(', '));
    const facts = page.locator('#bfacts li');
    await expect(facts).toHaveText(['Лифтов: 2 + 1 грузовой', 'Лестница закрытая незадымляемая', 'Потолки 3,0 м', 'Коридор ≈ 96 м (оценка) · с окном',
      'Подземный паркинг: 56 мест · въезд с юга', 'Магазины на 1-м этаже']);
    await expect(page.locator('#winView')).toBeVisible();
    await expect(page.locator('#compass')).toBeVisible();
    expect(s.sides).toEqual(['N', 'E', 'S', 'W']);
    expect(s.ramps).toEqual(['A', 'B', 'C'].map((block) => ({ block, side: 'S', spaces: TOUR.parkingSpaces })));
    expect(errors).toEqual([]);
  });

  test('another API: the ramp on its side, its lifts; no data — no field', async ({ page }) => {
    await mockComplex(page, { tour: { liftsPerEntrance: 3, freightLiftsPerEntrance: 0, parkingEntranceSide: 'E', parkingSpaces: null, ceilingHeightM: null, stairType: null, corridorHasWindow: null } });
    await page.goto('/tour.html');
    await ready(page);
    expect((await state(page)).ramps).toEqual(['A', 'B', 'C'].map((block) => ({ block, side: 'E', spaces: null })));
    await page.evaluate(() => window.RT.select(1, 6, 1));
    await expect(page.locator('#bfacts li')).toHaveText(['Лифтов: 3', 'Коридор ≈ 96 м (оценка)', 'Подземный паркинг · въезд с востока', 'Магазины на 1-м этаже']);
    await page.locator('#lobbyAlt').evaluate((b) => b.click());
    await page.waitForFunction(() => window.RT.interior && window.RT.interior.place === 'lobby');
    const lobby = await page.evaluate(() => window.RT.interior);
    expect(lobby.lifts).toEqual(['passenger', 'passenger', 'passenger']);
    expect(lobby.stairs).toBeNull();
  });

  test('without the data in the API: no windows, no facts, no ramp, no «Вид из окна»', async ({ page }) => {
    await mockComplex(page);
    await page.goto('/tour.html');
    await ready(page);
    await page.evaluate(() => window.RT.select(0, 5, 2));
    await expect(page.locator('#info')).toBeVisible();
    await expect(page.locator('#winfo')).toBeHidden();
    await expect(page.locator('#bfacts')).toBeHidden();
    await expect(page.locator('#winView')).toBeHidden();
    expect((await state(page)).ramps).toEqual([]);
    await page.locator('#lobbyAlt').evaluate((b) => b.click());
    await page.waitForFunction(() => window.RT.interior && window.RT.interior.place === 'lobby');
    // the model's concept lifts stay, but nothing from the API is claimed
    expect(await page.evaluate(() => window.RT.interior.lifts)).toEqual([]);
  });

  test('«Вид из окна»: the camera at the window looks to its side, the note says it is a visualisation; «Назад» returns', async ({ page }) => {
    await mockComplex(page, { tour: true });
    await page.goto('/tour.html');
    await ready(page);
    await page.evaluate(() => window.RT.select(2, 12, 1));
    const s = await state(page);
    const u = units(BLOCKS.find((x) => x.code === 'C'), 12).find((x) => String(x.number) === s.number);
    const side = u.planSlot < 4 ? 'S' : 'N';
    await page.locator('#winView').evaluate((b) => b.click());
    await expect(page.locator('#winNote')).toBeVisible();
    await expect(page.locator('#winNoteText')).toContainText(SIDE[side]);
    await expect(page.locator('#winNoteText')).toContainText('12-й этаж');
    await expect(page.locator('#winNoteText')).toContainText('визуализация, вид оценочный');
    expect((await state(page)).windowView).toBe(side);
    await page.locator('#winBack').evaluate((b) => b.click());
    await expect(page.locator('#winNote')).toBeHidden();
    expect((await state(page)).windowView).toBeNull();
  });

  test('the entrance: 2 passenger lifts + 1 freight and the stairs from the API; the floor corridor has its window', async ({ page }) => {
    await mockComplex(page, { tour: true });
    await page.goto('/tour.html');
    await ready(page);
    await page.evaluate(() => window.RT.select(0, 8, 1));
    await page.locator('#lobbyAlt').evaluate((b) => b.click());
    await page.waitForFunction(() => window.RT.interior && window.RT.interior.place === 'lobby');
    const lobby = await page.evaluate(() => window.RT.interior);
    expect(lobby.lifts).toEqual(['passenger', 'passenger', 'freight']);
    expect(lobby.stairs).toBe('Enclosed');
    await page.locator('#locations button', { hasText: 'Этаж' }).evaluate((b) => b.click());
    await page.waitForFunction(() => window.RT.interior && window.RT.interior.place === 'hall');
    const hall = await page.evaluate(() => window.RT.interior);
    expect(hall.lifts).toEqual(['passenger', 'passenger', 'freight']);
    expect(hall.corridorWindow).toBe(true);
    expect(hall.corridorLength).toBe(40);
  });
});
});

// XONAI_MAN PR 1: a booking made in another tab (the hub /hubs/catalog — a stub here plays the server) recolours the unit
// in the 3D tour in ≤ 3 s, without a reload; a sale turns it «sold» and takes its price away.
test.describe('3D tour: live statuses', () => {
  test.setTimeout(150_000);
  test.beforeEach(async ({ page, isMobile }) => { if (!isMobile) await page.setViewportSize({ width: 960, height: 600 }); });

  test('a booking in another tab recolours the unit in ≤ 3 s; a sale makes it sold, without a price', async ({ page, context }) => {
    await fakeHub(page); await mockComplex(page); await mockRest(page);
    await page.goto('/tour.html');
    await ready(page);
    await page.waitForFunction(() => Array.isArray(window.__watched) && window.__watched.length === 3, null, { timeout: 30_000 });
    await page.evaluate(() => window.RT.select(0, 5, 2));
    const b = BLOCKS.find((x) => x.code === 'A');
    const free = units(b, 5).find((u) => u.status === 'Free' && u.kind === 'Residential');
    const COL = { free: 0x2fd6a3, booked: 0xffb030, sold: 0x252c3b };
    const colour = async () => ((await state(page)).boxes.find((x) => x.number === String(free.number)) || {}).color;
    expect(await colour()).toBe(COL.free);

    // the other tab books it (the API answers 201); the hub tells every open tour
    const other = await context.newPage();
    await mockComplex(other); await mockRest(other);
    await other.route('**/api/v1/apartments/*/bookings', (r) => r.fulfill({ status: 201, contentType: 'application/json',
      body: JSON.stringify({ id: 'bk1', apartmentId: free.id, apartmentNumber: free.number, status: 'Active', createdAt: new Date().toISOString(), expiresAt: new Date(Date.now() + 864e5).toISOString() }) }));
    await other.goto('/apartments');
    const booked = await other.evaluate((id) => window.S.api.book(id, { name: 'Гость', phone: '+992900000002' }).then(() => true), free.id);
    expect(booked).toBe(true);
    // The time is measured in the page, from the hub's event to the first frame with the new colour: the test's own round
    // trips (RT.state() on SwiftShader takes ~1 s in CI) are not the visitor's wait.
    const ms = await page.evaluate(async ({ e, n, want }) => {
      const t0 = performance.now();
      window.__hub.h.apartmentStatusChanged(e);
      for (;;) {
        await new Promise((r) => requestAnimationFrame(r));
        const box = window.RT.state().boxes.find((x) => x.number === n);
        if (box && box.color === want) return performance.now() - t0;
        if (performance.now() - t0 > 3000) return -1;
      }
    }, { e: { apartmentId: free.id, buildingId: building(b).id, blockCode: 'A', floorNumber: 5, number: free.number, status: 'Booked', price: free.price, currency: 'USD' },
      n: String(free.number), want: COL.booked });
    expect(ms, 'recoloured in ' + ms + ' ms').toBeGreaterThanOrEqual(0);
    expect(ms).toBeLessThan(3_000);

    await push(page, { apartmentId: free.id, buildingId: building(b).id, blockCode: 'A', floorNumber: 5, number: free.number, status: 'Sold', price: null, currency: 'USD' });
    await expect.poll(colour, { timeout: 3_000, intervals: [100] }).toBe(COL.sold);
    expect(await page.evaluate((k) => window.RT.data.units[k].price, 'A|5|' + free.number)).toBeNull();
  });
});
