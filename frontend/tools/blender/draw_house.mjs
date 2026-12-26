// Drawings of the whole complex (A3 landscape, one file per sheet and language):
//   genplan — the site: the blocks in their places, the yard, the football pitch, the playground, the parking ramp, north;
//   floor-<block>-<typ|top> — the floor of a block: every apartment with its number, rooms and area, the corridor, the lifts
//     and the stairs (the apartments' rooms come from the same plans as the apartment sheets);
//   facades-<block> — the four elevations of a block (1:500), windows where the plans have them;
//   section — section 1–1 of every block through its lifts and the underground parking (1:400).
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
    if (z.kind === 'entrance') { s.push(poly(pts, `fill="${INK}" stroke="${INK}" stroke-width="${THIN}"`)); return; }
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
function floorSheet(fl, lang, no) {
  const t = (k, v) => T(lang, k, v);
  const ring = fl.footprint.map(P);
  const bb = bbox([ring]);
  const scale = (bb.x1 - bb.x0) * 5 + 40 <= AREA.x1 - AREA.x0 && (bb.y1 - bb.y0) * 5 + 40 <= AREA.y1 - AREA.y0 ? 200 : 400;
  const k = 1000 / scale;
  const W = (bb.x1 - bb.x0) * k, H = (bb.y1 - bb.y0) * k;
  const ox = AREA.x0 + (AREA.x1 - AREA.x0 - W) / 2 - bb.x0 * k, oy = AREA.y0 + (AREA.y1 - AREA.y0 - H) / 2 - bb.y0 * k;
  const X = (p) => ({ x: ox + p.x * k, y: oy + p.y * k });
  const s = [];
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
  // Windows: a white gap in the outer wall with the glass line.
  fl.units.forEach((u) => {
    const plan = plans[u.key];
    plan.windows.forEach((w) => {
      const a = toFloor(plan, w.a, u), b = toFloor(plan, w.b, u), uu = norm(sub(b, a)), nn = { x: -uu.y, y: uu.x };
      const q = [add(a, mul(nn, 0.2)), add(b, mul(nn, 0.2)), add(b, mul(nn, -0.2)), add(a, mul(nn, -0.2))].map(X);
      s.push(poly(q, `fill="#ffffff" stroke="${INK}" stroke-width="${THIN}"`));
      const p1 = X(a), p2 = X(b); s.push(line(p1.x, p1.y, p2.x, p2.y, THIN));
    });
  });
  // The core (one per wing): lifts (a box with a cross), the stairs, the rooms of a wing's core.
  fl.cores.forEach((core) => {
  s.push(poly(core.poly.map(X), `fill="#ffffff" stroke="${INK}" stroke-width="${THICK}"`));
  // the stairwell of a corridor section: its own slot opposite the lifts
  if (core.stairPoly) s.push(poly(core.stairPoly.map(X), `fill="#ffffff" stroke="${INK}" stroke-width="${THICK}"`));
  if (core.rooms) Object.values(core.rooms).forEach((r) => s.push(poly(r.map(X), `fill="none" stroke="${INK}" stroke-width="${THIN}"`)));
  core.lifts.forEach((l) => { const q = l.map(X); s.push(poly(q, `fill="#ffffff" stroke="${INK}" stroke-width="${MID}"`), line(q[0].x, q[0].y, q[2].x, q[2].y, THIN), line(q[1].x, q[1].y, q[3].x, q[3].y, THIN)); });
  const st = core.stair.map(X);
  s.push(poly(st, `fill="#ffffff" stroke="${INK}" stroke-width="${MID}"`));
  for (let i = 1; i < 10; i++) { const a = add(st[0], mul(sub(st[1], st[0]), i / 10)), b = add(st[3], mul(sub(st[2], st[3]), i / 10)); s.push(line(a.x, a.y, b.x, b.y, THIN)); }
  const cc = X(centroid(core.poly));
  if (core.entrance) s.push(text(cc.x, cc.y + 0.8, t('unit.entrance') + ' ' + core.entrance, { size: 2.2, weight: 700, anchor: 'middle', halo: true }));
  else s.push(text(cc.x, cc.y + 8.5, t('draw.lifts') + ' · ' + t('draw.stair'), { size: 2.2, anchor: 'middle', halo: true }));
  });
  // Labels of the apartments: numbers on the floors of this type, rooms, area.
  fl.units.forEach((u) => {
    const c = X(S.geom.pole(u.poly.map((p) => ({ x: p.x, y: p.y }))));
    const kind = u.kind === 'Penthouse' ? t('kind.penthouseOne') : t('layouts.type' + Math.min(4, u.rooms));
    s.push(text(c.x, c.y - 1.6, nums(u.numbers), { size: 2.6, weight: 700, anchor: 'middle', halo: true }), text(c.x, c.y + 1.6, kind, { size: 2.1, anchor: 'middle', halo: true }), text(c.x, c.y + 4.4, num(lang, u.area, 1) + ' ' + t('draw.m2'), { size: 2.3, weight: 600, anchor: 'middle', halo: true }));
  });
  // Overall dimensions.
  const reach = bbox([ring, ...fl.slabs]); // the dimension lines stand clear of the balconies
  const dy = oy + reach.y1 * k + 7, dx = ox + reach.x0 * k - 7;
  s.push(line(ox + bb.x0 * k, dy, ox + bb.x1 * k, dy, THIN), line(ox + bb.x0 * k - 0.9, dy + 0.9, ox + bb.x0 * k + 0.9, dy - 0.9, MID), line(ox + bb.x1 * k - 0.9, dy + 0.9, ox + bb.x1 * k + 0.9, dy - 0.9, MID));
  s.push(text((ox + bb.x0 * k + ox + bb.x1 * k) / 2, dy - 1, String(Math.round((bb.x1 - bb.x0) * 100) * 10), { size: 2.4, anchor: 'middle' }));
  s.push(line(dx, oy + bb.y0 * k, dx, oy + bb.y1 * k, THIN), line(dx - 0.9, oy + bb.y0 * k + 0.9, dx + 0.9, oy + bb.y0 * k - 0.9, MID), line(dx - 0.9, oy + bb.y1 * k + 0.9, dx + 0.9, oy + bb.y1 * k - 0.9, MID));
  s.push(text(dx - 1, (oy + bb.y0 * k + oy + bb.y1 * k) / 2, String(Math.round((bb.y1 - bb.y0) * 100) * 10), { size: 2.4, anchor: 'middle', rotate: -90 }));
  s.push(northArrow(AREA.x1 - 14, AREA.y0 + 14, fl.north, t('draw.north'), northKnown ? '' : t('draw.northPlan')));
  s.push(scaleBar(AREA.x0 + 2, AREA.y0 + 8, scale, 10, t('draw.scale') + ' 1:' + scale, lang === 'en' ? 'm' : 'м'));
  const floorsText = fl.floors.length > 1 ? `${t('draw.floors')} ${fl.floors[0]}–${fl.floors[fl.floors.length - 1]}` : `${t('draw.floor')} ${fl.floors[0]}`;
  const sum = fl.units.reduce((a, u) => a + u.area, 0);
  s.push(text(AREA.x0 + 2, AREA.y1 - 2, `${t('draw.block')} ${fl.block} · ${floorsText}`, { size: 2.4 }));
  return sheet(s.join('\n'), stamp(t, `${fl.top ? t('draw.topPlan') : t('draw.floorPlan')} · ${t('draw.block')} ${fl.block} · ${floorsText}`, scale, no, num(lang, sum, 1) + ' ' + t('draw.m2')), labelsOf(t));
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
    faces.push({ a, b, s0, s1, z0, z1, depth: (dot(a, nv) + dot(b, nv)) / 2, kind });
  });
  addRing(m.main, 0, m.hMain + 1.0, 'main');
  if (m.top) addRing(m.top, m.hMain, m.hTop + 1.0, 'top');
  const wins = windowsOf(code);
  faces.sort((p, q) => p.depth - q.depth);
  faces.forEach((f) => {
    f.windows = [];
    wins.forEach((w) => {
      const o = overlap(f.a, f.b, w.a, w.b, 0.25);
      if (!o) return;
      const base = (w.floor - 1) * STOREY;
      if (base < f.z0 - 0.01 || base + 2.4 > f.z1) return;
      f.windows.push({ s0: Math.min(dot(w.a, r), dot(w.b, r)), s1: Math.max(dot(w.a, r), dot(w.b, r)), z0: base + (w.door ? 0.1 : 0.9), z1: base + 2.4 });
    });
  });
  return { faces, m };
}
function facadesSheet(code, lang, no) {
  const t = (k, v) => T(lang, k, v);
  const views = [{ x: 0, y: -1 }, { x: 1, y: 0 }, { x: 0, y: 1 }, { x: -1, y: 0 }];
  const b = blocks.find((x) => x.code === code), rotDeg = (b.position && b.position.rotationDeg) || 0;
  const els = views.map((nv) => Object.assign(elevation(code, nv), { nv }));
  const metres = els.map((e) => Math.max(...e.faces.map((f) => f.s1)) - Math.min(...e.faces.map((f) => f.s0)));
  // the four sides and their levels fit the sheet: 1:500, a longer block — 1:750
  const gap = 14, scale = metres.reduce((a, w) => a + w, 0) * 2 + gap * 4 <= AREA.x1 - AREA.x0 ? 500 : 750, k = 1000 / scale;
  const widths = metres.map((w) => w * k), total = widths.reduce((a, w) => a + w, 0) + gap * 3;
  let x = AREA.x0 + (AREA.x1 - AREA.x0 - total) / 2;
  const ground = AREA.y1 - 40;
  const s = [];
  els.forEach((e, i) => {
    const smin = Math.min(...e.faces.map((f) => f.s0));
    const X = (sv) => x + (sv - smin) * k, Z = (z) => ground - z * k;
    e.faces.forEach((f) => {
      s.push(rectEl(X(f.s0), Z(f.z1), (f.s1 - f.s0) * k, (f.z1 - f.z0) * k, `fill="#ffffff" stroke="${INK}" stroke-width="${MID}"`));
      for (let z = Math.max(STOREY, Math.ceil(f.z0 / STOREY) * STOREY); z < f.z1 - 1.0; z += STOREY) s.push(line(X(f.s0), Z(z), X(f.s1), Z(z), 0.08));
      if (f.kind === 'main') {
        // Commercial floors 1–2: shop windows along the face.
        for (let fl = 0; fl < 2; fl++) {
          const n = Math.max(1, Math.round((f.s1 - f.s0) / 3.2));
          for (let j = 0; j < n; j++) {
            const a = f.s0 + (f.s1 - f.s0) * j / n + 0.3, bb = f.s0 + (f.s1 - f.s0) * (j + 1) / n - 0.3;
            if (bb - a > 0.6) s.push(rectEl(X(a), Z(fl * STOREY + 2.7), (bb - a) * k, 2.4 * k, `fill="#e6e6e6" stroke="${INK}" stroke-width="0.1"`));
          }
        }
      }
      f.windows.forEach((w) => s.push(rectEl(X(w.s0), Z(w.z1), (w.s1 - w.s0) * k, (w.z1 - w.z0) * k, `fill="#e6e6e6" stroke="${INK}" stroke-width="0.1"`)));
    });
    const wpx = widths[i];
    s.push(line(x - 6, ground, x + wpx + 6, ground, THICK));
    const top = Math.max(...e.faces.map((f) => f.z1));
    s.push(text(x + wpx + 2, Z(0) - 1, '±0.000', { size: 1.8 }), text(x + wpx + 2, Z(e.m.hMain) - 1, '+' + e.m.hMain.toFixed(3), { size: 1.8 }));
    if (e.m.top) s.push(text(x + wpx + 2, Z(e.m.hTop) - 1, '+' + e.m.hTop.toFixed(3), { size: 1.8 }));
    const sv = rot(e.nv, rotDeg * Math.PI / 180), side = sideOf(azimuth(sv));
    s.push(text(x + wpx / 2, ground + 8, `${t('draw.facade')} ${code}-${i + 1}`, { size: 3, weight: 700, anchor: 'middle' }), text(x + wpx / 2, ground + 12, `(${t('draw.side.' + side)})`, { size: 2.4, anchor: 'middle' }));
    void top;
    x += wpx + gap;
  });
  s.push(scaleBar(AREA.x0 + 2, AREA.y0 + 8, scale, 20, t('draw.scale') + ' 1:' + scale, lang === 'en' ? 'm' : 'м'));
  s.push(text(AREA.x0 + 2, AREA.y1 - 2, t('draw.levels') + '. ' + (northKnown ? '' : t('draw.northPlan')), { size: 2.4 }));
  return sheet(s.join('\n'), stamp(t, `${t('draw.facade')} · ${t('draw.block')} ${code}`, scale, no), labelsOf(t));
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
export function sectionOf(code) {
  const m = blockMassing(code), fl = typical(code);
  // through the lifts of the first core, along the block
  const core = fl.cores[0], c = core.entrance ? centroid(core.lifts[0]) : centroid(core.poly), u = norm(sub(core.poly[1], core.poly[0]));
  return { m, main: intervals(m.main, c, u), top: m.top ? intervals(m.top, c, u) : [], lifts: fl.cores.flatMap((q) => q.lifts).map((l) => intervals(l.map(P), c, u)[0]).filter(Boolean).sort((p, q) => p[0] - q[0]), stair: intervals(core.stair.map(P), c, u)[0], core: intervals(core.poly.map(P), c, u)[0] };
}
function sectionSheet(lang, no) {
  const t = (k, v) => T(lang, k, v);
  const secs = blocks.map((b) => Object.assign(sectionOf(b.code), { code: b.code }));
  const span = (sc) => { const all = sc.main.flat().concat(sc.top.flat()); return [Math.min(...all), Math.max(...all)]; };
  const gap = 30, metres = secs.reduce((a, sc) => a + span(sc)[1] - span(sc)[0], 0);
  const scale = metres * 2.5 + gap * (secs.length - 1) <= AREA.x1 - AREA.x0 - 40 ? 400 : 500, k = 1000 / scale;
  const widths = secs.map((sc) => (span(sc)[1] - span(sc)[0]) * k);
  const total = widths.reduce((a, w) => a + w, 0) + gap * (secs.length - 1);
  let x = AREA.x0 + 20 + (AREA.x1 - AREA.x0 - 20 - total) / 2;
  const ground = AREA.y1 - 46;
  const s = [];
  const deep = PARKING_LEVELS * STOREY;
  secs.forEach((sc, i) => {
    const [t0, t1] = span(sc), X = (tv) => x + (tv - t0) * k, Z = (z) => ground - z * k;
    const W = widths[i];
    // Soil under the ground line around the parking.
    s.push(hatch([[{ x: x - 10, y: Z(0) }, { x: x + W + 10, y: Z(0) }, { x: x + W + 10, y: Z(0) + deep * k + 4 }, { x: x - 10, y: Z(0) + deep * k + 4 }]], 1.2, 0.1));
    sc.main.forEach(([a, b]) => s.push(rectEl(X(a), Z(0), (b - a) * k, deep * k + 0.6, 'fill="#ffffff" stroke="none"')));
    s.push(line(x - 12, Z(0), x + W + 12, Z(0), THICK));
    const slab = (a, b, z) => s.push(rectEl(X(a), Z(z), (b - a) * k, 0.25 * k, `fill="${INK}" stroke="none"`));
    const wall = (tv, z0, z1, th = 0.4) => s.push(rectEl(X(tv) - th * k / 2, Z(z1), th * k, (z1 - z0) * k, `fill="${INK}" stroke="none"`));
    sc.main.forEach(([a, b]) => {
      for (let z = -deep; z <= sc.m.hMain + 1e-6; z += STOREY) slab(a, b, z);
      wall(a, -deep - 0.25, sc.m.hMain + 1.0); wall(b, -deep - 0.25, sc.m.hMain + 1.0);
      slab(a - 0.6, b + 0.6, -deep - 0.5);
    });
    sc.top.forEach(([a, b]) => { slab(a, b, sc.m.hTop); wall(a, sc.m.hMain, sc.m.hTop + 1.0); wall(b, sc.m.hMain, sc.m.hTop + 1.0); });
    // Lift shafts from the bottom of the parking to above the roof, a cabin at a few levels.
    const roof = Math.max(sc.m.hMain, sc.m.hTop) + 1.5;
    sc.lifts.forEach(([a, b]) => {
      wall(a, -deep, roof, 0.2); wall(b, -deep, roof, 0.2);
      [-deep, 0, Math.round(sc.m.hMain / 2 / STOREY) * STOREY].forEach((z) => s.push(rectEl(X(a + 0.2), Z(z + 2.3), (b - a - 0.4) * k, 2.2 * k, `fill="#ffffff" stroke="${INK}" stroke-width="${THIN}"`)));
    });
    sc.lifts.forEach(([a, b]) => s.push(rectEl(X(a) - 0.1 * k, Z(roof + 0.2), (b - a + 0.2) * k, 0.25 * k, `fill="${INK}"`)));
    if (sc.stair) {
      const [a, b] = sc.stair;
      for (let z = -deep; z < sc.m.hMain - 1e-6; z += STOREY) s.push(line(X(a + 0.3), Z(z), X(b - 0.3), Z(z + STOREY / 2), MID), line(X(b - 0.3), Z(z + STOREY / 2), X(a + 0.3), Z(z + STOREY), THIN, ' stroke-dasharray="1 0.6"'));
    }
    // Floor numbers on the left, levels on the right.
    for (let n = -PARKING_LEVELS; n <= sc.m.b.floorsCount; n++) { if (n === 0) continue; const z = (n > 0 ? n - 1 : n) * STOREY; s.push(text(x - 3, Z(z + 1.2), String(n), { size: 1.8, anchor: 'end' })); }
    [0, 2 * STOREY, sc.m.hMain, sc.m.hTop, -deep].forEach((z) => s.push(line(X(t1) + 2, Z(z), X(t1) + 6, Z(z), THIN), text(X(t1) + 7, Z(z) - 0.8, (z > 0 ? '+' : z < 0 ? '−' : '±') + Math.abs(z).toFixed(3), { size: 1.8, halo: true })));
    s.push(text(x + W / 2, Z(-deep / 2) + 1, t('draw.parking'), { size: 2.2, anchor: 'middle', halo: true }), text(x + W / 2, Z(STOREY * 1.5) + 1, t('draw.shops'), { size: 2.2, anchor: 'middle', halo: true }));
    s.push(text(x + W / 2, ground + deep * k + 12, `${t('draw.block')} ${sc.code}`, { size: 3.2, weight: 700, anchor: 'middle' }));
    x += W + gap;
  });
  s.push(scaleBar(AREA.x0 + 2, AREA.y0 + 8, scale, 20, t('draw.scale') + ' 1:' + scale, lang === 'en' ? 'm' : 'м'));
  s.push(text(AREA.x0 + 2, AREA.y1 - 2, t('draw.levels') + '.', { size: 2.4 }));
  return sheet(s.join('\n'), stamp(t, t('draw.section'), scale, no), labelsOf(t));
}

// The sheets in album order (the album and the gallery read this list).
export function sheets() {
  const list = [{ id: 'genplan', make: genplan, kind: 'genplan' }];
  blocks.forEach((b) => {
    const typ = typical(b.code), top = topFloor(b.code);
    if (typ) list.push({ id: `floor-${b.code}-typ`, make: (l, no) => floorSheet(typ, l, no), kind: 'floor' });
    if (top) list.push({ id: `floor-${b.code}-top`, make: (l, no) => floorSheet(top, l, no), kind: 'floor' });
  });
  blocks.forEach((b) => list.push({ id: `facades-${b.code}`, make: (l, no) => facadesSheet(b.code, l, no), kind: 'facade' }));
  list.push({ id: 'section', make: sectionSheet, kind: 'section' });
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
