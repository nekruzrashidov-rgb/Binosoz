// Every button and mode of the tour (PROMPT_3D_KATALOG_TOUR, 3а): pressed → a visible result, no console errors. The list of
// the buttons and what they do — docs/DECISIONS.md. The last test fails when a button appears that no test here presses.
const { test, expect } = require('@playwright/test');
const { mockComplex, BLOCKS, units } = require('./complex-mock');
const { mockRest, watchErrors, ready } = require('./tour-helpers');

const S = (page) => page.evaluate(() => window.RT.state());
const I = (page) => page.evaluate(() => window.RT.interior || {});
const press = (page, sel) => page.locator(sel).first().evaluate((b) => b.click());
const cam = (page) => page.evaluate(() => { const { camera: c, controls: o } = window.RT.env; return { x: c.position.x, y: c.position.y, z: c.position.z, d: c.position.distanceTo(o.target) }; });
const moved = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
const place = (page, name) => expect.poll(async () => (await I(page)).place, { timeout: 40_000 }).toBe(name);
const city = (page) => page.waitForFunction(() => window.RT.cityReady, null, { timeout: 90_000 });
async function open(page, query) {
  await mockComplex(page, { tour: true }); await mockRest(page);
  const errors = watchErrors(page);
  await page.goto('/tour.html' + (query || ''));
  await ready(page);
  return errors;
}

