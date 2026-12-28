// Drawings of the whole complex (A3 landscape, one file per sheet and language):
//   genplan — the site: the blocks in their places, the yard, the football pitch, the playground, the parking ramp, north;
//   floor-<block>-<typ|top> — the floor of a block: every apartment with its number, rooms and area, the corridor, the lifts
//     and the stairs (the apartments' rooms come from the same plans as the apartment sheets);
//   entrance-<block>-<1|2> — the core of a wing, 1:50: the rooms, the doors, the way out with its length;
//   facades-<block>, facades-<block>-side — the long facades and the ends of a block, the wave of every floor its own mould;
//   section-<block> — 1–1 along the block through the lifts of both entrances, 2–2 across an entrance: the gallery, the stairs,
//     the hall, the lifts; the underground parking (1:400).
// Storey height is not in the data: 3.0 m, marked as an estimate («Отметки — оценка»).
//   node frontend/tools/blender/draw_house.mjs   → frontend/img/estate/<sheet>.<lang>.svg
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { P, sub, add, mul, norm, dot, dist, rot, bbox, edges, contains, overlap, area } from './lib/geo.mjs';
import { INK, THIN, MID, THICK, line, poly, pline, rectEl, text, sheet, northArrow, scaleBar, loadTexts, num, hatch } from './lib/svg.mjs';

const root = fileURLToPath(new URL('../../../', import.meta.url));
const here = fileURLToPath(new URL('./', import.meta.url));
const T = loadTexts(root);
const data = JSON.parse(readFileSync(here + 'data/plans.json', 'utf8'));
const out = root + 'frontend/img/estate/';
mkdirSync(out, { recursive: true });
const S = (() => { const ctx = { window: {} }; vm.createContext(ctx); vm.runInContext(readFileSync(root + 'frontend/js/geometriya-blok-script.js', 'utf8'), ctx); return ctx.window.S; })();

export const STOREY = 3.0, PARKING_LEVELS = 2;
const AREA = { x0: 25, y0: 12, x1: 410, y1: 247 };
const plans = Object.fromEntries(data.plans.map((p) => [p.key, p]));
// From an apartment sheet's coordinates back to the floor of the block (export_data.mjs, planRecord).
export const toFloor = (plan, p, u) => { const f = Object.assign({}, plan.tf, u && u.tf); const q = rot({ x: p.x + f.x0, y: p.y + f.y0 }, -f.theta); return rot({ x: q.x + f.tx, y: q.y + f.ty }, f.ang); };
const estate = JSON.parse(readFileSync(here + 'data/estate.json', 'utf8'));
const geoOf = (code) => { const b = estate.blocks.find((x) => x.code === code); return { footprint: b.footprint, setbacks: b.setbacks, floors: b.floorsCount, floorsCount: b.floorsCount, wings: b.wings || null }; };
const blocks = data.site.blocks;
const floorsOf = (code) => data.floors.filter((f) => f.block === code);
const typical = (code) => floorsOf(code).find((f) => !f.top);
const topFloor = (code) => floorsOf(code).find((f) => f.top);
const ringPath = (pts, X) => 'M ' + pts.map((p) => { const q = X(p); return q.x.toFixed(2) + ' ' + q.y.toFixed(2); }).join(' L ') + ' Z';
const centroid = (pts) => { const b = bbox([pts]); return { x: (b.x0 + b.x1) / 2, y: (b.y0 + b.y1) / 2 }; };
const nums = (list) => (list.length > 1 ? `№ ${list[0]}…${list[list.length - 1]}` : `№ ${list[0]}`);

function labelsOf(t) { return { area: t('draw.area'), scale: t('draw.scale'), sheet: t('draw.sheet'), date: t('draw.date') }; }
function stamp(t, title, scale, no, areaText) {
  return { brand: data.name || 'Rich Tower', title, line: data.address || '', concept: t('draw.concept'), area: areaText || '—', scale: scale ? '1:' + scale : '—', sheet: String(no), date: '{{date}}' };
}
// The north of the site (the plan's −y, turned by the developer's facade azimuth when it is known).
const siteNorth = (() => { const f = typical(blocks[0].code); const r = (blocks[0].position && blocks[0].position.rotationDeg) || 0; return rot(f.north, r * Math.PI / 180); })();
const northKnown = data.plans.some((p) => p.north.fromApi);
const sideOf = (azDeg) => ['N', 'E', 'S', 'W'][Math.round((((azDeg % 360) + 360) % 360) / 90) % 4];
const azimuth = (v) => { // clockwise from the site's north
  const a = Math.atan2(v.y, v.x) - Math.atan2(siteNorth.y, siteNorth.x);
  return (a * 180 / Math.PI + 720) % 360;
};

// The entrance (block, number) a mark of the site plan belongs to: the nearest door of a core.
const siteDoors = () => blocks.flatMap((b) => { const w = geoOf(b.code).wings; return w ? [0, 1].map((i) => { const c = S.geom.wingCore(w, i); return { block: b.code, entrance: i + 1, at: P(S.geom.place([c.entry], b.position)[0]), core: P(S.geom.place([c.center], b.position)[0]) }; }) : []; });
const entranceOf = (p) => siteDoors().map((c) => ({ ...c, d: dist(c.at, p) })).sort((a, b) => a.d - b.d)[0] || null;

