// The record of an apartment's plan for the drawings, the Blender scenes and the 3D tour (one source — PROMPT_FORMA_CHATGPT): the
// plan turned so its main facade is at the bottom of the sheet, its walls, windows, doors (with the swing) and the furniture
// (furniture.mjs). export_data.mjs writes it to data/plans.json; tools/tour-city furnishes the tour's apartment with it.
import { P, rot, sub, add, mul, norm, dist, edges, contains, bbox, round, segDist } from './geo.mjs';
import { furnish } from './furniture.mjs';

// A plan turned so its main facade is at the bottom (its outward normal down the sheet) and moved to (0, 0).
export function planRecord(S, lay, info) {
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
    shafts: S.plans.shafts(lay).map(([room, x0, y0, x1, y1]) => ({ room, poly: [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(T) })),
    balcony: bal ? { kind: bal.kind, room: bal.room, poly: bal.poly.map(T), area: round(bal.area, 2), floor: info.floor || null } : null,
    terraceUnplaced: !!(info.terraceArea > 0 && !(bal && bal.kind === 'terrace')),
    north: (() => { const v = rot(info.northBlock, theta - ang); return { x: round(v.x), y: round(v.y), fromApi: info.northFromApi }; })(),
    // the arrangement of the furniture and the style of the finish (S.plans.lookOf; «мебель и отделка — пример»)
    look: lay.look || { arr: 0, style: 'modern' }, layout: lay.layoutN || 1,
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
