// Screenshots of PROMPT_GENPLAN_PODYEZD, PR Б for docs/screens/genplan-b/ (not a test): «Ход стройки» now and a phase ahead,
// the lobby with «Подняться на этаж», the door of the chosen apartment, the panel on a phone. node shots-podyezd.cjs [base]
const { chromium, devices } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const { mockComplex } = require('./tests/complex-mock');
const { mockRest } = require('./tests/tour-helpers');
const OUT = path.resolve(__dirname, '../../../docs/screens/genplan-b'), BASE = process.argv[2] || 'http://localhost:5530';
const PROGRESS = { A: { overallPercent: 35, stages: [{ name: 'Котлован', percent: 100 }, { name: 'Каркас', percent: 5 }, { name: 'Фасад', percent: 0 }], lastPhotoAt: '2026-12-12T08:00:00Z' },
  B: { overallPercent: 72, stages: [{ name: 'Каркас', percent: 100 }, { name: 'Стены', percent: 44 }] }, C: { overallPercent: 8, stages: [{ name: 'Котлован', percent: 8 }] } };
async function open(browser, device) {
  const ctx = await browser.newContext(device || { viewport: { width: 1440, height: 900 } }), page = await ctx.newPage();
  await mockRest(page); await mockComplex(page, { tour: true, progress: PROGRESS });
  await page.goto(BASE + '/tour.html');
  await page.waitForFunction(() => window.RT && RT.started && RT.state && !RT.data.pending, null, { timeout: 180_000 });
  return { ctx, page };
}
const shot = async (page, name) => { await page.waitForTimeout(2500); await page.screenshot({ path: path.join(OUT, name + '.jpg'), type: 'jpeg', quality: 84 }); };
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({ args: ['--ignore-gpu-blocklist', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  let { ctx, page } = await open(browser);
  await page.evaluate(() => document.getElementById('buildMode').click()); await shot(page, 'build-now');
  await page.evaluate(() => { const r = document.getElementById('buildRange'); r.value = '4'; r.dispatchEvent(new Event('input')); }); await shot(page, 'build-facade-ahead');
  await page.evaluate(() => document.getElementById('buildMode').click());
  await page.evaluate(() => RT.pick('A', 10, 63)); await page.waitForTimeout(1200);
  await page.evaluate(() => document.getElementById('entranceGo').click()); await shot(page, 'entrance-lobby');
  await page.evaluate(() => document.getElementById('upFloor').click()); await shot(page, 'floor-door');
  await ctx.close();
  ({ ctx, page } = await open(browser, devices['iPhone 13']));
  await page.evaluate(() => document.getElementById('buildMode').click()); await shot(page, 'build-375');
  await ctx.close(); await browser.close(); console.log('done');
})();
