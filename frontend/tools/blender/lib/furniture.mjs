// Furniture of a concept plan (an example, «мебель — пример»): placed by rules for the room's type and size, never at
// random, so the same plan always gets the same furniture. One list for the drawing (lines) and for Blender (3D).
// Rules (PROMPT_3D_BLENDER_FULL, 2a): one main thing per room; the bed's head to a blank wall (not a window, not a door);
// the sofa faces the TV; passages ≥ 0.6 m by the bed and in front of the kitchen; doors and windows are not blocked by
// tall things; nothing crosses a wall, a door's swing or another thing — what does not fit is not placed.
import { add, mul, sub, dot, len, norm, edges, contains, rect, inward, overlaps, polySegDist, overlap, area } from './geo.mjs';

const HALF = { outer: 0.2, party: 0.1, inner: 0.06 };
const GAP = 0.03;

// The walls of a room: its edges turned so the left normal points into the room, with the half thickness of the wall.
function roomWalls(room, plan) {
  return edges(room.poly).map(([p0, q0]) => {
    const n0 = inward(room.poly, p0, q0), u0 = norm(sub(q0, p0));
    const left = { x: -u0.y, y: u0.x };
    const [p, q] = dot(left, n0) > 0 ? [p0, q0] : [q0, p0];
    const u = norm(sub(q, p));
    const facade = plan.facade.some(([a, b]) => overlap(a, b, p, q));
    const outline = facade || edges(plan.outline).some(([a, b]) => overlap(a, b, p, q));
    const windows = plan.windows.filter((w) => w.room === room.i && overlap(p, q, w.a, w.b)).map((w) => ({ t0: Math.min(dot(sub(w.a, p), u), dot(sub(w.b, p), u)), t1: Math.max(dot(sub(w.a, p), u), dot(sub(w.b, p), u)) }));
    const doors = plan.doors.filter((d) => d.rooms.includes(room.i) && overlap(p, q, d.a, d.b)).map((d) => ({ t0: Math.min(dot(sub(d.a, p), u), dot(sub(d.b, p), u)), t1: Math.max(dot(sub(d.a, p), u), dot(sub(d.b, p), u)) }));
    return { p, q, u, n: { x: -u.y, y: u.x }, L: len(sub(q, p)), ht: HALF[facade ? 'outer' : outline ? 'party' : 'inner'], facade, windows, doors };
  });
}

// Zones that stay free: in front of every door (its swing or the passage) and, for tall things, in front of windows.
function zonesOf(plan, room) {
  const doorZones = [], windowZones = [];
  plan.doors.forEach((d) => {
    if (!d.rooms.includes(room.i)) return;
    const u = norm(sub(d.b, d.a)), w = len(sub(d.b, d.a)), c = mul(add(d.a, d.b), 0.5);
    const n = inward(room.poly, d.a, d.b);
    const deep = d.open ? 0.9 : d.into === room.i ? w + 0.15 : room.area < 2 ? 0.35 : room.area < 4.5 ? 0.5 : 0.8;
    doorZones.push(rect(add(c, mul(n, deep / 2)), w + 0.1, deep, Math.atan2(u.y, u.x)));
  });
  plan.windows.forEach((wnd) => {
    if (wnd.room !== room.i) return;
    const u = norm(sub(wnd.b, wnd.a)), w = len(sub(wnd.b, wnd.a)), c = mul(add(wnd.a, wnd.b), 0.5);
    const n = inward(room.poly, wnd.a, wnd.b), deep = wnd.door ? 0.9 : 0.4;
    (wnd.door ? doorZones : windowZones).push(rect(add(c, mul(n, deep / 2)), w, deep, Math.atan2(u.y, u.x)));
  });
  (plan.shafts || []).forEach((s) => { if (s.room === room.i) doorZones.push(s.poly); }); // a ventilation duct takes its place
  return { doorZones, windowZones };
}

