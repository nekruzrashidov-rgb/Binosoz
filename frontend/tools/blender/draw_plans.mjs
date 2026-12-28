// Architectural drawings of the apartments: one A3 sheet per unique plan and language — walls with their thickness and
// hatching, doors with their swing, windows in the wall, furniture and plumbing in lines (an example), dimension chains
// along the wall axes (mm), axes, room names and areas, the north arrow, the scale, the room schedule and the stamp.
// The stamp keeps {{apt}}, {{floor}} and {{date}}: the site and the server put the apartment's number, floor and the date in.
//   node frontend/tools/blender/draw_plans.mjs        → frontend/img/plans/<key>.<lang>.svg
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { sub, add, mul, norm, len, dot, dist, bbox, segDist, inward } from './lib/geo.mjs';
import { INK, THIN, MID, THICK, line, poly, pline, rectEl, text, sheet, northArrow, scaleBar, loadTexts, num, esc, hatch } from './lib/svg.mjs';

const root = fileURLToPath(new URL('../../../', import.meta.url));
const here = fileURLToPath(new URL('./', import.meta.url));
const T = loadTexts(root);
const data = JSON.parse(readFileSync(here + 'data/plans.json', 'utf8'));
// The entrance of a plan: its place in the wings of the first floor it stands on (estate.json; the same rule as WingMath.EntranceOf).
const estate = JSON.parse(readFileSync(here + 'data/estate.json', 'utf8'));
const manifest = JSON.parse(readFileSync(root + 'frontend/img/plans/manifest.json', 'utf8'));
function entranceOf(plan) {
  const group = (manifest.blocks[plan.block] || []).find((g) => g.slots.includes(plan.key) || (g.variants || []).some((v) => v.includes(plan.key)));
  const b = estate.blocks.find((x) => x.code === plan.block), wings = b && b.wings;
  if (!group || !wings) return null;
  const at = wings.floors.filter((q) => group.from >= q.fromFloor).sort((p, q) => q.fromFloor - p.fromFloor)[0];
  const i = at.wings.findIndex((w) => w.front.concat(w.back).includes(plan.slot));
  return i < 0 ? null : i + 1;
}
const out = root + 'frontend/img/plans/';
mkdirSync(out, { recursive: true });

const THICK_M = { outer: 0.4, party: 0.2, inner: 0.12 };
const AXES = { ru: 'АБВГДЕЖИКЛМНПРСТУФШЭЮЯ', tg: 'АБВГДЕЖИКЛМНПРСТУФШЭЮЯ', en: 'ABCDEFGHJKLMNPQRSTUVWXYZ' };
const AREA = { x0: 25, y0: 10, x1: 410, y1: 247 };
const M = { left: 30, bottom: 30, top: 19, right: 19 };

