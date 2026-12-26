// A mocked API of the complex «Rich Tower» for the e2e tests: the three blocks of the seed (outlines, places, setbacks),
// floors −2…N with parking spots, shops, apartments and penthouses, the site plan with the playground and the pitch.
// Not a test file itself (no .spec). Areas and rooms of the typical floor and the penthouses — the seed's (RichTowerBlocksSeeder),
// from the plans' golden file the server's test checks (backend/tests/Sitora.Tests/Catalog/plans-golden.json).
const GOLDEN = require('../../../../backend/tests/Sitora.Tests/Catalog/plans-golden.json').floors;
const seedFloor = (code, top) => GOLDEN.filter((g) => g.block === code).sort((a, b) => (top ? b.floor - a.floor : a.floor - b.floor))[0];
// The form «Мавҷ» (решение владельца 25.12): two wings with an entrance each — the seed's own data (RichTowerBlocksSeeder,
// GenplanTests.BlocksJson_SitePlanJson_MatchTheSeed): outlines, setbacks, places and the rows of the wings.
const SHAPES = require('./blocks.json');
const BLOCKS0 = [
  { code: 'A', floors: 22, sort: 1, start: 4, topStart: 1 },
  { code: 'B', floors: 20, sort: 2, start: 5, topStart: 2 },
  { code: 'C', floors: 20, sort: 3, start: 6, topStart: 2 },
];
const BLOCKS = BLOCKS0.map((b) => Object.assign(b, (({ footprint, sitePosition, setbacks, wings }) => ({ footprint, pos: sitePosition, setbacks, wings }))(SHAPES.find((q) => q.blockCode === b.code)), { areas: seedFloor(b.code, false).areas, rooms: seedFloor(b.code, false).rooms, topAreas: seedFloor(b.code, true).areas }));
// Numbering as in the seed (RichTowerBlocksSeeder): homes 1…N from the 3rd floor up, on a floor clockwise from the unit at the
// lift hall (start — its plan slot; topStart — on the penthouse floor), penthouses go on; shops Н-1…, parking spaces М-1….
const ring = (k, start, n) => (((k - start) % n) + n) % n;
function numberOf(b, f, k) {
  if (f < 0) return (-f - 1) * 6 + k + 1;
  if (f <= 2) return (f - 1) * 6 + k + 1;
  if (f === b.floors) return (b.floors - 3) * 8 + ring(k, b.topStart, 4) + 1;
  return (f - 3) * 8 + ring(k, b.start, 8) + 1;
}
const AMENITIES = ['underground_parking', 'closed_yard', 'playground', 'football_field', 'elevators', 'landscaping', 'commercial'];
// the site plan of the seed (RichTowerBlocksSeeder.SitePlan, GenplanTests.SitePlanJson_MatchesTheSeed): roads, entrances, the yard
const SITE = require('./site-plan.json');
// the entrance of an apartment (1 — the left wing, 2 — the right one), as the API gives it
const entranceOf = (b, f, k) => { const fl = b.wings.floors.filter((q) => f >= q.fromFloor).pop(); const i = fl ? fl.wings.findIndex((w) => w.front.concat(w.back || []).includes(k)) : -1; return i < 0 ? undefined : i + 1; };
const id = (b, f, k) => `apt-${b}-${f}-${k}`;
const bid = (b) => `b0000000-0000-4000-8000-00000000000${b.toLowerCase().charCodeAt(0) - 87}`;
function units(b, f) {
  const st = (k) => ((f * 7 + k * 3) % 5 === 0 ? 'Sold' : (f + k) % 11 === 0 ? 'Booked' : 'Free');
  const u = (k, kind, rooms, area, price) => ({ id: id(b.code, f, k), number: numberOf(b, f, k), blockCode: b.code, rooms, area, pricePerM2: Math.round(price / area), price, currency: 'USD', status: st(k), planSlot: k, kind, entrance: entranceOf(b, f, k) });
  if (f < 0) return Array.from({ length: 6 }, (_, k) => u(k, 'Parking', 0, 13.25, 20000));
  if (f <= 2) return Array.from({ length: 6 }, (_, k) => u(k, 'Commercial', 0, 120, 180000));
  if (f === b.floors) return b.topAreas.map((a, k) => Object.assign(u(k, 'Penthouse', 4, a, Math.round(a * 14) * 100), { terraceArea: 40 }));
  return b.areas.map((a, k) => u(k, 'Residential', b.rooms[k], a, Math.round(a * 1000 / 100) * 100));
}
const floorsOf = (b) => [-2, -1].concat(Array.from({ length: b.floors }, (_, i) => i + 1));
const building = (b) => ({ id: bid(b.code), name: 'Блок ' + b.code, nameRu: 'Блок ' + b.code, nameTg: 'Блоки ' + b.code, address: 'Душанбе', floorsCount: b.floors,
  totalApartments: (b.floors - 3) * 8 + 4, freeApartments: 50, blockCode: b.code, sortOrder: b.sort, footprint: b.footprint, sitePosition: b.pos,
  setbacks: b.setbacks, wings: b.wings, amenities: AMENITIES, elevatorsCount: 8, priceCurrency: 'USD', isPublished: true,
  description: 'Концепт: форма, расположение и планировки блока — визуализация до проекта застройщика, не проектная документация.' });

