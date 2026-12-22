// Data for the drawings and the Blender scenes: the blocks, floors and apartments of the complex from the API (only geometry
// and facts: no prices, no statuses), and the plans of the apartments made by the site's own code (planirovki-data.js,
// geometriya-blok-script.js — the same plans the catalog draws). Equal plans are one plan (the key is a hash of its rooms),
// so a typical floor repeated 19 times gives 8 plans, not 152.
//   node frontend/tools/blender/export_data.mjs --api http://localhost:5198/api/v1 --org nekruz   → data/estate.json + plans
//   node frontend/tools/blender/export_data.mjs                                                    → plans from data/estate.json
// Writes data/plans.json (geometry, furniture, north) and frontend/img/plans/manifest.json (which apartment has which plan).
// Fails when the rooms of a plan differ from the apartment's area in the API by more than 3 % or furniture collides.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { P, rot, sub, add, mul, norm, len, dist, edges, contains, bbox, hash, round, segDist } from './lib/geo.mjs';
import { furnish, collisions } from './lib/furniture.mjs';

const root = fileURLToPath(new URL('../../../', import.meta.url));
const here = fileURLToPath(new URL('./', import.meta.url));
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };

async function fromApi(base, org) {
  const get = async (path) => { const r = await fetch(base + path); if (!r.ok) throw new Error(path + ': ' + r.status); return r.json(); };
  const all = async (path) => { const out = []; for (let page = 1; ; page++) { const j = await get(path + (path.includes('?') ? '&' : '?') + 'page=' + page + '&pageSize=100'); out.push(...j.items); if (out.length >= j.totalCount || !j.items.length) return out; } };
  const brand = await get('/public/brand?slug=' + encodeURIComponent(org));
  const blocks = (await all('/buildings?organization=' + encodeURIComponent(org))).filter((b) => b.blockCode && b.footprint);
  const out = [];
  for (const b of blocks.sort((p, q) => p.sortOrder - q.sortOrder)) {
    const floors = await all('/buildings/' + b.id + '/floors');
    const apts = [];
    for (let page = 1; ; page++) { const j = await get('/buildings/' + b.id + '/apartments?page=' + page + '&pageSize=1000'); apts.push(...j.items); if (apts.length >= j.totalCount || !j.items.length) break; }
    out.push({
      code: b.blockCode, name: { ru: b.nameRu, tg: b.nameTg, en: b.nameEn }, floorsCount: b.floorsCount, footprint: b.footprint, setbacks: b.setbacks || [],
      sitePosition: b.sitePosition, facadeAzimuthDeg: b.tour && b.tour.facadeAzimuthDeg != null ? b.tour.facadeAzimuthDeg : null, elevators: b.elevatorsCount || 0,
      floors: floors.sort((p, q) => p.number - q.number).map((f) => ({
        number: f.number, kind: f.isParking ? 'parking' : f.isCommercial ? 'commercial' : 'residential',
        units: apts.filter((a) => a.floorId === f.id).sort((p, q) => p.planSlot - q.planSlot)
          .map((a) => ({ number: a.number, slot: a.planSlot, rooms: a.rooms, area: a.area, kind: a.kind, terraceArea: a.terraceArea || null })),
      })),
    });
  }
  return { org, name: brand.name, sitePlan: brand.sitePlan || null, address: blocks[0] && blocks[0].address, blocks: out };
}

// The site's geometry code in a sandbox, as in frontend/tools/plans/golden.mjs.
function siteCode() {
  const ctx = { window: {} };
  vm.createContext(ctx);
  for (const f of ['frontend/js/geometriya-blok-script.js', 'frontend/js/planirovki-data.js']) vm.runInContext(readFileSync(root + f, 'utf8'), ctx, { filename: f });
  return ctx.window.S;
}

// Azimuth (clockwise from north; north is −y of the site plan) of the outward normal of edge a→b of the ring, block turned rotDeg.
function outwardAzimuth(ring, a, b, rotDeg) {
  const l = dist(a, b); let n = { x: (b.y - a.y) / l, y: -(b.x - a.x) / l };
  const m = mul(add(a, b), 0.5);
  if (contains(ring, add(m, mul(n, 0.25)))) n = mul(n, -1);
  const r = rot(n, rotDeg * Math.PI / 180);
  return ((Math.atan2(r.x, -r.y) * 180 / Math.PI) % 360 + 360) % 360;
}