// The furniture in lines, in its own frame (metres): x along the wall, y into the room, the back at y = −d/2.
function symbol(it, k) {
  const w = it.w, d = it.d, sw = THIN / k, x0 = -w / 2, y0 = -d / 2;
  const R = (x, y, ww, hh, extra = '') => rectEl(x, y, ww, hh, `fill="#ffffff" stroke="${INK}" stroke-width="${sw}"${extra}`);
  const L = (x1, y1, x2, y2, extra = '') => line(x1, y1, x2, y2, sw, extra);
  const C = (cx, cy, r, fill = '#ffffff') => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" stroke="${INK}" stroke-width="${sw}"/>`;
  const E = (cx, cy, rx, ry) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#ffffff" stroke="${INK}" stroke-width="${sw}"/>`;
  const s = [];
  switch (it.type) {
    case 'bed': {
      s.push(R(x0, y0, w, d));
      const pw = w >= 1.3 ? (w - 0.3) / 2 : w - 0.3;
      for (let i = 0; i < (w >= 1.3 ? 2 : 1); i++) s.push(R(x0 + 0.1 + i * (pw + 0.1), y0 + 0.08, pw, 0.32, ' rx="0.05"'));
      s.push(L(x0, y0 + 0.6, -x0, y0 + 0.6), L(x0 + w * 0.55, y0 + 0.6, -x0, y0 + 1.05));
      break;
    }
    case 'nightstand': s.push(R(x0, y0, w, d), C(0, 0, 0.1)); break;
    case 'wardrobe': case 'shelves':
      s.push(R(x0, y0, w, d), L(x0 + 0.05, 0, -x0 - 0.05, 0, ` stroke-dasharray="${0.12} ${0.06}"`));
      for (let x = x0 + 0.25; x < -x0 - 0.1; x += 0.35) s.push(L(x, -0.12, x + 0.08, 0.12));
      break;
    case 'sofa':
      s.push(R(x0, y0, w, d, ' rx="0.06"'), R(x0 + 0.02, y0 + 0.02, w - 0.04, 0.2), R(x0, y0, 0.2, d), R(-x0 - 0.2, y0, 0.2, d));
      for (let i = 1; i < 3; i++) s.push(L(x0 + 0.2 + (w - 0.4) * i / 3, y0 + 0.22, x0 + 0.2 + (w - 0.4) * i / 3, -y0));
      break;
    case 'chaise': s.push(R(x0, y0, w, d, ' rx="0.06"'), R(x0 + 0.02, y0 + 0.02, w - 0.04, 0.2)); break;
    case 'desk': s.push(R(x0, y0, w, d), R(-0.21, -y0 + 0.12, 0.42, 0.42, ' rx="0.04"')); break;
    case 'coffee': s.push(R(x0, y0, w, d, ' rx="0.04"')); break;
    case 'rug': s.push(rectEl(x0, y0, w, d, `fill="none" stroke="${INK}" stroke-width="${sw * 0.7}" stroke-dasharray="${0.1} ${0.06}"`)); break;
    case 'tv': s.push(R(x0, y0, w, d), R(x0 + 0.1, -y0 - 0.06, w - 0.2, 0.04)); break;
    case 'kitchen': {
      s.push(R(x0, y0, w, d));
      (it.parts || []).forEach((p) => {
        const px = x0 + p.s;
        if (p.kind === 'fridge') s.push(R(px, y0, p.l, d), L(px, y0, px + p.l, -y0), L(px + p.l, y0, px, -y0));
        if (p.kind === 'sink') s.push(R(px + 0.06, y0 + 0.1, p.l - 0.12, d - 0.2, ' rx="0.06"'), C(px + p.l / 2, y0 + 0.18, 0.025));
        if (p.kind === 'hob') [[0.16, 0.18], [0.44, 0.18], [0.16, 0.42], [0.44, 0.42]].forEach(([dx, dy], i) => s.push(C(px + dx, y0 + dy, i % 3 ? 0.08 : 0.1)));
      });
      break;
    }
    case 'dining': {
      const cw = 0.42, per = w >= 1.1 ? 2 : 1;
      for (const sy of [-1, 1]) for (let i = 0; i < per; i++) {
        const cx = per === 2 ? (i ? 1 : -1) * w / 4 : 0, cy = sy * (d / 2 + 0.18);
        s.push(R(cx - cw / 2, cy - cw / 2, cw, cw, ' rx="0.04"'), L(cx - cw / 2, cy + sy * cw / 2, cx + cw / 2, cy + sy * cw / 2));
      }
      s.push(R(x0, y0, w, d));
      break;
    }
    case 'tub': s.push(R(x0, y0, w, d), R(x0 + 0.06, y0 + 0.06, w - 0.12, d - 0.12, ' rx="0.25"'), C(x0 + 0.25, 0, 0.03)); break;
    case 'shower': s.push(R(x0, y0, w, d), L(x0, y0, -x0, -y0), L(-x0, y0, x0, -y0), C(0, 0, 0.04)); break;
    case 'toilet': s.push(R(x0 + 0.02, y0, w - 0.04, 0.18), E(0, y0 + 0.18 + (d - 0.18) / 2, w / 2 - 0.02, (d - 0.18) / 2)); break;
    case 'sink': s.push(R(x0, y0, w, d), E(0, 0.03, w / 2 - 0.08, d / 2 - 0.08)); break;
    case 'washer': s.push(R(x0, y0, w, d), C(0, 0.02, w / 2 - 0.1)); break;
    case 'bench': s.push(R(x0, y0, w, d)); for (let x = x0 + 0.15; x < -x0; x += 0.15) s.push(L(x, y0 + 0.05, x, -y0 - 0.05)); break;
    default: s.push(R(x0, y0, w, d));
  }
  return s.join('');
}