// The old house without a block (160 apartments in TJS) that is still published next to the blocks (audit 29.11).
const OLD_ID = 'b0000000-0000-4000-8000-0000000000aa';
const oldHouse = { id: OLD_ID, name: 'Старый дом', nameRu: 'Старый дом', nameTg: 'Хона', address: 'Душанбе', floorsCount: 20, totalApartments: 160, freeApartments: 80,
  blockCode: null, sortOrder: 0, amenities: [], priceCurrency: 'TJS', isPublished: true };
const oldUnits = (f) => Array.from({ length: 8 }, (_, k) => ({ id: 'old-' + f + '-' + k, floorId: 'fold' + f, floorNumber: f, number: f * 100 + k + 1, rooms: 1 + (k % 3), area: 42 + k, pricePerM2: 7590, price: 318800 + k * 1000, currency: 'TJS', status: 'Free', planSlot: k, kind: 'Residential' }));
const floorId = (code, n) => 'f' + code + (n < 0 ? 'm' + -n : n);
// opts.tour — the building's answers for the 3D tour (PROMPT_3D_ZINDA) and the windows of the apartments, as the API gives
// them after --fill-tour-defaults; without it the API has none (the tour must show nothing of it).
const TOUR = { facadeAzimuthDeg: 180, entrancesCount: 2, liftsPerEntrance: 3, freightLiftsPerEntrance: 1, stairType: 'Enclosed', corridorHasWindow: true,
  ceilingHeightM: 3.0, parkingUnderground: true, parkingSpaces: 56, parkingEntranceSide: 'S', groundFloorCommercial: true, corridorLengthM: 42 };
// The windows of an apartment as the API counts them (BuildingTourMath, PROMPT_FORMA_CHATGPT v2): the openings of its own plan —
// the site's generator run here (geometriya-blok-script.js, planirovki-data.js); the sides stay a fixed pick of the mock.
const vm = require('vm'), fs = require('fs'), path = require('path');
let PLANS = null; const WIN = {};
function planCount(code, f, slot) {
  if (!PLANS) { const ctx = { window: {} }; vm.createContext(ctx); for (const n of ['geometriya-blok-script.js', 'planirovki-data.js']) vm.runInContext(fs.readFileSync(path.join(__dirname, '../../../js', n), 'utf8'), ctx); PLANS = ctx.window.S; }
  const key = code + '|' + f;
  if (!WIN[key]) {
    const b = BLOCKS.find((x) => x.code === code), list = units(b, f).filter((u) => u.kind === 'Residential' || u.kind === 'Penthouse').sort((x, y) => x.planSlot - y.planSlot), areas = list.map((u) => u.area);
    const geo = { footprint: b.footprint, setbacks: b.setbacks, wings: b.wings, floors: b.floors };
    WIN[key] = list.map((u, k) => { const g = PLANS.plans.forUnit(geo, f, areas, k, u.rooms, { terrace: u.kind === 'Penthouse' }), lay = g && PLANS.plans.layout(u.rooms, u.area, null, g);
      return { n: lay ? lay.windows.length : u.rooms + 1, bal: lay && lay.balcony ? Math.round(lay.balcony.area * 10) / 10 : undefined }; });
  }
  return WIN[key][slot];
}
const windowsOf = (u) => (u.kind === 'Residential' || u.kind === 'Penthouse' ? { windows: planCount(u.blockCode, +u.id.split('-')[2], u.planSlot).n, balconyArea: planCount(u.blockCode, +u.id.split('-')[2], u.planSlot).bal, windowSides: u.planSlot < 4 ? ['S', 'E'] : ['N', 'W'] } : {});

