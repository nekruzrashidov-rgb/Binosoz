// Pictures of the site's 3D (frames of the tour /tour.html, not photos of a real building): node render.mjs [http://localhost:5500]
// Needs the static server: node frontend/tools/serve-web.mjs 5500. Writes frontend/img/renders/tour-<name>-800|1600|2400.webp.
// The data is the e2e mock of the complex with every apartment free (a render shows the concept, not sales). A GPU makes it fast:
// CHROME=<path to chrome>, GPU=0 — software WebGL; ONLY=yard-wide,night-tall — some of the pictures.
// Playwright: from this folder (npm ci) or, if not installed, from ../e2e.
import { createRequire } from 'node:module';
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
let pw;
try { pw = require('playwright'); } catch { pw = require('../e2e/node_modules/playwright'); }
const { mockComplex } = require('../e2e/tests/complex-mock.js');
const BASE = process.argv[2] || 'http://localhost:5500';
const OUT = fileURLToPath(new URL('../../img/renders/', import.meta.url));
const SIZES = [800, 1600, 2400];

// What runs in the page: cam(from, to) — the camera of the street; steps(seconds, until) — the city lives on for a while;
// turn(dx, dy) — the visitor inside looks around.
const HELP = `
  // the site of the database is larger than ChatGPT's plaza (PROMPT_FORMA_CHATGPT): the wide cameras move out with it
  window.K = RT.site ? RT.site.px / 69 : 1; window.sc = (a) => a.map((v, i) => (i === 1 ? v * Math.max(1, K * 0.9) : v * K));
  window.cam = (a, b) => { const { camera, controls } = RT.env; controls.minDistance = 0.5; camera.position.set(...a); controls.target.set(...b); controls.update(); };
  window.steps = (s, until) => { for (let i = 0; i < s * 20; i++) { RT.city.frame(0.05); if (until && until()) return true; } return false; };
  window.walk = (key, ms) => new Promise((r) => { dispatchEvent(new KeyboardEvent('keydown', { code: key })); setTimeout(() => { dispatchEvent(new KeyboardEvent('keyup', { code: key })); r(0); }, ms); });
  window.turn = (dx, dy) => { const c = RT.env.canvas; c.setPointerCapture = () => {}; const e = (t, x, y) => c.dispatchEvent(new PointerEvent(t, { clientX: x, clientY: y, pointerId: 1, button: 0, bubbles: true })); e('pointerdown', 300, 300); e('pointermove', 300 + dx, 300 + dy); e('pointerup', 300 + dx, 300 + dy); };
  0`;
// name → [time of day, aspect (width / height), what to set up, seconds to wait before the picture]
const WIDE = 16 / 9, TALL = 4 / 5, HERO = 'cam(sc([34, 27, 168]), sc([-30, 30, -4])); 0';
const SHOTS = {
  // the hero of the home page: one camera, three times of day; the towers on the right, the text on the left
  'hero-day': ['day', WIDE, HERO], 'hero-evening': ['evening', WIDE, HERO], 'hero-night': ['night', WIDE, HERO],
  'evening-wide': ['evening', WIDE, 'cam(sc([62, 30, 150]), sc([0, 30, -4])); 0'],
  'evening-tall': ['evening', TALL, 'cam(sc([64, 24, 152]), sc([0, 34, 0])); 0'],
  'night-tall': ['night', TALL, 'cam(sc([-58, 22, 138]), sc([2, 33, 0])); 0'],
  'night-wide': ['night', WIDE, 'cam(sc([-70, 16, 112]), sc([0, 22, 0])); 0'],
  // the pitch of the yard (the site plan's; ChatGPT's — at −41, −29.5)
  'yard-wide': ['day', WIDE, 'steps(25); { const f = RT.site && RT.site.field ? RT.site.field : { x: -41, z: -29.5 }; cam([f.x + 17, 5.4, f.z - 13.5], [f.x - 3, 0.6, f.z + 2.5]); } 0'],
  'street-wide': ['day', WIDE, 'steps(90, () => { const c = RT.city.traffic.atStop(); return c && c.length > 8 && c.stand > 4; }); { const z = RT.site ? RT.site.pz : 45; cam([13, 3.6, z + 14], [30, 2.2, z]); } 0'],
  'parking-wide': ['day', WIDE, "RT.select(1, 9, 1); document.getElementById('goPark').click(); for (let i = 0; i < 400; i++) { RT.park().tick(0.05); const s = RT.park().state(); if (s.at && s.moving === 'in' && s.at[2] < 13.6) break; } turn(600, -12); 0", 0.5],
  'lobby-wide': ['day', WIDE, "RT.select(1, 9, 1); document.getElementById('lobbyAlt').click(); walk('KeyW', 1500).then(() => { RT.callLift(2); return 0; })", 2.35],
  'window-wide': ['day', WIDE, 'RT.select(1, 14, 2); RT.windowView(); 0', 2.5],
  'penthouse-wide': ['evening', WIDE, "document.getElementById('pent').click(); document.querySelectorAll('#roomNav button')[1].click(); 0", 2],
};
const ONLY = process.env.ONLY ? process.env.ONLY.split(',') : null;

const browser = await pw.chromium.launch({ executablePath: process.env.CHROME || undefined,
  args: process.env.GPU === '0' ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] : ['--ignore-gpu-blocklist'] });
await mkdir(OUT, { recursive: true });
for (const [name, [time, aspect, code, wait]] of Object.entries(SHOTS)) {
  if (ONLY && !ONLY.includes(name)) continue;
  const W = aspect > 1 ? 1200 : 960, H = Math.round(W / aspect), scale = 2400 / W;
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: scale, locale: 'ru-RU' });
  page.on('pageerror', (e) => console.error(name, e.message));
  await page.addInitScript(() => { window.RT = { shot: true }; }); // the full resolution, no saving of frames
  await mockComplex(page, { tour: true, free: true });
  await page.goto(BASE + '/tour.html');
  await page.waitForFunction(() => window.RT.cityReady, null, { timeout: 300000 });
  await page.addStyleTag({ content: 'body > :not(#view):not(script), body:before, body:after { display: none !important }' });
  await page.evaluate(HELP);
  await page.evaluate((t) => { window.RT.time(t, true); }, time);
  await page.waitForTimeout(2500); // the light comes to the hour
  await page.evaluate(code);
  await page.waitForTimeout((wait || 1) * 1000);
  const png = await page.screenshot({ type: 'png', timeout: 300000 });
  // PNG → WebP in three widths, in the browser itself (no image libraries).
  const webps = await page.evaluate(async ({ b64, sizes }) => {
    const img = new Image(); img.src = 'data:image/png;base64,' + b64; await img.decode();
    return sizes.map((w) => {
      const c = document.createElement('canvas'); c.width = w; c.height = Math.round((img.height * w) / img.width);
      const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(img, 0, 0, c.width, c.height);
      return c.toDataURL('image/webp', 0.8).split(',')[1];
    });
  }, { b64: png.toString('base64'), sizes: SIZES });
  for (let i = 0; i < SIZES.length; i++) await writeFile(OUT + 'tour-' + name + '-' + SIZES[i] + '.webp', Buffer.from(webps[i], 'base64'));
  console.log(name, Math.round((webps[1].length * 3) / 4 / 1024) + ' KB at 1600');
  await page.close();
}
await browser.close();
