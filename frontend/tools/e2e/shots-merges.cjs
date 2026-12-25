// Screenshots of PROMPT_PLANHO_GUNOGUN, PR Б for docs/screens/planho-b/ (not a test): the merge window on the site (ru, tg, a
// phone), a two-level merge, the merge as one outline in the tour, the frame of a merge on the floor scheme.
// node shots-merges.cjs [http://localhost:5530]
const { chromium, devices } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const { mockComplex, mergeOf } = require('./tests/complex-mock');
const { mockRest } = require('./tests/tour-helpers');
const OUT = path.resolve(__dirname, '../../../docs/screens/planho-b'), BASE = process.argv[2] || 'http://localhost:5530';
const H = mergeOf('A', 10, [2, 3], -2000), V = mergeOf('B', 9, [3, 3], 0, 'Vertical');

async function site(browser, name, lang, device, merge) {
  const ctx = await browser.newContext(Object.assign({ serviceWorkers: 'block', reducedMotion: 'reduce' }, device || { viewport: { width: 1440, height: 1000 } })), page = await ctx.newPage();
  await page.addInitScript((l) => { try { localStorage.setItem('sitora.lang', l); } catch (e) { /* private mode */ } }, lang);
  await mockComplex(page, { free: true, merges: { list: [H, V], booked: [] } }); await mockRest(page);
  await page.goto(BASE + '/apartments');
  await page.waitForSelector('#apt-grid .nr-unit-card', { timeout: 60_000 });
  await page.waitForFunction((id) => window.S && S.site && S.site.openApt(id), merge.apartments[0].id);
  await page.locator('.nr-detail .nr-merge button').first().click();
  await page.waitForTimeout(900);
  await page.getByRole('dialog').screenshot({ path: path.join(OUT, name + '.jpg'), type: 'jpeg', quality: 84 });
  await ctx.close();
}

async function tour(browser) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } }), page = await ctx.newPage();
  await mockRest(page); await mockComplex(page, { tour: true, free: true, merges: { list: [H], booked: [] } });
  await page.goto(BASE + '/tour.html');
  await page.waitForFunction(() => window.RT && RT.started && RT.state && !RT.data.pending, null, { timeout: 180_000 });
  await page.evaluate(([n]) => RT.pick('A', 10, n), [H.apartments[0].number]);
  await page.waitForTimeout(2500);
  await page.locator('#mergeNote button').evaluate((b) => b.click());
  await page.waitForTimeout(2500);
  await page.screenshot({ path: path.join(OUT, 'tour-outline.jpg'), type: 'jpeg', quality: 84 });
  await ctx.close();
}

async function floor(browser) {
  const ctx = await browser.newContext({ viewport: { width: 900, height: 600 } }), page = await ctx.newPage();
  await mockComplex(page, { free: true, merges: { list: [H], booked: [] } }); await mockRest(page);
  await page.goto(BASE + '/apartments');
  await page.waitForSelector('#apt-grid .nr-unit-card', { timeout: 60_000 });
  await page.evaluate(async ([ids]) => {
    const b = (await S.api.buildings()).find((x) => x.blockCode === 'A');
    const f = (await S.api.floors(b.id)).find((x) => x.number === 10);
    const apts = (await S.api.floorApartments(f)).sort((x, y) => x.planSlot - y.planSlot);
    const cv = document.createElement('canvas'); cv.width = 720; cv.height = 440; cv.id = 'shot'; cv.style.cssText = 'position:fixed;inset:20px auto auto 20px;z-index:99999;background:#fff';
    document.body.append(cv); S.site.drawBlockFloor(cv, Object.assign({ floorsCount: b.floorsCount }, b), 10, apts, null, [ids]);
  }, [H.apartments.map((a) => a.id)]);
  await page.locator('#shot').screenshot({ path: path.join(OUT, 'floor-frame.jpg'), type: 'jpeg', quality: 84 });
  await ctx.close();
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({ args: ['--ignore-gpu-blocklist', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  await site(browser, 'merge-ru', 'ru', null, H); await site(browser, 'merge-tg', 'tg', null, H); await site(browser, 'merge-375', 'ru', devices['iPhone 13'], H);
  await site(browser, 'merge-two-level', 'ru', null, V); console.log('site');
  await floor(browser); console.log('floor');
  await tour(browser); console.log('tour');
  await browser.close();
})();
