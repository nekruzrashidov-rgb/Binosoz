// SVG primitives for the drawings: a sheet is millimetres of paper (A3 landscape, 420 × 297), the frame and the stamp
// (main inscription) as in a CAD drawing. Only presentation attributes (no CSS): the server draws the same file into a PDF
// (QuestPDF / Skia SVG), which reads attributes, not style sheets.
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

export const INK = '#111111', THIN = 0.18, MID = 0.35, THICK = 0.6;
export const FONT = 'Onest, Arial, Helvetica, sans-serif';

export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const n = (v) => (Math.round(v * 100) / 100).toString();

// The site's texts (js/i18n/*.js): the drawings speak the same words as the site.
export function loadTexts(root) {
  const out = {};
  for (const lang of ['ru', 'tg', 'en']) {
    const ctx = { window: {} };
    vm.createContext(ctx);
    vm.runInContext(readFileSync(root + 'frontend/js/i18n/' + lang + '.js', 'utf8'), ctx);
    out[lang] = ctx.window.S.I18N[lang];
  }
  return (lang, key, vars) => {
    let s = out[lang][key] != null ? out[lang][key] : out.ru[key];
    if (s == null) throw new Error('no text ' + key);
    Object.entries(vars || {}).forEach(([k, v]) => { s = s.split('{' + k + '}').join(v); });
    return s;
  };
}
export const num = (lang, v, digits = 1) => { const s = (+v).toFixed(digits); return lang === 'en' ? s : s.replace('.', ','); };

export const line = (x1, y1, x2, y2, w = THIN, extra = '') => `<line x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}" stroke="${INK}" stroke-width="${w}"${extra}/>`;
export const poly = (pts, attrs) => `<polygon points="${pts.map((p) => n(p.x) + ',' + n(p.y)).join(' ')}" ${attrs}/>`;
export const pline = (pts, attrs) => `<polyline points="${pts.map((p) => n(p.x) + ',' + n(p.y)).join(' ')}" fill="none" ${attrs}/>`;
export const rectEl = (x, y, w, h, attrs) => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" ${attrs}/>`;
export function text(x, y, s, o = {}) {
  const size = o.size || 2.5, anchor = o.anchor || 'start', weight = o.weight || 400, fill = o.fill || INK;
  const tr = o.rotate ? ` transform="rotate(${n(o.rotate)} ${n(x)} ${n(y)})"` : '';
  // A halo: the same text first as a white outline, so lines under a label do not run through its letters and nothing
  // else is erased (works in browsers and in the PDF's SVG renderer, unlike paint-order).
  const halo = o.halo ? `<text x="${n(x)}" y="${n(y)}" font-family="${FONT}" font-size="${size}" font-weight="${weight}" text-anchor="${anchor}" fill="#ffffff" stroke="#ffffff" stroke-width="${n(size * 0.32)}" stroke-linejoin="round"${tr}>${esc(s)}</text>` : '';
  return halo + `<text x="${n(x)}" y="${n(y)}" font-family="${FONT}" font-size="${size}" font-weight="${weight}" text-anchor="${anchor}" fill="${fill}"${tr}>${esc(s)}</text>`;
}
// Hatching as plain lines (no <pattern>: a PDF renderer may turn a pattern into a picture). polys — rings in sheet mm,
// filled even-odd (a ring with a hole is two rings); one global phase, so the hatching of touching walls lines up.
export function hatch(polys, spacing = 1.0, w = 0.13) {
  const pts = polys.flat(), f = (p, c) => p.x - p.y - c;
  const lo = Math.min(...pts.map((p) => p.x - p.y)), hi = Math.max(...pts.map((p) => p.x - p.y));
  const step = spacing * Math.SQRT2, d = [];
  for (let c = Math.ceil(lo / step) * step; c <= hi; c += step) {
    const xs = [];
    polys.forEach((ring) => ring.forEach((p, i) => {
      const q = ring[(i + 1) % ring.length], fp = f(p, c), fq = f(q, c);
      if ((fp > 0) !== (fq > 0)) xs.push(p.x + (q.x - p.x) * fp / (fp - fq));
    }));
    xs.sort((a, b) => a - b);
    for (let i = 0; i + 1 < xs.length; i += 2) d.push(`M${n(xs[i])} ${n(xs[i] - c)}L${n(xs[i + 1])} ${n(xs[i + 1] - c)}`);
  }
  return d.length ? `<path d="${d.join('')}" fill="none" stroke="${INK}" stroke-width="${w}"/>` : '';
}
export const HATCH = `<pattern id="hatch" width="1" height="1" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="1" height="1" fill="#ffffff"/><line x1="0" y1="0" x2="0" y2="1" stroke="${INK}" stroke-width="0.14"/></pattern>`;