// opts.free — every unit is free (tools/renders: a picture shows the concept, not sales).
// opts.oldHouse — the old house is published too (first in the list); opts.legacy — an older API without
// GET /buildings/{id}/apartments (404: the site falls back to one request per floor).
async function mockComplex(page, opts) {
  const o = opts || {};
  await page.addInitScript(() => { try { localStorage.setItem('sitora.3dHint', '1'); } catch (e) { /* private mode */ } });
  await page.route('**/api/v1/**', (route) => {
    const p = new URL(route.request().url()).pathname.replace(/^\/api\/v1/, '');
    const json = (body) => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(body) });
    // opts.merges — the merges the developer allows (PROMPT_PLANHO_GUNOGUN, PR Б): { list: [merge], booked: [] } — their blocks
    // allow merging, GET /buildings/{id}/merges gives them, POST /merges/{id}/bookings books one (recorded in booked)
    const merging = (b) => !!(o.merges && o.merges.list.some((m) => m.blockCode === b.code));
    const bld = (b) => Object.assign(o.tour ? Object.assign(building(b), { tour: Object.assign({}, TOUR, o.tour === true ? {} : o.tour) }) : building(b), { allowMerge: merging(b) });
    const win = (u) => { if (o.free) u.status = 'Free'; return o.tour ? Object.assign(u, windowsOf(u)) : u; };
    const list = (o.oldHouse ? [oldHouse] : []).concat(BLOCKS.map(bld));
    if (p === '/buildings') return json({ items: list, totalCount: list.length, page: 1, pageSize: 100 });
    if (o.oldHouse && p === '/buildings/' + OLD_ID) return json(oldHouse);
    if (o.oldHouse && p === '/buildings/' + OLD_ID + '/floors') return json({ items: Array.from({ length: 20 }, (_, i) => ({ id: 'fold' + (i + 1), buildingId: OLD_ID, number: i + 1, totalApartments: 8, freeApartments: 8 })), totalCount: 20 });
    if (o.oldHouse && p === '/buildings/' + OLD_ID + '/apartments' && !o.legacy) { const items = Array.from({ length: 20 }, (_, i) => oldUnits(i + 1)).flat(); return json({ items, totalCount: items.length, page: 1, pageSize: 1000 }); }
    if (o.oldHouse && /^\/floors\/fold\d+\/apartments$/.test(p)) { const items = oldUnits(+p.match(/fold(\d+)/)[1]); return json({ items, totalCount: items.length }); }
    const ba = !o.legacy && BLOCKS.find((b) => p === '/buildings/' + bid(b.code) + '/apartments');
    if (ba) { const items = floorsOf(ba).flatMap((n) => units(ba, n).map((u) => win(Object.assign({ floorId: floorId(ba.code, n), floorNumber: n, buildingId: bid(ba.code) }, u)))); return json({ items, totalCount: items.length, page: 1, pageSize: 1000 }); }
    const one = BLOCKS.find((b) => p === '/buildings/' + bid(b.code));
    if (one) return json(bld(one));
    const fl = BLOCKS.find((b) => p === '/buildings/' + bid(b.code) + '/floors');
    if (fl) return json({ items: floorsOf(fl).map((n) => ({ id: floorId(fl.code, n), buildingId: bid(fl.code), number: n, isParking: n < 0, isCommercial: n > 0 && n <= 2, totalApartments: units(fl, n).length, freeApartments: 3 })), totalCount: fl.floors + 2 });
    const fm = p.match(/^\/floors\/f([ABC])(m?)(\d+)\/apartments$/);
    if (fm) { const b = BLOCKS.find((x) => x.code === fm[1]); const items = units(b, (fm[2] ? -1 : 1) * +fm[3]).map(win); return json({ items, totalCount: items.length, page: 1, pageSize: 100 }); }
    if (p === '/public/brand') return json({ organizationId: '01a20000-0000-7000-8000-000000000001', name: 'Rich Tower', slug: 'nekruz', buildings: BLOCKS.map(bld), sitePlan: SITE, playgroundToRoadM: 44 }); // 44 — SiteMath.Distances of the seed (genplan-golden.json)
    // opts.progress — { A: { overallPercent, stages, lastPhotoAt } }: GET /public/buildings/{id}/progress (PROMPT_GENPLAN_PODYEZD)
    // (as the API: a block without stages — 200 with an empty list)
    const pg = BLOCKS.find((b) => p === '/public/buildings/' + bid(b.code) + '/progress');
    if (pg) return o.progress && o.progress[pg.code] ? json(o.progress[pg.code]) : json({ overallPercent: 0, stages: [] });
    const mg = o.merges && BLOCKS.find((b) => p === '/buildings/' + bid(b.code) + '/merges');
    if (mg) return json(o.merges.list.filter((m) => m.blockCode === mg.code));
    const mb = o.merges && p.match(/^\/merges\/([^/]+)\/bookings$/);
    if (mb && route.request().method() === 'POST') {
      const m = o.merges.list.find((x) => x.id === mb[1]); o.merges.booked.push({ id: mb[1], body: JSON.parse(route.request().postData() || '{}') });
      return route.fulfill({ status: 201, contentType: 'application/json', body: JSON.stringify({ id: 'bk-' + mb[1], apartmentId: m.apartments[0].id, apartmentNumber: m.apartments[0].number, status: 'Active', expiresAt: '2026-12-27T10:00:00Z', mergeId: m.id }) });
    }
    if (p === '/rates/current') return json({ currency: 'USD', rateToTjs: 10.92, date: '2026-11-26', source: 'NBT' });
    return route.fulfill({ status: 404, contentType: 'application/json', body: '{"title":"Не найдено"}' });
  });
}