function makeRoomPlacer(plan, room, items) {
  const walls = roomWalls(room, plan);
  const { doorZones, windowZones } = zonesOf(plan, room);
  const placed = [];
  const fits = (poly, tall, zone, skip) => {
    if (!poly.every((p) => contains(room.poly, p))) return false;
    for (const w of walls) if (polySegDist(poly, w.p, w.q) < w.ht + 0.01) return false;
    if (doorZones.some((z) => overlaps(poly, z))) return false;
    if (tall && windowZones.some((z) => overlaps(poly, z))) return false;
    for (const it of placed) {
      if (it.decor) continue;
      if (overlaps(poly, it.poly)) return false;
      if (!zone && it.zone && it !== skip && overlaps(poly, it.zone)) return false;
    }
    if (zone) {
      if (!zone.every((p) => contains(room.poly, p))) return false;
      for (const w of walls) if (polySegDist(zone, w.p, w.q) < w.ht - 0.02) return false;
      if (placed.some((it) => !it.decor && overlaps(zone, it.poly))) return false;
    }
    return true;
  };
  // An item against wall W at position t (its centre along the wall).
  const atWall = (W, t, w, d) => ({ c: add(add(W.p, mul(W.u, t)), mul(W.n, W.ht + GAP + d / 2)), a: Math.atan2(W.u.y, W.u.x) });
  const ts = (W, w, prefer) => {
    const lo = w / 2 + 0.03, hi = W.L - w / 2 - 0.03, out = [];
    if (hi < lo) return out;
    for (let t = lo; t <= hi + 1e-9; t += 0.05) out.push(t);
    if (out[out.length - 1] < hi - 1e-6) out.push(hi);
    const score = prefer === 'end' ? (t) => Math.min(t - lo, hi - t) : typeof prefer === 'number' ? (t) => Math.abs(t - prefer) : (t) => Math.abs(t - W.L / 2);
    return out.sort((a, b) => score(a) - score(b));
  };
  function put(type, c, w, d, a, o = {}) {
    const poly = rect(c, w, d, a);
    const item = { type, room: room.i, c, w, d, a, poly, tall: !!o.tall, zone: o.zone || null, decor: !!o.decor, parts: o.parts };
    placed.push(item);
    items.push(item);
    return item;
  }
  // The first wall position where the item (and its clearance) fits.
  function onWall(type, sizes, wallsOrder, o = {}) {
    for (const [w, d] of sizes) {
      for (const W of wallsOrder) {
        for (const t of ts(W, w, o.prefer)) {
          const { c, a } = atWall(W, t, w, d);
          const poly = rect(c, w, d, a);
          const zone = o.clear ? o.clear(c, w, d, a, W) : null;
          if (fits(poly, o.tall, zone)) return Object.assign(put(type, c, w, d, a, { tall: o.tall, zone, parts: o.parts && o.parts(w, W, t) }), { wall: W, t });
        }
      }
    }
    return null;
  }
  // Several things that must stand together (a small bathroom): every place of the first one is tried with every place of the next.
  // specs: [type, w, d, front] — front is the free floor before it; null — they do not fit together, nothing is placed.
  function arrange(specs, wallsOrder) {
    const spots = specs.map(([type, w, d, front, tall]) => wallsOrder.flatMap((W) => {
      const ends = [HALF.inner, HALF.party, HALF.outer].map((h) => h + 0.012 + w / 2), all = ts(W, w, 'end').concat(ends, ends.map((e) => W.L - e)).filter((t) => t >= w / 2 && t <= W.L - w / 2);
      return all.sort((p, q) => Math.min(p, W.L - p) - Math.min(q, W.L - q)).map((t) => {
        const c = add(add(W.p, mul(W.u, t)), mul(W.n, W.ht + 0.012 + d / 2)), a = Math.atan2(W.u.y, W.u.x), zone = rect(add(c, mul(W.n, front / 2)), w, d + front, a);
        return { type, c, w, d, a, poly: rect(c, w, d, a), zone, tall, W, t };
      }).filter((s) => fits(s.poly, tall, s.zone));
    }));
    const got = [];
    let left = 60000;
    const go = (k) => {
      if (k === specs.length) return true;
      for (const s of spots[k]) {
        if (!left--) return false;
        if (got.some((g) => overlaps(g.poly, s.poly) || overlaps(g.poly, s.zone) || overlaps(g.zone, s.poly))) continue;
        got.push(s);
        if (go(k + 1)) return true;
        got.pop();
      }
      return false;
    };
    return go(0) ? got.map((s) => Object.assign(put(s.type, s.c, s.w, s.d, s.a, { zone: s.zone, tall: s.tall }), { wall: s.W, t: s.t })) : null;
  }
  // A free-standing item (a table): on a grid inside the room, along the room's longest wall.
  function free(type, sizes, o = {}) {
    const main = walls.slice().sort((p, q) => q.L - p.L)[0];
    const a = Math.atan2(main.u.y, main.u.x);
    const xs = room.poly.map((p) => p.x), ys = room.poly.map((p) => p.y);
    const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2;
    const pts = [];
    for (let x = Math.min(...xs); x <= Math.max(...xs); x += 0.1) for (let y = Math.min(...ys); y <= Math.max(...ys); y += 0.1) pts.push({ x, y });
    const target = o.near || { x: cx, y: cy };
    pts.sort((p, q) => len(sub(p, target)) - len(sub(q, target)));
    // The table keeps off the kitchen run: 0.9 m of the floor before it, in a tight kitchen 0.7 or 0.5 m — never closer.
    const run = placed.find((it) => it.type === 'kitchen');
    for (const aisle of run ? [0.9, 0.7, 0.5] : [0]) {
      const before = run && rect(add(run.c, mul({ x: -Math.sin(run.a), y: Math.cos(run.a) }, aisle / 2)), run.w, run.d + aisle, run.a);
      for (const [w, d, cw, cd] of sizes) {
        for (const c of pts) {
          const poly = rect(c, w, d, a), zone = rect(c, cw, cd, a);
          if (!(before && overlaps(poly, before)) && fits(poly, false, zone)) return put(type, c, w, d, a, { zone });
        }
      }
    }
    return null;
  }
  const blank = (W) => !W.windows.length && !W.doors.length;
  const byLen = (list) => list.slice().sort((p, q) => q.L - p.L);
  // Undo to a mark: a recipe tries a set of things and, when the main one does not fit, another set.
  const mark = () => placed.length;
  const reset = (m) => { const gone = placed.splice(m); gone.forEach((it) => items.splice(items.indexOf(it), 1)); };
  return { walls, placed, put, onWall, free, arrange, blank, byLen, atWall, fits, mark, reset };
}