function build(estate) {
  const S = siteCode();
  // org — the developer whose drawings these are: the server gives them only to its apartments and its leaders.
  const plans = {}, floorsOut = [], manifest = { org: estate.org || arg('org', 'nekruz'), plans: {}, blocks: {} }, problems = [], warnings = [];
  const site = { boundary: estate.sitePlan ? estate.sitePlan.boundary : null, zones: estate.sitePlan ? estate.sitePlan.zones : [], blocks: [] };

  for (const b of estate.blocks) {
    const blockGeo = { footprint: b.footprint, setbacks: b.setbacks, floors: b.floorsCount, floorsCount: b.floorsCount };
    const ring = S.geom.expand(b.footprint).map(P);
    const rotDeg = (b.sitePosition && b.sitePosition.rotationDeg) || 0;
    // The main facade (the longest edge) and the developer's azimuth of it: the difference turns the north.
    let main = 0, best = -1; edges(ring).forEach(([p, q], i) => { if (dist(p, q) > best + 1e-9) { best = dist(p, q); main = i; } });
    const mainAz = Math.round(outwardAzimuth(ring, ring[main], ring[(main + 1) % ring.length], rotDeg)) % 360;
    const delta = b.facadeAzimuthDeg != null ? b.facadeAzimuthDeg - mainAz : 0;
    const northSite = { x: Math.sin(-delta * Math.PI / 180), y: -Math.cos(-delta * Math.PI / 180) };
    const northBlock = rot(northSite, -rotDeg * Math.PI / 180);
    site.blocks.push({ code: b.code, floorsCount: b.floorsCount, footprint: ring, top: b.setbacks.length ? S.geom.expand(b.setbacks[0].footprint).map(P) : null, topFrom: b.setbacks.length ? b.setbacks[0].fromFloor : null, position: b.sitePosition, elevators: b.elevators });
    manifest.blocks[b.code] = [];

    // Floors with the same outline, depth and apartments are one floor type.
    const groups = new Map();
    b.floors.filter((f) => f.kind === 'residential' && f.units.length).forEach((f) => {
      const sig = JSON.stringify([S.geom.footprintOf(blockGeo, f.number), S.geom.depthOf(blockGeo, f.number), f.units.map((u) => [u.slot, u.rooms, u.area, u.kind])]);
      if (!groups.has(sig)) groups.set(sig, []);
      groups.get(sig).push(f);
    });
    for (const fl of groups.values()) {
      const n = fl[0].number, units = fl[0].units;
      const areas = []; units.forEach((u) => { areas[u.slot] = u.area; });
      const fp = S.geom.footprintOf(blockGeo, n), depth = S.geom.depthOf(blockGeo, n);
      const floorGeo = S.geom.floor(fp, areas, { depth, lifts: b.elevators || 3 });
      const top = units.some((u) => u.kind === 'Penthouse');
      const keys = [], unitTf = [];
      const band = S.geom.band(fp, depth, areas.map((a) => a || 1)).units;
      units.forEach((u) => {
        const gen = S.plans.forUnit(blockGeo, n, areas, u.slot, u.rooms, { terrace: u.kind === 'Penthouse' });
        const lay = S.plans.layout(u.rooms, u.area, null, gen);
        const errs = S.plans.check(lay, u.rooms);
        const diff = Math.abs(lay.roomsArea - u.area) / u.area;
        const where = `${b.code}, этаж ${n}, позиция ${u.slot} (кв. ${u.number})`;
        // A terrace's area on the sheet is the API's: none other may be drawn.
        if (lay.balcony && lay.balcony.kind === 'terrace' && !(u.terraceArea > 0)) warnings.push(`${where}: терраса без площади в API`);
        if (diff > 0.03) problems.push(`${where}: площадь комнат ${lay.roomsArea.toFixed(2)} м² ≠ ${u.area} м² из API`);
        if (errs.length) warnings.push(`${where}: ${errs.join(', ')}`);
        const key = 'p' + hash(JSON.stringify(lay.rooms.map((r) => [r.key, r.poly.map((p) => [round(p.x, 2), round(p.y, 2)])])) + '|' + u.area + '|' + u.rooms + '|' + b.code);
        keys.push(key);
        // This unit's own way back to the floor (equal plans of one block may stand turned differently).
        { const q0 = P(lay.outline[0]), q1 = P(lay.outline[1]), f0 = P(band[u.slot].poly[0]), f1 = P(band[u.slot].poly[1]);
          const ang = Math.atan2(f1.y - f0.y, f1.x - f0.x) - Math.atan2(q1.y - q0.y, q1.x - q0.x), tt = sub(rot(f0, -ang), q0);
          unitTf[u.slot] = { ang: round(ang, 6), tx: round(tt.x, 4), ty: round(tt.y, 4) }; }
        if (!plans[key]) {
          plans[key] = planRecord(S, lay, { problems, unit: band[u.slot].poly.map(P), key, block: b.code, slot: u.slot, rooms: u.rooms, area: u.area, kind: u.kind, terraceArea: u.terraceArea, northBlock, northFromApi: b.facadeAzimuthDeg != null });
          const errsF = collisions(plans[key], plans[key].furniture);
          if (errsF.length) problems.push(`${where}: мебель — ${errsF.join('; ')}`);
        }
        plans[key].apartments.push(...fl.map((f) => ({ floor: f.number, number: f.units.find((x) => x.slot === u.slot).number })));
      });
      const floorsList = fl.map((f) => f.number);
      manifest.blocks[b.code].push({ from: Math.min(...floorsList), to: Math.max(...floorsList), floors: floorsList, slots: keys });
      floorsOut.push({
        block: b.code, floors: floorsList, top, footprint: S.geom.expand(fp).map(P), depth,
        corridor: floorGeo.corridor.map(P), core: { poly: floorGeo.core.poly.map(P), lifts: floorGeo.core.lifts.map((l) => l.map(P)), stair: floorGeo.core.stair.map(P) },
        units: units.map((u, k) => ({ slot: u.slot, key: keys[k], tf: unitTf[u.slot], rooms: u.rooms, area: u.area, kind: u.kind, poly: floorGeo.units[u.slot].poly.map(P), numbers: fl.map((f) => f.units.find((x) => x.slot === u.slot).number) })),
        north: northBlock,
      });
    }
  }
  Object.values(plans).forEach((p) => { manifest.plans[p.key] = { block: p.block, slot: p.slot, rooms: p.roomCount, area: p.area, kind: p.kind, w: p.size.w, h: p.size.h }; });
  return { plans, floors: floorsOut, site, manifest, problems, warnings };
}