// A merge of the mock (as GET /buildings/{id}/merges): the apartments of the slots of a floor, their sums, a discount.
function mergeOf(code, floor, slots, adjustment, kind) {
  const b = BLOCKS.find((x) => x.code === code);
  const apts = (kind === 'Vertical' ? slots.map((sl, k) => units(b, floor + k).find((u) => u.planSlot === sl)) : slots.map((sl) => units(b, floor).find((u) => u.planSlot === sl)))
    .map((u, k) => ({ id: u.id, number: u.number, floor: kind === 'Vertical' ? floor + k : floor, planSlot: u.planSlot, rooms: u.rooms, area: u.area, price: u.price, currency: u.currency, status: 'Free', kind: u.kind }));
  const base = apts.reduce((t, a) => t + a.price, 0), adj = adjustment || 0;
  return { id: 'merge-' + code + floor + '-' + slots.join('-'), buildingId: bid(code), blockCode: code, kind: kind || 'Horizontal', apartments: apts, totalArea: Math.round(apts.reduce((t, a) => t + a.area, 0) * 100) / 100,
    rooms: apts.reduce((t, a) => t + a.rooms, 0), basePrice: base, adjustment: adj, adjustmentReason: adj ? 'Скидка за объединение' : null, price: base + adj, currency: 'USD', available: true,
    stairX: kind === 'Vertical' ? 2.5 : null, stairY: kind === 'Vertical' ? 3 : null };
}

module.exports = { mockComplex, BLOCKS, SITE, units, floorsOf, building, TOUR, mergeOf, windowsOf };