// The parts of a kitchen run (along it, from its start): fridge, sink (under a window if there is one), hob.
function kitchenParts(w, W, t) {
  const start = t - w / 2, parts = [];
  const win = W.windows.find((x) => x.t1 > start + 0.9 && x.t0 < start + w - 0.9);
  const fridgeAtStart = !(win && win.t0 < start + 0.7);
  const f0 = fridgeAtStart ? 0 : w - 0.6;
  if (w >= 2.0) parts.push({ kind: 'fridge', s: f0, l: 0.6 });
  let sink = win ? (win.t0 + win.t1) / 2 - start - 0.3 : fridgeAtStart ? 1.0 : w - 1.6;
  sink = Math.max(fridgeAtStart && w >= 2.0 ? 0.7 : 0.1, Math.min(sink, w - (fridgeAtStart || w < 2 ? 0.7 : 1.3)));
  parts.push({ kind: 'sink', s: sink, l: 0.6 });
  const hobRoom = [[fridgeAtStart && w >= 2 ? 0.7 : 0.1, sink - 0.15], [sink + 0.75, fridgeAtStart || w < 2 ? w - 0.1 : w - 0.75]];
  const best = hobRoom.filter(([a, b]) => b - a >= 0.6).sort((p, q) => (q[1] - q[0]) - (p[1] - p[0]))[0];
  if (best) parts.push({ kind: 'hob', s: best[0] + (best[1] - best[0] - 0.6) / 2, l: 0.6 });
  return parts;
}

// The toilet with 60 cm in front of it, or 45 cm in a small bathroom.
function toilet(r, order) {
  const clear = (k) => (c, w, d, a) => rect(add(c, mul({ x: -Math.sin(a), y: Math.cos(a) }, k / 2)), 0.7, d + k, a);
  return r.onWall('toilet', [[0.4, 0.65]], order, { prefer: 'end', clear: clear(0.6) }) || r.onWall('toilet', [[0.38, 0.6]], order, { prefer: 'end', clear: clear(0.45) });
}