// Points of a dimension chain: the wall ends and window edges near one side of the plan, along the chosen axis.
function chain(plan, axis, side) {
  const all = plan.outline.concat(plan.balcony ? plan.balcony.poly : []);
  const b = bbox([plan.outline]);
  const edge = side === 'min' ? (axis === 'x' ? b.y0 : b.x0) : (axis === 'x' ? b.y1 : b.x1);
  const near = (p) => Math.abs((axis === 'x' ? p.y : p.x) - edge) < 0.65;
  const v = (p) => (axis === 'x' ? p.x : p.y);
  const pts = [];
  const ext = bbox([plan.outline]);
  pts.push(axis === 'x' ? ext.x0 : ext.y0, axis === 'x' ? ext.x1 : ext.y1);
  const axesAt = [];
  plan.walls.forEach((w) => {
    const dir = norm(sub(w.b, w.a));
    const across = axis === 'x' ? Math.abs(dir.x) < 0.2 : Math.abs(dir.y) < 0.2; // a wall across the chain
    [w.a, w.b].forEach((p) => { if (near(p) && across) { pts.push(v(p)); axesAt.push(v(p)); } });
  });
  plan.windows.forEach((w) => { if (near(w.a) && near(w.b)) pts.push(v(w.a), v(w.b)); });
  const uniq = (list) => list.sort((p, q) => p - q).filter((x, i, a) => i === 0 || x - a[i - 1] > 0.06);
  void all;
  return { pts: uniq(pts), axes: uniq(axesAt.concat([axis === 'x' ? ext.x0 : ext.y0, axis === 'x' ? ext.x1 : ext.y1])) };
}

function drawChain(s, pts, horizontal, at, tickLen, small) {
  // pts in sheet mm along the axis; at — the chain line's position across.
  const a = pts[0], b = pts[pts.length - 1];
  if (horizontal) s.push(line(a - 2, at, b + 2, at, THIN)); else s.push(line(at, a - 2, at, b + 2, THIN));
  pts.forEach((p) => {
    if (horizontal) s.push(line(p - 0.9, at + 0.9, p + 0.9, at - 0.9, MID), line(p, at - tickLen, p, at + 1.5, THIN));
    else s.push(line(at - 0.9, p + 0.9, at + 0.9, p - 0.9, MID), line(at - tickLen, p, at + 1.5, p, THIN));
  });
  for (let i = 1; i < pts.length; i++) {
    const mm = Math.round((pts[i] - pts[i - 1]) * small / 10) * 10; // sheet mm → plan mm, by 10 mm
    if (pts[i] - pts[i - 1] < 3.2) continue;
    const m = (pts[i] + pts[i - 1]) / 2;
    s.push(horizontal ? text(m, at - 1, String(mm), { size: 2.2, anchor: 'middle' }) : text(at - 1, m, String(mm), { size: 2.2, anchor: 'middle', rotate: -90 }));
  }
}