// The sheet: white paper, the frame (20 mm on the left for binding, 5 mm elsewhere) and the stamp at the bottom right.
// stamp: { title, line, concept, area, scale, sheet, date } — strings, already in the sheet's language.
export function sheet(body, stamp, labels) {
  const X = 230, Y = 252, W = 185, H = 40;
  const s = [];
  s.push(`<svg xmlns="http://www.w3.org/2000/svg" width="420mm" height="297mm" viewBox="0 0 420 297">`);
  s.push(`<defs>${HATCH}</defs>`);
  s.push(rectEl(0, 0, 420, 297, 'fill="#ffffff"'));
  s.push(rectEl(20, 5, 395, 287, `fill="none" stroke="${INK}" stroke-width="${THICK}"`));
  s.push(body);
  s.push(rectEl(X, Y, W, H, `fill="#ffffff" stroke="${INK}" stroke-width="${THICK}"`));
  [10, 20, 30].forEach((d) => s.push(line(X, Y + d, X + W, Y + d, d === 10 || d === 30 ? MID : THIN)));
  s.push(line(X + 120, Y, X + 120, Y + H, MID));
  s.push(text(X + 3, Y + 7.2, stamp.brand, { size: 5, weight: 700 }));
  s.push(text(X + 3, Y + 16.6, stamp.title, { size: 3.5, weight: 600 }));
  s.push(text(X + 3, Y + 26.6, stamp.line, { size: 3.2 }));
  s.push(text(X + 3, Y + 36.4, stamp.concept, { size: 3.2, weight: 700 }));
  const r = (i, k, v) => [text(X + 123, Y + 6.6 + 10 * i, k, { size: 2.2 }), text(X + 182, Y + 6.6 + 10 * i, v, { size: 3, anchor: 'end', weight: 600 })];
  s.push(...r(0, labels.area, stamp.area), ...r(1, labels.scale, stamp.scale), ...r(2, labels.sheet, stamp.sheet), ...r(3, labels.date, stamp.date));
  s.push('</svg>');
  return s.join('\n');
}

// A north arrow at (x, y): a circle and an arrow towards the north (a unit vector on the sheet).
export function northArrow(x, y, v, letter, note) {
  const r = 7, a = Math.atan2(v.y, v.x);
  const tip = { x: x + Math.cos(a) * r, y: y + Math.sin(a) * r }, back = { x: x - Math.cos(a) * r * 0.6, y: y - Math.sin(a) * r * 0.6 };
  const side = (k) => ({ x: back.x + Math.cos(a + Math.PI / 2) * 2.6 * k, y: back.y + Math.sin(a + Math.PI / 2) * 2.6 * k });
  const lt = { x: x + Math.cos(a) * (r + 4), y: y + Math.sin(a) * (r + 4) + 1.2 };
  return [
    `<circle cx="${n(x)}" cy="${n(y)}" r="${r}" fill="none" stroke="${INK}" stroke-width="${THIN}"/>`,
    poly([tip, side(1), { x: x - Math.cos(a) * r * 0.25, y: y - Math.sin(a) * r * 0.25 }, side(-1)], `fill="${INK}" stroke="${INK}" stroke-width="${THIN}"`),
    text(lt.x, lt.y, letter, { size: 3.5, weight: 700, anchor: 'middle' }),
    note ? text(x, y + r + 10, note, { size: 1.8, anchor: 'middle' }) : '',
  ].join('');
}

// A scale bar: «М 1:100» and 0–5 m in black and white.
export function scaleBar(x, y, scale, metres, label, unit = 'м') {
  const k = 1000 / scale, s = [text(x, y - 2, label, { size: 2.5, weight: 600 })];
  for (let i = 0; i < metres; i++) s.push(rectEl(x + i * k, y, k, 1.2, `fill="${i % 2 ? '#ffffff' : INK}" stroke="${INK}" stroke-width="${THIN}"`));
  s.push(text(x, y + 4.2, '0', { size: 2, anchor: 'middle' }), text(x + metres * k, y + 4.2, metres + ' ' + unit, { size: 2, anchor: 'middle' }));
  return s.join('');
}
