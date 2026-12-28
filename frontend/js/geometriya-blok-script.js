/* Geometry of the complex's blocks (metres, x to the right, y down the plan; the same as PlanGeometry.cs on the server):
   the block outline (Footprint) with rounded corners, its place on the site (SitePosition), and the floor plan — the units of
   a floor laid along the facade in a band of a given depth, the corridor and the lift core inside (S.geom.floor). The 2D plan
   of the catalog and the 3D model read the same result, so a window of the model and a room of the plan are one apartment.
   A point is [x, y] or [x, y, r]: r — the radius of the rounded corner at that vertex. */
(function () {
  const S = (window.S = window.S || {});
  const ARC = 6; // segments of a rounded corner (PlanGeometry.ArcSegments)

  const pt = (p) => ({ x: +p[0], y: +p[1], r: p.length > 2 ? +p[2] : 0 });
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const unit = (x, y) => { const l = Math.hypot(x, y); return l < 1e-12 ? { x: 0, y: 0 } : { x: x / l, y: y / l }; };

  function signedArea(ring) {
    let s = 0;
    for (let i = 0; i < ring.length; i++) { const a = ring[i], b = ring[(i + 1) % ring.length]; s += a.x * b.y - b.x * a.y; }
    return s / 2;
  }
  const area = (ring) => Math.abs(signedArea(ring));

  // The rounded corner of vertex i: the arc points (an empty list for a sharp corner).
  function arcAt(ring, i) {
    const n = ring.length, cur = ring[i];
    if (!(cur.r > 0)) return null;
    const prev = ring[(i - 1 + n) % n], next = ring[(i + 1) % n];
    const u = unit(prev.x - cur.x, prev.y - cur.y), v = unit(next.x - cur.x, next.y - cur.y);
    const angle = Math.acos(Math.max(-1, Math.min(1, u.x * v.x + u.y * v.y)));
    if (angle < 1e-3 || Math.PI - angle < 1e-3) return null;
    const tanHalf = Math.tan(angle / 2);
    const t = Math.min(cur.r / tanHalf, Math.min(dist(prev, cur), dist(cur, next)) * 0.45), rr = t * tanHalf;
    const a = { x: cur.x + u.x * t, y: cur.y + u.y * t }, b = { x: cur.x + v.x * t, y: cur.y + v.y * t };
    const bis = unit(u.x + v.x, u.y + v.y), d = rr / Math.sin(angle / 2);
    const c = { x: cur.x + bis.x * d, y: cur.y + bis.y * d };
    const a0 = Math.atan2(a.y - c.y, a.x - c.x);
    let sweep = Math.atan2(b.y - c.y, b.x - c.x) - a0;
    while (sweep > Math.PI) sweep -= 2 * Math.PI;
    while (sweep < -Math.PI) sweep += 2 * Math.PI;
    const pts = [];
    for (let k = 0; k <= ARC; k++) { const g = a0 + sweep * k / ARC; pts.push({ x: c.x + rr * Math.cos(g), y: c.y + rr * Math.sin(g) }); }
    return { pts, t };
  }
  // The outline with its rounded corners as plain points.
  function expand(raw) {
    const ring = raw.map(pt), out = [];
    ring.forEach((p, i) => { const a = arcAt(ring, i); if (a) out.push(...a.pts); else out.push({ x: p.x, y: p.y }); });
    return out;
  }
  // A point of the site: the block's outline turned by rotationDeg (clockwise on the plan) and moved to (x, y).
  function place(ring, pos) {
    if (!pos) return ring.map((p) => ({ x: p.x, y: p.y }));
    const a = (pos.rotationDeg || 0) * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
    return ring.map((p) => ({ x: (pos.x || 0) + p.x * c - p.y * s, y: (pos.y || 0) + p.x * s + p.y * c }));
  }
  function bounds(ring) {
    const xs = ring.map((p) => p.x), ys = ring.map((p) => p.y);
    return { x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys) };
  }
  function contains(ring, p) {
    let inside = false;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const a = ring[i], b = ring[j];
      if ((a.y > p.y) !== (b.y > p.y) && p.x < (b.x - a.x) * (p.y - a.y) / (b.y - a.y) + a.x) inside = !inside;
    }
    return inside;
  }
  function segDist(p, a, b) {
    const dx = b.x - a.x, dy = b.y - a.y, l2 = dx * dx + dy * dy;
    const t = l2 < 1e-12 ? 0 : Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / l2));
    return Math.hypot(p.x - a.x - dx * t, p.y - a.y - dy * t);
  }
  const ringDist = (ring, p) => Math.min(...ring.map((a, i) => segDist(p, a, ring[(i + 1) % ring.length])));
  // The smallest distance between two outlines (0 — they touch, cross or one is inside the other).
  function gap(a, b) {
    if (contains(a, b[0]) || contains(b, a[0])) return 0;
    let best = Infinity;
    a.forEach((p) => { best = Math.min(best, ringDist(b, p)); });
    b.forEach((p) => { best = Math.min(best, ringDist(a, p)); });
    return best;
  }
  // The two closest points of two outlines (for the dimension line on «Сверху»).
  function closest(a, b) {
    let best = { d: Infinity };
    const test = (ring, p, swap) => ring.forEach((q, i) => {
      const r = ring[(i + 1) % ring.length], dx = r.x - q.x, dy = r.y - q.y, l2 = dx * dx + dy * dy;
      const t = l2 < 1e-12 ? 0 : Math.max(0, Math.min(1, ((p.x - q.x) * dx + (p.y - q.y) * dy) / l2));
      const c = { x: q.x + dx * t, y: q.y + dy * t }, d = Math.hypot(p.x - c.x, p.y - c.y);
      if (d < best.d) best = swap ? { d, a: c, b: p } : { d, a: p, b: c };
    });
    a.forEach((p) => test(b, p, false));
    b.forEach((p) => test(a, p, true));
    return best;
  }

  // The outline moved inside by «depth» (mitred corners). An edge that the move turns around (a short edge of a bay or of a
  // rounded corner) is dropped and its neighbours meet — the inner outline stays simple. Returns, for every vertex of the
  // outline, its point on the inner one (several vertices can share one inner point).
  function offsetInward(ring, depth) {
    const n = ring.length, cw = signedArea(ring) > 0 ? 1 : -1;
    // Inward normal of edge i (from i to i+1): for a clockwise ring on the screen axes — to the right of the direction.
    const lineOf = (i) => {
      const a = ring[i], b = ring[(i + 1) % n], d = unit(b.x - a.x, b.y - a.y);
      const nx = -d.y * cw, ny = d.x * cw;
      return { p: { x: a.x + nx * depth, y: a.y + ny * depth }, d };
    };
    const meet = (l1, l2) => {
      const den = l1.d.x * l2.d.y - l1.d.y * l2.d.x;
      if (Math.abs(den) < 1e-9) return { x: l2.p.x, y: l2.p.y };
      const t = ((l2.p.x - l1.p.x) * l2.d.y - (l2.p.y - l1.p.y) * l2.d.x) / den;
      return { x: l1.p.x + l1.d.x * t, y: l1.p.y + l1.d.y * t };
    };
    // Edges still alive; vertex i of the outline belongs to the inner point between the alive edges around it.
    let alive = ring.map((_, i) => i);
    const lines = ring.map((_, i) => lineOf(i));
    for (let guard = 0; guard < n; guard++) {
      const m = alive.length;
      if (m < 3) break;
      const pts = alive.map((e, k) => meet(lines[alive[(k - 1 + m) % m]], lines[e]));
      let dropped = -1;
      for (let k = 0; k < m && dropped < 0; k++) {
        const a = pts[k], b = pts[(k + 1) % m], d = lines[alive[k]].d;
        if ((b.x - a.x) * d.x + (b.y - a.y) * d.y < 1e-6) dropped = k;
      }
      if (dropped < 0) break;
      alive = alive.filter((_, k) => k !== dropped);
    }
    const m = alive.length;
    const innerPts = alive.map((e, k) => meet(lines[alive[(k - 1 + m) % m]], lines[e]));
    // Outline vertex i → the inner point of the first alive edge starting at or after i.
    const at = new Array(n);
    for (let i = 0; i < n; i++) {
      let k = -1;
      for (let s = 0; s < n && k < 0; s++) { const e = (i + s) % n; const idx = alive.indexOf(e); if (idx >= 0) k = idx; }
      at[i] = innerPts[k];
    }
    return { inner: innerPts, at };
  }

  // The outline with its rounded corners as plain vertices; a vertex of an arc carries arc: true (a window on an arc is
  // narrower). The band is cut on this ring, so a unit's polygon (with its piece of the curve) has exactly its area from
  // the API (FloorPlanMath on the server cuts the same expanded ring).
  function expandMarked(raw) {
    const ring = raw.map(pt), out = [];
    ring.forEach((p, i) => { const a = arcAt(ring, i); if (a) a.pts.forEach((q) => out.push({ x: q.x, y: q.y, arc: true })); else out.push({ x: p.x, y: p.y, arc: false }); });
    return out.filter((p, i, arr) => dist(p, arr[(i + 1) % arr.length]) > 1e-6);
  }

  // The band between the outline and its inner outline, cut into units along the facade.
  // shares: the areas (or weights) of the units in plan order, starting at vertex 0 of the outline, clockwise.
  // The band is a chain of pieces: along every facade edge the corridor point is the foot of the perpendicular from the
  // facade point (clamped to the corridor edge — so at a convex corner the facade sweeps around a fixed corridor corner), and
  // at a concave corner the facade point stays and the corridor point sweeps around the inner corner. A cut is therefore
  // square to the facade on a straight run and radial at a corner — never slanted — and the pieces tile the band exactly.
  // Returns every unit's polygon, its facade (the outline's pieces with their direction), its stations — the points along the
  // band { o (on the facade), i (on the corridor), s (metres along the facade from the unit's start) } that map a point (s, d)
  // of the unit to the plan (S.plans.generate builds the rooms in these coordinates) — and the inner outline.
  // A block of a simple form (решение владельца 24.12, PROMPT_FORMA_CHATGPT v2): a rectangle — a corridor section, as
  // real houses with a central corridor are built. Two rows of apartments along the long facades, a corridor of 2 m between
  // them along the whole length (a window at each end); the lifts in the middle of the first row, the stairs opposite them in
  // the second (each in its own slot, the depth of the row). Every apartment is a rectangle the depth of its row; the ones
  // at the ends of a row have the end wall as a second facade. The positions go clockwise: the first row from vertex 0, the
  // second row back. The split between the rows: the one that makes the rows the closest in length (the lifts take 7 m, the
  // stairs 3.2); a longer outline gives the slack to the lifts' and the stairs' slots (lobby, storerooms), a shorter one
  // shrinks the apartments. fill — shares are weights (the shops of the podium): the rows are filled. PlanGenerator — the same.
  const SECTION = { corridor: 2, lifts: 7, stairs: 3.2 };
  function rectOf(raw) {
    if (!raw || raw.length !== 4 || raw.some((p) => p.length > 2 && +p[2] > 0)) return null;
    const P = raw.map(pt);
    for (let i = 0; i < 4; i++) {
      const a = P[i], b = P[(i + 1) % 4], c = P[(i + 2) % 4], ux = b.x - a.x, uy = b.y - a.y, vx = c.x - b.x, vy = c.y - b.y;
      const la = Math.hypot(ux, uy), lb = Math.hypot(vx, vy);
      if (la < 1e-6 || lb < 1e-6 || Math.abs((ux * vx + uy * vy) / la / lb) > 1e-6) return null;
    }
    // the first row along the longer of the edges 0 and 1
    const k = dist(P[0], P[1]) >= dist(P[1], P[2]) - 1e-9 ? 0 : 1, Q = [0, 1, 2, 3].map((i) => P[(i + k) % 4]);
    const L = dist(Q[0], Q[1]), W = dist(Q[1], Q[2]), u = unit(Q[1].x - Q[0].x, Q[1].y - Q[0].y), n = unit(Q[3].x - Q[0].x, Q[3].y - Q[0].y);
    return { Q, L, W, u, n, start: k };
  }
  function section(R, shares, fill) {
    const { Q, L, W, u, n } = R, D = (W - SECTION.corridor) / 2, N = shares.length, C = SECTION;
    const sum = (a) => a.reduce((t, v) => t + v, 0);
    // the split: units 0…m−1 in the first row (with the lifts), m…N−1 in the second (with the stairs)
    let m = 1, bestScore = Infinity;
    for (let q = 1; q < N; q++) {
      const A = sum(shares.slice(0, q)), B = sum(shares.slice(q)), sc = Math.abs((A - B) / D + C.lifts - C.stairs);
      if (sc < bestScore - 1e-9) { bestScore = sc; m = q; }
    }
    if (N < 2) m = N;
    const A = sum(shares.slice(0, m)), B = sum(shares.slice(m));
    // metres along the facade per unit of share
    let k = Math.min(A > 0 ? (L - C.lifts) / A : Infinity, B > 0 ? (L - C.stairs) / B : Infinity);
    if (!fill) k = Math.min(k, 1 / D);
    const liftsW = L - A * k, stairsW = L - B * k;
    const units = [];
    const atA = (s, t) => ({ x: Q[0].x + u.x * s + n.x * t, y: Q[0].y + u.y * s + n.y * t });
    const atB = (s, t) => ({ x: Q[2].x - u.x * s - n.x * t, y: Q[2].y - u.y * s - n.y * t });
    // where the lifts' slot goes (after half of the first row) and the stairs' slot (the place in the second row the closest
    // to opposite the lifts)
    const liftAt = Math.floor(m / 2);
    let x0 = 0; for (let i = 0; i < liftAt; i++) x0 += shares[i] * k;
    const liftMid = x0 + liftsW / 2;
    let stairAt = 0, bestD = Infinity, acc = 0;
    for (let j = 0; j <= N - m; j++) { const mid = L - (acc + stairsW / 2); if (Math.abs(mid - liftMid) < bestD) { bestD = Math.abs(mid - liftMid); stairAt = j; } if (j < N - m) acc += shares[m + j] * k; }
    let liftX = 0, stairX = 0;
    const row = (i0, i1, at, slotAt, slotW, setSlot) => {
      let s0 = 0;
      for (let i = i0; i <= i1; i++) {
        if (i - i0 === slotAt) { setSlot(s0); s0 += slotW; }
        if (i === i1) break;
        const w = shares[i] * k, s1 = s0 + w;
        const st = [{ o: at(s0, 0), i: at(s0, D), s: 0, arc: false }, { o: at(s1, 0), i: at(s1, D), s: w, arc: false }];
        const facade = [];
        // an end of the row: the end wall is a facade too (in the order of the ring)
        if (s0 < 1e-6) facade.push({ a: at(0, D), b: at(0, 0), arc: false });
        facade.push({ a: st[0].o, b: st[1].o, arc: false });
        if (s1 > L - 1e-6) facade.push({ a: at(L, 0), b: at(L, D), arc: false });
        const o0 = at(s0, 0), ox = at(s0 + 1, 0), oy = at(s0, 1);
        units.push({ poly: [st[0].o, st[1].o, st[1].i, st[0].i], facade, stations: st, length: w, depth: D, area: w * D, row: i0 === 0 ? 0 : 1,
          section: { F: w, D, o: o0, u: { x: ox.x - o0.x, y: ox.y - o0.y }, n: { x: oy.x - o0.x, y: oy.y - o0.y }, endStart: s0 < 1e-6, endEnd: s1 > L - 1e-6 } });
        s0 = s1;
      }
    };
    row(0, m, atA, liftAt, liftsW, (x) => { liftX = x; });
    row(m, N, atB, stairAt, stairsW, (x) => { stairX = x; });
    const corridor = [atA(0, D), atA(L, D), atA(L, W - D), atA(0, W - D)];
    return { units, inner: corridor, total: (L * W - L * C.corridor) - (liftsW + stairsW) * D, outlineArea: L * W,
      core: { atA, atB, D, liftX, liftsW, stairX, stairsW }, rect: R };
  }

  // ---------- two wings (PROMPT_RICH_TOWER_MAKSIMUM, решение владельца 25.12; WingMath.cs on the server — the same) ----------
  // A block of two straight wings, each its own section with its own entrance: 1 — the left one, 2 — the right one, moved
  // «shift» metres back; between them a core of «core» metres for each wing. The layout of the rows is data (Building.Wings), not
  // the order of the slots: floors[] — from which floor, the depth of a row, for each wing its width and the slots of its front
  // and back row, from the outer end to the core. Block coordinates: x from the outer end of the left wing, the front facade
  // looks to +y; the right wing's axis is «shift» less. A wing with no back row (the shops) — one row the whole depth of the wing.
  const WING = { depth: 16, frontRecess: 1.5, gallery: 1.5, lift: [1.85, 2.5], liftHall: 2.5, pass: 1.8, stair: 2.9 };
  // The wings of floor n: null — a block without them.
  function wingsOf(block, n) {
    const w = block && block.wings; if (!w || !w.floors || !w.floors.length) return null;
    let f = null; w.floors.forEach((q) => { if (n >= q.fromFloor && (!f || q.fromFloor > f.fromFloor)) f = q; });
    if (!f || !f.wings || f.wings.length !== 2) return null;
    return { base: w, floor: f, n, k: slabMould(w, n), typ: w.floors.find((q) => w.slab && q.fromFloor === w.slab.fromFloor) || f };
  }
  // Which of the four slab moulds lies on floor n (0 1 2 3 2 1 and again); null — no wave there (the podium).
  function slabMould(w, n) { const s = w.slab; return s && n >= s.fromFloor ? s.order[(n - s.fromFloor) % s.order.length] : null; }
  // How far the slab reaches out of a wing's facade: x — metres from the wing's outer end, L — the wing's length (a floor of the
  // wave), k — the mould. The wave along the facade, its corners rounded (radius) at both ends of the slab.
  function slabReach(w, wing, back, x, L, k) {
    const s = w.slab; if (!s || k == null) return 0;
    const len = L + s.end + s.inner, t = wing === 0 ? x + s.end : L - x + s.inner;
    const wave = s.base + s.amp * (0.5 + 0.5 * Math.sin(2 * Math.PI * t * s.waves / len + k * s.step + (wing === 1 ? s.rightPhase : 0) + (back ? s.backPhase : 0)));
    const drop = (e) => (e >= s.radius ? 0 : s.radius - Math.sqrt(Math.max(0, s.radius * s.radius - (s.radius - Math.max(0, e)) * (s.radius - Math.max(0, e)))));
    return Math.max(0, wave - drop(x + s.end) - drop(L - x + s.inner));
  }
  const wingX = (w, wing) => (wing === 0 ? { inner: w.coreX, out: -1 } : { inner: w.coreX + 2 * w.core, out: 1 });
  const wingAxis = (w, wing) => WING.depth / 2 + (wing === 0 ? w.shift : 0);
  function wingSection(W, shares) {
    const { base: w, floor: fl } = W, D = fl.depth, units = new Array(shares.length).fill(null), spare = [], corridors = [];
    fl.wings.forEach((wg, wi) => {
      const single = !(wg.back && wg.back.length), half = single ? D / 2 : D + w.corridor / 2, ax = wingAxis(w, wi), { inner, out } = wingX(w, wi), outer = inner + out * wg.width;
      const typL = W.typ.wings[wi].width;
      [wg.front, wg.back || []].forEach((slots, ri) => {
        if (!slots.length) return;
        const back = ri === 1, ny = back ? 1 : -1, fy = ax - ny * half, sum = slots.reduce((t, q) => t + (shares[q] || 0), 0), k = Math.min(1 / D, sum > 0 ? wg.width / sum : 0);
        let a = 0;
        slots.forEach((slot, p) => {
          const len = (shares[slot] || 0) * k, xa = outer - out * a, xb = outer - out * (a + len), o = { x: ny > 0 ? Math.min(xa, xb) : Math.max(xa, xb), y: fy }, u = { x: ny, y: 0 }, nn = { x: 0, y: ny };
          const at = (q, t) => ({ x: o.x + u.x * q, y: fy + ny * t });
          // the outer end of the row: at the start of the unit's frame or at its end; the risers stand on the core's side
          const outStart = (xa - o.x) * (xa - o.x) < 1e-12, first = p === 0, endStart = first && outStart, endEnd = first && !outStart;
          const facade = [];
          if (endStart) facade.push({ a: at(0, D), b: at(0, 0), arc: false });
          facade.push({ a: at(0, 0), b: at(len, 0), arc: false });
          if (endEnd) facade.push({ a: at(len, 0), b: at(len, D), arc: false });
          if (single) facade.push({ a: at(len, D), b: at(0, D), arc: false });
          const pos = a, fromOuter = (q) => pos + (outStart ? q : len - q), over = typL - wg.width, step = half - (WING.depth / 2);
          units[slot] = { poly: [at(0, 0), at(len, 0), at(len, D), at(0, D)], facade, stations: [{ o: at(0, 0), i: at(0, D), s: 0, arc: false }, { o: at(len, 0), i: at(len, D), s: len, arc: false }], length: len, depth: D, area: len * D,
            row: ri, wing: wi, entrance: wi + 1,
            section: { F: len, D, o, u, n: nn, endStart, endEnd, wetEnd: outStart, wing: wi, back, seat: p + ri, key: [wi, ri, +pos.toFixed(4), W.k].join(),
              // the slab in front of the apartment: x of its own frame → how far it reaches from its facade; mould — another floor's
              reach: w.slab && W.k != null && step < 0.5 ? (q, mould) => Math.max(0, slabReach(w, wi, back, fromOuter(q) + over, typL, mould == null ? W.k : mould) - step) : null,
              // the terrace of a penthouse at the outer end: the slab of the floor below that the shorter wing leaves open
              terrace: first && over > 0.5 ? over : 0 } };
          a += len;
        });
        // what a shorter row leaves by the core: storerooms or a common terrace, never an apartment
        if (wg.width - a > 0.5) { const xa = outer - out * a; spare.push({ wing: wi, back, poly: rectXY(xa, fy, inner, fy + ny * D) }); }
      });
      if (!single) corridors.push(rectXY(outer, ax - w.corridor / 2, inner, ax + w.corridor / 2));
    });
    return { units, corridors, spare, wings: W };
  }
  const rectXY = (xa, ya, xb, yb) => { const x0 = Math.min(xa, xb), x1 = Math.max(xa, xb), y0 = Math.min(ya, yb), y1 = Math.max(ya, yb); return [{ x: x0, y: y0 }, { x: x1, y: y0 }, { x: x1, y: y1 }, { x: x0, y: y1 }]; };
  // The core of a wing (1.2): in front four lifts, two against two, the hall between them with a window; behind — the way to the
  // open-air gallery and, only from it, into the smoke-free stairs (Н1); the pram room; shafts. x of the core from its wing.
  function wingCore(w, wing) {
    const { inner, out } = wingX(w, wing), C = w.core, ax = wingAxis(w, wing), H = WING.depth / 2, X = (v) => inner - out * v, Y = (t) => ax + H - t; // t — from the front line of the wing
    const R = (x0, t0, x1, t1) => rectXY(X(x0), Y(t0), X(x1), Y(t1)), seg = (x0, t0, x1, t1) => ({ a: { x: X(x0), y: Y(t0) }, b: { x: X(x1), y: Y(t1) } });
    const [lw, ll] = WING.lift, f0 = WING.frontRecess, g0 = WING.depth - WING.gallery, r0 = H + w.corridor / 2 + 0.2, m = 0.1, hall0 = (C - WING.liftHall) / 2;
    const lifts = [R(m, f0 + 0.15, m + lw, f0 + 0.15 + ll), R(m, f0 + 0.25 + ll, m + lw, f0 + 0.25 + 2 * ll), R(C - m - lw, f0 + 0.15, C - m, f0 + 0.15 + ll), R(C - m - lw, f0 + 0.25 + ll, C - m, f0 + 0.25 + 2 * ll)];
    const pass = [m + 0.1, m + 0.1 + WING.pass], st = [C - m - WING.stair, C - m];
    return { entrance: wing + 1, poly: R(0, f0, C, WING.depth), center: { x: X(C / 2), y: Y((f0 + g0) / 2) }, angle: 0, lifts, fireLift: 0,
      liftHall: R(hall0, f0, C - hall0, f0 + 0.35 + 2 * ll), hall: R(0, H - w.corridor / 2, C, H + w.corridor / 2),
      pass: R(pass[0], r0, pass[1], g0), pram: R(pass[1] + 0.12, r0, st[0] - 0.12, r0 + 3.4), shafts: [R(pass[1] + 0.12, r0 + 3.5, st[0] - 0.12, g0)],
      gallery: R(0, g0, C, WING.depth), stair: R(st[0], r0, st[1], g0), stairPoly: R(st[0], r0, st[1], g0),
      window: seg(hall0 + 0.2, f0, C - hall0 - 0.2, f0), passDoor: seg(pass[0] + 0.1, r0, pass[0] + 1.1, r0), galleryDoor: seg((pass[0] + pass[1]) / 2 - 0.5, g0, (pass[0] + pass[1]) / 2 + 0.5, g0),
      stairDoor: seg((st[0] + st[1]) / 2 - 0.5, g0, (st[0] + st[1]) / 2 + 0.5, g0), entry: { x: X(C / 2), y: Y(f0) },
      fireWall: wing === 0 ? seg(C, f0, C, WING.depth) : null };
  }
  // The way out of an apartment (m): from its door square to the corridor's axis, along it into the core, to the door of the
  // way to the open gallery (the exit into the outside air before the Н1 stairs).
  function wingRoute(w, wing, door) {
    const c = wingCore(w, wing), ax = wingAxis(w, wing), p = { x: (c.passDoor.a.x + c.passDoor.b.x) / 2, y: (c.passDoor.a.y + c.passDoor.b.y) / 2 };
    return Math.abs(door.y - ax) + Math.abs(door.x - p.x) + Math.abs(p.y - ax);
  }

  // The solids of a floor of a winged block: the left and the right wing and the two halves of the core between them (rings).
  function wingShell(W) {
    const { base: w, floor: fl } = W;
    const wing = (k) => { const g = fl.wings[k], half = g.back && g.back.length ? fl.depth + w.corridor / 2 : fl.depth / 2, ax = wingAxis(w, k), { inner, out } = wingX(w, k); return rectXY(inner + out * g.width, ax - half, inner, ax + half); };
    return { left: wing(0), right: wing(1), core: [0, 1].map((k) => wingCore(w, k).poly) };
  }
  // The floor slabs of a winged block (the wave): one ring per wing round its typical length, clockwise like every outline
  // here; step — metres between the points of the wave; k — the mould. The same slab the balconies of the plans are cut from.
  function slabRings(W, step, k) {
    const w = W.base, s = w.slab, mould = k == null ? W.k : k; if (!s || mould == null) return [];
    return [0, 1].map((wi) => {
      const L = W.typ.wings[wi].width, ax = wingAxis(w, wi), { inner, out } = wingX(w, wi), outer = inner + out * L, n = Math.max(4, Math.round((L + s.end + s.inner) / (step || 1)));
      const side = (back) => Array.from({ length: n + 1 }, (_, i) => { const x = -s.end + (L + s.end + s.inner) * i / n; return { x: outer - out * x, y: ax + (back ? -1 : 1) * (WING.depth / 2 + slabReach(w, wi, back, x, L, mould)) }; });
      const front = side(false), back = side(true), ring = back.concat(front.reverse());
      return signedArea(ring) > 0 ? ring : ring.reverse();
    });
  }

  // wings — the wings of the floor (wingsOf): the rows are laid by the data, not by the outline.
  // The rows hold every slot of the floor and no other — otherwise (an apartment was added or removed) the floor is cut by its outline.
  const wingsFit = (W, count) => { const q = W.floor.wings.flatMap((g) => g.front.concat(g.back || [])); return q.length === count && new Set(q).size === count && q.every((x) => x >= 0 && x < count); };
  function band(raw, depth, shares, wings) {
    if (wings && wingsFit(wings, shares.length)) { const r = wingSection(wings, shares); return Object.assign(r, { inner: r.corridors[0] || [], total: r.units.reduce((t, u) => t + (u ? u.area : 0), 0), outlineArea: area(expand(raw)) }); }
    const R = rectOf(raw);
    if (R) return section(R, shares, false);
    const ring = expandMarked(raw), n = ring.length;
    const off = offsetInward(ring, depth), at = off.at;
    const lerp = (a, b, t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
    // The parameter of the foot of p on the segment a–b (not clamped).
    const footT = (p, a, b) => { const dx = b.x - a.x, dy = b.y - a.y, l2 = dx * dx + dy * dy; return l2 < 1e-12 ? 0 : ((p.x - a.x) * dx + (p.y - a.y) * dy) / l2; };
    const pieces = [];
    for (let e = 0; e < n; e++) {
      const A = ring[e], B = ring[(e + 1) % n], a = at[e], b = at[(e + 1) % n];
      // Where the foot enters and leaves the corridor edge (breakpoints of the corridor point).
      const t0 = Math.max(0, Math.min(1, footT(a, A, B))), t1 = Math.max(0, Math.min(1, footT(b, A, B)));
      pieces.push({ kind: 'E', e, arc: !!(A.arc && B.arc), brk: [t0, t1].filter((t) => t > 1e-9 && t < 1 - 1e-9),
        o: (t) => lerp(A, B, t), i: (t) => { const O = lerp(A, B, t), u = footT(O, a, b); return lerp(a, b, Math.max(0, Math.min(1, u))); } });
      // A concave corner at the next vertex: the corridor point sweeps from the foot on this edge, round the inner corner, to
      // the foot on the next one.
      const v = (e + 1) % n, Bn = ring[(v + 1) % n], an = at[v], bn = at[(v + 1) % n];
      const f1 = footT(B, a, b), f2 = footT(B, an, bn);
      if (f1 < 1 - 1e-6 && f2 > 1e-6 && Math.hypot(b.x - a.x, b.y - a.y) > 1e-6 && Math.hypot(bn.x - an.x, bn.y - an.y) > 1e-6 && Bn) {
        const F1 = lerp(a, b, Math.max(0, f1)), F2 = lerp(an, bn, Math.min(1, f2)), C = at[v];
        const l1 = dist(F1, C), l2 = dist(C, F2), L = l1 + l2;
        if (L > 1e-6) pieces.push({ kind: 'V', e: v, arc: false, brk: [l1 / L].filter((t) => t > 1e-9 && t < 1 - 1e-9),
          o: () => ({ x: B.x, y: B.y }), i: (t) => (t * L <= l1 ? lerp(F1, C, l1 < 1e-9 ? 0 : t * L / l1) : lerp(C, F2, l2 < 1e-9 ? 1 : (t * L - l1) / l2)) });
      }
    }
    const m = pieces.length;
    // Points of piece k between t0 and t1 (with its breakpoints) and its area.
    const pts = (k, t0, t1) => [t0].concat(pieces[k].brk.filter((t) => t > t0 + 1e-9 && t < t1 - 1e-9), [t1]);
    const quad = (k, t0, t1) => { const p = pieces[k], ts = pts(k, t0, t1); return area(ts.map((t) => p.o(t)).concat(ts.slice().reverse().map((t) => p.i(t)))); };
    const pieceArea = pieces.map((_, k) => quad(k, 0, 1));
    const total = pieceArea.reduce((s, v) => s + v, 0);
    function posAt(target) {
      let acc = 0;
      for (let k = 0; k < m; k++) {
        if (acc + pieceArea[k] >= target - 1e-9 || k === m - 1) {
          let lo = 0, hi = 1;
          for (let it = 0; it < 50; it++) { const mid = (lo + hi) / 2; if (acc + quad(k, 0, mid) < target) lo = mid; else hi = mid; }
          return { k, t: (lo + hi) / 2 };
        }
        acc += pieceArea[k];
      }
      return { k: m - 1, t: 1 };
    }
    const sum = shares.reduce((s, v) => s + v, 0) || 1;
    const cuts = [{ k: 0, t: 0 }];
    let acc = 0;
    shares.forEach((v, q) => { acc += v; cuts.push(q === shares.length - 1 ? { k: m, t: 0 } : posAt(total * acc / sum)); });
    const units = shares.map((_, q) => {
      const a = cuts[q], b = cuts[q + 1];
      // Stations: the cut, every piece boundary and breakpoint inside the unit, the next cut.
      const st = [];
      const push = (k, t) => { const p = pieces[k % m]; st.push({ o: p.o(t), i: p.i(t), arc: p.arc }); };
      const endK = b.t > 1e-9 ? b.k : b.k - 1, endT = b.t > 1e-9 ? b.t : 1;
      for (let k = a.k; k <= endK; k++) {
        const t0 = k === a.k ? a.t : 0, t1 = k === endK ? endT : 1;
        pts(k, t0, t1).forEach((t, z) => { if (z === 0 && k !== a.k) return; push(k, t); });
      }
      let s = 0;
      st.forEach((p, z) => { if (z) s += dist(p.o, st[z - 1].o); p.s = s; });
      const facade = [];
      for (let z = 1; z < st.length; z++) facade.push({ a: st[z - 1].o, b: st[z].o, arc: !!(st[z - 1].arc && st[z].arc) });
      const outer = st.map((p) => p.o), inner = st.map((p) => p.i).reverse();
      const poly = outer.concat(inner).filter((p, z, arr) => z === 0 || dist(p, arr[z - 1]) > 1e-6);
      if (poly.length > 2 && dist(poly[0], poly[poly.length - 1]) < 1e-6) poly.pop();
      return { poly, facade: facade.filter((f) => dist(f.a, f.b) > 0.05), stations: st, length: s, depth, area: area(poly) };
    });
    return { units, inner: off.inner, total, outlineArea: area(ring) };
  }

  // The point of a polygon farthest from its edges (a grid search; enough for placing the lift core).
  function pole(ring) {
    const b = bounds(ring); let best = { d: -1, x: (b.x0 + b.x1) / 2, y: (b.y0 + b.y1) / 2 };
    for (let k = 0; k < 2; k++) {
      const step = Math.max(b.x1 - b.x0, b.y1 - b.y0) / (k ? 60 : 30);
      const cx = best.x, cy = best.y, span = k ? step * 8 : Infinity;
      for (let x = Math.max(b.x0, cx - span); x <= Math.min(b.x1, cx + span); x += step) {
        for (let y = Math.max(b.y0, cy - span); y <= Math.min(b.y1, cy + span); y += step) {
          const p = { x, y };
          if (!contains(ring, p)) continue;
          const d = ringDist(ring, p);
          if (d > best.d) best = { d, x, y };
        }
      }
    }
    return best;
  }

  // The floor of a block: units in the band along the facade, the corridor (the inner outline) and the lift core — three
  // lifts in a row and the stairs — at the point of the corridor farthest from its walls, turned along its longest edge.
  // o: { depth (m, 8 by default), lifts (3), wings (wingsOf: two wings, two cores — cores[], corridors[], spare[]) }.
  function floor(raw, shares, o) {
    o = o || {};
    const r = band(raw, o.depth || DEPTH.residential, shares, o.wings);
    if (r.wings) {
      const cores = [0, 1].map((k) => wingCore(o.wings.base, k));
      return { units: r.units, corridor: r.inner, corridors: r.corridors, core: cores[0], cores, spare: r.spare, total: r.total, outlineArea: r.outlineArea, innerArea: r.corridors.reduce((t, q) => t + area(q), 0), section: true, wings: true };
    }
    if (r.core && r.rect) {
      // the section: the lifts' slot in the first row (the shafts at the corridor, the lift lobby in front of them), the
      // stairs' slot opposite in the second (a closed stairwell, its door to the corridor)
      const { atA, atB, D, liftX, liftsW, stairX, stairsW } = r.core, lifts = o.lifts == null ? 3 : o.lifts;
      const rect = (at, s0, t0, s1, t1) => [at(s0, t0), at(s1, t0), at(s1, t1), at(s0, t1)];
      const lw = Math.min(liftsW - 0.4, lifts * 2.2), l0 = liftX + (liftsW - lw) / 2;
      const core = { poly: rect(atA, liftX, 0, liftX + liftsW, D), center: atA(liftX + liftsW / 2, D / 2), angle: Math.atan2(r.rect.u.y, r.rect.u.x),
        lifts: Array.from({ length: lifts }, (_, k) => rect(atA, l0 + k * lw / lifts + 0.08, D - 2.5, l0 + (k + 1) * lw / lifts - 0.08, D - 0.3)),
        stairPoly: rect(atB, stairX, 0, stairX + stairsW, D),
        stair: rect(atB, stairX + 0.2, 0.3, stairX + stairsW - 0.2, D - 0.2) };
      return { units: r.units, corridor: r.inner, core, total: r.total, outlineArea: r.outlineArea, innerArea: area(r.inner), section: true };
    }
    const c = pole(r.inner);
    // Direction of the core: along the inner outline's longest edge.
    let ang = 0, len = 0;
    r.inner.forEach((p, i) => { const q = r.inner[(i + 1) % r.inner.length], l = dist(p, q); if (l > len) { len = l; ang = Math.atan2(q.y - p.y, q.x - p.x); } });
    const lifts = o.lifts == null ? 3 : o.lifts, shaft = 2.2, stair = 3.0;
    const w = Math.max(4, lifts * shaft + stair + 0.6), d = 2.6;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    // Moved along its own axis until all four corners are in the corridor (when the corridor allows it).
    const inside = (cx, cy) => [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]].every(([lx, ly]) => contains(r.inner, { x: cx + lx * ca - ly * sa, y: cy + lx * sa + ly * ca }));
    for (let k = 0; k <= 40 && !inside(c.x, c.y); k++) {
      const s = (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.5;
      if (inside(c.x + s * ca, c.y + s * sa)) { c.x += s * ca; c.y += s * sa; break; }
    }
    const at = (lx, ly) => ({ x: c.x + lx * ca - ly * sa, y: c.y + lx * sa + ly * ca });
    const rect = (x0, y0, x1, y1) => [at(x0, y0), at(x1, y0), at(x1, y1), at(x0, y1)];
    const core = { poly: rect(-w / 2, -d / 2, w / 2, d / 2), center: c, angle: ang,
      lifts: Array.from({ length: lifts }, (_, k) => rect(-w / 2 + 0.3 + k * shaft, -d / 2 + 0.2, -w / 2 + 0.3 + (k + 1) * shaft - 0.15, d / 2 - 0.2)),
      stair: rect(w / 2 - stair - 0.3, -d / 2 + 0.2, w / 2 - 0.3, d / 2 - 0.2) };
    return { units: r.units, corridor: r.inner, core, total: r.total, outlineArea: r.outlineArea, innerArea: area(r.inner) };
  }

  // Parking spots of a level: rows of 2.5 × 5.3 m along the longest axis of the outline, a 6 m driveway between pairs of rows;
  // only spots wholly inside the outline (and not on the lift core) count. Returns the first «count» spots.
  function parking(raw, count, o) {
    o = o || {};
    const ring = expand(raw), b = bounds(ring), wide = b.x1 - b.x0 >= b.y1 - b.y0;
    const W = 2.5, L = 5.3, lane = 6, spots = [];
    const avoid = !o.avoid ? [] : Array.isArray(o.avoid[0]) ? o.avoid : [o.avoid];
    const ok = (cx, cy, hw, hh) => [[-hw, -hh], [hw, -hh], [hw, hh], [-hw, hh]].every(([dx, dy]) => contains(ring, { x: cx + dx, y: cy + dy }) && ringDist(ring, { x: cx + dx, y: cy + dy }) > 0.4)
      && !avoid.some((q) => contains(q, { x: cx, y: cy }));
    const a0 = wide ? b.y0 : b.x0, a1 = wide ? b.y1 : b.x1, s0 = wide ? b.x0 : b.y0, s1 = wide ? b.x1 : b.y1;
    for (let row = a0 + 0.6 + L / 2, k = 0; row < a1 - L / 2 && spots.length < count; k++) {
      for (let s = s0 + 0.6 + W / 2; s < s1 - W / 2 && spots.length < count; s += W) {
        const cx = wide ? s : row, cy = wide ? row : s;
        if (ok(cx, cy, wide ? W / 2 : L / 2, wide ? L / 2 : W / 2)) spots.push({ x: cx, y: cy, w: wide ? W : L, h: wide ? L : W });
      }
      row += k % 2 ? L + lane : L;
    }
    return spots;
  }

  // The outline of floor n of a block: the setback (Setbacks, «from floor») that applies to it, otherwise the footprint.
  function footprintOf(b, n) {
    let fp = b.footprint, from = -Infinity;
    (b.setbacks || []).forEach((s) => { if (n >= s.fromFloor && s.fromFloor > from && s.footprint && s.footprint.length >= 3) { fp = s.footprint; from = s.fromFloor; } });
    return fp;
  }

  // Depth of the band of units on floor n (m): 6 on residential floors, 7 on the commercial podium (floors 1–2 of a block of
  // more than 3 floors); a setback's planDepth (the penthouses) wins from its floor up. FloorPlanMath on the server — the same.
  const DEPTH = { residential: 6, commercial: 7 };
  function depthOf(b, n) {
    const w = wingsOf(b, n); if (w) return w.floor.depth;
    let d = n <= 2 && (b.floors || b.floorsCount || 0) > 3 ? DEPTH.commercial : DEPTH.residential;
    (b.setbacks || []).forEach((sb) => { if (n >= sb.fromFloor && sb.planDepth) d = sb.planDepth; });
    return d;
  }

  S.geom = { wingsOf, wingsFit, wingShell, slabRings, wingCore, wingRoute, wingSection, slabReach, slabMould, WING, pt, area, depthOf, DEPTH, SECTION, rectOf, section, expandMarked, signedArea, expand, place, bounds, contains, gap, closest, offsetInward, band, floor, parking, pole, footprintOf, ringDist };
})();
