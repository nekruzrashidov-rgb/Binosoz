// Screenshots of the drawings and renders for docs/screens/blender/ (PROMPT_3D_BLENDER_FULL, stage 1; not a test).
// node shots-blender.cjs [http://localhost:5500] — needs tools/serve-web.mjs; the API is answered by the test data.
// «before» — the card as it was (the drawings' manifest is not served: the live 2D plan), «after» — with the drawings.
const { chromium } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const { mockComplex } = require('./tests/complex-mock');
const OUT = path.resolve(__dirname, '../../../docs/screens/blender'), BASE = process.argv[2] || 'http://localhost:5500';
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({ executablePath: process.env.PW_CHROMIUM_PATH || undefined });
  for (const [w, h] of [[1440, 900], [375, 812]]) {
    for (const lang of ['ru', 'tg']) {
      const phone = w < 500;
      const ctx = await browser.newContext({ viewport: { width: w, height: h }, locale: 'ru-RU', isMobile: phone, hasTouch: phone, serviceWorkers: 'block' });
      await ctx.addInitScript((l) => { try { localStorage.setItem('sitora.lang', l); } catch (e) { /* */ } }, lang);
      const page = await ctx.newPage();
      await mockComplex(page);
      const shot = async (name, el) => {
        await page.waitForTimeout(1200);
        const file = path.join(OUT, `${name}-${lang}-${w}.jpg`);
        if (el) await el.screenshot({ path: file, type: 'jpeg', quality: 80 });
        else await page.screenshot({ path: file, type: 'jpeg', quality: 80 });
      };
      const card = async () => {
        await page.goto(BASE + '/apartments.html', { waitUntil: 'load' });
        await page.locator('.nr-unit, .nr-unit-card').first().click();
        const d = page.locator('.nr-detail').first();
        await d.scrollIntoViewIfNeeded();
        return d;
      };
      if (lang === 'ru') {
        await page.route('**/img/plans/manifest.json', (r) => r.fulfill({ status: 404, body: '' }));
        await shot('card-before', await card());
        await page.unroute('**/img/plans/manifest.json');
      }
      const d = await card();
      await page.locator('.nr-planview img').first().waitFor();
      await shot('card-plan-after', d);
      await page.locator('.nr-planview [data-tab="draw"]').first().click();
      await page.locator('.nr-planview .nr-sheet svg').first().waitFor();
      await shot('card-drawing-after', d);
      await page.goto(BASE + '/gallery.html', { waitUntil: 'load' });
      await page.locator('.nr-pills button').nth(1).click();
      await shot('gallery-house');
      await page.locator('.nr-pills button').nth(3).click();
      await shot('gallery-drawings');
      await page.goto(BASE + '/about.html', { waitUntil: 'load' });
      const g = page.locator('#genplan');
      await g.waitFor();
      await g.scrollIntoViewIfNeeded();
      await shot('about-genplan', g);
      await ctx.close();
    }
  }
  await browser.close();
})().catch((e) => { console.error(String(e).slice(0, 600)); process.exit(1); });
