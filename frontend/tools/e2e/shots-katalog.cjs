// Screenshots of the single 3D of the site for docs/screens/3d-katalog/ (PROMPT_3D_KATALOG_TOUR, PR В; not a test).
// node shots-katalog.cjs [http://localhost:5500] — needs tools/serve-web.mjs; the API is answered by the test data.
const { chromium } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const { mockComplex } = require('./tests/complex-mock');
const { mockRest } = require('./tests/tour-helpers');
const OUT = path.resolve(__dirname, '../../../docs/screens/3d-katalog'), BASE = process.argv[2] || 'http://localhost:5500';
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({ executablePath: process.env.PW_CHROMIUM_PATH || undefined, args: ['--ignore-gpu-blocklist', ...(process.env.GL_ARGS || '').split(' ').filter(Boolean)] });
  await Promise.all([[1440, 900], [375, 812]].map(async ([w, h]) => {
    const phone = w < 500, ctx = await browser.newContext({ viewport: { width: w, height: h }, locale: 'ru-RU', isMobile: phone, hasTouch: phone, serviceWorkers: 'block' }), page = await ctx.newPage();
    page.on('pageerror', (e) => console.log(w, String(e).slice(0, 200)));
    await mockRest(page); await mockComplex(page, { tour: true });
    const shot = async (name, ms = 1200) => { await page.waitForTimeout(ms); await page.screenshot({ path: path.join(OUT, name + '-' + w + '.jpg'), type: 'jpeg', quality: 80 }); };
    const stage = async (sel) => {
      await page.locator(sel).first().scrollIntoViewIfNeeded(); await page.waitForTimeout(500);
      if (phone) { const b = page.locator('.nr-3d-load').first(); await b.evaluate((x) => x.click()).catch(() => {}); }
      await page.waitForFunction(() => { const f = document.querySelector('iframe[src*="tour.html"]'); return f && f.contentWindow.RT && f.contentWindow.RT.started && f.contentWindow.RT.state; }, null, { timeout: 60000 }).catch(() => console.log(w, sel, 'no tour'));
      await page.evaluate(() => document.querySelector('iframe[src*="tour.html"]')?.scrollIntoView({ block: 'center' }));
    };
    await page.goto(BASE + '/index.html', { waitUntil: 'load' }); await shot('home-hero', 2500); await stage('#tour3d'); await shot('home-tour', 4000);
    await page.goto(BASE + '/apartments.html', { waitUntil: 'load' }); await page.waitForTimeout(1500); await stage('.nr-3d-load, .nr-3d-poster'); await shot('catalog-tour', 4000);
    await page.goto('about:blank'); await page.goto(BASE + '/apartments.html#3d', { waitUntil: 'load' }); await page.waitForTimeout(2500);
    await page.waitForFunction(() => { const f = document.querySelector('iframe[src*="tour.html"]'); return f && f.contentWindow.RT && f.contentWindow.RT.started; }, null, { timeout: 60000 }).catch(() => console.log(w, '#3d no tour')); await shot('catalog-full', 7000);
    await page.goto(BASE + '/gallery.html', { waitUntil: 'load' }); await shot('gallery', 2500);
    await page.goto(BASE + '/tour.html', { waitUntil: 'commit' }); await page.waitForFunction(() => window.RT && window.RT.cityReady, null, { timeout: 60000 });
    const run = (f) => page.evaluate(f);
    await run(() => { window.RT.select(1, 9, 1); document.getElementById('lobbyAlt').click(); }); await shot('lobby');
    await run(() => { window.RT.stand(0, -2.5, 0, 0); return window.RT.callLift(2); }); await shot('lift-open', 2200);
    await run(() => { window.RT.select(1, 9, 1); document.getElementById('goPark').click(); }); await shot('parking', 2500);
    await run(() => { window.RT.select(1, 5, 3); document.getElementById('goFlat').click(); }); await shot('flat');
    await run(() => { document.querySelector('#times [data-hour=night]').click(); }); await shot('flat-night', 2500);
    await ctx.close();
  }));
  await browser.close();
})().catch((e) => { console.error(String(e).slice(0, 600)); process.exit(1); });
