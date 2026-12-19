// Screenshots of the living city for docs/screens/rich-tower-zinda/ (PROMPT_3D_ZINDA, PR Б; not a test). BASE — the local API with tour data.
const { chromium } = require('@playwright/test');
const path = require('path');
const OUT = path.resolve(__dirname, '../../../docs/screens/rich-tower-zinda'), BASE = process.env.BASE || 'http://localhost:5210';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.PW_CHROMIUM_PATH || undefined });
  await Promise.all([[1440, 900], [375, 812]].map(async ([w, h]) => {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, locale: 'ru-RU', isMobile: w < 500, hasTouch: w < 500 }), page = await ctx.newPage();
    await page.goto(BASE + '/tour.html'); for (let i = 0; i < 120 && !(await page.evaluate(() => !!(window.RT && RT.cityReady))); i++) await sleep(500); // not waitForFunction: the site's CSP forbids its eval
    const look = async (name, hour, pos, at) => { await page.evaluate(([hr, p, a]) => { document.querySelector('#times [data-hour=' + hr + ']').click(); RT.env.controls.minDistance = 1; RT.env.camera.position.set(...p); RT.env.controls.target.set(...a); }, [hour, pos, at]); await sleep(name === 'bus-stop' ? 900 : 3500); await page.screenshot({ path: path.join(OUT, name + '-' + w + '.jpg'), type: 'jpeg', quality: 82 }); };
    await look('yard-football', 'day', [-41, 9, -12], [-41, 0, -30]); await look('yard-playground', 'day', [52, 7, -15], [40, 0.5, -31]);
    await page.evaluate(() => { for (let i = 0; i < 4000; i++) { RT.city.frame(0.05); if (RT.city.traffic.lights.cars === 'red' && RT.city.traffic.cars.some((c) => c.loop === 1 && c.v < 0.1 && Math.abs(c.obj.position.x + 7) < 4 && c.obj.position.z > 0)) break; } });
    await look('street-cars', 'day', [5, 3.4, 64], [-7, 0.8, 50]);
    await page.evaluate(() => { const t = RT.city.traffic, w = RT.city.people(); for (let i = 0; i < 20000; i++) { RT.city.frame(0.05); const c = t.atStop(); if (c && c.length > 8 && c.stand > 4.5 && w.list.some((p) => p.phase === 'on' || p.phase === 'off')) break; } });
    await look('bus-stop', 'day', [19.5, 3.2, 41.2], [28, 1.2, 46.5]); await look('parking-ramp', 'day', [-46, 5, 56], [-39, -1, 38]); await look('night-street', 'night', [12, 7, 62], [-4, 1, 42]);
    await page.evaluate(() => { document.querySelector('#times [data-hour=day]').click(); document.getElementById('goWalk').click(); }); await sleep(2500); await page.screenshot({ path: path.join(OUT, 'walk-' + w + '.jpg'), type: 'jpeg', quality: 82 });
    await page.evaluate(() => { RT.city.walk.stop(); RT.select(0, 9, 1); document.getElementById('goFlat').click(); }); await sleep(2500); await page.screenshot({ path: path.join(OUT, 'flat-living-' + w + '.jpg'), type: 'jpeg', quality: 82 });
    await page.evaluate(() => document.querySelector('#roomNav button').click()); await sleep(1500); await page.screenshot({ path: path.join(OUT, 'flat-plan-' + w + '.jpg'), type: 'jpeg', quality: 82 });
  }));
  await browser.close(); console.log('saved');
})().catch((e) => { console.error(String(e).slice(0, 400)); process.exit(1); });
