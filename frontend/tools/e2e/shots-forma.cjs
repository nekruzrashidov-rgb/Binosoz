// Screenshots of PROMPT_FORMA_CHATGPT for docs/screens/forma/ (not a test): the tour's view from above next to the site plan's
// drawing (img/estate/genplan.ru.svg); «лист | 3D-план» of four apartments (the sheet img/plans/<key>.ru.svg next to the tour's
// 3D plan); the complex by day, in the evening, at night and on a phone. node shots-forma.cjs [http://localhost:5530]
const { chromium } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const { mockComplex } = require('./tests/complex-mock');
const { mockRest } = require('./tests/tour-helpers');
const OUT = path.resolve(__dirname, '../../../docs/screens/' + (process.argv[3] || 'forma')), BASE = process.argv[2] || 'http://localhost:5530', FRONT = path.resolve(__dirname, '../..');
const plans = JSON.parse(fs.readFileSync(path.join(FRONT, 'tools/blender/data/plans.json'), 'utf8')).plans, man = JSON.parse(fs.readFileSync(path.join(FRONT, 'img/plans/manifest.json'), 'utf8'));
const where = (key) => { for (const [code, groups] of Object.entries(man.blocks)) for (const g of groups) { const slot = g.slots.indexOf(key); if (slot >= 0) return { code, floor: g.from, slot }; } return null; };
// four apartments: a typical one of A, a rounded corner of B, a corner of C and a penthouse
const pick = [plans.find((p) => p.block === 'A' && p.roomCount === 1), plans.find((p) => p.block === 'B' && p.roomCount === 3), plans.find((p) => p.block === 'C' && p.roomCount === 2), plans.find((p) => p.kind === 'Penthouse')].filter(Boolean);

async function tour(browser, o) {
  const ctx = await browser.newContext(Object.assign({ viewport: { width: 1440, height: 900 }, serviceWorkers: 'block', reducedMotion: 'reduce' }, o || {}));
  const page = await ctx.newPage();
  await mockRest(page); await mockComplex(page, { tour: true });
  await page.goto(BASE + '/tour.html');
  await page.waitForFunction(() => window.RT && RT.started && RT.state && !RT.data.pending, null, { timeout: 120000 });
  await page.waitForTimeout(1500);
  return { ctx, page };
}
async function sideBySide(browser, left, right, file, caption) {
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 760 } }), page = await ctx.newPage();
  const img = (b, type) => `<img src="data:${type};base64,${b.toString('base64')}">`;
  await page.setContent(`<style>body{margin:0;font:600 18px Onest,Arial,sans-serif;background:#f4f1ea;color:#1e2a2b}main{display:grid;grid-template-columns:1fr 1fr;gap:16px;padding:16px}figure{margin:0;background:#fff;border-radius:12px;padding:12px;display:grid;gap:8px;align-content:start}img{width:100%;height:640px;object-fit:contain}</style><main><figure>${img(left.b, left.type)}<figcaption>${left.cap}</figcaption></figure><figure>${img(right.b, right.type)}<figcaption>${right.cap}</figcaption></figure></main>`);
  await page.waitForTimeout(500);
  await page.screenshot({ path: path.join(OUT, file), type: 'jpeg', quality: 82 }); await ctx.close();
}
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({ args: ['--ignore-gpu-blocklist', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  // 1. from above next to the site plan
  let { ctx, page } = await tour(browser);
  await page.addStyleTag({ content: 'body > :not(#view):not(script) { display: none !important }' });
  await page.evaluate(() => RT.view(3)); await page.waitForTimeout(2000);
  const top = await page.screenshot({ type: 'png' });
  await sideBySide(browser, { b: top, type: 'image/png', cap: '3D-тур: вид сверху (блоки по sitePosition и контурам из базы)' },
    { b: fs.readFileSync(path.join(FRONT, 'img/estate/genplan.ru.svg')), type: 'image/svg+xml', cap: 'Генплан (img/estate/genplan.ru.svg)' }, 'top-vs-genplan.jpg');
  // 2. day, evening, night
  for (const [k, h] of [['day', 'day'], ['evening', 'evening'], ['night', 'night']]) { await page.evaluate((t) => { RT.view(0); RT.time(t, true); }, h); await page.waitForTimeout(2500); await page.screenshot({ path: path.join(OUT, 'complex-' + k + '.jpg'), type: 'jpeg', quality: 80 }); }
  await ctx.close();
  // 3. «лист | 3D-план»
  for (const p of pick) {
    const w = where(p.key); if (!w) continue;
    ({ ctx, page } = await tour(browser));
    await page.waitForFunction(() => window.RT.flat, null, { timeout: 120000 });
    const unit = await page.evaluate(({ code, floor, slot }) => { const api = Object.keys(RT.data.units).filter((k) => k.startsWith(code + '|' + floor + '|')).map((k) => RT.data.units[k]).find((x) => x.slot === slot); return api ? api.number : null; }, w);
    await page.evaluate(({ code, floor, n }) => RT.pick(code, floor, n), Object.assign({ n: unit }, w));
    await page.evaluate(() => [...document.querySelectorAll('button')].find((b) => b.textContent.trim() === '3D-план').click());
    await page.waitForTimeout(3500);
    const shot = await page.screenshot({ type: 'png' }); await ctx.close();
    await sideBySide(browser, { b: fs.readFileSync(path.join(FRONT, 'img/plans/' + p.key + '.ru.svg')), type: 'image/svg+xml', cap: `Лист: ${w.code}, этаж ${w.floor}, позиция ${w.slot} (${p.key})` },
      { b: shot, type: 'image/png', cap: `3D-план тура: квартира ${w.code}-${unit}` }, `sheet-vs-3d-${w.code}-${w.slot}.jpg`);
  }
  // 4. a phone
  ({ ctx, page } = await tour(browser, { viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true }));
  await page.screenshot({ path: path.join(OUT, 'complex-375.jpg'), type: 'jpeg', quality: 80 }); await ctx.close();
  await browser.close();
})().catch((e) => { console.error(String(e).slice(0, 800)); process.exit(1); });