// A plan turned so its main facade is at the bottom (its outward normal down the sheet) and moved to (0, 0).
function planRecord(S, lay, info) {
  // The generator's layout is in the unit's own frame (its facade along +x): the same vertices as the unit on the floor, so
  // two of them give the turn (ang) and the shift (t) back to the floor: floor = rot(q + t, ang).
  const q0 = P(lay.outline[0]), q1 = P(lay.outline[1]), f0 = info.unit[0], f1 = info.unit[1];
  const ang = Math.atan2(f1.y - f0.y, f1.x - f0.x) - Math.atan2(q1.y - q0.y, q1.x - q0.x);
  const tt = sub(rot(f0, -ang), q0);
  const fac = lay.facade.map(([a, b]) => [P(a), P(b)]).sort((p, q) => dist(q[0], q[1]) - dist(p[0], p[1]))[0];
  const outline = lay.outline.map(P);
  const u = norm(sub(fac[1], fac[0]));
  let nOut = { x: u.y, y: -u.x };
  if (contains(outline, add(mul(add(fac[0], fac[1]), 0.5), mul(nOut, 0.1)))) nOut = mul(nOut, -1);
  const theta = Math.PI / 2 - Math.atan2(nOut.y, nOut.x);
  const R = (p) => rot(P(p), theta);
  // A terrace is not drawn: the API gives its area (a share of the setback ring by the apartments' areas), not its place,
  // and the generator's strip along the living room is a guess (its area differs: e.g. 1.5 m² drawn for 26.5 m²). The
  // sheet gives the API's area with «расположение уточняется»; a balcony or loggia of a real layout is still drawn.
  const bal = lay.balcony && lay.balcony.kind !== 'terrace' ? lay.balcony : null;
  const all = outline.map(R).concat(bal ? bal.poly.map(R) : []);
  const bb = bbox([all]);
  const T = (p) => { const r = R(p); return { x: round(r.x - bb.x0), y: round(r.y - bb.y0) }; };
  const plan = {
    key: info.key, block: info.block, slot: info.slot, roomCount: info.rooms, area: info.area, kind: info.kind, terraceArea: info.terraceArea,
    // From the sheet back to the floor: p = rot(p' + (x0, y0), −theta).
    tf: { theta: round(theta, 6), x0: round(bb.x0, 4), y0: round(bb.y0, 4), ang: round(ang, 6), tx: round(tt.x, 4), ty: round(tt.y, 4) },
    roomsArea: round(lay.roomsArea, 2), size: { w: round(bb.x1 - bb.x0, 2), h: round(bb.y1 - bb.y0, 2) },
    outline: outline.map(T), facade: lay.facade.map(([a, b]) => [T(a), T(b)]),
    rooms: lay.rooms.map((r) => ({ i: r.i, key: r.key, poly: r.poly.map(T), area: round(r.area, 2), label: T(r.label) })),
    walls: S.plans.walls(lay).map(([x1, y1, x2, y2, , kind]) => ({ a: T([x1, y1]), b: T([x2, y2]), kind })),
    windows: lay.windows.map((w) => ({ room: w.room, a: T(w.a), b: T(w.b), door: !!w.door })),
    balcony: bal ? { kind: bal.kind, room: bal.room, poly: bal.poly.map(T), area: round(bal.area, 2) } : null,
    terraceUnplaced: !!(info.terraceArea > 0 && !(bal && bal.kind === 'terrace')),
    north: (() => { const v = rot(info.northBlock, theta - ang); return { x: round(v.x), y: round(v.y), fromApi: info.northFromApi }; })(),
    apartments: [],
  };
  // Doors: which room the leaf swings into (the room, not the hall; the entrance — into the flat; a small room — out) and
  // on which side its hinge is: the leaf and its swing must stay inside the room and the flat (not through a wall). The
  // first of: the usual room with either hinge, then the other room with either hinge; none fits — the build fails.
  const swingFits = (d, into, hingeAtA) => {
    const [h, e] = hingeAtA ? [d.a, d.b] : [d.b, d.a];
    const w = dist(h, e), u = mul(sub(e, h), 1 / w), room = plan.rooms[into];
    if (!room) return false;
    let n = { x: -u.y, y: u.x };
    const m = mul(add(d.a, d.b), 0.5);
    if (!contains(room.poly, add(m, mul(n, 0.05)))) n = mul(n, -1);
    const pts = [add(h, mul(n, w)), add(h, mul(add(n, u), w * Math.SQRT1_2)), add(h, mul(n, w * 0.5))];
    const clear = (q) => edges(room.poly).every(([p1, p2]) => segDist(q, p1, p2) > 0.06);
    return pts.every((q) => contains(room.poly, q) && contains(plan.outline, q) && clear(q));
  };
  plan.doors = lay.doors.map((d0) => {
    const [i, j] = d0.rooms, ki = i >= 0 ? lay.rooms[i].key : 'out', kj = j >= 0 ? lay.rooms[j].key : 'out';
    let into = j < 0 ? i : ki === 'hall' ? j : kj === 'hall' ? i : j;
    // A small room (a closet-like dressing, a WC, a small bathroom) has its door opening out, as is usual.
    const other = into === i ? j : i;
    if (j >= 0 && lay.rooms[into].area < 4.5 && other >= 0) into = other;
    const d = { rooms: d0.rooms, a: T(d0.a), b: T(d0.b), open: !!d0.open, into, entrance: j < 0 };
    if (d.open || d.entrance) return d;
    const alt = into === i ? j : i;
    for (const [room, atA] of [[into, true], [into, false], [alt, true], [alt, false]]) {
      if (room >= 0 && swingFits(d, room, atA)) return Object.assign(d, { into: room }, atA ? {} : { a: d.b, b: d.a });
    }
    info.problems.push(`${info.key}: дверь ${lay.rooms[i] ? lay.rooms[i].key : '?'}–${lay.rooms[j] ? lay.rooms[j].key : '?'} не открывается внутри квартиры`);
    return d;
  });
  plan.furniture = furnish(plan).map((it) => ({ type: it.type, room: it.room, c: { x: round(it.c.x), y: round(it.c.y) }, w: it.w, d: it.d, a: round(it.a, 4), tall: it.tall, decor: it.decor, parts: it.parts, poly: it.poly }));
  return plan;
}