function drawPlan(plan, lang) {
  const t = (k, v) => T(lang, k, v);
  const fit = (scale) => plan.size.w * 1000 / scale + M.left + M.right <= AREA.x1 - AREA.x0 && plan.size.h * 1000 / scale + M.top + M.bottom <= AREA.y1 - AREA.y0;
  const scale = fit(100) ? 100 : 200, k = 1000 / scale;
  const W = plan.size.w * k, H = plan.size.h * k;
  const ox = AREA.x0 + M.left + (AREA.x1 - AREA.x0 - M.left - M.right - W) / 2, oy = AREA.y0 + M.top + (AREA.y1 - AREA.y0 - M.top - M.bottom - H) / 2;
  const X = (p) => ({ x: ox + p.x * k, y: oy + p.y * k });
  const s = [];

  // Balcony / terrace: a thin outline and a light hatching of its floor.
  if (plan.balcony) s.push(poly(plan.balcony.poly.map(X), `fill="#f2f2f2" stroke="${INK}" stroke-width="${MID}"`));

  // Walls: the strokes of all wall rectangles first, then their fills over them, so joints merge into one outline.
  const rects = plan.walls.map((w) => {
    const T0 = THICK_M[w.kind], u = norm(sub(w.b, w.a)), nn = { x: -u.y, y: u.x };
    const junction = (p) => plan.walls.some((o) => o !== w && segDist(p, o.a, o.b) < 0.01);
    const ea = junction(w.a) ? T0 / 2 : 0, eb = junction(w.b) ? T0 / 2 : 0;
    const a = sub(w.a, mul(u, ea)), b = add(w.b, mul(u, eb));
    return { kind: w.kind, pts: [add(a, mul(nn, T0 / 2)), add(b, mul(nn, T0 / 2)), sub(b, mul(nn, T0 / 2)), sub(a, mul(nn, T0 / 2))].map(X) };
  });
  rects.forEach((r) => s.push(poly(r.pts, `fill="none" stroke="${INK}" stroke-width="${THICK}" stroke-linejoin="miter"`)));
  rects.filter((r) => r.kind === 'inner').forEach((r) => s.push(poly(r.pts, 'fill="#ffffff" stroke="none"')));
  rects.filter((r) => r.kind !== 'inner').forEach((r) => s.push(poly(r.pts, 'fill="#ffffff" stroke="none"'), hatch([r.pts])));

  // Windows: the opening is cleared, the two faces of the wall and the double line of the glass.
  plan.windows.forEach((w) => {
    const wall = plan.walls.find((x) => segDist(w.a, x.a, x.b) < 0.01 && segDist(w.b, x.a, x.b) < 0.01);
    const T0 = THICK_M[wall ? wall.kind : 'outer'], u = norm(sub(w.b, w.a)), nn = { x: -u.y, y: u.x };
    const at = (p, off) => X(add(p, mul(nn, off)));
    s.push(poly([at(w.a, T0 / 2), at(w.b, T0 / 2), at(w.b, -T0 / 2), at(w.a, -T0 / 2)], `fill="#ffffff" stroke="${INK}" stroke-width="${THIN}"`));
    [-0.035, 0.035].forEach((o) => { const p = at(w.a, o), q = at(w.b, o); s.push(line(p.x, p.y, q.x, q.y, THIN)); });
    if (w.door) { const p = at(w.a, -T0 / 2), q = X(add(add(w.a, mul(u, 0.04)), mul(inward(plan.rooms[w.room].poly, w.a, w.b), 0.7))); s.push(line(p.x, p.y, q.x, q.y, THIN)); }
  });

  // Doors: the leaf and its swing (a quarter of a circle) into the room it opens to; an open passage has neither.
  plan.doors.forEach((d) => {
    if (d.open) return;
    const width = dist(d.a, d.b), room = plan.rooms[d.into];
    const nIn = inward(room.poly, d.a, d.b);
    const hinge = d.a, leaf = add(hinge, mul(nIn, width));
    const H0 = X(hinge), L0 = X(leaf), B0 = X(d.b);
    const cr = (L0.x - H0.x) * (B0.y - H0.y) - (L0.y - H0.y) * (B0.x - H0.x);
    s.push(line(H0.x, H0.y, L0.x, L0.y, d.entrance ? THICK : MID));
    s.push(`<path d="M ${L0.x.toFixed(2)} ${L0.y.toFixed(2)} A ${(width * k).toFixed(2)} ${(width * k).toFixed(2)} 0 0 ${cr > 0 ? 1 : 0} ${B0.x.toFixed(2)} ${B0.y.toFixed(2)}" fill="none" stroke="${INK}" stroke-width="${THIN}" stroke-dasharray="1 0.6"/>`);
  });

  // The ventilation ducts and risers: a box with a cross, at the same place through the typical floors.
  (plan.shafts || []).forEach((q) => { const [a, b, c, d] = q.poly.map(X); s.push(poly([a, b, c, d], `fill="#ffffff" stroke="${INK}" stroke-width="${MID}"`), line(a.x, a.y, c.x, c.y, THIN), line(b.x, b.y, d.x, d.y, THIN)); });

  // Furniture (an example).
  plan.furniture.forEach((it) => {
    const c = X(it.c);
    s.push(`<g transform="translate(${c.x.toFixed(2)} ${c.y.toFixed(2)}) rotate(${(it.a * 180 / Math.PI).toFixed(2)}) scale(${k})">${symbol(it, k)}</g>`);
  });

  // Room names and areas.
  // The names' white backs first, so that none covers the name next to it; a long name in a narrow room is set smaller.
  const nameSize = (r) => { const b = bbox([r.poly]), name = t('plans.room.' + r.key); return Math.max(1.3, Math.min(r.area < 4 ? 1.9 : 2.4, ((b.x1 - b.x0) * k - 1.6) / (name.length * 0.56))); };
  plan.rooms.forEach((r) => {
    const p = X(r.label), small = r.area < 4;
    const bb = bbox([r.poly]), half = Math.min(9, (bb.x1 - bb.x0) * k / 2 - 0.8);
    s.push(rectEl(p.x - half, p.y - (small ? 3.3 : 4.1), half * 2, small ? 6.2 : 7.6, 'fill="#ffffff" fill-opacity="0.85" stroke="none"'));
  });
  plan.rooms.forEach((r) => {
    const p = X(r.label), small = r.area < 4;
    s.push(text(p.x, p.y - (small ? 0.4 : 0.6), t('plans.room.' + r.key), { size: nameSize(r).toFixed(2), anchor: 'middle' }));
    s.push(text(p.x, p.y + (small ? 2.2 : 2.9), num(lang, r.area, 2), { size: small ? 2.1 : 2.8, anchor: 'middle', weight: 700 }));
  });
  if (plan.balcony) {
    const bb = bbox([plan.balcony.poly]), p = X({ x: (bb.x0 + bb.x1) / 2, y: (bb.y0 + bb.y1) / 2 });
    s.push(text(p.x, p.y + 1, t('plans.room.' + (plan.balcony.kind === 'terrace' ? 'terrace' : plan.balcony.kind === 'loggia' ? 'loggia' : 'balcony')), { size: 2.2, anchor: 'middle' }));
  }

  // Dimension chains (wall axes and windows, then overall), the axes with their marks.
  const fb = bbox([plan.outline.concat(plan.balcony ? plan.balcony.poly : [])].map((ps) => ps.map(X)));
  const letters = AXES[lang];
  const bottom = chain(plan, 'x', 'max'), top = chain(plan, 'x', 'min'), left = chain(plan, 'y', 'min'), right = chain(plan, 'y', 'max');
  const sx = (list) => list.map((v) => ox + v * k), sy = (list) => list.map((v) => oy + v * k);
  drawChain(s, sx(bottom.pts), true, fb.y1 + 8, 8, scale);
  drawChain(s, sx([bottom.pts[0], bottom.pts[bottom.pts.length - 1]]), true, fb.y1 + 15, 2, scale);
  drawChain(s, sx(top.pts), true, fb.y0 - 8, 2, scale);
  drawChain(s, sy(left.pts), false, fb.x0 - 8, 8, scale);
  drawChain(s, sy([left.pts[0], left.pts[left.pts.length - 1]]), false, fb.x0 - 15, 2, scale);
  drawChain(s, sy(right.pts), false, fb.x1 + 8, 2, scale);
  sx(bottom.axes).forEach((x, i) => { s.push(line(x, fb.y1 + 16, x, fb.y1 + 22, THIN, ' stroke-dasharray="3 1 0.5 1"'), `<circle cx="${x.toFixed(2)}" cy="${(fb.y1 + 25).toFixed(2)}" r="3" fill="#ffffff" stroke="${INK}" stroke-width="${THIN}"/>`, text(x, fb.y1 + 26, String(i + 1), { size: 2.6, anchor: 'middle' })); });
  sy(left.axes).forEach((y, i) => { s.push(line(fb.x0 - 16, y, fb.x0 - 22, y, THIN, ' stroke-dasharray="3 1 0.5 1"'), `<circle cx="${(fb.x0 - 25).toFixed(2)}" cy="${y.toFixed(2)}" r="3" fill="#ffffff" stroke="${INK}" stroke-width="${THIN}"/>`, text(fb.x0 - 25, y + 1, letters[i] || '?', { size: 2.6, anchor: 'middle' })); });

  // North, scale, the room schedule and the notes.
  s.push(northArrow(AREA.x1 - 12, AREA.y0 + 12, plan.north, t('draw.north'), plan.north.fromApi ? '' : t('draw.northPlan')));
  s.push(scaleBar(AREA.x0 + 2, AREA.y0 + 6, scale, scale === 100 ? 5 : 10, t('draw.scale') + ' 1:' + scale, lang === 'en' ? 'm' : 'м'));
  s.push(schedule(plan, lang));

  const rooms = plan.rooms.length;
  const kind = plan.kind === 'Penthouse' ? t('kind.penthouseOne') : t('layouts.type' + Math.min(4, plan.roomCount));
  void rooms;
  return sheet(s.join('\n'), {
    brand: data.name || 'Rich Tower',
    title: t('draw.sheetFlat') + ' · ' + kind,
    line: `${t('draw.block')} ${plan.block} · ${entranceOf(plan) ? t('unit.entrance') + ' ' + entranceOf(plan) + ' · ' : ''}${t('draw.floor')} {{floor}} · ${t('draw.apt')} {{apt}}`,
    concept: t('draw.concept'),
    area: num(lang, plan.area, 1) + ' ' + t('draw.m2'),
    scale: '1:' + scale, sheet: '1', date: '{{date}}',
  }, { area: t('draw.area'), scale: t('draw.scale'), sheet: t('draw.sheet'), date: t('draw.date') });
}

