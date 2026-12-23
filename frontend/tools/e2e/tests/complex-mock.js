// A mocked API of the complex «Rich Tower» for the e2e tests: the three blocks of the seed (outlines, places, setbacks),
// floors −2…N with parking spots, shops, apartments and penthouses, the site plan with the playground and the pitch.
// Not a test file itself (no .spec). Areas and rooms of the typical floor and the penthouses — the seed's (RichTowerBlocksSeeder),
// from the plans' golden file the server's test checks (backend/tests/Sitora.Tests/Catalog/plans-golden.json).
const GOLDEN = require('../../../../backend/tests/Sitora.Tests/Catalog/plans-golden.json').floors;
const seedFloor = (code, top) => GOLDEN.filter((g) => g.block === code).sort((a, b) => (top ? b.floor - a.floor : a.floor - b.floor))[0];
const BLOCKS0 = [
  { code: 'A', floors: 22, sort: 1, footprint: [[10, 0], [38, 0], [38, 18], [19, 18], [19, 34], [0, 34], [0, 0, 6]], pos: { x: -89, y: -50, rotationDeg: 0 },
    top: [[10, 2.5], [38, 2.5], [38, 18], [19, 18], [19, 34], [2.5, 34], [2.5, 2.5, 5]], depth: 6.5, start: 4, topStart: 1 },
  { code: 'B', floors: 20, sort: 2, footprint: [[24, 0], [31, 0], [32.5, -1.5], [37.5, -1.5], [39, 0], [46, 0], [50, 4], [50, 16], [46, 20], [39, 20], [37.5, 21.5], [32.5, 21.5], [31, 20], [19, 20], [17.5, 21.5], [12.5, 21.5], [11, 20], [4, 20], [0, 16], [0, 4], [4, 0], [11, 0], [12.5, -1.5], [17.5, -1.5], [19, 0]],
    pos: { x: -25, y: -60, rotationDeg: 0 }, top: [[24, 0], [43, 0], [47, 4], [47, 16], [43, 20], [7, 20], [3, 16], [3, 4], [7, 0]], depth: 8, start: 5, topStart: 2 },
  { code: 'C', floors: 20, sort: 3, footprint: [[21, 0], [42, 0, 8], [42, 28], [27, 28], [27, 15], [15, 15], [15, 28], [0, 28], [0, 0, 8]], pos: { x: 81, y: -55, rotationDeg: 90 },
    top: [[21, 1.5], [40.5, 1.5, 7], [40.5, 28], [27, 28], [27, 15], [15, 15], [15, 28], [1.5, 28], [1.5, 1.5, 7]], depth: 6.5, start: 6, topStart: 2 },
];
const BLOCKS = BLOCKS0.map((b) => Object.assign(b, { areas: seedFloor(b.code, false).areas, rooms: seedFloor(b.code, false).rooms, topAreas: seedFloor(b.code, true).areas }));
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
const SITE = { boundary: [[-100, -75], [105, -75], [105, 22], [-100, 22]], zones: [
  { kind: 'football_field', polygon: [[-6, -30], [36, -30], [36, -8], [-6, -8]] },
  { kind: 'playground', polygon: [[-42, -32], [-24, -32], [-24, -18], [-42, -18]] },
  { kind: 'lawn', polygon: [[-46, -36], [48, -36], [48, 6], [-46, 6]] },
  { kind: 'parking_ramp', polygon: [[-12, 14], [2, 14], [2, 22], [-12, 22]] }] };
