// Every drawing (img/estate, img/plans; ru, tg, en): no label lies on another one or leaves the sheet, and every letter,
// the Tajik ӣ ӯ ҳ қ ҷ ғ too, is in the site's font (PROMPT_RICH_TOWER_MAKSIMUM §3).
const { test, expect } = require('@playwright/test');
const { readdirSync, readFileSync } = require('node:fs');
const { join } = require('node:path');

const IMG = join(__dirname, '..', '..', '..', 'img');

// Pairs of labels whose boxes meet by more than 0.25 mm both ways (a halo is the same label drawn twice).
function overlaps(svgs) {
  const box = document.createElement('div');
  box.style.cssText = 'position:fixed;left:0;top:0;width:1680px;height:1188px;z-index:9999;background:#fff';
  document.body.appendChild(box);
  const out = [];
  svgs.forEach(({ name, svg }) => {
    box.innerHTML = svg.replace('{{apt}}', '178').replace('{{floor}}', '17').replace('{{date}}', '26.12.2026');
    const el = box.querySelector('svg');
    el.setAttribute('width', '1680'); el.setAttribute('height', '1188');
    const r0 = el.getBoundingClientRect(), k = 420 / r0.width;
    const labels = [...el.querySelectorAll('text')].filter((t) => t.getAttribute('fill') !== '#ffffff' && t.textContent.trim()).map((t) => {
      const r = t.getBoundingClientRect(), size = parseFloat(t.getAttribute('font-size'));
      // the line box is taller than the letters: cut it to the letters (about the cap height)
      const turned = r.height > r.width && t.hasAttribute('transform'), thick = turned ? r.width * k : r.height * k, cut = Math.max(0, (thick - size * 0.8) / 2);
      const b = { x0: (r.left - r0.left) * k, x1: (r.right - r0.left) * k, y0: (r.top - r0.top) * k, y1: (r.bottom - r0.top) * k, s: t.textContent };
      if (turned) { b.x0 += cut; b.x1 -= cut; } else { b.y0 += cut; b.y1 -= cut; }
      return b;
    });
    labels.forEach((a, i) => {
      if (a.x0 < 19 || a.y0 < 4 || a.x1 > 416 || a.y1 > 293) out.push(`${name}: «${a.s}» leaves the frame`);
      labels.slice(i + 1).forEach((b) => {
        const w = Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0), h = Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0);
        if (w > 0.25 && h > 0.25) out.push(`${name}: «${a.s}» × «${b.s}» (${w.toFixed(1)}×${h.toFixed(1)} mm at ${a.x0.toFixed(0)},${a.y0.toFixed(0)})`);
      });
    });
  });
  box.remove();
  return out;
}

for (const dir of ['estate', 'plans']) {
  test(`no label of a drawing lies on another: ${dir}`, async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop', 'the sheets are files: one browser is enough');
    test.setTimeout(120_000);
    await page.goto('/about');
    await page.evaluate(() => Promise.all(['400', '700'].map((w) => document.fonts.load(w + ' 16px Onest', 'Аӣӯҳқҷғ m²'))));
    const files = readdirSync(join(IMG, dir)).filter((f) => f.endsWith('.svg'));
    expect(files.length).toBeGreaterThan(60);
    // the check itself sees a collision and a label outside the frame
    const bad = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 297"><text x="100" y="100" font-size="3">Кухня</text><text x="102" y="101" font-size="3">12,40</text><text x="412" y="50" font-size="3">за рамкой</text></svg>';
    expect(await page.evaluate(overlaps, [{ name: 'bad', svg: bad }])).toHaveLength(2);
    const found = [];
    for (let i = 0; i < files.length; i += 30)
      found.push(...await page.evaluate(overlaps, files.slice(i, i + 30).map((f) => ({ name: f, svg: readFileSync(join(IMG, dir, f), 'utf8') }))));
    expect(found).toEqual([]);
  });
}