// The arrangement of a plan (PROMPT_PLANHO_GUNOGUN; S.plans.lookOf — by the position and the variant): 0 — as the rules
// rank the walls, 1 — the next wall first, 2 — the other way round. Every rule still holds: only the order of the tries changes.
const turn = (list, arr) => (arr === 1 && list.length > 1 ? list.slice(1).concat(list[0]) : arr === 2 ? list.slice().reverse() : list);

const RECIPES = {
  bedroom(r, room, ctx) {
    const big = room.area >= 11;
    const sizes = big ? [[1.6, 2.0], [1.4, 2.0]] : [[1.4, 2.0], [1.2, 2.0]];
    const order = turn(r.byLen(r.walls.filter((W) => !W.facade)).sort((p, q) => (r.blank(q) - r.blank(p)) || (q.L - p.L)), ctx.arr);
    const clear = (c, w, d, a) => rect(add(c, mul({ x: -Math.sin(a), y: Math.cos(a) }, 0.3)), w + 1.2, d + 0.6, a);
    let bed = r.onWall('bed', sizes, order, { clear });
    if (!bed) bed = r.onWall('bed', sizes, r.byLen(r.walls), { clear });
    if (!bed) bed = r.onWall('bed', sizes, r.byLen(r.walls), {});
    if (bed) {
      for (const s of [-1, 1]) {
        const c = add(bed.c, add(mul(bed.wall.u, s * (bed.w / 2 + 0.27)), mul(bed.wall.n, -(bed.d / 2) + 0.2)));
        const poly = rect(c, 0.45, 0.4, bed.a);
        if (r.fits(poly, false, null, bed)) r.put('nightstand', c, 0.45, 0.4, bed.a);
      }
    }
    r.onWall('wardrobe', [[2.0, 0.6], [1.6, 0.6], [1.2, 0.6]], r.byLen(r.walls.filter((W) => !bed || W !== bed.wall)).concat(bed ? [bed.wall] : []), { tall: true, prefer: 'end', clear: (c, w, d, a) => rect(add(c, mul({ x: -Math.sin(a), y: Math.cos(a) }, 0.45)), w, d + 0.9, a) });
    // the only room of a one-room flat: a desk (by the window when it fits) and a TV too
    if (ctx.rooms === 1) {
      r.onWall('desk', [[1.2, 0.6], [1.0, 0.55]], r.byLen(r.walls.filter((W) => W.facade)).concat(r.byLen(r.walls.filter((W) => !W.facade))), { clear: (c, w, d, a) => rect(add(c, mul({ x: -Math.sin(a), y: Math.cos(a) }, 0.35)), w, d + 0.7, a) });
      r.onWall('tv', [[1.2, 0.4]], r.byLen(r.walls.filter((W) => !W.facade && (!bed || dot(W.n, bed.wall.n) < -0.95))));
    }
  },
  living(r, room, ctx) {
    // a studio: the kitchen niche along a wall, a bed, a small table; a sofa and the rest below — only if they still fit
    if (ctx.rooms === 0) {
      const flat = r.byLen(r.walls.filter((W) => !W.facade)), front = (k) => (c, w, d, a) => rect(add(c, mul({ x: -Math.sin(a), y: Math.cos(a) }, k / 2)), w, d + k, a);
      r.onWall('kitchen', [[3.0, 0.6], [2.7, 0.6], [2.4, 0.6]], flat, { prefer: 'end', parts: kitchenParts, clear: front(0.9) });
      r.onWall('bed', [[1.6, 2.0], [1.4, 2.0]], turn(flat, ctx.arr), { prefer: 'end', clear: (c, w, d, a) => rect(add(c, mul({ x: -Math.sin(a), y: Math.cos(a) }, 0.3)), w + 1.2, d + 0.6, a) }) || r.onWall('bed', [[1.4, 2.0], [1.2, 2.0]], turn(flat, ctx.arr), { prefer: 'end', clear: front(0.6) });
      r.free('dining', [[0.9, 0.9, 0.9, 1.9], [0.8, 0.8, 0.8, 1.6]], {});
      r.onWall('tv', [[1.2, 0.4]], flat);
      return;
    }
    const order = turn(r.byLen(r.walls.filter((W) => !W.facade)), ctx.arr).concat(r.byLen(r.walls.filter((W) => W.facade)));
    const sofaAt = (list) => r.onWall('sofa', [[2.4, 0.95], [2.2, 0.95], [2.0, 0.95], [1.8, 0.9]], list, { clear: (c, w, d, a) => rect(add(c, mul({ x: -Math.sin(a), y: Math.cos(a) }, 0.5)), w, d + 1.0, a) });
    // the TV on the wall facing the sofa (its normal opposite), as near the sofa's axis as possible and not farther than 4.5 m (up to 6.6 when
    // no wall is nearer: a big living room open to the dining room): the first wall for the sofa that has such a place
    const tvFor = (sofa, far) => { const n = sofa.wall.n; for (const W of r.walls.filter((W) => dot(W.n, n) < -0.95 && Math.abs(dot(sub(W.p, sofa.c), n)) < far).sort((p, q) => Math.abs(dot(sub(p.p, sofa.c), n)) - Math.abs(dot(sub(q.p, sofa.c), n)))) if (r.onWall('tv', [[1.6, 0.4], [1.2, 0.4]], [W], { prefer: dot(sub(sofa.c, W.p), W.u) })) return true; return false; };
    let sofa = null;
    for (const far of [4.5, 5.6, 6.6]) { for (const W of order) { if (sofa) break; const m = r.mark(); sofa = sofaAt([W]); if (sofa && !tvFor(sofa, far)) { r.reset(m); sofa = null; } } }
    if (!sofa) sofa = sofaAt(order);
    if (sofa && ctx.arr === 1 && room.area >= 16) {
      // A corner sofa: its chaise along the wall at one end of the sofa (the end with room for it), into the room.
      for (const s of [1, -1]) {
        const c = add(sofa.c, add(mul(sofa.wall.u, s * (sofa.w / 2 - 0.45)), mul(sofa.wall.n, sofa.d / 2 + 0.8)));
        if (r.fits(rect(c, 0.9, 0.7, sofa.a + Math.PI / 2), false, null, sofa)) { r.put('chaise', c, 0.9, 0.7, sofa.a + Math.PI / 2); break; }
      }
    }
    if (sofa) {
      const n = sofa.wall.n;
      const cc = add(sofa.c, mul(n, sofa.d / 2 + 0.42 + 0.275));
      r.put('rug', add(sofa.c, mul(n, sofa.d / 2 + 0.55)), Math.min(2.4, sofa.w + 0.2), 1.7, sofa.a, { decor: true });
      if (r.fits(rect(cc, 1.0, 0.55, sofa.a), false, null, sofa)) r.put('coffee', cc, 1.0, 0.55, sofa.a);
    }
    if (!ctx.hasDining && ((ctx.diningInLiving && room.area >= 16) || room.area >= 30)) r.free('dining', [[1.2, 0.8, 1.2, 1.9]], { near: sofa ? add(sofa.c, mul(sofa.wall.n, 3.2)) : null });
  },
  // A dining room (a big flat): the table for six in the middle (arrangement 0, 2) or by the window (1), a sideboard.
  dining(r, room, ctx) {
    const win = r.walls.find((W) => W.windows.length);
    const near = ctx.arr === 1 && win ? add(add(win.p, mul(win.u, (win.windows[0].t0 + win.windows[0].t1) / 2)), mul(win.n, 1.4)) : null;
    r.free('dining', [[1.8, 0.9, 1.8, 2.1], [1.4, 0.8, 1.4, 1.9], [1.2, 0.8, 1.2, 1.9]], { near });
    r.onWall('wardrobe', [[1.6, 0.45], [1.2, 0.45]], r.byLen(r.walls.filter((W) => !W.facade)), { tall: true, prefer: 'end' });
  },
  // A study: the desk under the window (its chair room in front), a bookcase on a blank wall.
  study(r) {
    r.onWall('desk', [[1.4, 0.7], [1.2, 0.6]], r.byLen(r.walls.filter((W) => W.facade)), { clear: (c, w, d, a) => rect(add(c, mul({ x: -Math.sin(a), y: Math.cos(a) }, 0.45)), w, d + 0.9, a) });
    r.onWall('shelves', [[1.6, 0.35], [1.2, 0.35]], r.byLen(r.walls.filter((W) => !W.facade)), { tall: true, prefer: 'end' });
  },
  kitchen(r, room, ctx) {
    const order = r.byLen(r.walls.filter((W) => !W.doors.length));
    const sizes = [];
    for (let w = 3.6; w >= 1.6 - 1e-9; w -= 0.2) sizes.push([Math.round(w * 10) / 10, 0.6]);
    const run = r.onWall('kitchen', sizes, order, { prefer: 'end', parts: kitchenParts, clear: (c, w, d, a) => rect(add(c, mul({ x: -Math.sin(a), y: Math.cos(a) }, 0.45)), w, d + 0.9, a) });
    // The table by the window (arrangement 1) or in the middle of the free floor (0, 2); a flat with a dining room has none here.
    if (ctx.hasDining) return run;
    const win = r.walls.find((W) => W.windows.length);
    const near = ctx.arr === 1 && win ? add(add(win.p, mul(win.u, (win.windows[0].t0 + win.windows[0].t1) / 2)), mul(win.n, 0.9)) : null;
    const t = room.area >= 9.5 ? r.free('dining', [[1.2, 0.8, 1.2, 1.9], [0.9, 0.9, 0.9, 1.9]], { near }) : r.free('dining', [[0.8, 0.8, 0.8, 1.6]], { near });
    if (!t) ctx.diningInLiving = true;
    return run;
  },
  bath(r, room, ctx) {
    const order = r.byLen(r.walls);
    const tub = () => r.onWall('tub', [[1.7, 0.75], [1.6, 0.7]], order, { prefer: 'end' });
    const shower = () => r.onWall('shower', [[0.9, 0.9], [0.8, 0.8]], order, { prefer: 'end' });
    const sink = () => r.onWall('sink', [[0.6, 0.45], [0.5, 0.4]], order, { clear: (c, w, d, a) => rect(add(c, mul({ x: -Math.sin(a), y: Math.cos(a) }, 0.35)), w, d + 0.7, a) });
    // A bath with a tub when the toilet and the basin still fit, otherwise a shower; the toilet first when nothing else works.
    // Arrangement 2 — a shower first (a walk-in shower instead of the tub), a master bedroom's own bathroom — a shower too.
    const m = r.mark();
    const showerFirst = ctx.arr === 2 || room.key === 'bath2';
    const T17 = ['tub', 1.7, 0.75, 0.4], T15 = ['tub', 1.5, 0.7, 0.4], S9 = ['shower', 0.9, 0.9, 0.45], S8 = ['shower', 0.8, 0.8, 0.4], W6 = ['washer', 0.6, 0.6, 0.45], WC = ['toilet', 0.4, 0.62, 0.45], B6 = ['sink', 0.6, 0.45, 0.4], B5 = ['sink', 0.5, 0.4, 0.4];
    // the washing machine: here, unless the flat has a laundry; a separate WC — no toilet here. No place for the basin — it stands
    // over the machine (one worktop). The set that fits as a whole, from the roomiest one down.
    const wash = showerFirst ? [S9, T17, T15, S8] : [T17, T15, S9, S8], rest = [];
    if (room.key === 'bath' && ctx.hasWc) rest.push(...(ctx.hasStorage ? [] : [[W6, B6], [W6, B5]]), [B6]);
    else rest.push(...(room.key === 'bath' && !ctx.hasStorage ? [[WC, W6, B6], [WC, W6, B5], [WC, W6]] : []), [WC, B6], [WC, B5]);
    for (const set of rest) for (const w of wash) {
      const got = r.arrange([w].concat(set), order);
      if (!got) continue;
      if (!set.some((q) => q[0] === 'sink')) { const m = got.find((q) => q.type === 'washer'); r.put('sink', m.c, 0.5, 0.4, m.a, { decor: true, zone: null }); }
      return;
    }
    const tries = (showerFirst ? [[shower, () => toilet(r, order), sink], [tub, () => toilet(r, order), sink]] : [[tub, () => toilet(r, order), sink], [shower, () => toilet(r, order), sink]]).concat([[() => toilet(r, order), shower, sink], [() => toilet(r, order), sink]]);
    for (const steps of tries) {
      const got = steps.map((f) => !!f());
      if (got[0] && got[1]) break;
      r.reset(m);
    }
  },
  wc(r) {
    const order = r.byLen(r.walls);
    toilet(r, order);
    r.onWall('sink', [[0.45, 0.35]], order, { prefer: 'end' });
  },
  storage(r) {
    const order = r.byLen(r.walls), front = (c, w, d, a) => rect(add(c, mul({ x: -Math.sin(a), y: Math.cos(a) }, 0.3)), w, d + 0.6, a);
    r.onWall('washer', [[0.6, 0.6]], order, { prefer: 'end', clear: front });
    r.onWall('shelves', [[1.6, 0.4], [1.2, 0.4], [0.9, 0.4], [0.6, 0.4]], order, { tall: true, prefer: 'end', clear: front });
  },
  hall(r) {
    // A shallow wardrobe (45 cm) leaves 75 cm of the 1.4 m hall to pass.
    r.onWall('wardrobe', [[2.4, 0.45], [2.0, 0.45], [1.6, 0.45], [1.2, 0.45], [0.9, 0.45]], r.byLen(r.walls), { tall: true, prefer: 'end', clear: (c, w, d, a) => rect(add(c, mul({ x: -Math.sin(a), y: Math.cos(a) }, 0.37)), w, d + 0.74, a) });
    r.onWall('bench', [[0.9, 0.38]], r.byLen(r.walls), { prefer: 'end' });
  },
  dressing(r) {
    for (const W of r.byLen(r.walls)) {
      if (r.placed.length >= 2) break;
      const sizes = [];
      // Shelves 45 cm deep, 35 cm in a closet of 1–2 m².
      for (let w = Math.floor((W.L - 0.5) * 10) / 10; w >= 0.6 - 1e-9; w -= 0.2) sizes.push([Math.round(w * 10) / 10, 0.45], [Math.round(w * 10) / 10, 0.35]);
      r.onWall('shelves', sizes, [W], { tall: true, prefer: 'end' });
    }
  },
};
RECIPES.bedroom2 = RECIPES.bedroom; RECIPES.bedroom3 = RECIPES.bedroom; RECIPES.bath2 = RECIPES.bath;