test.describe('3D tour buttons', () => {
  test.setTimeout(300_000); // the processor of CI draws the scene

  test('views: Общий, Двор, Улица, Сверху, home, + and −, the rotation, the pause', async ({ page }) => {
    const errors = await open(page);
    for (const [k, name] of [[1, 'Двор'], [2, 'Улица'], [3, 'Сверху'], [0, 'Общий']]) {
      const before = await cam(page);
      await page.locator('#views button', { hasText: name }).evaluate((b) => b.click());
      await expect.poll(async () => moved(before, await cam(page)), { timeout: 20_000 }).toBeGreaterThan(5);
      expect((await S(page)).view).toBe(k);
      await expect(page.locator('#views button').nth(k)).toHaveAttribute('aria-pressed', 'true');
      await page.waitForTimeout(1300);
    }
    const a = await cam(page);
    await press(page, '#zoomIn');
    const b = await cam(page);
    expect(b.d).toBeLessThan(a.d);
    await press(page, '#zoomOut');
    expect((await cam(page)).d).toBeGreaterThan(b.d);
    await press(page, '#spin');
    await expect(page.locator('#spin')).toHaveAttribute('aria-pressed', 'true');
    const r = await cam(page);
    await expect.poll(async () => moved(r, await cam(page)), { timeout: 20_000 }).toBeGreaterThan(0.5);
    await press(page, '#spin');
    await expect(page.locator('#spin')).toHaveAttribute('aria-pressed', 'false');
    await press(page, '#freeze');
    await expect(page.locator('#freeze')).toHaveAttribute('aria-pressed', 'true');
    await press(page, '#freeze');
    await expect(page.locator('#freeze')).toHaveAttribute('aria-pressed', 'false');
    await page.evaluate(() => window.RT.select(0, 5, 1));
    await press(page, '#home');
    expect((await S(page)).block).toBe(-1);
    // the letters over the blocks choose them
    await page.locator('.tag').nth(2).evaluate((t) => t.click());
    expect((await S(page)).block).toBe(2);
    expect(errors).toEqual([]);
  });

  test('the time of day: the presets move the sun and the clock, «Сутки» runs the hours, the full screen', async ({ page }) => {
    const errors = await open(page);
    for (const [k, h] of [['morning', 8.5], ['day', 13], ['night', 23]]) {
      await press(page, `#times [data-hour="${k}"]`);
      await expect.poll(async () => Math.abs((await S(page)).hour - h), { timeout: 30_000 }).toBeLessThan(0.1);
      await expect(page.locator(`#times [data-hour="${k}"]`)).toHaveAttribute('aria-pressed', 'true');
      await expect.poll(async () => Math.abs(parseInt(await page.locator('#clock').textContent(), 10) - h)).toBeLessThan(1.1);
    }
    await press(page, '#times [data-hour="evening"]');
    await expect.poll(async () => { const h = (await S(page)).hour; return h > 14 && h < 21; }, { timeout: 30_000 }).toBe(true);
    const h0 = (await S(page)).hour;
    await press(page, '#cycle');
    await expect(page.locator('#cycle')).toHaveAttribute('aria-pressed', 'true');
    await expect.poll(async () => Math.abs((await S(page)).hour - h0), { timeout: 30_000 }).toBeGreaterThan(0.5);
    await press(page, '#times [data-hour="day"]');
    await expect(page.locator('#cycle')).toHaveAttribute('aria-pressed', 'false');
    await press(page, '#full');
    await expect.poll(() => page.evaluate(() => !!document.fullscreenElement || document.body.classList.contains('clean')), { timeout: 30_000 }).toBe(true);
    await page.evaluate(() => document.fullscreenElement && document.exitFullscreen());
    expect(errors).toEqual([]);
  });

  test('the top bar: the film, Пентхаус, Каркас, Паркинг, Вход, «Выйти во двор»', async ({ page }) => {
    const errors = await open(page);
    await press(page, '#movie');
    await expect(page.locator('body')).toHaveClass(/film/);
    await press(page, '#endFilm');
    await expect(page.locator('body')).not.toHaveClass(/film/);
    await press(page, '#bones');
    await expect(page.locator('#bones')).toHaveAttribute('aria-pressed', 'true');
    await press(page, '#bones');
    await expect(page.locator('#bones')).toHaveAttribute('aria-pressed', 'false');
    for (const [id, name] of [['#goLobby', 'lobby'], ['#goPark', 'garage']]) {
      await press(page, id);
      await place(page, name);
      await page.keyboard.press('Escape');
      await expect(page.locator('#interior')).toBeHidden();
    }
    await press(page, '#pent');
    await expect(page.locator('#roomName')).toContainText(/пентхаус/i);
    await page.keyboard.press('Escape');
    await expect(page.locator('#interior')).toBeHidden();
    await city(page);
    await press(page, '#goWalk');
    await expect(page.locator('#walkUI')).toBeVisible();
    await press(page, '#walkExit');
    await expect(page.locator('#walkUI')).toBeHidden();
    expect(errors).toEqual([]);
  });

  test('the card: blocks, − and +, the slider, a unit, the heart, 3D-план, the flat, Каркас, Вход, «Вид из окна», close', async ({ page }) => {
    const errors = await open(page);
    const choose = () => page.evaluate(() => window.RT.select(2, 8, 1));
    await page.evaluate(() => window.RT.select(0, 5, 1));
    await page.locator('#blocks button', { hasText: 'C' }).evaluate((b) => b.click());
    expect((await S(page)).block).toBe(2);
    await choose();
    await press(page, '#plus');
    expect((await S(page)).floor).toBe(9);
    await press(page, '#minus');
    expect((await S(page)).floor).toBe(8);
    await page.locator('#levelInput').evaluate((e) => { e.value = 12; e.dispatchEvent(new Event('input', { bubbles: true })); });
    expect((await S(page)).floor).toBe(12);
    const n0 = (await S(page)).number;
    await page.locator('#unit button').nth(3).evaluate((b) => b.click());
    expect((await S(page)).number).not.toBe(n0);
    for (const on of ['true', 'false']) { await press(page, '#heart'); await expect(page.locator('#heart')).toHaveAttribute('aria-pressed', on); }
    await press(page, '#winView');
    await expect(page.locator('#winNote')).toBeVisible();
    await press(page, '#winBack');
    await expect(page.locator('#winNote')).toBeHidden();
    await press(page, '#slice');
    await expect(page.locator('#slice')).toHaveClass(/on/);
    await press(page, '#slice');
    await expect(page.locator('#slice')).not.toHaveClass(/on/);
    for (const b of ['#goPlan', '#goFlat', '#lobbyAlt']) {
      await choose();
      await press(page, b);
      await expect(page.locator('#interior')).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(page.locator('#interior')).toBeHidden();
    }
    await choose();
    await press(page, '#exit');
    await expect(page.locator('#info')).toBeHidden();
    expect((await S(page)).block).toBe(-1);
    expect(errors).toEqual([]);
  });

  test('inside: the places, the rooms, the light, walking, the hint goes away', async ({ page }) => {
    const errors = await open(page);
    await page.evaluate(() => window.RT.select(1, 8, 1));
    await press(page, '#goFlat');
    const rooms = page.locator('#roomNav button');
    expect(await rooms.count()).toBeGreaterThan(2);
    await rooms.nth(2).evaluate((b) => b.click());
    await expect(rooms.nth(2)).toHaveClass(/on/);
    for (const on of ['false', 'true']) { await press(page, '#lamps'); await expect(page.locator('#lamps')).toHaveAttribute('aria-pressed', on); }
    for (const [i, name] of [[3, 'hall'], [2, 'stairs'], [1, 'lift'], [5, 'garage'], [0, 'lobby']]) {
      await page.locator('#locations button').nth(i).evaluate((b) => b.click());
      await place(page, name);
    }
    expect((await I(page)).stairs).toBe('Enclosed');
    // the hint says how to walk and goes away in 5 s; it stands in the lower half and never covers the signs over the lifts
    const hint = await page.locator('#moveHint').boundingBox();
    if (hint) expect(hint.y).toBeGreaterThan(page.viewportSize().height * 0.5);
    await expect(page.locator('#moveHint')).toBeHidden({ timeout: 20_000 });
    const at = () => page.evaluate(() => window.RT.visitor());
    const walks = async (down, up) => {
      const a = await at();
      await down();
      await expect.poll(async () => { const b = await at(); return Math.hypot(b.x - a.x, b.z - a.z); }, { timeout: 20_000 }).toBeGreaterThan(0.3);
      await up();
    };
    await walks(() => page.keyboard.down('KeyW'), () => page.keyboard.up('KeyW'));
    const pad = page.locator('#pad [data-key="KeyS"]');
    await walks(() => pad.evaluate((b) => { b.setPointerCapture = () => {}; b.dispatchEvent(new PointerEvent('pointerdown', { pointerId: 1, bubbles: true, cancelable: true })); }),
      () => pad.evaluate((b) => b.dispatchEvent(new PointerEvent('pointerup', { pointerId: 1, bubbles: true }))));
    await page.locator('#locations button').last().evaluate((b) => b.click()); // «Двор»
    await expect(page.locator('#interior')).toBeHidden();
    expect(errors).toEqual([]);
  });

  test('the lift: a call → the doors open → the cabin → a floor: the doors close, the display counts → the hall of that floor', async ({ page }) => {
    const errors = await open(page);
    await page.evaluate(() => window.RT.select(1, 8, 1));
    await press(page, '#lobbyAlt');
    await place(page, 'lobby');
    expect((await I(page)).lifts).toEqual(['passenger', 'passenger', 'passenger', 'freight']);
    // everything the ride shows, recorded by the page itself (slow frames can skip between two reads of the test)
    await page.evaluate(() => { window.__ride = []; const f = () => { const i = window.RT.interior; if (i) window.__ride.push([i.place, i.doors == null ? null : i.doors, i.shown == null ? null : i.shown]); requestAnimationFrame(f); }; f(); });
    for (const [k, kind] of [[3, 'freight'], [0, 'passenger']]) {
      await page.evaluate((n) => { window.__ride.length = 0; window.RT.callLift(n); }, k);
      await place(page, 'lift');
      expect((await I(page)).cabin).toBe(kind);
      await page.locator('#floorList button', { hasText: /^12$/ }).evaluate((b) => b.click());
      await place(page, 'hall');
      expect((await S(page)).floor).toBe(12);
      const ride = await page.evaluate(() => window.__ride);
      expect(ride.some(([p, d]) => p === 'lobby' && d > 0.3)).toBe(true);
      expect(ride.some(([p, d]) => p === 'lift' && d === 0)).toBe(true);
      expect(new Set(ride.filter(([p]) => p === 'lift').map(([, , n]) => n)).size).toBeGreaterThan(2);
      await page.locator('#locations button').first().evaluate((b) => b.click());
      await place(page, 'lobby');
    }
    expect(errors).toEqual([]);
  });

  test('the parking: the cars of the street, empty bays, the barrier; they drive in and out and touch nothing; the lift leads up', async ({ page, isMobile }) => {
    const errors = await open(page);
    await city(page);
    await press(page, '#goPark');
    await page.waitForFunction(() => window.RT.interior && window.RT.interior.garage, null, { timeout: 30_000 });
    const g = (await I(page)).garage;
    expect(g.cars).toBeGreaterThanOrEqual(isMobile ? 5 : 8);
    expect(g.empty).toBeGreaterThan(1);
    // the board: how many parking spaces of this block are free in the API
    const free = [-1, -2].flatMap((f) => units(BLOCKS.find((x) => x.code === 'B'), f)).filter((u) => u.status === 'Free').length;
    expect(g.text).toBe('Свободно мест: ' + free);
    const r = await page.evaluate(() => {
      const p = window.RT.park(), cols = [-1, 1].flatMap((s) => [-7.2, 0, 7.2].map((z) => [s * 4, z]));
      let hit = 0, gate = 0, low = 0, col = 0;
      const corners = ([x, z, yaw, l, h]) => [[1, 1], [1, -1], [-1, 1], [-1, -1], [1, 0], [-1, 0], [0, 1], [0, -1]]
        .map(([a, c]) => [x + (Math.sin(yaw) * a * l) / 2 + Math.cos(yaw) * c * h, z + (Math.cos(yaw) * a * l) / 2 - Math.sin(yaw) * c * h]);
      for (let i = 0; i < 9000; i++) {
        p.tick(0.05);
        const s = p.state();
        s.boxes.forEach((box, a) => {
          const A = corners(box);
          if (A.some(([x, z]) => cols.some(([cx, cz]) => Math.abs(x - cx) < 0.4 && Math.abs(z - cz) < 0.4))) col++;
          s.boxes.forEach(([x, z, yaw, l, h], c) => {
            if (a !== c && A.some(([px, pz]) => { const dx = px - x, dz = pz - z; return Math.abs(dx * Math.sin(yaw) + dz * Math.cos(yaw)) < l / 2 - 0.05 && Math.abs(dx * Math.cos(yaw) - dz * Math.sin(yaw)) < h - 0.05; })) hit++;
          });
        });
        if (s.at && Math.abs(s.at[2] - 11.3) < 0.8 && s.gate[s.moving] < 0.9) gate++;
        if (s.at && s.at[1] < -0.05) low++;
      }
      return { hit, gate, low, col, done: p.state().done };
    });
    expect(r.done.in).toBeGreaterThan(2);
    expect(r.done.out).toBeGreaterThan(2);
    delete r.done;
    expect(r).toEqual({ hit: 0, gate: 0, low: 0, col: 0 });
    await page.evaluate(() => window.RT.callLift(0));
    await place(page, 'lift');
    await page.locator('#floorList button').nth(-3).evaluate((b) => b.click()); // 1 (the list ends with 1, P-1, P-2)
    await place(page, 'lobby');
    expect(errors).toEqual([]);
  });

  test('the picture quality: light — no shadows, fewer people and cars; high — sharper; the choice is kept, the apartment too', async ({ page }) => {
    const errors = await open(page);
    await page.evaluate(() => window.RT.select(1, 9, 3));
    const n = (await S(page)).number;
    const choose = async (q) => { await Promise.all([page.waitForNavigation(), page.locator(`#quality [data-q="${q}"]`).evaluate((b) => b.click())]); await ready(page); await city(page); };
    await choose('eco');
    await expect.poll(async () => (await S(page)).number, { timeout: 20_000 }).toBe(n);
    let s = await S(page);
    expect(s.quality.mode).toBe('eco');
    expect(s.quality.shadows).toBe(false);
    expect(s.quality.pixelRatio).toBeLessThanOrEqual(1);
    expect((await page.evaluate(() => window.RT.city.state())).placed.cars).toBeLessThanOrEqual(6);
    await choose('high');
    s = await S(page);
    expect(s.quality).toMatchObject({ mode: 'high', shadows: true });
    await expect(page.locator('#quality [data-q="high"]')).toHaveAttribute('aria-pressed', 'true');
    expect(errors).toEqual([]);
  });

  test('the help, the links, the languages; no button is left without a test', async ({ page }) => {
    await open(page);
    await page.locator('#tour-help summary').evaluate((e) => e.click());
    await expect(page.locator('#tour-help details')).toHaveAttribute('open', '');
    await expect(page.locator('#tour-return')).toHaveAttribute('href', '/');
    // upFloor, entranceGo, buildMode — podyezd.spec.js (PROMPT_GENPLAN_PODYEZD, PR Б)
    const known = new Set(['upFloor', 'entranceGo', 'buildMode', 'zoomIn', 'zoomOut', 'home', 'spin', 'freeze', 'movie', 'goWalk', 'goLobby', 'pent', 'bones', 'goPark', 'full', 'cycle', 'endFilm',
      'lamps', 'winBack', 'winView', 'exit', 'minus', 'plus', 'heart', 'goFlat', 'goPlan', 'lobbyAlt', 'slice', 'walkDoor', 'walkExit']);
    // #topbar and #catalog — the tour's own list, hidden since 17.12 (the site's catalog does it)
    const left = await page.evaluate(() => [...document.querySelectorAll('button')]
      .filter((b) => !b.closest('#views, #times, #blocks, #unit, #locations, #roomNav, #floorList, #pad, #quality, #topbar, #catalog') && !b.classList.contains('tag')).map((b) => b.id || b.textContent.trim()));
    expect(left.filter((id) => !known.has(id))).toEqual([]);
    for (const [lang, word] of [['tg', /Ҳавлӣ/], ['en', /Yard/], ['ru', /Двор/]]) {
      await page.evaluate((l) => localStorage.setItem('sitora.lang', l), lang);
      await page.reload();
      await ready(page);
      await expect(page.locator('#views')).toContainText(word);
    }
  });
});
