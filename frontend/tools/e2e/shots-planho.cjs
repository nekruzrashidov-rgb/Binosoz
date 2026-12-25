// Screenshots of PROMPT_PLANHO_GUNOGUN, PR А for docs/screens/planho/ (not a test): four apartments of one position of block A
// on floors of different groups (4 — group 3–8, 10 — 9–14, 16 — 15 and up) and one with the variant picked in the CRM
// (LayoutCode): the sheet img/plans/<key>.ru.svg next to the tour's 3D plan of the same apartment. node shots-planho.cjs [base]
const { chromium } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const { mockComplex } = require('./tests/complex-mock');
const { mockRest } = require('./tests/tour-helpers');
const OUT = path.resolve(__dirname, '../../../docs/screens/planho'), BASE = process.argv[2] || 'http://localhost:5530', FRONT = path.resolve(__dirname, '../..');
const man = JSON.parse(fs.readFileSync(path.join(FRONT, 'img/plans/manifest.json'), 'utf8'));
const BLOCK = 'A', SLOT = 1; // a 4-room flat: three variants
const group = man.blocks[BLOCK].find((g) => g.floors.includes(10)), keys = group.variants[SLOT];
const GROUP = (f) => Math.min(2, Math.floor(Math.max(0, f - 3) / 6)), layoutOf = (code, f) => (code ? +code.slice(1) : ((GROUP(f) + SLOT) % keys.length) + 1);

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({ args: ['--ignore-gpu-blocklist', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const shots = [[4, null], [10, null], [16, null], [16, 'v' + (((GROUP(16) + SLOT + 1) % keys.length) + 1)]];
  for (const [floor, code] of shots) {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, serviceWorkers: 'block', reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    await mockRest(page); await mockComplex(page, { tour: true });
    await page.goto(BASE + '/tour.html');
    await page.waitForFunction(() => window.RT && RT.started && RT.state && !RT.data.pending && RT.flat, null, { timeout: 180000 });
    const n = await page.evaluate(({ b, floor, slot, code }) => { const k = Object.keys(RT.data.units).find((x) => x.startsWith(b + '|' + floor + '|') && RT.data.units[x].slot === slot); if (code) RT.data.units[k].layoutCode = code; return RT.data.units[k].number; }, { b: BLOCK, floor, slot: SLOT, code });
    await page.evaluate(({ b, floor, n }) => RT.pick(b, floor, n), { b: BLOCK, floor, n });
    await page.evaluate(() => [...document.querySelectorAll('button')].find((b) => b.textContent.trim() === '3D-план').click());
    await page.waitForTimeout(4000);
    const shot = await page.screenshot({ type: 'png' }); await ctx.close();
    const k = layoutOf(code, floor), key = keys[k - 1], look = (JSON.parse(fs.readFileSync(path.join(FRONT, 'tools/blender/data/plans.json'), 'utf8')).plans.find((p) => p.key === key) || {}).look || {};
    const c2 = await browser.newContext({ viewport: { width: 1600, height: 760 } }), p2 = await c2.newPage();
    const img = (b, type) => `<img src="data:${type};base64,${b.toString('base64')}">`;
    const cap1 = `Лист: блок ${BLOCK}, этаж ${floor}, позиция ${SLOT} — вариант ${k}${code ? ' (выбран в CRM)' : ' (по группе этажей)'}, стиль «${look.style}»`;
    await p2.setContent(`<style>body{margin:0;font:600 18px Onest,Arial,sans-serif;background:#f4f1ea;color:#1e2a2b}main{display:grid;grid-template-columns:1fr 1fr;gap:16px;padding:16px}figure{margin:0;background:#fff;border-radius:12px;padding:12px;display:grid;gap:8px;align-content:start}img{width:100%;height:640px;object-fit:contain}</style><main><figure>${img(fs.readFileSync(path.join(FRONT, 'img/plans/' + key + '.ru.svg')), 'image/svg+xml')}<figcaption>${cap1}</figcaption></figure><figure>${img(shot, 'image/png')}<figcaption>3D-план тура: квартира ${BLOCK}-${n}</figcaption></figure></main>`);
    await p2.waitForTimeout(500);
    await p2.screenshot({ path: path.join(OUT, `A-${SLOT}-floor${floor}${code ? '-crm' : ''}.jpg`), type: 'jpeg', quality: 82 }); await c2.close();
    console.log('shot', floor, code || '', key);
  }
  await browser.close();
})();