// Furniture of a plan: { rooms, doors (with .into), windows, outline, facade } → items with their rectangles.
// plan.look.arr — the arrangement (0–2), the same for every apartment with this plan.
export function furnish(plan) {
  const arr = plan.look && plan.look.arr ? plan.look.arr | 0 : 0;
  const items = [], ctx = { diningInLiving: false, arr, rooms: plan.roomCount, hasWc: plan.rooms.some((r) => r.key === 'wc'), hasStorage: plan.rooms.some((r) => r.key === 'storage'), hasDining: plan.rooms.some((r) => r.key === 'dining') };
  const order = ['kitchen', 'bath', 'bath2', 'wc', 'storage', 'hall', 'dressing', 'bedroom', 'bedroom2', 'bedroom3', 'study', 'dining', 'living'];
  plan.rooms.slice().sort((a, b) => order.indexOf(a.key) - order.indexOf(b.key)).forEach((room) => {
    const recipe = RECIPES[room.key];
    if (!recipe) return;
    recipe(makeRoomPlacer(plan, room, items), room, ctx);
  });
  return items;
}

// The check for the tests: no item crosses a wall, a door's swing or another item. Returns the list of problems.
export function collisions(plan, items) {
  const errs = [];
  items.forEach((it, i) => {
    if (it.decor) return;
    const room = plan.rooms[it.room];
    if (!it.poly.every((p) => contains(room.poly, p))) errs.push(it.type + ' outside ' + room.key);
    items.forEach((jt, j) => { if (j > i && !jt.decor && overlaps(it.poly, jt.poly)) errs.push(it.type + ' × ' + jt.type + ' in ' + room.key); });
  });
  return errs;
}
export { area };