const id = (b, f, k) => `apt-${b}-${f}-${k}`;
const bid = (b) => `b0000000-0000-4000-8000-00000000000${b.toLowerCase().charCodeAt(0) - 87}`;
function units(b, f) {
  const st = (k) => ((f * 7 + k * 3) % 5 === 0 ? 'Sold' : (f + k) % 11 === 0 ? 'Booked' : 'Free');
  const u = (k, kind, rooms, area, price) => ({ id: id(b.code, f, k), number: numberOf(b, f, k), blockCode: b.code, rooms, area, pricePerM2: Math.round(price / area), price, currency: 'USD', status: st(k), planSlot: k, kind });
  if (f < 0) return Array.from({ length: 6 }, (_, k) => u(k, 'Parking', 0, 13.25, 20000));
  if (f <= 2) return Array.from({ length: 6 }, (_, k) => u(k, 'Commercial', 0, 120, 180000));
  if (f === b.floors) return b.topAreas.map((a, k) => Object.assign(u(k, 'Penthouse', 4, a, Math.round(a * 14) * 100), { terraceArea: 40 }));
  return b.areas.map((a, k) => u(k, 'Residential', b.rooms[k], a, Math.round(a * 1000 / 100) * 100));
}
const floorsOf = (b) => [-2, -1].concat(Array.from({ length: b.floors }, (_, i) => i + 1));
const building = (b) => ({ id: bid(b.code), name: 'Блок ' + b.code, nameRu: 'Блок ' + b.code, nameTg: 'Блоки ' + b.code, address: 'Душанбе', floorsCount: b.floors,
  totalApartments: (b.floors - 3) * 8 + 4, freeApartments: 50, blockCode: b.code, sortOrder: b.sort, footprint: b.footprint, sitePosition: b.pos,
  setbacks: [{ fromFloor: b.floors, footprint: b.top, planDepth: b.depth }], amenities: AMENITIES, elevatorsCount: 3, priceCurrency: 'USD', isPublished: true,
  description: 'Концепт: форма, расположение и планировки блока — визуализация до проекта застройщика, не проектная документация.' });

// The old house without a block (160 apartments in TJS) that is still published next to the blocks (audit 29.11).
const OLD_ID = 'b0000000-0000-4000-8000-0000000000aa';
const oldHouse = { id: OLD_ID, name: 'Старый дом', nameRu: 'Старый дом', nameTg: 'Хона', address: 'Душанбе', floorsCount: 20, totalApartments: 160, freeApartments: 80,
  blockCode: null, sortOrder: 0, amenities: [], priceCurrency: 'TJS', isPublished: true };
const oldUnits = (f) => Array.from({ length: 8 }, (_, k) => ({ id: 'old-' + f + '-' + k, floorId: 'fold' + f, floorNumber: f, number: f * 100 + k + 1, rooms: 1 + (k % 3), area: 42 + k, pricePerM2: 7590, price: 318800 + k * 1000, currency: 'TJS', status: 'Free', planSlot: k, kind: 'Residential' }));
const floorId = (code, n) => 'f' + code + (n < 0 ? 'm' + -n : n);
// opts.tour — the building's answers for the 3D tour (PROMPT_3D_ZINDA) and the windows of the apartments, as the API gives
// them after --fill-tour-defaults; without it the API has none (the tour must show nothing of it).
const TOUR = { facadeAzimuthDeg: 180, entrancesCount: 1, liftsPerEntrance: 2, freightLiftsPerEntrance: 1, stairType: 'Enclosed', corridorHasWindow: true,
  ceilingHeightM: 3.0, parkingUnderground: true, parkingSpaces: 56, parkingEntranceSide: 'S', groundFloorCommercial: true, corridorLengthM: 96 };
const windowsOf = (u) => (u.kind === 'Residential' || u.kind === 'Penthouse' ? { windows: u.rooms + 1, windowSides: u.planSlot < 4 ? ['S', 'E'] : ['N', 'W'] } : {});

