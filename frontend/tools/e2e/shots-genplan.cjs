// Screenshots of PROMPT_GENPLAN_PODYEZD, PR А for docs/screens/genplan/ (not a test): the CRM editor «Генплан» (with the warning
// and after «Сдвинуть»), the genplan section of /about (ru, tg, a phone), the tour from above (the streets of the genplan).
// node shots-genplan.cjs [http://localhost:5530]
const { chromium, devices } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const { mockComplex, SITE, BLOCKS } = require('./tests/complex-mock');
const { mockRest } = require('./tests/tour-helpers');
const OUT = path.resolve(__dirname, '../../../docs/screens/genplan'), BASE = process.argv[2] || 'http://localhost:5530';

async function crm(browser) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, serviceWorkers: 'block' }), page = await ctx.newPage();
  const OWNER = { id: 'u1', email: 'owner@example.test', fullName: 'Владелец', roles: ['Owner'], role: 'Owner', organizationId: 'o1', organizationName: 'Rich Tower', buildingIds: [] };
  const plan = JSON.parse(JSON.stringify(SITE));
  plan.zones.find((z) => z.kind === 'playground').polygon = [[-20, -2], [-2, -2], [-2, 12], [-20, 12]]; // by the ramp, to show the warning
  await page.route('**/health/live', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{}' }));
  await page.route('**/api/v1/**', (route) => {
    const req = route.request(), p = new URL(req.url()).pathname.replace(/^\/api\/v1/, '');
    const json = (s, x) => route.fulfill({ status: s, contentType: 'application/json', body: JSON.stringify(x) });
    if (p === '/auth/me') return json(200, OWNER);
    if (p === '/owner/site-plan') return json(200, plan);
    if (p === '/buildings') return json(200, { items: BLOCKS.map((b) => ({ id: 'b' + b.code, nameRu: 'Блок ' + b.code, blockCode: b.code, footprint: b.footprint, sitePosition: b.pos, floorsCount: b.floors })), page: 1, pageSize: 100, totalCount: 3 });
    if (/count|summary|stats|dashboard|overview|status|tariff|brand|settings|pipeline|unread/.test(p)) return json(200, {});
    return json(200, []);
  });
  await page.addInitScript((u) => { const p = btoa(JSON.stringify({ exp: Math.floor(Date.now() / 1000) + 900 })).replace(/=+$/, ''); localStorage.setItem('sitora.auth', JSON.stringify({ accessToken: 'h.' + p + '.s', refreshToken: 'r1', user: u })); }, OWNER);
  await page.goto(BASE + '/crm#genplan');
  await page.waitForSelector('.gp-editor svg');
  await page.locator('.gp-z-road').first().dispatchEvent('click');
  const min = page.getByLabel('Мин. расстояние от детской площадки до дороги и рампы, м');
  await min.fill('20'); await min.press('Tab');
  await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(OUT, 'crm-warning.jpg'), type: 'jpeg', quality: 82 });
  await page.getByRole('button', { name: 'Сдвинуть дальше от машин' }).click();
  await page.waitForTimeout(800);
  await page.screenshot({ path: path.join(OUT, 'crm-moved.jpg'), type: 'jpeg', quality: 82 });
  await ctx.close();
}

async function about(browser, name, lang, device) {
  const ctx = await browser.newContext(Object.assign({ serviceWorkers: 'block', reducedMotion: 'reduce' }, device || { viewport: { width: 1440, height: 900 } })), page = await ctx.newPage();
  await page.addInitScript((l) => { try { localStorage.setItem('sitora.lang', l); } catch (e) { /* private mode */ } }, lang);
  await mockComplex(page); await mockRest(page);
  await page.goto(BASE + '/about');
  const sec = page.locator('#genplan');
  await sec.locator('.gp-legend').waitFor({ timeout: 30_000 });
  await sec.evaluate((e) => e.scrollIntoView({ block: 'start' }));
  await page.waitForTimeout(800);
  await sec.screenshot({ path: path.join(OUT, name + '.jpg'), type: 'jpeg', quality: 82 });
  await ctx.close();
}

async function tour(browser) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } }), page = await ctx.newPage();
  await mockRest(page); await mockComplex(page, { tour: true });
  await page.goto(BASE + '/tour.html');
  await page.waitForFunction(() => window.RT && RT.started && RT.state && !RT.data.pending, null, { timeout: 180_000 });
  await page.evaluate(() => window.RT.view(3)); // «Сверху»
  await page.waitForTimeout(4000);
  await page.screenshot({ path: path.join(OUT, 'tour-top.jpg'), type: 'jpeg', quality: 82 });
  await ctx.close();
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({ args: ['--ignore-gpu-blocklist', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  await crm(browser); console.log('crm');
  await about(browser, 'about-ru', 'ru'); await about(browser, 'about-tg', 'tg'); await about(browser, 'about-375', 'ru', devices['iPhone 13']); console.log('about');
  await tour(browser); console.log('tour');
  await browser.close();
})();