// The room schedule (bottom left): №, room, m²; two columns when the rooms are many; the total from the API.
function schedule(plan, lang) {
  const t = (k) => T(lang, k);
  const rows = plan.rooms.map((r, i) => [String(i + 1), t('plans.room.' + r.key), num(lang, r.area, 2)]);
  const x = 25, y = 251, cols = rows.length > 5 ? 2 : 1, per = Math.ceil(rows.length / cols), cw = 98;
  const rh = Math.min(4.2, 21.5 / (per + 1)); // the total and the note stay inside the frame of the sheet
  const s = [text(x, y + 2.6, t('draw.expl'), { size: 2.8, weight: 700 })];
  for (let c = 0; c < cols; c++) {
    const cx = x + c * (cw + 4), part = rows.slice(c * per, (c + 1) * per);
    s.push(rectEl(cx, y + 4, cw, rh * (part.length + 1), `fill="none" stroke="${INK}" stroke-width="${MID}"`));
    s.push(line(cx, y + 4 + rh, cx + cw, y + 4 + rh, MID), line(cx + 8, y + 4, cx + 8, y + 4 + rh * (part.length + 1), THIN), line(cx + 78, y + 4, cx + 78, y + 4 + rh * (part.length + 1), THIN));
    s.push(text(cx + 4, y + 2.9 + rh, '№', { size: 2.2, anchor: 'middle' }), text(cx + 10, y + 2.9 + rh, t('draw.room'), { size: 2.2 }), text(cx + 96, y + 2.9 + rh, t('draw.m2'), { size: 2.2, anchor: 'end' }));
    part.forEach((r, i) => {
      const ry = y + 4 + rh * (i + 2) - 1.1;
      if (i) s.push(line(cx, ry - rh + 1.1, cx + cw, ry - rh + 1.1, 0.1));
      s.push(text(cx + 4, ry, r[0], { size: 2.2, anchor: 'middle' }), text(cx + 10, ry, r[1], { size: 2.2 }), text(cx + 96, ry, r[2], { size: 2.2, anchor: 'end' }));
    });
  }
  const ty = y + 4 + rh * (per + 1) + 4;
  s.push(text(x, ty, `${t('draw.total')}: ${num(lang, plan.area, 1)} ${t('draw.m2')}` + (plan.terraceArea ? ` · ${t('draw.terrace')}: ${num(lang, plan.terraceArea, 1)} ${t('draw.m2')}` + (plan.terraceUnplaced ? ', ' + t('draw.terraceWhere') : '') : ''), { size: 2.6, weight: 700 }));
  s.push(text(x, ty + 4, t('draw.note') + (plan.balcony && plan.balcony.kind === 'balcony' ? ' ' + T(lang, 'draw.balconyNote', { n: String(plan.balcony.floor) }) : ''), { size: 2.1 }));
  return s.join('');
}

let files = 0;
for (const plan of data.plans) for (const lang of ['ru', 'tg', 'en']) { writeFileSync(out + plan.key + '.' + lang + '.svg', drawPlan(plan, lang) + '\n'); files++; }
console.log('чертежей квартир:', files);
void esc; void pline; void dot; void len;