// opts.free — every unit is free (tools/renders: a picture shows the concept, not sales).
// opts.oldHouse — the old house is published too (first in the list); opts.legacy — an older API without
// GET /buildings/{id}/apartments (404: the site falls back to one request per floor).
async function mockComplex(page, opts) {
  const o = opts || {};
  await page.addInitScript(() => { try { localStorage.setItem('sitora.3dHint', '1'); } catch (e) { /* private mode */ } });
  await page.route('**/api/v1/**', (route) => {
    const p = new URL(route.request().url()).pathname.replace(/^\/api\/v1/, '');
    const json = (body) => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(body) });
    const bld = (b) => (o.tour ? Object.assign(building(b), { tour: Object.assign({}, TOUR, o.tour === true ? {} : o.tour) }) : building(b));
    const win = (u) => { if (o.free) u.status = 'Free'; return o.tour ? Object.assign(u, windowsOf(u)) : u; };
    const list = (o.oldHouse ? [oldHouse] : []).concat(BLOCKS.map(bld));
    if (p === '/buildings') return json({ items: list, totalCount: list.length, page: 1, pageSize: 100 });
    if (o.oldHouse && p === '/buildings/' + OLD_ID) return json(oldHouse);
    if (o.oldHouse && p === '/buildings/' + OLD_ID + '/floors') return json({ items: Array.from({ length: 20 }, (_, i) => ({ id: 'fold' + (i + 1), buildingId: OLD_ID, number: i + 1, totalApartments: 8, freeApartments: 8 })), totalCount: 20 });
    if (o.oldHouse && (p === '/buildings/' + OLD_ID + '/apartments' || p === '/buildings/' + OLD_ID + '/units') && !o.legacy) { const items = Array.from({ length: 20 }, (_, i) => oldUnits(i + 1)).flat(); return json({ items, totalCount: items.length, page: 1, pageSize: 1000 }); }
    if (o.oldHouse && /^\/floors\/fold\d+\/apartments$/.test(p)) { const items = oldUnits(+p.match(/fold(\d+)/)[1]); return json({ items, totalCount: items.length }); }
    // /units — the map of the house (KLASS_REMONT_RAQAM, PR А): every unit in its place; here the same as the list. A legacy API has neither.
    const ba = !o.legacy && BLOCKS.find((b) => p === '/buildings/' + bid(b.code) + '/apartments' || p === '/buildings/' + bid(b.code) + '/units');
    if (ba) { const items = floorsOf(ba).flatMap((n) => units(ba, n).map((u) => win(Object.assign({ floorId: floorId(ba.code, n), floorNumber: n, buildingId: bid(ba.code) }, u)))); return json({ items, totalCount: items.length, page: 1, pageSize: 1000 }); }
    // finish levels (XONAI_MAN PR 3): the seed's blocks have none — the API answers an empty list
    if (/^\/buildings\/[^/]+\/finish-levels$/.test(p)) return json(o.finishLevels || []);
    // the developer's class descriptions (KLASS_REMONT_RAQAM PR Б): none in the seed
    if (/^\/public\/[^/]+\/apartment-classes$/.test(p)) return json(o.classes || []);
    // «О компании» (KLASS_REMONT_RAQAM PR В): no data — the home page shows no company block
    if (/^\/public\/[^/]+\/company$/.test(p)) return json(o.company || { name: 'Rich Tower', about: null, foundedYear: null, stats: null, projects: [] });
    const one = BLOCKS.find((b) => p === '/buildings/' + bid(b.code));
    if (one) return json(bld(one));
    const fl = BLOCKS.find((b) => p === '/buildings/' + bid(b.code) + '/floors');
    if (fl) return json({ items: floorsOf(fl).map((n) => ({ id: floorId(fl.code, n), buildingId: bid(fl.code), number: n, isParking: n < 0, isCommercial: n > 0 && n <= 2, totalApartments: units(fl, n).length, freeApartments: 3 })), totalCount: fl.floors + 2 });
    const fm = p.match(/^\/floors\/f([ABC])(m?)(\d+)\/apartments$/);
    if (fm) { const b = BLOCKS.find((x) => x.code === fm[1]); const items = units(b, (fm[2] ? -1 : 1) * +fm[3]).map(win); return json({ items, totalCount: items.length, page: 1, pageSize: 100 }); }
    if (p === '/public/brand') return json({ organizationId: '01a20000-0000-7000-8000-000000000001', name: 'Rich Tower', slug: 'nekruz', buildings: BLOCKS.map(bld), sitePlan: SITE });
    if (p === '/rates/current') return json({ currency: 'USD', rateToTjs: 10.92, date: '2026-11-26', source: 'NBT' });
    return route.fulfill({ status: 404, contentType: 'application/json', body: '{"title":"Не найдено"}' });
  });
}

module.exports = { mockComplex, BLOCKS, SITE, units, floorsOf, building, TOUR };