const dataDir = here + 'data/';
mkdirSync(dataDir, { recursive: true });
let estate;
if (arg('api')) {
  estate = await fromApi(arg('api'), arg('org', 'nekruz'));
  writeFileSync(dataDir + 'estate.json', JSON.stringify(estate, null, 1) + '\n');
} else estate = JSON.parse(readFileSync(dataDir + 'estate.json', 'utf8'));

const out = build(estate);
const strip = (p) => Object.assign({}, p, { furniture: p.furniture.map(({ poly, ...rest }) => rest) });
writeFileSync(dataDir + 'plans.json', JSON.stringify({ name: estate.name, address: estate.address, plans: Object.values(out.plans).map(strip), floors: out.floors, site: out.site }) + '\n');
mkdirSync(root + 'frontend/img/plans', { recursive: true });
writeFileSync(root + 'frontend/img/plans/manifest.json', JSON.stringify(out.manifest) + '\n');
const count = Object.keys(out.plans).length, apts = Object.values(out.plans).reduce((s, p) => s + p.apartments.length, 0);
console.log(`уникальных планов: ${count}, квартир: ${apts}, типов этажей: ${out.floors.length}`);
out.warnings.forEach((w) => console.log('  предупреждение:', w));
if (out.problems.length) { out.problems.forEach((p) => console.error('ОШИБКА:', p)); process.exit(1); }
