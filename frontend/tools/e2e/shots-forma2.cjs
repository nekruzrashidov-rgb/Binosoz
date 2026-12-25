// Screenshots of PROMPT_FORMA_CHATGPT v2, PR Б for docs/screens/forma2/ (not a test): the facade with an apartment picked, the
// lobby, the floor corridor, the stairwell, the lift cabin, the apartment inside. node shots-forma2.cjs [http://localhost:5530]
const { chromium } = require('@playwright/test');
const path = require('path');
const { mockComplex } = require('./tests/complex-mock');
const { mockRest } = require('./tests/tour-helpers');
const OUT = path.resolve(__dirname, '../../../docs/screens/forma2'), BASE = process.argv[2] || 'http://localhost:5530';
(async () => {
  const b = await chromium.launch({ args: ['--ignore-gpu-blocklist', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  await mockRest(p); await mockComplex(p, { tour: true });
  await p.goto(BASE + '/tour.html');
  await p.waitForFunction(() => window.RT && RT.started && !RT.data.pending && RT.flat, null, { timeout: 180000 });
  const shot = async (name) => { await p.waitForTimeout(3000); await p.screenshot({ path: path.join(OUT, name + '.jpg'), type: 'jpeg', quality: 82 }); console.log('shot', name); };
  // the facade: block B, floor 9, an apartment picked (its part of the facade lit)
  const n = await p.evaluate(() => { const k = Object.keys(RT.data.units).find((x) => x.startsWith('B|9|') && RT.data.units[x].slot === 2); return RT.data.units[k].number; });
  await p.evaluate((num) => RT.pick('B', 9, num), n); await shot('facade-apartment');
  await p.evaluate(() => { RT.select(1, 9, 2); document.getElementById('lobbyAlt').click(); }); await shot('lobby');
  const loc = (label) => p.evaluate((l) => { const btn = [...document.querySelectorAll('#locations button')].find((x) => x.textContent.trim().startsWith(l)); btn && btn.click(); }, label);
  await loc('Этаж'); await shot('floor-corridor');
  await loc('Лестница'); await shot('stairs');
  await loc('Лифт'); await p.addStyleTag({ content: '#floorList{display:none!important}' }); await shot('lift-cabin');
  await p.evaluate(() => { RT.select(1, 9, 2); document.getElementById('goFlat').click(); }); await shot('flat-inside');
  await b.close();
})();