// ---------- site plan ----------
function genplan(lang, no) {
  const t = (k, v) => T(lang, k, v);
  const placed = blocks.map((b) => ({ b, ring: S.geom.place(b.footprint, b.position).map(P), top: b.top ? S.geom.place(b.top, b.position).map(P) : null }));
  // the whole territory: the site, the houses and the zones around them (the streets too) — PROMPT_GENPLAN_PODYEZD
  const all = (data.site.boundary || []).map(P).concat(placed.flatMap((x) => x.ring), ...(data.site.zones || []).map((z) => z.polygon.map(P)));
  const bb = bbox([all]);
  // the largest standard scale at which the whole territory fits the sheet
  const scale = [500, 750, 1000, 2000].find((sc) => (bb.x1 - bb.x0) * 1000 / sc <= AREA.x1 - AREA.x0 - 10 && (bb.y1 - bb.y0) * 1000 / sc <= AREA.y1 - AREA.y0 - 80) || 2000, k = 1000 / scale;
  const W = (bb.x1 - bb.x0) * k, H = (bb.y1 - bb.y0) * k;
  const ox = AREA.x0 + (AREA.x1 - AREA.x0 - W) / 2 - bb.x0 * k, oy = AREA.y0 + 30 + (AREA.y1 - AREA.y0 - 60 - H) / 2 - bb.y0 * k;
  const X = (p) => ({ x: ox + p.x * k, y: oy + p.y * k });
  const s = [];
  if (data.site.boundary) s.push(poly(data.site.boundary.map(P).map(X), `fill="none" stroke="${INK}" stroke-width="${MID}" stroke-dasharray="6 1.5 1 1.5"`));
  const ORDER = ['lawn', 'road', 'driveway', 'parking_surface', 'construction', 'path', 'sidewalk', 'football_field', 'playground', 'parking_ramp', 'entrance', 'fence'];
  const zones = (data.site.zones || []).slice().sort((a, b) => ORDER.indexOf(a.kind) - ORDER.indexOf(b.kind));
  const streetName = (z) => (lang === 'tg' && z.nameTg) || (lang === 'en' && z.nameEn) || z.nameRu || '';
  // the explication: the zones by kind, their area
  const expl = {};
  zones.forEach((z) => {
    const pts = z.polygon.map(P).map(X), c = centroid(pts), b2 = bbox([pts]), vert = b2.y1 - b2.y0 > b2.x1 - b2.x0;
    if (z.kind !== 'fence') expl[z.kind] = (expl[z.kind] || 0) + Math.abs(S.geom.signedArea(z.polygon.map(P)));
    if (z.kind === 'road') {
      // a street: asphalt, the dashed axis, its name along it
      s.push(poly(pts, `fill="#e4e4e4" stroke="${INK}" stroke-width="${THIN}"`));
      s.push(vert ? line((b2.x0 + b2.x1) / 2, b2.y0, (b2.x0 + b2.x1) / 2, b2.y1, THIN, ' stroke-dasharray="4 3"') : line(b2.x0, (b2.y0 + b2.y1) / 2, b2.x1, (b2.y0 + b2.y1) / 2, THIN, ' stroke-dasharray="4 3"'));
      const nm = streetName(z);
      if (nm) s.push(vert ? `<g transform="rotate(-90 ${c.x.toFixed(2)} ${c.y.toFixed(2)})">${text(c.x, c.y - 1.2, nm, { size: 2.6, anchor: 'middle', halo: true, weight: z.main ? 700 : 400 })}</g>` : text(c.x, c.y - 1.2, nm, { size: 2.6, anchor: 'middle', halo: true, weight: z.main ? 700 : 400 }));
      return;
    }
    if (z.kind === 'driveway' || z.kind === 'parking_surface') { s.push(poly(pts, `fill="#eeeeee" stroke="${INK}" stroke-width="${THIN}"`)); if (z.kind === 'parking_surface') s.push(text(c.x, c.y + 1, 'P', { size: 4, weight: 700, anchor: 'middle' })); return; }
    if (z.kind === 'sidewalk') { s.push(poly(pts, `fill="#f6f6f6" stroke="${INK}" stroke-width="${THIN}"`)); return; }
    if (z.kind === 'entrance') {
      const e = entranceOf(centroid(z.polygon.map(P)));
      s.push(poly(pts, `fill="${INK}" stroke="${INK}" stroke-width="${THIN}"`));
      if (e) { const q = add(c, mul(norm(sub(c, X(e.core))), 6.4)); s.push(bubble(q.x, q.y, String(e.entrance))); }
      return;
    }
    if (z.kind === 'fence') { s.push(poly(pts, `fill="none" stroke="${INK}" stroke-width="${MID}" stroke-dasharray="0.6 1.4"`)); return; }
    if (z.kind === 'construction') {
      s.push(poly(pts, `fill="#ffffff" stroke="${INK}" stroke-width="${MID}" stroke-dasharray="3 1.5"`), hatch([pts], 2, 0.1));
      s.push(text(c.x, c.y + 0.8, t('draw.zone.construction') + (z.until ? ' · ' + z.until : ''), { size: 2.2, anchor: 'middle', halo: true }));
      return;
    }
    if (z.kind === 'lawn') { s.push(poly(pts, `fill="none" stroke="${INK}" stroke-width="${THIN}"`)); for (let x = bbox([pts]).x0 + 2; x < bbox([pts]).x1; x += 4) for (let y = bbox([pts]).y0 + 2; y < bbox([pts]).y1; y += 4) s.push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="0.18" fill="${INK}"/>`); return; }
    if (z.kind === 'football_field') {
      const b2 = bbox([pts]);
      s.push(poly(pts, `fill="#ffffff" stroke="${INK}" stroke-width="${MID}"`), line((b2.x0 + b2.x1) / 2, b2.y0, (b2.x0 + b2.x1) / 2, b2.y1, THIN), `<circle cx="${c.x.toFixed(2)}" cy="${c.y.toFixed(2)}" r="${Math.min(4, (b2.y1 - b2.y0) / 4).toFixed(2)}" fill="none" stroke="${INK}" stroke-width="${THIN}"/>`);
    } else if (z.kind === 'playground') s.push(poly(pts, `fill="#ffffff" stroke="${INK}" stroke-width="${MID}"`), hatch([pts], 1.2, 0.1));
    else if (z.kind === 'parking_ramp') {
      const b2 = bbox([pts]);
      s.push(poly(pts, `fill="#ffffff" stroke="${INK}" stroke-width="${MID}"`));
      const cy = (b2.y0 + b2.y1) / 2;
      [[b2.x0 + 2, b2.x1 - 2, cy - 1.2], [b2.x1 - 2, b2.x0 + 2, cy + 1.2]].forEach(([x1, x2, y]) => { const d = Math.sign(x2 - x1); s.push(line(x1, y, x2, y, MID), poly([{ x: x2, y }, { x: x2 - d * 1.6, y: y - 0.8 }, { x: x2 - d * 1.6, y: y + 0.8 }], `fill="${INK}"`)); });
    } else s.push(poly(pts, `fill="#ffffff" stroke="${INK}" stroke-width="${THIN}"`));
    s.push(text(c.x, c.y + (z.kind === 'parking_ramp' ? 7 : 0.8), t('draw.zone.' + z.kind), { size: 2.2, anchor: 'middle', halo: true }));
  });
  placed.forEach(({ b, ring, top }) => {
    s.push(`<path d="${ringPath(ring, X)}" fill="#ffffff" stroke="${INK}" stroke-width="${THICK}"/>`, hatch([ring.map(X)], 1.0, 0.12));
    if (top) s.push(`<path d="${ringPath(top, X)}" fill="none" stroke="${INK}" stroke-width="${THIN}" stroke-dasharray="1.5 1"/>`);
    const c = X(S.geom.pole(ring));
    s.push(rectEl(c.x - 9, c.y - 6, 18, 11, `fill="#ffffff" stroke="${INK}" stroke-width="${THIN}"`), text(c.x, c.y, b.code, { size: 5.5, weight: 700, anchor: 'middle' }), text(c.x, c.y + 3.8, t('draw.storeys', { n: b.floorsCount }), { size: 2.4, anchor: 'middle' }));
  });
  s.push(northArrow(AREA.x1 - 14, AREA.y0 + 14, siteNorth, t('draw.north'), northKnown ? '' : t('draw.northPlan')));
  s.push(scaleBar(AREA.x0 + 2, AREA.y0 + 8, scale, 50, t('draw.scale') + ' 1:' + scale, lang === 'en' ? 'm' : 'м'));
  // Legend.
  const lx = AREA.x0 + 2, ly = AREA.y1 - 20;
  s.push(rectEl(lx, ly, 8, 4, `fill="#ffffff" stroke="${INK}" stroke-width="${THICK}"`), hatch([[{ x: lx, y: ly }, { x: lx + 8, y: ly }, { x: lx + 8, y: ly + 4 }, { x: lx, y: ly + 4 }]], 1.0, 0.12), text(lx + 11, ly + 3, t('draw.block') + ' · ' + t('draw.storeys', { n: '' }).trim(), { size: 2.4 }));
  s.push(line(lx, ly + 9, lx + 8, ly + 9, MID, ' stroke-dasharray="6 1.5 1 1.5"'), text(lx + 11, ly + 10, t('draw.boundary'), { size: 2.4 }));
  s.push(line(lx, ly + 15, lx + 8, ly + 15, THIN, ' stroke-dasharray="1.5 1"'), text(lx + 11, ly + 16, t('draw.topPlan'), { size: 2.4 }));
  // the explication of the zones (kind, area) to the right of the legend
  const kinds = ORDER.filter((k) => expl[k] != null);
  if (kinds.length) {
    const ex = lx + 70, ey = AREA.y1 - 6 - Math.ceil(kinds.length / 2) * 4.6;
    s.push(text(ex, ey - 3, t('draw.zones'), { size: 2.6, weight: 700 }));
    kinds.forEach((k, i) => { const col = i % 2, row = Math.floor(i / 2); s.push(text(ex + col * 70, ey + 2 + row * 4.6, t('draw.zone.' + k) + ' — ' + Math.round(expl[k]).toLocaleString('ru-RU').replace(/\u00a0/g, ' ') + ' ' + (lang === 'en' ? 'm²' : 'м²'), { size: 2.3 })); });
  }
  return sheet(s.join('\n'), stamp(t, t('draw.genplan'), scale, no), labelsOf(t));
}

// ---------- floor plans ----------
function wallRing(ring, thick) {
  const inner = S.geom.offsetInward(ring, thick);
  return (inner.inner || inner).map(P);
}
// The wings of a block on a floor (data/estate.json, Building.Wings): the cores with their doors and the way out are the
// site's own geometry (S.geom.wingCore, wingRoute), the same the tour walks through and the norms screen measures.
const wingsAt = (fl) => S.geom.wingsOf(geoOf(fl.block), fl.floors[0]);
const mid = (s) => ({ x: (s.a.x + s.b.x) / 2, y: (s.a.y + s.b.y) / 2 });
const mm = (m) => String(Math.round(m * 100) * 10);
const typeOf = (t, u) => (u.kind === 'Penthouse' ? t('kind.penthouseOne') + ' · ' + t('draw.roomsN', { n: u.rooms }) : t('layouts.type' + Math.min(4, u.rooms)));
const round2 = (v) => Math.round(v * 100) / 100;
// Every apartment of the floor with its entrance, its door and its way to the open gallery (m).
export function waysOf(fl) {
  const W = wingsAt(fl);
  return fl.units.map((u) => {
    const plan = plans[u.key], d = plan.doors.find((x) => x.entrance);
    const door = d ? toFloor(plan, mul(add(d.a, d.b), 0.5), u) : null;
    const wing = W ? W.floor.wings.findIndex((g) => g.front.concat(g.back || []).includes(u.slot)) : 0;
    const row = W && W.floor.wings[wing].back && W.floor.wings[wing].back.includes(u.slot) ? 'back' : 'front';
    return { u, plan, door, wing, row, route: W && door ? S.geom.wingRoute(W.base, wing, door) : null };
  });
}
// A chain of dimensions between the points of one axis: ticks at 45°, the figure above the line; the figure of a piece too
// short for it goes one step up. at(v, d) — the sheet point of value v (m) d mm away from the line.
function chain(values, k, at, size = 2.1) {
  const v = values.map(round2).filter((x, i, l) => !l.slice(0, i).some((q) => Math.abs(q - x) <= 0.03)).sort((a, b) => a - b), s = []; // the first of two equal points stays: pass the axes first
  const a = at(v[0], 0), b = at(v[v.length - 1], 0), vert = Math.abs(a.x - b.x) < 1e-6;
  s.push(line(a.x, a.y, b.x, b.y, THIN));
  v.forEach((x) => { const p = at(x, 0); s.push(line(p.x - 0.8, p.y + 0.8, p.x + 0.8, p.y - 0.8, MID)); });
  let up = false;
  for (let i = 0; i + 1 < v.length; i++) {
    const label = mm(v[i + 1] - v[i]), narrow = (v[i + 1] - v[i]) * k < label.length * size * 0.6 + 0.8;
    up = narrow && !up; // two short pieces in a row stand on two levels
    const p = at((v[i] + v[i + 1]) / 2, narrow && up ? 3.4 : 0.9);
    s.push(text(p.x, p.y, label, { size, anchor: 'middle', rotate: vert ? -90 : 0 }));
  }
  return s.join('');
}
// The mark of an axis: a circle with its number or letter.
const bubble = (x, y, label) => `<circle cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="3" fill="#ffffff" stroke="${INK}" stroke-width="${THIN}"/>` + text(x, y + 1, label, { size: 2.8, weight: 600, anchor: 'middle' });
const AXIS_LETTERS = ['А', 'Б', 'В', 'Г', 'Д', 'Е', 'Ж', 'И'];
// The flights of the stairs: two of nine steps with a landing at each end, the way up shown by an arrow. rect — the stairwell.
function flights(rect, X, w = THIN) {
  const b = bbox([rect]), L = 1.3, xm = (b.x0 + b.x1) / 2, s = [], y0 = b.y0 + L, y1 = b.y1 - L, wall = 0.2;
  const ln = (x1, y1_, x2, y2, ww = w) => { const p = X({ x: x1, y: y1_ }), q = X({ x: x2, y: y2 }); return line(p.x, p.y, q.x, q.y, ww); };
  for (let i = 0; i <= 9; i++) { const y = y0 + (y1 - y0) * i / 9; s.push(ln(b.x0 + wall, y, xm - 0.05, y), ln(xm + 0.05, y, b.x1 - wall, y)); }
  s.push(ln(xm - 0.05, y0, xm - 0.05, y1), ln(xm + 0.05, y0, xm + 0.05, y1));
  const up = b.x0 + wall + 0.6; s.push(ln(up, y0 - 0.3, up, y1 + 0.3), arrowHead(X({ x: up, y: y1 + 0.3 }), X({ x: up, y: y0 }), 1.6));
  return s.join('');
}
function arrowHead(tip, from, size, fill = INK) {
  const u = norm(sub(tip, from)), n = { x: -u.y, y: u.x }, back = add(tip, mul(u, -size));
  return poly([tip, add(back, mul(n, size * 0.36)), add(back, mul(n, -size * 0.36))], `fill="${fill}"`);
}
// The rooms of a core with their numbers in the explication (1 lift hall … 6 the stairs), and their areas.
const CORE_ROOMS = [['hall', 'draw.core.hall'], ['liftHall', 'draw.core.liftHall'], ['pass', 'draw.core.pass'], ['pram', 'draw.core.pram'], ['gallery', 'draw.core.gallery'], ['stair', 'draw.core.stair']];
const EVAC = '#1c7a3e'; // the way out: the green of evacuation signs

const LABEL_ROOMS = /living|kitchen|bed|studio/; // an apartment's label stands in a room, not in its hall

function floorSheet(fl, lang, no) {
  const t = (k, v) => T(lang, k, v), unit = lang === 'en' ? 'm' : 'м', W = wingsAt(fl);
  const ring = fl.footprint.map(P), bb = bbox([ring]), reach = bbox([ring, ...fl.slabs]);
  const scale = [200, 250, 400].find((sc) => (reach.x1 - reach.x0) * 1000 / sc + 44 <= AREA.x1 - AREA.x0) || 400, k = 1000 / scale;
  const ox = (AREA.x0 + AREA.x1) / 2 - (reach.x0 + reach.x1) / 2 * k, oy = 36 - reach.y0 * k;
  const X = (p) => ({ x: ox + p.x * k, y: oy + p.y * k });
  const s = [], ways = waysOf(fl);
  // the slab of the floor (the wave of a winged block), dashed: the balconies are pieces of it
  fl.slabs.forEach((r) => s.push(poly(r.map(X), `fill="none" stroke="${INK}" stroke-width="${THIN}" stroke-dasharray="1.5 1"`)));
  fl.corridors.forEach((c) => s.push(poly(c.map(X), `fill="#efefef" stroke="none"`)));
  fl.spare.forEach((c) => s.push(poly(c.map(X), `fill="#f6f6f6" stroke="${INK}" stroke-width="${MID}"`)));
  // Rooms of every apartment (thin), the apartments' borders (party walls, medium), the outer walls (hatched ring).
  fl.units.forEach((u) => {
    const plan = plans[u.key];
    plan.rooms.forEach((r) => s.push(poly(r.poly.map((p) => X(toFloor(plan, p, u))), `fill="none" stroke="${INK}" stroke-width="${THIN}"`)));
    if (plan.balcony) s.push(poly(plan.balcony.poly.map((p) => X(toFloor(plan, p, u))), `fill="#f2f2f2" stroke="${INK}" stroke-width="${THIN}"`));
    s.push(poly(u.poly.map(X), `fill="none" stroke="${INK}" stroke-width="${MID * 1.6}"`));
  });
  const inner = wallRing(ring, 0.4);
  s.push(`<path d="${ringPath(ring, X)} ${ringPath(inner.slice().reverse(), X)}" fill="#ffffff" fill-rule="evenodd" stroke="${INK}" stroke-width="${MID}"/>`, hatch([ring.map(X), inner.map(X)], 0.8, 0.1));
  // Windows: a white gap in the outer wall with the glass line; the doors of the apartments: a gap in the corridor's wall.
  fl.units.forEach((u) => {
    const plan = plans[u.key];
    plan.windows.forEach((w) => {
      const a = toFloor(plan, w.a, u), b = toFloor(plan, w.b, u), uu = norm(sub(b, a)), nn = { x: -uu.y, y: uu.x };
      const q = [add(a, mul(nn, 0.2)), add(b, mul(nn, 0.2)), add(b, mul(nn, -0.2)), add(a, mul(nn, -0.2))].map(X);
      s.push(poly(q, `fill="#ffffff" stroke="${INK}" stroke-width="${THIN}"`));
      const p1 = X(a), p2 = X(b); s.push(line(p1.x, p1.y, p2.x, p2.y, THIN));
    });
    plan.doors.filter((d) => d.entrance).forEach((d) => { const a = X(toFloor(plan, d.a, u)), b = X(toFloor(plan, d.b, u)); s.push(`<line x1="${a.x.toFixed(2)}" y1="${a.y.toFixed(2)}" x2="${b.x.toFixed(2)}" y2="${b.y.toFixed(2)}" stroke="#ffffff" stroke-width="0.9"/>`); });
  });
  // The core (one per wing): lifts (a box with a cross), the stairs, the rooms with their numbers, the seam between the wings.
  fl.cores.forEach((core) => {
    s.push(poly(core.poly.map(X), `fill="#ffffff" stroke="${INK}" stroke-width="${THICK}"`));
    if (core.rooms) Object.values(core.rooms).forEach((r) => s.push(poly(r.map(X), `fill="none" stroke="${INK}" stroke-width="${THIN}"`)));
    core.lifts.forEach((l) => { const q = l.map(X); s.push(poly(q, `fill="#ffffff" stroke="${INK}" stroke-width="${MID}"`), line(q[0].x, q[0].y, q[2].x, q[2].y, THIN), line(q[1].x, q[1].y, q[3].x, q[3].y, THIN)); });
    s.push(poly((core.stairPoly || core.stair).map(X), `fill="#ffffff" stroke="${INK}" stroke-width="${MID}"`), flights(core.stair, X));
    if (core.rooms) CORE_ROOMS.forEach(([id], i) => {
      const c = X(centroid(id === 'stair' ? core.stair : core.rooms[id]));
      s.push(text(c.x + (id === 'hall' ? -9 : 0), c.y + 0.8, String(i + 1), { size: 2.2, weight: 700, anchor: 'middle', halo: true }));
    });
    const cc = X(centroid(core.rooms ? core.rooms.hall : core.poly));
    if (core.entrance) s.push(text(cc.x + 2, cc.y + 0.8, t('unit.entrance') + ' ' + core.entrance, { size: 2.2, weight: 700, anchor: 'middle', halo: true }));
    else s.push(text(cc.x, cc.y + 8.5, t('draw.lifts') + ' · ' + t('draw.stair'), { size: 2.2, anchor: 'middle', halo: true }));
  });
  if (W) {
    const w = S.geom.wingCore(W.base, 0).fireWall, a = X(w.a), b = X(w.b), y0 = Math.min(a.y, b.y), y1 = Math.max(a.y, b.y);
    s.push(line(a.x - 0.5, y0, a.x - 0.5, y1, THICK), line(a.x + 0.5, y0, a.x + 0.5, y1, THICK));
    s.push(line(a.x, y1, a.x, y1 + 5, THIN), line(a.x, y1 + 5, a.x + 3, y1 + 5, THIN), text(a.x + 4, y1 + 5.8, t('draw.seam'), { size: 2.2, halo: true }));
  }
  // Labels of the apartments, in their largest room: numbers on the floors of this type, rooms, area.
  ways.forEach(({ u, plan }) => {
    const big = plan.rooms.filter((r) => LABEL_ROOMS.test(r.key)).map((r) => { const q = r.poly.map((p) => toFloor(plan, p, u)), b = bbox([q]); return { b, w: Math.min((b.x1 - b.x0) * k, 22) * Math.min((b.y1 - b.y0) * k, 12) + r.area / 100 }; }).sort((p, q) => q.w - p.w)[0].b;
    const c = X({ x: (big.x0 + big.x1) / 2, y: (big.y0 + big.y1) / 2 });
    s.push(text(c.x, c.y - 2, nums(u.numbers), { size: 2.5, weight: 700, anchor: 'middle', halo: true }), text(c.x, c.y + 1.2, u.kind === 'Penthouse' ? t('kind.penthouseOne') : typeOf(t, u), { size: 2, anchor: 'middle', halo: true }), text(c.x, c.y + 4.2, num(lang, u.area, 1) + ' ' + t('draw.m2'), { size: 2.3, weight: 600, anchor: 'middle', halo: true }));
  });
  // The dimensions: the widths of the apartments of a row (above — the back row, below — the front one), the axes, the whole.
  const top = oy + reach.y0 * k, bot = oy + reach.y1 * k, left = ox + reach.x0 * k, right = ox + reach.x1 * k;
  const sides = (row) => ways.filter((x) => x.row === row).flatMap(({ u }) => { const b = bbox([u.poly]); return [b.x0, b.x1]; });
  const xs = [bb.x0, bb.x1, ...fl.cores.flatMap((c) => { const b = bbox([c.poly]); return [b.x0, b.x1]; })];
  const hor = (y) => (v, d) => ({ x: ox + v * k, y: y - d });
  s.push(chain([...xs, ...sides('back')], k, hor(top - 5)), chain([...xs, ...sides('front')], k, hor(bot + 7)), chain(xs, k, hor(bot + 13)), chain([bb.x0, bb.x1], k, hor(bot + 19), 2.4));
  [...new Set(xs.map(round2))].sort((a, b) => a - b).filter((v, i, l) => !i || v - l[i - 1] > 0.02).forEach((v, i) => { const x = ox + v * k; s.push(line(x, bot + 5, x, bot + 21, 0.1), bubble(x, bot + 24, String(i + 1))); });
  if (W) [0, 1].forEach((wi) => {
    const sh = S.geom.wingShell(W), wb = bbox([wi ? sh.right : sh.left]), co = bbox([fl.corridors[wi]]);
    const ys = [wb.y0, co.y0, co.y1, wb.y1], x0 = wi ? right + 5 : left - 5, dir = wi ? 1 : -1, base = wi * 4;
    s.push(chain(ys, k, (v, d) => ({ x: x0 - d, y: oy + v * k })), chain([ys[0], ys[3]], k, (v, d) => ({ x: x0 + dir * 5.5 - d, y: oy + v * k })));
    ys.forEach((v, i) => { const y = oy + v * k; s.push(line(x0 - dir * 2, y, x0 + dir * 9.5, y, 0.1), bubble(x0 + dir * 12.5, y, AXIS_LETTERS[base + i])); });
  });
  s.push(northArrow(AREA.x1 - 9, 17, fl.north, t('draw.north'), ''), northKnown ? '' : text(AREA.x1 - 24, 18, t('draw.northPlan'), { size: 1.8, anchor: 'end' }));
  s.push(scaleBar(AREA.x0 + 2, AREA.y0 + 4, scale, 10, t('draw.scale') + ' 1:' + scale, unit));
  // The explication: the apartments of each entrance (their way to the open gallery too), the rooms of the core.
  const ty = Math.max(bot + 34, 208), cols = [0, 1].slice(0, W ? 2 : 1);
  cols.forEach((wi) => {
    const x = AREA.x0 + wi * 101, rows = ways.filter((q) => q.wing === wi).sort((p, q) => p.u.numbers[0] - q.u.numbers[0]);
    s.push(text(x, ty, (W ? t('unit.entrance') + ' ' + (wi + 1) + ' · ' : '') + t('draw.apts'), { size: 2.8, weight: 700 }));
    const at = [0, 30, 72, 95], head = ['№', t('draw.type'), t('draw.areaM2'), t('draw.wayM')];
    head.forEach((q, i) => s.push(text(x + at[i], ty + 5, q, { size: 2, anchor: i > 1 ? 'end' : 'start' })));
    s.push(line(x, ty + 6.4, x + 95, ty + 6.4, MID));
    rows.forEach((q, i) => {
      const y = ty + 10.4 + i * 4.5;
      [nums(q.u.numbers), typeOf(t, q.u), num(lang, q.u.area, 1), q.route == null ? '—' : num(lang, q.route, 1)].forEach((v, j) => s.push(text(x + at[j], y, v, { size: 2.3, anchor: j > 1 ? 'end' : 'start', weight: j ? 400 : 600 })));
      s.push(line(x, y + 1.4, x + 95, y + 1.4, 0.08));
    });
    const y = ty + 10.4 + rows.length * 4.5;
    s.push(text(x, y, t('draw.totalApts'), { size: 2.3, weight: 700 }), text(x + 72, y, num(lang, rows.reduce((a, q) => a + q.u.area, 0), 1), { size: 2.3, weight: 700, anchor: 'end' }));
  });
  if (W) {
    const x = 232, core = fl.cores[0];
    s.push(text(x, ty, t('draw.common'), { size: 2.8, weight: 700 }));
    CORE_ROOMS.forEach(([id, key], i) => { const col = i % 2, y = ty + 5 + Math.floor(i / 2) * 4.5; s.push(text(x + col * 90, y, (i + 1) + ' — ' + t(key) + ', ' + num(lang, id === 'hall' ? area(core.rooms.hall) : area(id === 'stair' ? core.stair : core.rooms[id]), 1) + ' ' + t('draw.m2'), { size: 2.2 })); });
  }
  const floorsText = fl.floors.length > 1 ? `${t('draw.floors')} ${fl.floors[0]}–${fl.floors[fl.floors.length - 1]}` : `${t('draw.floor')} ${fl.floors[0]}`;
  const sum = fl.units.reduce((a, u) => a + u.area, 0);
  return sheet(s.join('\n'), stamp(t, `${fl.top ? t('draw.topPlan') : t('draw.floorPlan')} · ${t('draw.block')} ${fl.block} · ${floorsText}`, scale, no, num(lang, sum, 1) + ' ' + t('draw.m2')), labelsOf(t));
}

// ---------- an entrance, 1:50 ----------
// The core of a wing turned a quarter (its 14.5 m go along the sheet): the lift hall, the corridor, the way to the open
// gallery and the stairs, their doors, the way out of the farthest apartment with its length; the whole floor in small.
function entranceSheet(fl, wi, lang, no) {
  const t = (k, v) => T(lang, k, v), unit = lang === 'en' ? 'm' : 'м', W = wingsAt(fl), w = W.base, c = S.geom.wingCore(w, wi), k = 20;
  const cb = bbox([c.poly]), out = wi ? 1 : -1, STUB = 2.6; // m of the corridor and the apartments drawn next to the core
  const xa = wi ? cb.x0 - 0.5 : cb.x0 - STUB, xb = wi ? cb.x1 + STUB : cb.x1 + 0.5;
  const ox = 40 - cb.y0 * k, oy = 44 + xb * k; // sheet x — along the core from the gallery, sheet y — against the block's x
  const X = (p) => ({ x: ox + p.y * k, y: oy - p.x * k });
  const s = [], R = (x0, y0, x1, y1) => [{ x: x0, y: y0 }, { x: x1, y: y0 }, { x: x1, y: y1 }, { x: x0, y: y1 }];
  const wallR = (r) => { const q = r.map(X); s.push(poly(q, `fill="#ffffff" stroke="${INK}" stroke-width="${MID}"`), hatch([q], 1.1, 0.1)); };
  const room = (r) => s.push(poly(r.map(X), `fill="#ffffff" stroke="${INK}" stroke-width="${MID}"`));
  const gapAt = (seg, dep) => { const a = X(seg.a), b = X(seg.b), u = norm(sub(b, a)), n = { x: -u.y * dep, y: u.x * dep }; s.push(poly([add(a, n), add(b, n), sub(b, n), sub(a, n)], 'fill="#ffffff" stroke="none"')); return { a, b, u, n: norm(n) }; };
  // A door: the gap in the wall, the leaf and its swing (side ±1 — to which side of a→b it opens).
  const door = (seg, side, dep = 2.4) => {
    const { a, b, n } = gapAt(seg, dep), r = dist(a, b), tip = add(a, mul(n, r * side));
    s.push(line(a.x, a.y, tip.x, tip.y, MID), `<path d="M ${tip.x.toFixed(2)} ${tip.y.toFixed(2)} A ${r.toFixed(2)} ${r.toFixed(2)} 0 0 ${side > 0 ? 0 : 1} ${b.x.toFixed(2)} ${b.y.toFixed(2)}" fill="none" stroke="${INK}" stroke-width="${THIN}"/>`);
  };
  // the walls: the core as one hatched body, the rooms cut out of it
  wallR(c.poly);
  // the neighbours: a strip of the wing with the walls of its corridor
  const wx = wi ? [cb.x1, xb] : [xa, cb.x0], hb = bbox([c.hall]), wing = bbox([wi ? S.geom.wingShell(W).right : S.geom.wingShell(W).left]);
  room(R(wx[0], hb.y0, wx[1], hb.y1));
  wallR(R(wx[0], hb.y0 - 0.2, wx[1], hb.y0)); wallR(R(wx[0], hb.y1, wx[1], hb.y1 + 0.2));
  [[Math.max(cb.y0, wing.y0), hb.y0 - 0.2], [hb.y1 + 0.2, Math.min(cb.y1, wing.y1)]].forEach(([y0, y1]) => {
    const q = X({ x: (wx[0] + wx[1]) / 2, y: (y0 + y1) / 2 });
    s.push(text(q.x, q.y + 1, t('draw.flatsSide'), { size: 3, anchor: 'middle' }));
  });
  [c.hall, c.liftHall, c.pass, c.pram, c.gallery, c.stair, ...c.shafts].forEach((r) => room(r.map(P)));
  // the open gallery has no wall outside: a railing and the open air
  const g = bbox([c.gallery]); { const a = X({ x: g.x0, y: g.y0 }), b = X({ x: g.x1, y: g.y0 }); s.push(line(a.x, a.y, b.x, b.y, THICK), line(a.x + 1, a.y, b.x + 1, b.y, THIN)); }
  // the wing's end of the hall is the corridor itself; the hall and the lift hall are one opening
  { const x = wi ? cb.x1 : cb.x0; gapAt({ a: { x, y: hb.y0 + 0.02 }, b: { x, y: hb.y1 - 0.02 } }, 0.7); }
  const lh = bbox([c.liftHall]); { const y = (hb.y1 + lh.y0) / 2; gapAt({ a: { x: (lh.x0 + lh.x1) / 2 - 0.9, y }, b: { x: (lh.x0 + lh.x1) / 2 + 0.9, y } }, 2.2); }
  c.lifts.forEach((l, i) => {
    room(l.map(P));
    const b = bbox([l]), near = Math.abs(b.x0 - lh.x1) < 0.2 ? b.x0 : b.x1, dir = near === b.x0 ? 1 : -1, ym = (b.y0 + b.y1) / 2;
    const cab = R(near + dir * 0.2, ym - 1.05, near + dir * 1.3, ym + 1.05), q = cab.map(X);
    s.push(poly(q, `fill="none" stroke="${INK}" stroke-width="${THIN}"`), line(q[0].x, q[0].y, q[2].x, q[2].y, THIN), line(q[1].x, q[1].y, q[3].x, q[3].y, THIN));
    gapAt({ a: { x: near, y: ym - 0.55 }, b: { x: near, y: ym + 0.55 } }, 1); const a1 = X({ x: near, y: ym - 0.55 }), b1 = X({ x: near, y: ym + 0.55 }); s.push(line(a1.x, a1.y, b1.x, b1.y, MID));
    const p = X({ x: near + dir * 1.58, y: ym }); s.push(text(p.x, p.y + 0.9, i === c.fireLift ? t('draw.core.fireLift') : t('draw.core.lift') + ' ' + (i + 1), { size: 2.4, anchor: 'middle', halo: true, weight: i === c.fireLift ? 700 : 400 }));
  });
  { const { a, b } = gapAt(c.window, 0.01), o = 3; s.push(poly([{ x: a.x - o, y: a.y }, { x: b.x - o, y: b.y }, b, a], `fill="#ffffff" stroke="${INK}" stroke-width="${THIN}"`), line(a.x - o / 2, a.y, b.x - o / 2, b.y, THIN)); }
  s.push(flights(c.stair.map(P), X, THIN));
  { const y = (bbox([c.pass]).y1 + hb.y0) / 2; door({ a: { x: c.passDoor.a.x, y }, b: { x: c.passDoor.b.x, y } }, wi ? 1 : -1, 2.1); } wallR(R(g.x0 + (wi ? 0.15 : 0), g.y1 - 0.1, g.x1 - (wi ? 0 : 0.15), g.y1 + 0.1)); door(c.galleryDoor, wi ? 1 : -1, 2.1); door(c.stairDoor, wi ? -1 : 1, 2.1);
  // the fire wall and the seam between the two wings, on every floor
  const sx = wi ? cb.x0 : cb.x1; { wallR(R(sx - 0.15, cb.y0, sx + 0.15, cb.y1));
    const p = X({ x: sx, y: (hb.y0 + hb.y1) / 2 }), ly = p.y + (wi ? 7 : -7); s.push(line(p.x, p.y, p.x, ly, THIN), text(p.x, ly + (wi ? 3 : -1), t('draw.fireWall'), { size: 2.6, anchor: 'middle' })); }
  // the names of the rooms with their areas
  const tag = (r, key, dy = 0, dx = 0) => { const p = X(centroid(r)), a = area(r.map(P)); s.push(text(p.x + dx, p.y + dy, t(key), { size: 2.8, weight: 600, anchor: 'middle', halo: true }), text(p.x + dx, p.y + dy + 3.6, num(lang, a, 1) + ' ' + t('draw.m2'), { size: 2.5, anchor: 'middle', halo: true })); };
  tag(c.liftHall, 'draw.core.liftHall'); tag(c.pram, 'draw.core.pram'); tag(c.stair, 'draw.core.stair', -14);
  { const p = X(centroid(c.shafts[0])); s.push(text(p.x, p.y + 1, t('draw.core.shafts'), { size: 2.6, anchor: 'middle' })); }
  // The way out: the corridor's axis, the door of the way, the gallery, the door of the stairs.
  const ways = waysOf(fl).filter((q) => q.wing === wi && q.route != null).sort((p, q) => q.route - p.route), far = ways[0];
  const axisY = (hb.y0 + hb.y1) / 2, pd = mid(c.passDoor), gd = mid(c.galleryDoor), sd = mid(c.stairDoor), gy = (g.y0 + g.y1) / 2, inY = sd.y + 0.8;
  const path = [{ x: wx[wi ? 1 : 0], y: axisY }, { x: pd.x, y: axisY }, pd, { x: pd.x, y: gd.y + 0.5 }, { x: gd.x, y: gd.y + 0.5 }, { x: gd.x, y: gy }, { x: sd.x, y: gy }, { x: sd.x, y: inY }];
  const toStairs = path.slice(3).reduce((a, p, i) => a + dist(p, path[i + 2]), 0); // from the door of the way to the stairs
  const pts = path.filter((p, i) => !i || dist(p, path[i - 1]) > 0.05).map(X);
  s.push(`<polyline points="${pts.map((p) => p.x.toFixed(2) + ',' + p.y.toFixed(2)).join(' ')}" fill="none" stroke="${EVAC}" stroke-width="0.9" stroke-dasharray="3 1.4"/>`);
  for (let i = 0; i + 1 < pts.length; i++) if (dist(pts[i], pts[i + 1]) > 14 || i === pts.length - 2) { const m = i === pts.length - 2 ? pts[i + 1] : add(mul(pts[i], 0.5), mul(pts[i + 1], 0.5)); s.push(arrowHead(m, pts[i], 3.2, EVAC)); }
  { const p = X({ x: wx[wi ? 1 : 0] - out * 0.9, y: axisY }); s.push(text(p.x - 2.6, p.y, num(lang, far.route, 1) + ' ' + unit, { size: 3.2, weight: 700, anchor: 'end', halo: true, fill: EVAC })); }
  { const p = X({ x: pd.x, y: (pd.y + gd.y) / 2 }); s.push(text(p.x, p.y - 2.6, num(lang, toStairs, 1) + ' ' + unit, { size: 3.2, weight: 700, anchor: 'middle', halo: true, fill: EVAC })); }
  { const p = X({ x: (c.pass[0].x + c.pass[2].x) / 2, y: (pd.y + gd.y) / 2 }); s.push(text(p.x, p.y + (wi ? 6.5 : -9), t('draw.core.pass'), { size: 2.8, weight: 600, anchor: 'middle', halo: true }), text(p.x, p.y + (wi ? 10 : -5.5), num(lang, area(c.pass.map(P)), 1) + ' ' + t('draw.m2'), { size: 2.5, anchor: 'middle', halo: true })); }
  { const p = X({ x: (g.x0 + g.x1) / 2, y: g.y0 + 0.3 }); s.push(text(p.x, p.y, t('draw.core.gallery') + ', ' + num(lang, area(c.gallery.map(P)), 1) + ' ' + t('draw.m2'), { size: 2.6, weight: 600, anchor: 'middle', halo: true, rotate: -90 })); }
  { const p = X({ x: (hb.x0 + hb.x1) / 2, y: hb.y1 - 0.35 }); s.push(text(p.x, p.y, t('draw.core.hall') + ', ' + num(lang, area(c.hall.map(P)), 1) + ' ' + t('draw.m2'), { size: 2.8, weight: 600, anchor: 'middle', halo: true, rotate: -90 })); }
  // Dimensions: along the core (above it) and across.
  const topY = oy - xb * k - 6, st = bbox([c.stair]), ps = bbox([c.pass]);
  s.push(chain([g.y0, g.y1, st.y1, hb.y0, hb.y1, lh.y0, cb.y1], k, (v, d) => ({ x: ox + v * k, y: topY - d }), 2.6), chain([cb.y0, cb.y1], k, (v, d) => ({ x: ox + v * k, y: topY - 7 - d }), 2.8));
  const rightX = ox + cb.y1 * k + 7; s.push(chain([cb.x0, lh.x0, lh.x1, cb.x1], k, (v, d) => ({ x: rightX - d, y: oy - v * k }), 2.6));
  s.push(chain([cb.x0, ps.x0, ps.x1, st.x0, st.x1, cb.x1], k, (v, d) => ({ x: ox + cb.y0 * k - 6 - d, y: oy - v * k }), 2.4));
  const north = { x: fl.north.y, y: -fl.north.x };
  s.push(northArrow(AREA.x1 - 14, AREA.y0 + 10, north, t('draw.north'), northKnown ? '' : t('draw.northPlan')));
  s.push(scaleBar(AREA.x0 + 2, AREA.y0 + 4, 50, 3, t('draw.scale') + ' 1:50', unit));
  // The floor in small: where the farthest apartment is and its whole way.
  const ring = fl.footprint.map(P), rb = bbox([ring]), kk = Math.min(1000 / 500, 170 / (rb.x1 - rb.x0)), kx = AREA.x0 + 2 - rb.x0 * kk, ky = 283 - rb.y1 * kk, Y = (p) => ({ x: kx + p.x * kk, y: ky + p.y * kk });
  fl.units.forEach((u) => s.push(poly(u.poly.map(Y), `fill="${u === far.u ? '#dcefe2' : '#ffffff'}" stroke="${INK}" stroke-width="${THIN}"`)));
  fl.corridors.forEach((q) => s.push(poly(q.map(Y), 'fill="#efefef" stroke="none"')));
  fl.cores.forEach((q) => s.push(poly(q.poly.map(Y), `fill="${q.entrance === wi + 1 ? '#e2e2e2' : '#ffffff'}" stroke="${INK}" stroke-width="${MID}"`)));
  s.push(poly(ring.map(Y), `fill="none" stroke="${INK}" stroke-width="${MID}"`));
  const full = [far.door, { x: far.door.x, y: axisY }, ...path.slice(1)].map(Y);
  s.push(`<polyline points="${full.map((p) => p.x.toFixed(2) + ',' + p.y.toFixed(2)).join(' ')}" fill="none" stroke="${EVAC}" stroke-width="0.6"/>`, arrowHead(full[full.length - 1], full[full.length - 2], 1.8, EVAC), `<circle cx="${full[0].x.toFixed(2)}" cy="${full[0].y.toFixed(2)}" r="0.9" fill="${EVAC}"/>`);
  // The words: the way in metres.
  const tx = ox + cb.y1 * k + 16, lines = [[t('draw.ways'), 700, 2.9], [t('draw.wayFrom', { n: nums(far.u.numbers) }), 400, 2.4], [t('draw.wayTo'), 400, 2.4], [num(lang, far.route, 1) + ' ' + unit + ' (' + t('norms.max', { v: '25 ' + unit }) + ')', 700, 3], [t('draw.wayStairs'), 400, 2.4], [num(lang, toStairs, 1) + ' ' + unit, 700, 3]];
  let yy = 80; lines.forEach(([q, weight, size], i) => { s.push(text(tx, yy, q, { size, weight, fill: size === 3 ? EVAC : INK })); yy += size === 3 ? 7.5 : i ? 4 : 6; });
  yy += 4; s.push(text(tx, yy, t('draw.apts'), { size: 2.9, weight: 700 })); yy += 5.5;
  ways.slice().sort((p, q) => p.u.numbers[0] - q.u.numbers[0]).forEach((q) => { s.push(text(tx, yy, nums(q.u.numbers), { size: 2.4 }), text(AREA.x1 + 2, yy, num(lang, q.route, 1) + ' ' + unit, { size: 2.4, anchor: 'end' })); yy += 4.2; });
  const floorsText = fl.floors.length > 1 ? `${t('draw.floors')} ${fl.floors[0]}–${fl.floors[fl.floors.length - 1]}` : `${t('draw.floor')} ${fl.floors[0]}`;
  return sheet(s.join('\n'), stamp(t, `${t('unit.entrance')} ${wi + 1} · ${t('draw.block')} ${fl.block} · ${floorsText}`, 50, no, num(lang, area(c.poly.map(P)), 1) + ' ' + t('draw.m2')), labelsOf(t));
}

// ---------- elevations ----------
// Faces of a block seen from outside along −nv (nv — the outward normal of the side): rectangles in (s, z), s to the
// viewer's right. The painter's order (far first) hides what is behind.
export function blockMassing(code) {
  const b = blocks.find((x) => x.code === code);
  const main = b.footprint.map(P), top = b.top ? b.top.map(P) : null;
  const topFrom = b.topFrom || b.floorsCount;
  return { b, main, top, topFrom, hMain: (topFrom - 1) * STOREY, hTop: b.floorsCount * STOREY };
}
// Windows of every floor in block coordinates: { a, b, door, floor }.
export function windowsOf(code) {
  const list = [];
  floorsOf(code).forEach((fl) => fl.units.forEach((u) => {
    const plan = plans[u.key];
    plan.windows.forEach((w) => fl.floors.forEach((f) => list.push({ a: toFloor(plan, w.a, u), b: toFloor(plan, w.b, u), door: w.door, floor: f })));
  }));
  return list;
}
function elevation(code, nv) {
  const m = blockMassing(code);
  const r = { x: nv.y, y: -nv.x };
  const faces = [];
  const addRing = (ring, z0, z1, kind) => edges(ring).forEach(([a, b]) => {
    const u = norm(sub(b, a)); let n = { x: u.y, y: -u.x };
    if (contains(ring, add(mul(add(a, b), 0.5), mul(n, 0.05)))) n = mul(n, -1);
    if (dot(n, nv) < 0.08) return;
    const s0 = Math.min(dot(a, r), dot(b, r)), s1 = Math.max(dot(a, r), dot(b, r));
    if (s1 - s0 < 0.02) return;
    faces.push({ a, b, s0, s1, z0, z1, depth: (dot(a, nv) + dot(b, nv)) / 2, kind, windows: [] });
  });
  addRing(m.main, 0, m.hMain + 1.0, 'main');
  if (m.top) addRing(m.top, m.hMain, m.hTop + 1.0, 'top');
  const wins = windowsOf(code);
  // What a core shows outside: the window of the lift hall and the door of the entrance in front, the open gallery behind.
  const cw = geoOf(code).wings;
  if (cw) [0, 1].map((i) => S.geom.wingCore(cw, i)).forEach((c) => {
    const gb = bbox([c.gallery]), C = gb.x1 - gb.x0, f = c.window.a.y;
    const openings = nv.y > 0.5 ? [{ a: c.window.a, b: c.window.b, y: f, z0: 0.3, z1: 2.5, from: 3 }, { a: { x: c.entry.x - 1.1 }, b: { x: c.entry.x + 1.1 }, y: f, z0: 0, z1: 2.4, from: 1, to: 1, door: true }] : nv.y < -0.5 ? [{ a: { x: gb.x0 + 0.2 }, b: { x: gb.x0 + C - 0.2 }, y: gb.y0, z0: 1.1, z1: 2.6, from: 3, open: true }] : [];
    openings.forEach((o) => {
      const wall = faces.find((q) => q.kind === 'main' && Math.abs(q.a.y - o.y) < 0.05 && Math.abs(q.b.y - o.y) < 0.05 && Math.min(q.a.x, q.b.x) <= o.a.x + 0.05 && Math.max(q.a.x, q.b.x) >= o.b.x - 0.05);
      const s0 = Math.min(o.a.x * r.x, o.b.x * r.x), s1 = Math.max(o.a.x * r.x, o.b.x * r.x);
      for (let n = o.from; wall && n <= Math.min(o.to || Infinity, m.b.floorsCount); n++) { const base = (n - 1) * STOREY; if (base + o.z1 <= m.hMain) wall.windows.push({ s0, s1, z0: base + o.z0, z1: base + o.z1, open: o.open, entry: o.door }); }
    });
  });
  // The floor slabs of the wave: every floor its own mould (S.geom.slabRings), a band with the glass of the balconies above.
  const geo = geoOf(code), slabs = [];
  for (let n = 1; n <= m.b.floorsCount && geo.wings; n++) {
    const W = S.geom.wingsOf(geo, n);
    S.geom.slabRings(W, 0.5).forEach((ring) => {
      const ss = ring.map((p) => dot(P(p), r)), dd = ring.map((p) => dot(P(p), nv));
      slabs.push({ s0: Math.min(...ss), s1: Math.max(...ss), z: (n - 1) * STOREY, depth: Math.max(...dd), kind: 'slab', glass: n < m.topFrom });
    });
  }
  faces.sort((p, q) => p.depth - q.depth);
  faces.forEach((f) => {
    wins.forEach((w) => {
      const o = overlap(f.a, f.b, w.a, w.b, 0.25);
      if (!o) return;
      const base = (w.floor - 1) * STOREY;
      if (base < f.z0 - 0.01 || base + 2.4 > f.z1) return;
      f.windows.push({ s0: Math.min(dot(w.a, r), dot(w.b, r)), s1: Math.max(dot(w.a, r), dot(w.b, r)), z0: base + (w.door ? 0.1 : 0.9), z1: base + 2.4 });
    });
  });
  return { faces: faces.concat(slabs).sort((p, q) => p.depth - q.depth), m };
}
// The two long facades of a block on one sheet (side = false), the two ends on another.
function facadesSheet(code, side, lang, no) {
  const t = (k, v) => T(lang, k, v);
  const views = [{ x: 0, y: -1 }, { x: 1, y: 0 }, { x: 0, y: 1 }, { x: -1, y: 0 }];
  const b = blocks.find((x) => x.code === code), rotDeg = (b.position && b.position.rotationDeg) || 0;
  const els = views.map((nv, i) => ({ nv, i })).filter((v) => v.i % 2 === (side ? 1 : 0)).map((v) => Object.assign(elevation(code, v.nv), v));
  const metres = els.map((e) => Math.max(...e.faces.map((f) => f.s1)) - Math.min(...e.faces.map((f) => f.s0)));
  const high = Math.max(...els.map((e) => Math.max(...e.faces.map((f) => f.z1 || 0))));
  const gap = side ? 60 : 24, scale = [200, 300, 400, 500, 750].find((sc) => metres.reduce((a, w) => a + w, 0) * 1000 / sc + gap + 16 <= AREA.x1 - AREA.x0 && high * 1000 / sc <= 190) || 750, k = 1000 / scale;
  const widths = metres.map((w) => w * k), total = widths.reduce((a, w) => a + w, 0) + gap;
  let x = AREA.x0 + (AREA.x1 - AREA.x0 - 10 - total) / 2;
  const ground = 225;
  const s = [];
  els.forEach((e, j) => {
    const smin = Math.min(...e.faces.map((f) => f.s0)), wpx = widths[j];
    const X = (sv) => x + (sv - smin) * k, Z = (z) => ground - z * k;
    e.faces.forEach((f) => {
      if (f.kind === 'slab') {
        // the edge of the slab; the glass of the balconies: a thin line at the height of the handrail
        if (f.glass) s.push(rectEl(X(f.s0), Z(f.z + 1.1), (f.s1 - f.s0) * k, 1.1 * k, `fill="#ffffff" fill-opacity="0.45" stroke="${INK}" stroke-width="0.08"`));
        s.push(rectEl(X(f.s0), Z(f.z), (f.s1 - f.s0) * k, 0.3 * k, `fill="#ffffff" stroke="${INK}" stroke-width="${THIN}"`));
        return;
      }
      s.push(rectEl(X(f.s0), Z(f.z1), (f.s1 - f.s0) * k, (f.z1 - f.z0) * k, `fill="#ffffff" stroke="${INK}" stroke-width="${MID}"`));
      for (let z = Math.max(STOREY, Math.ceil(f.z0 / STOREY) * STOREY); z < f.z1 - 1.0; z += STOREY) s.push(line(X(f.s0), Z(z), X(f.s1), Z(z), 0.08));
      if (f.kind === 'main') {
        // Commercial floors 1–2: shop windows along the face.
        for (let fl = 0; fl < 2; fl++) {
          const n = Math.max(1, Math.round((f.s1 - f.s0) / 3.2));
          for (let q = 0; q < n; q++) {
            const a = f.s0 + (f.s1 - f.s0) * q / n + 0.3, bb = f.s0 + (f.s1 - f.s0) * (q + 1) / n - 0.3;
            if (bb - a > 0.6) s.push(rectEl(X(a), Z(fl * STOREY + 2.7), (bb - a) * k, 2.4 * k, `fill="#e6e6e6" stroke="${INK}" stroke-width="0.1"`));
          }
        }
      }
      f.windows.forEach((w) => s.push(rectEl(X(w.s0), Z(w.z1), (w.s1 - w.s0) * k, (w.z1 - w.z0) * k, `fill="${w.entry ? '#8a8a8a' : w.open ? '#c4c4c4' : '#e6e6e6'}" stroke="${INK}" stroke-width="0.1"`)));
    });
    s.push(line(x - 6, ground, x + wpx + 5, ground, THICK));
    // the levels: the ground, the shops, the roof of the main volume, the roof of the penthouses
    [0, 2 * STOREY, e.m.hMain, e.m.top ? e.m.hTop : null].filter((z) => z != null).forEach((z) => s.push(line(x + wpx + 1, Z(z), x + wpx + 5, Z(z), THIN), text(x + wpx + 5.5, Z(z) + 0.8, (z ? '+' : '±') + z.toFixed(3), { size: 2 })));
    const sv = rot(e.nv, rotDeg * Math.PI / 180), dir = sideOf(azimuth(sv));
    s.push(text(x + wpx / 2, ground + 8, `${t('draw.facade')} ${code}-${e.i + 1}`, { size: 3.2, weight: 700, anchor: 'middle' }), text(x + wpx / 2, ground + 12.4, `(${t('draw.side.' + dir)})`, { size: 2.6, anchor: 'middle' }));
    x += wpx + gap;
  });
  s.push(scaleBar(AREA.x0 + 2, AREA.y0 + 4, scale, 20, t('draw.scale') + ' 1:' + scale, lang === 'en' ? 'm' : 'м'));
  s.push(text(AREA.x0 + 2, AREA.y1 - 2, t('draw.levels') + '. ' + (northKnown ? '' : t('draw.northPlan')), { size: 2.4 }));
  return sheet(s.join('\n'), stamp(t, `${t(side ? 'draw.facadeEnds' : 'draw.facadeLong')} · ${t('draw.block')} ${code}`, scale, no), labelsOf(t));
}

// ---------- section ----------
// The cut through the core of a block, along the core: intervals of the line inside the outline, the core, the lifts, the stairs.
function intervals(ring, c, u) {
  const ts = [];
  edges(ring).forEach(([a, b]) => {
    const d = sub(b, a), den = u.x * d.y - u.y * d.x;
    if (Math.abs(den) < 1e-9) return;
    const w = sub(a, c), t = (w.x * d.y - w.y * d.x) / den, s2 = (w.x * u.y - w.y * u.x) / den;
    if (s2 >= -1e-9 && s2 <= 1 + 1e-9) ts.push(t);
  });
  ts.sort((p, q) => p - q);
  const out = [];
  for (let i = 0; i + 1 < ts.length; i++) if (contains(ring, add(c, mul(u, (ts[i] + ts[i + 1]) / 2)))) out.push([ts[i], ts[i + 1]]);
  return out;
}
// 1–1 goes along the block through the lifts of each wing (at the seam it steps over to the other wing's lifts), 2–2 — across
// the first entrance: the open gallery, the stairs, the hall, the lifts.
export function sectionOf(code, across) {
  const m = blockMassing(code), fl = typical(code), geo = geoOf(code), winged = !!geo.wings;
  const seam = winged ? bbox([fl.cores[0].poly]).x1 : null;
  let parts, u = { x: 1, y: 0 };
  if (across) { const l = bbox([fl.cores[0].stair]), q = bbox([fl.cores[0].lifts[2]]); u = { x: 0, y: 1 }; parts = [{ c: { x: (Math.max(l.x0, q.x0) + Math.min(l.x1, q.x1)) / 2 + 0.2, y: 0 }, from: -Infinity, to: Infinity }]; }
  else if (winged) parts = fl.cores.map((c, i) => ({ c: { x: 0, y: centroid(c.lifts[0]).y }, from: i ? seam : -Infinity, to: i ? Infinity : seam }));
  else parts = [{ c: { x: 0, y: centroid(fl.cores[0].poly).y }, from: -Infinity, to: Infinity }];
  const cut = (ring) => parts.flatMap((p) => intervals(ring.map(P), p.c, u).map(([a, b]) => [Math.max(a, p.from), Math.min(b, p.to)]).filter(([a, b]) => b - a > 0.05));
  const slabs = {}; if (winged) for (let n = 1; n <= m.b.floorsCount; n++) slabs[n] = S.geom.slabRings(S.geom.wingsOf(geo, n), 0.5).flatMap(cut);
  const core = fl.cores[0];
  return { m, winged, across: !!across, seam: across ? null : seam, main: cut(m.main), top: m.top ? cut(m.top) : [], slabs, lifts: (across ? core.lifts : fl.cores.flatMap((q) => q.lifts)).map((l) => cut(l)[0]).filter(Boolean).sort((p, q) => p[0] - q[0]), stair: across ? cut(core.stair)[0] : null, gallery: across && core.rooms ? cut(core.rooms.gallery)[0] : null };
}
function sectionSheet(code, lang, no) {
  const t = (k, v) => T(lang, k, v);
  const secs = [sectionOf(code, false), sectionOf(code, true)];
  const span = (sc) => { const all = sc.main.flat().concat(sc.top.flat()); return [Math.min(...all), Math.max(...all)]; };
  const gap = 52, metres = secs.reduce((a, sc) => a + span(sc)[1] - span(sc)[0], 0), deep = PARKING_LEVELS * STOREY;
  const scale = [300, 400, 500, 750].find((sc) => metres * 1000 / sc + gap <= AREA.x1 - AREA.x0 - 50 && (secs[0].m.hTop + deep + 4) * 1000 / sc <= 205) || 750, k = 1000 / scale;
  const widths = secs.map((sc) => (span(sc)[1] - span(sc)[0]) * k), total = widths.reduce((a, w) => a + w, 0) + gap;
  let x = AREA.x0 + (AREA.x1 - AREA.x0 - total) / 2;
  const ground = 232 - deep * k - 6;
  const s = [];
  secs.forEach((sc, i) => {
    const [t0, t1] = span(sc), X = (tv) => x + (tv - t0) * k, Z = (z) => ground - z * k;
    const W = widths[i];
    // Soil under the ground line around the parking.
    s.push(hatch([[{ x: x - 12, y: Z(0) }, { x: x + W + 12, y: Z(0) }, { x: x + W + 12, y: Z(0) + deep * k + 4 }, { x: x - 12, y: Z(0) + deep * k + 4 }]], 1.2, 0.1));
    sc.main.forEach(([a, b]) => s.push(rectEl(X(a), Z(0), (b - a) * k, deep * k + 0.6, 'fill="#ffffff" stroke="none"')));
    s.push(line(x - 14, Z(0), x + W + 14, Z(0), THICK));
    const slab = (a, b, z) => s.push(rectEl(X(a), Z(z), (b - a) * k, 0.25 * k, `fill="${INK}" stroke="none"`));
    const wall = (tv, z0, z1, th = 0.4) => s.push(rectEl(X(tv) - th * k / 2, Z(z1), th * k, (z1 - z0) * k, `fill="${INK}" stroke="none"`));
    const [m0, m1] = [Math.min(...sc.main.flat()), Math.max(...sc.main.flat())];
    for (let z = -deep; z <= sc.m.hMain + 1e-6; z += STOREY) slab(m0, m1, z);
    // the slabs reach out of the walls (the wave): each floor its own; the handrail of the balcony
    Object.entries(sc.slabs).forEach(([n, list]) => list.forEach(([a, b]) => { const z = (n - 1) * STOREY; slab(a, b, z); if (z < sc.m.hMain) [[a, m0], [b, m1]].forEach(([e, w]) => { if (Math.abs(e - w) > 0.5 && (e < m0 || e > m1)) s.push(line(X(e), Z(z), X(e), Z(z + 1.1), THIN)); }); }));
    // the outer walls; the open gallery has a railing instead of a wall, the wall stands behind it
    const back = sc.gallery ? sc.gallery[1] : m0;
    wall(back, 0, sc.m.hMain + 1.0); if (sc.gallery) { wall(m0, -deep - 0.25, 2 * STOREY); for (let z = 2 * STOREY; z < sc.m.hMain; z += STOREY) s.push(rectEl(X(m0), Z(z + 1.1), 0.12 * k, 1.1 * k, `fill="${INK}"`)); } else wall(m0, -deep - 0.25, 0);
    wall(m1, -deep - 0.25, sc.m.hMain + 1.0);
    slab(m0 - 0.6, m1 + 0.6, -deep - 0.5);
    if (sc.top.length) { const a = Math.min(...sc.top.flat()), b = Math.max(...sc.top.flat()); slab(a, b, sc.m.hTop); wall(a, sc.m.hMain, sc.m.hTop + 1.0); wall(b, sc.m.hMain, sc.m.hTop + 1.0); }
    // the fire wall and the seam between the wings, from the parking to above the roof
    if (sc.seam != null) s.push(line(X(sc.seam) - 0.35, Z(-deep), X(sc.seam) - 0.35, Z(sc.m.hTop + 1), MID), line(X(sc.seam) + 0.35, Z(-deep), X(sc.seam) + 0.35, Z(sc.m.hTop + 1), MID));
    // Lift shafts from the bottom of the parking to above the roof, a cabin at a few levels.
    const roof = Math.max(sc.m.hMain, sc.m.hTop) + 1.5;
    sc.lifts.forEach(([a, b]) => {
      s.push(rectEl(X(a), Z(roof), (b - a) * k, (roof + deep) * k, 'fill="#ffffff"'));
      wall(a, -deep, roof, 0.2); wall(b, -deep, roof, 0.2); s.push(rectEl(X(a) - 0.1 * k, Z(roof + 0.2), (b - a + 0.2) * k, 0.25 * k, `fill="${INK}"`));
      [-deep, 0, Math.round(sc.m.hMain / 2 / STOREY) * STOREY].forEach((z) => s.push(rectEl(X(a + 0.2), Z(z + 2.3), (b - a - 0.4) * k, 2.2 * k, `fill="#ffffff" stroke="${INK}" stroke-width="${THIN}"`)));
    });
    // the stairs: two flights a storey, the landing between them
    if (sc.stair) {
      const [a, b] = sc.stair, L = 1.3;
      s.push(rectEl(X(a), Z(sc.m.hTop), (b - a) * k, (sc.m.hTop + deep) * k, 'fill="#ffffff"')); wall(b, -deep, sc.m.hTop, 0.2); wall(a, -deep, sc.m.hTop, 0.2); slab(a, b, sc.m.hTop);
      for (let z = -deep; z < sc.m.hTop - 1e-6; z += STOREY) { slab(a, a + L, z); slab(b - L, b, z + STOREY / 2); s.push(line(X(a + L), Z(z), X(b - L), Z(z + STOREY / 2), MID), line(X(b - L), Z(z + STOREY / 2), X(a + L), Z(z + STOREY), MID, ' stroke-dasharray="1 0.6"')); }
    }
    // Floor numbers on the left, levels on the right.
    for (let n = -PARKING_LEVELS; n <= sc.m.b.floorsCount; n++) { if (n === 0) continue; const z = (n > 0 ? n - 1 : n) * STOREY; s.push(text(x - (n > 2 ? 9 : 4), Z(z + 1.1), String(n), { size: 2, anchor: 'end', halo: n < 0 })); }
    [0, 2 * STOREY, sc.m.hMain, sc.m.hTop, -deep].forEach((z) => s.push(line(X(t1) + 9, Z(z), X(t1) + 13, Z(z), THIN), text(X(t1) + 15, Z(z) + 0.8, (z > 0 ? '+' : z < 0 ? '−' : '±') + Math.abs(z).toFixed(3), { size: 2, halo: true })));
    if (!sc.across) s.push(text(x + W * 0.22, Z(-1.5) + 1.2, t('draw.parking'), { size: 2.4, anchor: 'middle', halo: true }), text(x + W * 0.22, Z(STOREY * 1.5) + 1.2, t('draw.shops'), { size: 2.4, anchor: 'middle', halo: true }));
    if (sc.seam != null) [[t0, sc.seam, 1], [sc.seam, t1, 2]].forEach(([a, b, n]) => s.push(text(X((a + b) / 2), ground + deep * k + 7.4, t('unit.entrance') + ' ' + n, { size: 2.4, anchor: 'middle' })));
    s.push(text(x + W / 2, ground + deep * k + 12, sc.across ? '2–2' : '1–1', { size: 3.4, weight: 700, anchor: 'middle' }));
    if (sc.across) s.push(text(x + W / 2, ground + deep * k + 7.4, t('unit.entrance') + ' 1', { size: 2.4, anchor: 'middle' }));
    x += W + gap;
  });
  s.push(scaleBar(AREA.x0 + 2, AREA.y0 + 4, scale, 20, t('draw.scale') + ' 1:' + scale, lang === 'en' ? 'm' : 'м'));
  s.push(text(AREA.x0 + 2, AREA.y1 + 8, t('draw.levels') + '.', { size: 2.4 }));
  return sheet(s.join('\n'), stamp(t, `${t('draw.section')} · ${t('draw.block')} ${code}`, scale, no), labelsOf(t));
}

// The sheets in album order (the album and the gallery read this list).
export function sheets() {
  const list = [{ id: 'genplan', make: genplan, kind: 'genplan' }];
  blocks.forEach((b) => {
    const typ = typical(b.code), top = topFloor(b.code);
    if (typ) list.push({ id: `floor-${b.code}-typ`, make: (l, no) => floorSheet(typ, l, no), kind: 'floor' });
    if (top) list.push({ id: `floor-${b.code}-top`, make: (l, no) => floorSheet(top, l, no), kind: 'floor' });
    if (typ && wingsAt(typ)) [0, 1].forEach((wi) => list.push({ id: `entrance-${b.code}-${wi + 1}`, make: (l, no) => entranceSheet(typ, wi, l, no), kind: 'entrance' }));
  });
  blocks.forEach((b) => [false, true].forEach((side) => list.push({ id: `facades-${b.code}${side ? '-side' : ''}`, make: (l, no) => facadesSheet(b.code, side, l, no), kind: 'facade' })));
  blocks.forEach((b) => list.push({ id: `section-${b.code}`, make: (l, no) => sectionSheet(b.code, l, no), kind: 'section' }));
  return list;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const list = sheets();
  // The house sheets are shown as pictures (the gallery): their stamp gets the date they were drawn.
  const d = new Date(), p2 = (v) => String(v).padStart(2, '0'), issued = p2(d.getDate()) + '.' + p2(d.getMonth() + 1) + '.' + d.getFullYear();
  list.forEach((sh, i) => ['ru', 'tg', 'en'].forEach((lang) => writeFileSync(out + sh.id + '.' + lang + '.svg', sh.make(lang, i + 2).split('{{date}}').join(issued) + '\n')));
  writeFileSync(out + 'sheets.json', JSON.stringify(list.map((sh) => ({ id: sh.id, kind: sh.kind }))) + '\n');
  console.log('листов дома:', list.length, '× 3 языка');
}
void pline; void dist; void area;
