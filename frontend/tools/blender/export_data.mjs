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
import { planRecord } from './lib/plan-record.mjs';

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
      code: b.blockCode, name: { ru: b.nameRu, tg: b.nameTg, en: b.nameEn }, floorsCount: b.floorsCount, footprint: b.footprint, setbacks: b.setbacks || [], wings: b.wings || null,
      sitePosition: b.sitePosition, facadeAzimuthDeg: b.tour && b.tour.facadeAzimuthDeg != null ? b.tour.facadeAzimuthDeg : null, elevators: b.elevatorsCount || 0,
      floors: floors.sort((p, q) => p.number - q.number).map((f) => ({
        number: f.number, kind: f.isParking ? 'parking' : f.isCommercial ? 'commercial' : 'residential',
        units: apts.filter((a) => a.floorId === f.id).sort((p, q) => p.planSlot - q.planSlot)
          .map((a) => ({ number: a.number, slot: a.planSlot, rooms: a.rooms, area: a.area, kind: a.kind, terraceArea: a.terraceArea || null, layoutCode: a.layoutCode || null })),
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
    const blockGeo = { footprint: b.footprint, setbacks: b.setbacks, floors: b.floorsCount, floorsCount: b.floorsCount, wings: b.wings || null };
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
      const floorGeo = S.geom.floor(fp, areas, { depth, lifts: b.elevators || 3, wings: S.geom.wingsOf(blockGeo, n) });
      const top = units.some((u) => u.kind === 'Penthouse');
      const keys = [], unitTf = [];
      const band = S.geom.band(fp, depth, areas.map((a) => a || 1), S.geom.wingsOf(blockGeo, n)).units;
      // Every layout variant of every position (PROMPT_PLANHO_GUNOGUN): a plan each; the apartment takes its own (LayoutCode
      // v1…v3) or the one of its group of floors (S.plans.layoutOf) — manifest.blocks[…].variants.
      const variantKeys = [];
      units.forEach((u) => {
        const count = (S.plans.forUnit(blockGeo, n, areas, u.slot, u.rooms, { terrace: u.kind === 'Penthouse' }) || { layouts: 1 }).layouts || 1;
        const vk = [];
        for (let k = 1; k <= count; k++) {
          const gen = S.plans.forUnit(blockGeo, n, areas, u.slot, u.rooms, { terrace: u.kind === 'Penthouse', layoutCode: 'v' + k });
          const lay = S.plans.layout(u.rooms, u.area, null, gen);
          const errs = S.plans.check(lay, u.rooms);
          const diff = Math.abs(lay.roomsArea - u.area) / u.area;
          const where = `${b.code}, этаж ${n}, позиция ${u.slot}, вариант ${k} (кв. ${u.number})`;
          // A terrace's area on the sheet is the API's: none other may be drawn.
          if (lay.balcony && lay.balcony.kind === 'terrace' && !(u.terraceArea > 0)) warnings.push(`${where}: терраса без площади в API`);
          if (diff > 0.03) problems.push(`${where}: площадь комнат ${lay.roomsArea.toFixed(2)} м² ≠ ${u.area} м² из API`);
          if (errs.length) warnings.push(`${where}: ${errs.join(', ')}`);
          const look = lay.look || { arr: 0, style: 'modern' };
          const key = 'p' + hash(JSON.stringify(lay.rooms.map((r) => [r.key, r.poly.map((p) => [round(p.x, 2), round(p.y, 2)])])) + '|' + u.area + '|' + u.rooms + '|' + b.code + '|' + look.arr + look.style);
          vk.push(key);
          if (k === 1) {
            keys.push(key);
            // This unit's own way back to the floor (equal plans of one block may stand turned differently).
            const q0 = P(lay.outline[0]), q1 = P(lay.outline[1]), f0 = P(band[u.slot].poly[0]), f1 = P(band[u.slot].poly[1]);
            const ang = Math.atan2(f1.y - f0.y, f1.x - f0.x) - Math.atan2(q1.y - q0.y, q1.x - q0.x), tt = sub(rot(f0, -ang), q0);
            unitTf[u.slot] = { ang: round(ang, 6), tx: round(tt.x, 4), ty: round(tt.y, 4) };
          }
          if (!plans[key]) {
            plans[key] = planRecord(S, lay, { problems, unit: band[u.slot].poly.map(P), key, block: b.code, slot: u.slot, rooms: u.rooms, area: u.area, kind: u.kind, terraceArea: u.terraceArea, floor: n, northBlock, northFromApi: b.facadeAzimuthDeg != null });
            const errsF = collisions(plans[key], plans[key].furniture);
            if (errsF.length) problems.push(`${where}: мебель — ${errsF.join('; ')}`);
            // every bathroom has its tub or its shower (PROMPT_FORMA_CHATGPT v2: 1.5 × 1.7 with a tub, 1.2 × 1.5 with a shower)
            plans[key].rooms.forEach((r, i) => { if (/^bath/.test(r.key) && !plans[key].furniture.some((f) => f.room === i && (f.type === 'tub' || f.type === 'shower'))) problems.push(`${where}: в санузле нет ни ванны, ни душа`); });
          }
          // the apartments of these floors with this variant
          plans[key].apartments.push(...fl.map((f) => f.units.find((x) => x.slot === u.slot)).map((x, i) => ({ floor: fl[i].number, number: x.number, code: x.layoutCode }))
            .filter((x) => S.plans.layoutOf(x.code, x.floor, u.slot, count) === k).map(({ floor, number }) => ({ floor, number })));
        }
        variantKeys[u.slot] = vk;
      });
      const floorsList = fl.map((f) => f.number);
      manifest.blocks[b.code].push({ from: Math.min(...floorsList), to: Math.max(...floorsList), floors: floorsList, slots: keys, variants: variantKeys });
      floorsOut.push({
        block: b.code, floors: floorsList, top, footprint: S.geom.expand(fp).map(P), depth,
        // two wings — a corridor and a core each (cores[k].entrance), and what a shorter row leaves by the core (spare)
        corridors: (floorGeo.corridors || [floorGeo.corridor]).map((c) => c.map(P)), spare: (floorGeo.spare || []).map((q) => q.poly.map(P)),
        cores: (floorGeo.cores || [floorGeo.core]).map((c) => ({ entrance: c.entrance || null, poly: c.poly.map(P), lifts: c.lifts.map((l) => l.map(P)), stair: c.stair.map(P), stairPoly: c.stairPoly ? c.stairPoly.map(P) : null,
          rooms: c.gallery ? { hall: c.hall.map(P), liftHall: c.liftHall.map(P), pass: c.pass.map(P), pram: c.pram.map(P), gallery: c.gallery.map(P) } : null })),
        slabs: floorGeo.wings ? S.geom.slabRings(S.geom.wingsOf(blockGeo, n), 1).map((r) => r.map(P)) : [],
        units: units.map((u, k) => ({ slot: u.slot, key: keys[k], tf: unitTf[u.slot], rooms: u.rooms, area: u.area, kind: u.kind, poly: floorGeo.units[u.slot].poly.map(P), numbers: fl.map((f) => f.units.find((x) => x.slot === u.slot).number) })),
        north: northBlock,
      });
    }
  }
  Object.values(plans).forEach((p) => { manifest.plans[p.key] = { block: p.block, slot: p.slot, layout: p.layout, rooms: p.roomCount, area: p.area, kind: p.kind, w: p.size.w, h: p.size.h, style: p.look.style }; });
  return { plans, floors: floorsOut, site, manifest, problems, warnings };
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
