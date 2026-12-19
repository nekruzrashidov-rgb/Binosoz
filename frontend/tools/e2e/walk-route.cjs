// The visual round of the tour (PROMPT_3D_MINUSHO): street → the door → the vestibule → the lobby → the stairs → the lift → the
// corridor → an apartment → its window → the parking; a frame every 2 m. Look through the pictures with your own eyes after every
// change of the rooms. node walk-route.cjs <out folder> [http://localhost:5500] [desktop|mobile] — needs tools/serve-web.mjs.
const { chromium } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const { mockComplex } = require('./tests/complex-mock');
const [out, base = 'http://localhost:5500', device = 'desktop'] = process.argv.slice(2);
const phone = device === 'mobile';

(async () => {
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ executablePath: process.env.PW_CHROMIUM_PATH || undefined, args: ['--ignore-gpu-blocklist', ...(process.env.GL_ARGS || '').split(' ').filter(Boolean)] });
  const c = await b.newContext({ viewport: phone ? { width: 375, height: 812 } : { width: 1440, height: 900 }, isMobile: phone, hasTouch: phone, locale: 'ru-RU' });
  const p = await c.newPage(); let n = 0; const errors = [];
  p.on('pageerror', (e) => errors.push(String(e)));
  await mockComplex(p, { tour: true });
  await p.goto(base + '/tour.html', { waitUntil: 'commit' });
  await p.waitForFunction(() => window.RT && window.RT.cityReady, null, { timeout: 90000 });
  const shot = async (name, ms = 350) => { await p.waitForTimeout(ms); await p.screenshot({ path: path.join(out, String(++n).padStart(2, '0') + '-' + name + '.jpg'), type: 'jpeg', quality: 80 }); };
  const go = (i, ms) => p.evaluate((k) => { document.querySelectorAll('#locations button')[k].click(); }, i).then(() => p.waitForTimeout(ms || 300));
  const look = async (name, list) => { for (const [x, z, yaw, pitch] of list) { await p.evaluate((a) => window.RT.stand(...a), [x, z, yaw, pitch == null ? -0.08 : pitch]); await shot(name); } };
  await p.evaluate(() => { document.querySelector('#times [data-hour=day]').click(); window.RT.city.startWalk(1); });
  // on foot: from the plaza to the lifts (block B stands at 0, −19)
  for (let z = -1; z > -21.8; z -= 2) { await p.evaluate((v) => { const w = window.RT.city.walk; w.x = 0; w.z = v; w.yaw = Math.PI; }, z); await shot(z > -8 ? 'street' : z > -11 ? 'vestibule' : 'lobby-on-foot', 900); }
  for (const [x, name] of [[-9, 'shop-left'], [9, 'shop-right']]) for (const z of [-4, -7, -10.5]) { await p.evaluate(([a, v]) => { const w = window.RT.city.walk; w.x = a; w.z = v; w.yaw = Math.PI; }, [x, z]); await shot(name, 900); }
  await p.evaluate(() => { window.RT.city.walk.stop(); window.RT.select(1, 9, 1); document.getElementById('lobbyAlt').click(); });
  await look('lobby', [[0, 4.5, 0], [0, 2.5, 0], [0, 0.5, 0], [0, -2.5, 0], [-2.6, -3.4, -0.5], [3.6, -3.4, 0, 0.05], [3.9, -4.6, -0.35, 0.25], [0, 0, Math.PI], [-2, 2, 1.4], [2, 3.4, -1.4]]);
  await go(1); await shot('lift');
  await go(2);
  await look('corridor', Array.from({ length: 9 }, (_, k) => [-16 + k * 4, 0.9, -Math.PI / 2 + (k % 2 ? 0.45 : 0.1)]).concat([[0, 1.6, 0], [4.6, 0.6, 0.3], [0, -0.6, Math.PI], [17, 0, Math.PI / 2]]));
  await go(3, 900); for (let k = 1; k < (await p.locator('#roomNav button').count()); k++) { await p.evaluate((i) => { document.querySelectorAll('#roomNav button')[i].click(); }, k); await shot('apartment', 500); }
  await p.evaluate(() => { window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Escape' })); window.RT.select(1, 9, 1); window.RT.windowView(); }); await shot('window', 2500);
  await p.evaluate(() => document.getElementById('winBack').click()); await p.evaluate(() => document.getElementById('goPark').click());
  await look('parking', [[0, 9, 0], [0, 5, 0.6], [0, 1, -0.6], [0, -3, 0], [0, -7.5, 0], [0, -5, Math.PI], [0, 2, Math.PI]]);
  console.log(n + ' frames', errors.length ? 'ERRORS ' + errors.join(' | ') : 'no errors'); await b.close();
})().catch((e) => { console.error(String(e).slice(0, 600)); process.exit(1); });
