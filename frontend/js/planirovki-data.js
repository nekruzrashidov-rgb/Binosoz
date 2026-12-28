/* Layouts of the apartments — one source for the 2D plan (drawFloorPlan, sahifai-asosi-script.js), the 3D apartment
   (modeli-3d-kvartira-script.js) and the CRM's preview of an imported layout.
   A layout is in metres: x to the right, y from the facade into the house. Rooms are polygons [[x, y], …] (L-shaped halls,
   slanted walls, bays, a living room along a rounded facade); walls have a thickness — outer 0.4 m, between rooms 0.12 m,
   between apartments 0.2 m; doors and windows lie on the wall segments; wet rooms (bath, wc, kitchen) by the risers.
   The area of a room is counted by its polygon (the shoelace formula). The balcony counts ×0.3, the loggia ×0.5 (the terrace
   of a penthouse is not in the area). A concept layout is scaled to the apartment's area from the API; a real layout of the
   developer (CRM → «Планировки») is not scaled: if its rooms differ from the API's area by more than 3 %, the plan shows no
   m² and says «уточняйте у менеджера».
   Format of a layout (also of the import): { code, name, outline: [[x, y], …], facade: [edge index, …] (edges of the outline
   with windows), rooms: [[key, [[x, y], …]], …], doors: [[roomA, roomB, width | 'open'], …], entrance: room index,
   balcony: { kind: 'balcony' | 'loggia' | 'terrace', room, poly: [[x, y], …] } | null, rooms on the outline's non-facade
   edges border the neighbours (party walls) or the corridor (the entrance side). */
(function () {
  const S = (window.S = window.S || {});
  const E = 1e-6;
  const THICK = { outer: 0.4, inner: 0.12, party: 0.2 };
  const COEF = { balcony: 0.3, loggia: 0.5, terrace: 0 };
  const rect = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
  const R = (key, x, y, w, h) => [key, rect(x, y, w, h)];

  // The typical layouts (concept): a rectangle w × d with the facade on y = 0, rooms as rectangles, and the corner/bay ones
  // with polygon rooms.
  const TYPICAL = {
    // Studio, 27.9 m²: the room with a kitchen nook, the hall and the bathroom.
    0: { w: 5.4, d: 4.6, rooms: [R('living', 0, 0, 3.4, 3.0), R('kitchen', 3.4, 0, 2.0, 3.0), R('hall', 0, 3.0, 3.4, 1.6), R('bath', 3.4, 3.0, 2.0, 1.6)],
      doors: [[2, 0, 0.9], [0, 1, 'open'], [2, 3, 0.8]], entrance: 2, balcony: { kind: 'balcony', room: 0, poly: rect(0.4, -1.2, 2.6, 1.2) } },
    1: { w: 7.2, d: 5.4, rooms: [R('bedroom', 0, 0, 3.6, 3.6), R('kitchen', 3.6, 0, 3.6, 3.6), R('hall', 0, 3.6, 5.0, 1.8), R('bath', 5.0, 3.6, 2.2, 1.8)],
      doors: [[2, 0, 0.9], [2, 1, 0.9], [2, 3, 0.8]], entrance: 2, balcony: { kind: 'balcony', room: 0, poly: rect(0.4, -1.2, 2.8, 1.2) } },
    2: { w: 9.6, d: 6.4, rooms: [R('living', 0, 0, 4.4, 4.4), R('kitchen', 4.4, 0, 2.4, 4.4), R('bedroom', 6.8, 0, 2.8, 4.4), R('bath', 0, 4.4, 3.4, 2.0), R('hall', 3.4, 4.4, 6.2, 2.0)],
      doors: [[4, 0, 0.8], [4, 1, 0.9], [4, 2, 0.9], [4, 3, 0.8]], entrance: 4, balcony: { kind: 'balcony', room: 0, poly: rect(0.6, -1.2, 3.0, 1.2) } },
    // Three rooms, 88 m²: the hall is L-shaped (one polygon).
    3: { w: 12.0, d: 7.0, rooms: [R('living', 0, 0, 4.6, 4.4), R('bedroom', 4.6, 0, 3.6, 4.4), R('bedroom2', 8.2, 0, 3.8, 4.4), R('kitchen', 0, 4.4, 3.6, 2.6),
      ['hall', [[3.6, 4.4], [10.0, 4.4], [10.0, 5.6], [8.8, 5.6], [8.8, 7.0], [3.6, 7.0]]], R('bath', 10.0, 4.4, 2.0, 2.6), R('wc', 8.8, 5.6, 1.2, 1.4)],
      doors: [[4, 0, 0.9], [4, 1, 0.9], [4, 2, 0.9], [4, 3, 0.9], [4, 5, 0.8], [4, 6, 0.7]], entrance: 4, balcony: { kind: 'loggia', room: 0, poly: rect(0.6, -1.4, 3.4, 1.4) } },
    4: { w: 14.6, d: 7.6, rooms: [R('living', 0, 0, 5.0, 4.6), R('bedroom', 5.0, 0, 3.4, 4.6), R('bedroom2', 8.4, 0, 3.2, 4.6), R('bedroom3', 11.6, 0, 3.0, 4.6), R('kitchen', 0, 4.6, 3.8, 3.0),
      ['hall', [[3.8, 4.6], [12.8, 4.6], [12.8, 7.6], [10.2, 7.6], [10.2, 6.2], [3.8, 6.2]]], R('wc', 3.8, 6.2, 1.8, 1.4), R('bath', 12.8, 4.6, 1.8, 3.0), ['dressing', rect(5.6, 6.2, 4.6, 1.4)]],
      doors: [[5, 0, 0.9], [5, 1, 0.9], [5, 2, 0.9], [5, 3, 0.9], [5, 4, 0.9], [5, 6, 0.7], [5, 7, 0.8], [5, 8, 0.8]], entrance: 5, balcony: { kind: 'loggia', room: 0, poly: rect(0.6, -1.4, 3.4, 1.4) } },
  };

  // The corner and bay layouts under the blocks' shapes (concept). Their outline is not a rectangle: the facade runs along
  // two sides (the corner of A), a slanted cut (the ends of B), a rounded corner (C) or a bay (B); the penthouse has its
  // panoramic living-kitchen on the corner, the master bedroom with its own dressing and bath, the terrace along the setback.
  const arc = (cx, cy, r, a0, a1, n) => Array.from({ length: n + 1 }, (_, k) => { const a = a0 + (a1 - a0) * k / n; return [+(cx + r * Math.cos(a)).toFixed(3), +(cy + r * Math.sin(a)).toFixed(3)]; });
  const CORNER = {
    // The corner of block A (L): the L-shaped living room wraps the corner with windows on two facades; 4 rooms, ~140 m².
    'corner-l': {
      outline: [[0, 0], [13, 0], [13, 7.4], [7.4, 7.4], [7.4, 13], [0, 13]], facade: [0, 5],
      rooms: [['living', [[0, 0], [7.4, 0], [7.4, 4.6], [4.6, 4.6], [4.6, 7.4], [0, 7.4]]], R('bedroom', 7.4, 0, 5.6, 4.6), R('bedroom2', 0, 7.4, 4.6, 5.6),
        R('kitchen', 4.6, 4.6, 2.8, 2.8), R('hall', 7.4, 4.6, 3.2, 2.8), R('bath', 10.6, 4.6, 2.4, 2.8), R('bedroom3', 4.6, 7.4, 2.8, 5.6)],
      doors: [[4, 1, 0.9], [4, 3, 'open'], [4, 5, 0.8], [3, 0, 'open'], [0, 2, 0.9], [3, 6, 0.9]], entrance: 4,
      balcony: { kind: 'loggia', room: 0, poly: rect(0.4, -1.4, 5.6, 1.4) } },
    // The rounded corner of block C: the living room along the curve of the facade, a slanted wall to the hall; 4 rooms.
    'corner-round': {
      outline: [[0, 0], [8, 0]].concat(arc(8, 6, 6, -Math.PI / 2, 0, 6).slice(1)).concat([[14, 14], [0, 14]]), facade: [0, 1, 2, 3, 4, 5, 6, 7],
      rooms: [['living', [[3, 0], [8, 0]].concat(arc(8, 6, 6, -Math.PI / 2, 0, 6).slice(1)).concat([[14, 8], [8, 8], [3, 6]])], R('kitchen', 0, 0, 3, 6),
        R('bedroom', 8, 8, 6, 6), R('bedroom2', 0, 9, 4, 3), R('bedroom3', 4, 10, 4, 4), ['hall', [[0, 6], [3, 6], [8, 8], [8, 10], [4, 10], [4, 9], [0, 9]]], R('bath', 0, 12, 4, 2)],
      doors: [[5, 0, 'open'], [5, 1, 0.9], [5, 2, 0.9], [5, 3, 0.9], [5, 4, 0.9], [3, 6, 0.8]], entrance: 5, balcony: null },
    // The bay of block B: two rooms, the living room with the bay window (a trapezoid out of the facade), ~90 m².
    'bay-2': {
      outline: [[0, 0], [3.5, 0], [4.5, -1.5], [8.5, -1.5], [9.5, 0], [12, 0], [12, 7], [0, 7]], facade: [0, 1, 2, 3, 4],
      rooms: [['living', [[3.5, 0], [4.5, -1.5], [8.5, -1.5], [9.5, 0], [9.5, 4.6], [3.5, 4.6]]], R('bedroom', 9.5, 0, 2.5, 4.6), R('kitchen', 0, 0, 3.5, 4.6),
        R('hall', 3.5, 4.6, 6, 2.4), R('bath', 9.5, 4.6, 2.5, 2.4), R('wc', 0, 4.6, 3.5, 2.4)],
      doors: [[3, 0, 0.9], [0, 1, 0.9], [0, 2, 'open'], [3, 4, 0.8], [3, 5, 0.7]], entrance: 3, balcony: null },
    // The penthouse (the top floor of every block): the panoramic living-kitchen on the corner, three bedrooms — the master
    // one with its own dressing and bath — and the terrace along the setback (not in the area).
    'ph-4': {
      outline: rect(0, 0, 16, 12), facade: [0, 1],
      rooms: [R('living', 0, 0, 9, 6.5), R('kitchen', 9, 0, 3, 4), R('bedroom', 12, 0, 4, 6.5), R('dressing', 12, 6.5, 4, 2.2), R('bath', 12, 8.7, 4, 3.3),
        R('bedroom2', 0, 6.5, 4.2, 5.5), R('bedroom3', 4.2, 8, 4, 4), ['hall', [[4.2, 6.5], [12, 6.5], [12, 12], [8.2, 12], [8.2, 8], [4.2, 8]]], R('wc', 9, 4, 3, 2.5)],
      doors: [[7, 0, 'open'], [0, 1, 'open'], [7, 3, 0.8], [3, 2, 0.8], [3, 4, 0.8], [7, 5, 0.9], [7, 6, 0.9], [7, 8, 0.7]], entrance: 7,
      balcony: { kind: 'terrace', room: 0, poly: rect(0, -3, 16, 3) } },
  };

  // Real layouts of the developer (CRM → «Планировки», GET /public/{org}/layouts): code → layout; they are not scaled.
  const REAL = {};

  const INNER = { hall: 1, bath: 1, bath2: 1, wc: 1, dressing: 1, storage: 1 };
  const SMALL = (key) => key !== 'hall' && !!INNER[key]; // a bath, a WC, a wardrobe or a storage room
  const WET = { bath: 1, bath2: 1, wc: 1, kitchen: 1 };
  const P = (p) => ({ x: +p[0], y: +p[1] });
  function area(poly) { let s = 0; for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length]; s += a.x * b.y - b.x * a.y; } return Math.abs(s) / 2; }
  function bbox(poly) { const xs = poly.map((p) => p.x), ys = poly.map((p) => p.y); return { x: Math.min(...xs), y: Math.min(...ys), w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys) }; }
  const contains = (poly, p) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const a = poly[i], b = poly[j]; if ((a.y > p.y) !== (b.y > p.y) && p.x < (b.x - a.x) * (p.y - a.y) / (b.y - a.y) + a.x) c = !c; } return c; };
  // The point to write a room's name: the middle of the room; of an L-shaped one — the middle of its biggest rectangle, so the
  // name does not lie across a wall. Otherwise the inside point nearest the middle.
  function labelPoint(poly) {
    const b = bbox(poly), c = { x: b.x + b.w / 2, y: b.y + b.h / 2 };
    if (area(poly) < 0.95 * b.w * b.h) { const q = innerRect(poly), m = { x: q.x + q.w / 2, y: q.y + q.h / 2 }; if (contains(poly, m)) return m; }
    if (contains(poly, c)) return c;
    let best = null;
    for (let i = 1; i < 12; i++) for (let j = 1; j < 12; j++) { const p = { x: b.x + b.w * i / 12, y: b.y + b.h * j / 12 }; if (contains(poly, p)) { const d = Math.hypot(p.x - c.x, p.y - c.y); if (!best || d < best.d) best = { d, p }; } }
    return best ? best.p : c;
  }
  // The biggest axis-aligned rectangle inside a room (approximate, for the furniture of the 3D apartment).
  function innerRect(poly) {
    const b = bbox(poly);
    if (Math.abs(area(poly) - b.w * b.h) < 0.05) return b;
    let best = { x: b.x, y: b.y, w: 0.5, h: 0.5 };
    // The lines to try: the corners of the room (an L-shaped room has its exact rectangle there) and, for slanted and rounded ones, a grid.
    const N = 10, lines = (from, size, own) => [...new Set(Array.from({ length: N + 1 }, (_, i) => from + size * i / N).concat(own).map((v) => +v.toFixed(3)))].sort((p, q) => p - q);
    const right = poly.every((p, i) => { const q = poly[(i + 1) % poly.length]; return Math.abs(p.x - q.x) < 1e-3 || Math.abs(p.y - q.y) < 1e-3; });
    const X = lines(b.x, b.w, right ? poly.map((p) => p.x) : []), Y = lines(b.y, b.h, right ? poly.map((p) => p.y) : []);
    for (let i = 0; i < X.length; i++) for (let j = 0; j < Y.length; j++) for (let k = i + 1; k < X.length; k++) for (let l = j + 1; l < Y.length; l++) {
      const x0 = X[i], y0 = Y[j], x1 = X[k], y1 = Y[l];
      if ((x1 - x0) * (y1 - y0) <= best.w * best.h) continue;
      const pts = [[x0, y0], [x1, y0], [x1, y1], [x0, y1], [(x0 + x1) / 2, (y0 + y1) / 2]].map(([x, y]) => ({ x: x + (x < (x0 + x1) / 2 ? 0.02 : -0.02), y: y + (y < (y0 + y1) / 2 ? 0.02 : -0.02) }));
      if (pts.every((p) => contains(poly, p))) best = { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
    }
    return best;
  }

  // The common part of two segments on one line, or null: { a, b } (points).
  function overlap(p1, p2, q1, q2) {
    const dx = p2.x - p1.x, dy = p2.y - p1.y, L = Math.hypot(dx, dy); if (L < E) return null;
    const ux = dx / L, uy = dy / L;
    const off = (q) => Math.abs((q.x - p1.x) * uy - (q.y - p1.y) * ux);
    if (off(q1) > 2e-3 || off(q2) > 2e-3) return null;
    const t = (q) => (q.x - p1.x) * ux + (q.y - p1.y) * uy;
    const a = Math.max(0, Math.min(t(q1), t(q2))), b = Math.min(L, Math.max(t(q1), t(q2)));
    if (b - a < 0.05) return null;
    return { a: { x: p1.x + ux * a, y: p1.y + uy * a }, b: { x: p1.x + ux * b, y: p1.y + uy * b } };
  }
  const edges = (poly) => poly.map((p, i) => [p, poly[(i + 1) % poly.length]]);

  // A layout normalised to polygons: the typical rectangles get their outline (the rectangle, the facade on y = 0).
  function normalised(src) {
    const o = src.outline ? src : Object.assign({}, src, { outline: rect(0, 0, src.w, src.d), facade: [0] });
    return o;
  }
  // The layout of an apartment: by its code (a real one, a corner one), otherwise the typical one by the rooms; scaled to the
  // area (concept only). Returns rooms with polygons and their areas, doors and windows as segments, the walls, the check.
  // gen — the plan generated inside the apartment's own outline (forUnit): in real metres, never scaled; a real layout of the
  // developer is still above it.
  function layout(type, area0, code, gen) {
    const real = code && REAL[code];
    const own = !real && gen && gen.rooms && gen.rooms.length ? gen : null;
    const src = normalised(real || own || (code && CORNER[code]) || TYPICAL[Math.max(0, Math.min(4, type | 0))] || TYPICAL[1]);
    const outline0 = src.outline.map(P);
    const rooms0 = src.rooms.map(([key, poly]) => ({ key, poly: poly.map(P) }));
    // (the balcony of a wing — its own line, never a part of the area: coef 0)
    const balK = src.balcony ? (src.balcony.coef == null ? COEF[src.balcony.kind] || 0 : src.balcony.coef) : 0;
    const bal0 = src.balcony ? Object.assign({}, src.balcony, { poly: src.balcony.poly.map(P) }) : null;
    const nominal = rooms0.reduce((s, r) => s + area(r.poly), 0) + (bal0 ? area(bal0.poly) * balK : 0);
    const k = !real && !own && area0 > 0 ? Math.sqrt(area0 / nominal) : 1;
    const sc = (p) => ({ x: p.x * k, y: p.y * k });
    const outline = outline0.map(sc);
    const rooms = rooms0.map((r, i) => { const poly = r.poly.map(sc); const b = bbox(poly); return Object.assign({ i, key: r.key, poly, area: area(poly), wet: !!WET[r.key], label: labelPoint(poly) }, b); });
    const balcony = bal0 ? Object.assign({ key: bal0.kind === 'terrace' ? 'terrace' : 'balcony', kind: bal0.kind, room: bal0.room, poly: bal0.poly.map(sc) }, bbox(bal0.poly.map(sc))) : null;
    if (balcony) balcony.area = area(balcony.poly);
    // Facade edges of the outline.
    const facadeEdges = (src.facade || [0]).map((i) => [outline[i], outline[(i + 1) % outline.length]]);
    const onFacade = (a, b) => facadeEdges.some(([p, q]) => overlap(p, q, a, b));
    // Doors: in the middle of the common wall of two rooms; the entrance — in the middle of the entrance room's longest
    // wall that is on the outline and not on the facade (the corridor side).
    const doors = [];
    let unplaced = 0;
    (src.doors || []).forEach(([i, j, wd]) => {
      const A = rooms[i], B = rooms[j]; if (!A || !B) { unplaced++; return; }
      let best = null;
      edges(A.poly).forEach(([p, q]) => edges(B.poly).forEach(([u, v]) => { const o = overlap(p, q, u, v); if (o) { const L = Math.hypot(o.b.x - o.a.x, o.b.y - o.a.y); if (!best || L > best.L) best = { o, L }; } }));
      if (!best) { unplaced++; return; }
      const L = best.L, width = wd === 'open' ? L : Math.min(wd, L - (src.wing ? 0.2 : 0.3)), m = { x: (best.o.a.x + best.o.b.x) / 2, y: (best.o.a.y + best.o.b.y) / 2 };
      // (a wing: the door of a bath, a WC or a wardrobe room in a wall across the facade stands at its end by the facade — it does
      // not hit the entrance door by the corridor)
      if (src.wing && (SMALL(A.key) || SMALL(B.key)) && Math.abs(best.o.a.x - best.o.b.x) < 1e-6) m.y = Math.min(best.o.a.y, best.o.b.y) + 0.15 + width / 2;
      const ux = (best.o.b.x - best.o.a.x) / L, uy = (best.o.b.y - best.o.a.y) / L;
      doors.push(seg({ rooms: [i, j], a: { x: m.x - ux * width / 2, y: m.y - uy * width / 2 }, b: { x: m.x + ux * width / 2, y: m.y + uy * width / 2 }, open: wd === 'open' }));
    });
    // entrance −1 — no door of the flat on this plan (the upper level of a two-level merge)
    const ent = src.entrance === -1 ? null : rooms[src.entrance] || rooms[0];
    let eb = null;
    (ent ? edges(ent.poly) : []).forEach(([p, q]) => {
      if (onFacade(p, q)) return;
      const onOutline = edges(outline).some(([u, v]) => overlap(u, v, p, q));
      const L = Math.hypot(q.x - p.x, q.y - p.y);
      // The corridor side: deeper in the house (the largest y) wins among the outline edges.
      const score = (onOutline ? 1000 : 0) + (p.y + q.y) / 2 * 10 + L;
      if (!eb || score > eb.score) eb = { p, q, L, score };
    });
    if (eb) { const m = entryPoint(eb, src.entryX, src.wing && rooms.some((r) => r.key === 'wc') ? 1.2 : 0.75), ux = (eb.q.x - eb.p.x) / eb.L, uy = (eb.q.y - eb.p.y) / eb.L; doors.push(seg({ rooms: [src.entrance, -1], a: { x: m.x - ux * 0.45, y: m.y - uy * 0.45 }, b: { x: m.x + ux * 0.45, y: m.y + uy * 0.45 }, entrance: true })); }
    // the blank pier of a balcony (1.2 m, a refuge from smoke): at one end of the front wall, in the room there
    const pier = balcony && src.pier ? blankPier(rooms, outline, src.wing) : null;
    // Windows: on every room edge that lies on a facade edge (not the inner rooms), about half of it (1–1.8 m) per 3 m;
    // the room with the balcony gets a glazed door to it.
    const windows = [];
    rooms.forEach((r) => {
      if (INNER[r.key]) return;
      edges(r.poly).forEach(([p, q]) => {
        facadeEdges.forEach(([u, v]) => {
          const o = overlap(u, v, p, q); if (!o) return;
          const L = Math.hypot(o.b.x - o.a.x, o.b.y - o.a.y), ux = (o.b.x - o.a.x) / L, uy = (o.b.y - o.a.y) / L;
          // as in a real house (PROMPT_FORMA_CHATGPT v2): 1 window on a wall up to 4.8 m, 2 on a longer one; the piers ≥ 0.9 m
          // (≥ 0.45 at each end of the wall, so two rooms' windows keep 0.9 between them)
          const n = L >= 4.8 ? 2 : 1, cap = src.wing ? windowCap(r) : 1.8, ww = Math.max(0.6, Math.min(cap, (L - 0.9 * n) / n));
          const cut = pier && pier.room === r.i && Math.abs(o.a.y) < 1e-6 && Math.abs(o.b.y) < 1e-6 ? pier : null;
          for (let s = 0; s < n; s++) {
            let c = (s + 0.5) * L / n, w = ww;
            if (cut) { w = pierWindow(L, n, cap); const from = PIER + w / 2 + s * (w + 0.9); c = (o.a.x < o.b.x) === (cut.end === 0) ? from : L - from; }
            const door = balcony && balcony.room === r.i && s === 0 && touches(balcony.poly, o);
            windows.push(seg({ room: r.i, a: { x: o.a.x + ux * (c - w / 2), y: o.a.y + uy * (c - w / 2) }, b: { x: o.a.x + ux * (c + w / 2), y: o.a.y + uy * (c + w / 2) }, door }));
          }
        });
      });
    });
    const roomsArea = rooms.reduce((s, r) => s + r.area, 0) + (balcony ? balcony.area * balK : 0);
    const exact = !(area0 > 0) || Math.abs(roomsArea - area0) / area0 <= 0.03;
    const bb = bbox(outline.concat(balcony ? balcony.poly : []));
    const lay = { unplaced, generated: !!own, type: Math.max(0, Math.min(4, type | 0)), code: code && (REAL[code] || CORNER[code]) ? code : null, real: !!real, outline, facade: facadeEdges, rooms, doors, windows, balcony,
      area: area0 > 0 ? area0 : roomsArea, roomsArea, exact, scale: k, x0: bb.x, y0: bb.y, w: bbox(outline).w, d: bbox(outline).h,
      look: own && own.look ? own.look : null, layoutN: own && own.layout ? own.layout : null, layouts: own && own.layouts ? own.layouts : null,
      section: !!(own && own.section), wing: !!(own && own.wing) };
    // Compatibility with the rectangular callers: the facade is y = 0 for the typical ones.
    return lay;
  }
  // Where the entrance door stands on the corridor side of the hall: in the middle, or (entryX — the x of the core's side) at
  // the end of the wall by the core, 0.3 m from the corner (0.75 past the door of a WC there): the way to the stairs from the farthest flat stays within 25 m.
  function entryPoint(e, entryX, off) {
    const m = { x: (e.p.x + e.q.x) / 2, y: (e.p.y + e.q.y) / 2 };
    if (entryX == null || Math.abs(e.p.y - e.q.y) > 1e-6 || e.L < 1.5) return m;
    const x0 = Math.min(e.p.x, e.q.x), x1 = Math.max(e.p.x, e.q.x);
    return { x: Math.abs(x1 - entryX) < Math.abs(x0 - entryX) ? x1 - off : x0 + off, y: m.y };
  }
  const PIER = 1.2;
  // The windows of a wing's flat: at least 1/8 of the floor, 1.6 m high — a room that needs more gets a wider window (to 2.4 m).
  const WINDOW_H = 1.6;
  const windowCap = (r) => { const need = r.area / 8 / WINDOW_H, n = r.w >= 4.8 ? 2 : 1; return Math.max(1.8, Math.min(2.4, need / n + 0.02)); };
  const pierWindow = (L, n, cap) => Math.max(0.6, Math.min(cap || 1.8, (L - PIER - 0.45 - 0.9 * (n - 1)) / n));
  // The end of the front wall that keeps the pier: a living room or a bedroom first, then the wider window left there.
  function blankPier(rooms, outline, wing) {
    const F = Math.max(...outline.map((p) => p.x)); let best = null;
    rooms.forEach((r) => { if (INNER[r.key]) return; [0, F].forEach((x, end) => {
      if (Math.abs(r.y) > 1e-6 || Math.abs((end ? r.x + r.w : r.x) - x) > 1e-6) return;
      const n = r.w >= 4.8 ? 2 : 1, cap = wing ? windowCap(r) : 1.8;
      // (in a wing: first the end where the room keeps its window ≥ 1/8 of the floor)
      const score = (wing && pierWindow(r.w, n, cap) * n * WINDOW_H >= r.area / 8 ? 20 : 0) + (LIVING(r.key) ? 10 : 0) + pierWindow(r.w, n, cap);
      if (!best || score > best.score + 1e-9) best = { room: r.i, end, score };
    }); });
    return best;
  }
  function seg(o) {
    const dx = o.b.x - o.a.x, dy = o.b.y - o.a.y;
    // Axis-aligned segments also carry the old fields (axis, at, from, to).
    if (Math.abs(dy) < E) Object.assign(o, { axis: 'x', at: o.a.y, from: Math.min(o.a.x, o.b.x), to: Math.max(o.a.x, o.b.x) });
    else if (Math.abs(dx) < E) Object.assign(o, { axis: 'y', at: o.a.x, from: Math.min(o.a.y, o.b.y), to: Math.max(o.a.y, o.b.y) });
    return o;
  }
  // The ventilation ducts and risers of a wing's flat (PlanOpenings.Shafts on the server, the golden compares them): 0.3 × 0.3 m on
  // the core's side of the kitchen and of every bathroom — [the room, x0, y0, x1, y1]; a WC's and its bath's stand side by side.
  function shafts(lay) {
    if (!lay.wing) return [];
    const k = 0.3, F = lay.w, D = lay.d, wet = lay.rooms.find((r) => r.key === 'kitchen' || r.key === 'bath'), left = !wet || wet.x < F / 2, wc = lay.rooms.some((r) => r.key === 'wc');
    const fac = (p, q) => lay.facade.some(([a, b]) => overlap(a, b, p, q)), half = (on, p, q) => (on ? (fac(p, q) ? THICK.outer : THICK.party) : THICK.inner) / 2, P2 = (x, y) => ({ x, y });
    return lay.rooms.filter((r) => /^(kitchen|bath2?|wc)$/.test(r.key)).map((r) => {
      const x0 = r.x + half(r.x < 1e-6, P2(0, 0), P2(0, D)), x1 = r.x + r.w - half(r.x + r.w > F - 1e-6, P2(F, 0), P2(F, D)), y0 = r.y + half(r.y < 1e-6, P2(0, 0), P2(F, 0)), y1 = r.y + r.h - half(r.y + r.h > D - 1e-6, P2(0, D), P2(F, D));
      const x = left ? x0 : x1 - k, y = r.key === 'kitchen' || (r.key === 'bath' && wc) ? y1 - k : r.key === 'bath' ? (y0 + y1 - k) / 2 : y0;
      return [r.i, x, y, x + k, y + k];
    });
  }
  const touches = (poly, o) => edges(poly.map((p) => p)).some(([p, q]) => overlap(p, q, o.a, o.b));

  // Walls as segments [x1, y1, x2, y2, outer, kind] with the door openings cut out (windows stay in the wall: the 3D model
  // draws a sill and a lintel there, the 2D plan a copper line). kind: outer (on the outline's facade), party (on the
  // outline, to the neighbours or the corridor), inner (between rooms). Used by both pictures and by the walk's collisions.
  function walls(lay) {
    const seen = {}, list = [];
    const key = (a, b) => { const k1 = a.x.toFixed(2) + ',' + a.y.toFixed(2), k2 = b.x.toFixed(2) + ',' + b.y.toFixed(2); return k1 < k2 ? k1 + '|' + k2 : k2 + '|' + k1; };
    const outlineEdges = edges(lay.outline);
    // Room edges split at the vertices of the other rooms lying on them, so a shared wall is one segment.
    const verts = lay.rooms.flatMap((r) => r.poly);
    lay.rooms.forEach((r) => edges(r.poly).forEach(([p, q]) => {
      const L = Math.hypot(q.x - p.x, q.y - p.y); if (L < E) return;
      const ux = (q.x - p.x) / L, uy = (q.y - p.y) / L;
      const cuts = [0, L].concat(verts.map((v) => ({ t: (v.x - p.x) * ux + (v.y - p.y) * uy, off: Math.abs((v.x - p.x) * uy - (v.y - p.y) * ux) }))
        .filter((c) => c.off < 1e-3 && c.t > E && c.t < L - E).map((c) => c.t)).sort((a, b) => a - b);
      for (let i = 0; i + 1 < cuts.length; i++) {
        if (cuts[i + 1] - cuts[i] < 0.02) continue;
        const a = { x: p.x + ux * cuts[i], y: p.y + uy * cuts[i] }, b = { x: p.x + ux * cuts[i + 1], y: p.y + uy * cuts[i + 1] };
        const kk = key(a, b); if (seen[kk]) continue; seen[kk] = 1;
        const facade = lay.facade.some(([u, v]) => overlap(u, v, a, b));
        const onOutline = outlineEdges.some(([u, v]) => overlap(u, v, a, b));
        list.push({ a, b, kind: facade ? 'outer' : onOutline ? 'party' : 'inner' });
      }
    }));
    // Cut the doors out.
    let out = list;
    lay.doors.forEach((d) => {
      const next = [];
      out.forEach((s) => {
        const o = overlap(s.a, s.b, d.a, d.b);
        if (!o) { next.push(s); return; }
        const L = Math.hypot(s.b.x - s.a.x, s.b.y - s.a.y), ux = (s.b.x - s.a.x) / L, uy = (s.b.y - s.a.y) / L;
        const t = (p) => (p.x - s.a.x) * ux + (p.y - s.a.y) * uy, t0 = Math.min(t(o.a), t(o.b)), t1 = Math.max(t(o.a), t(o.b));
        if (t0 > 0.02) next.push({ a: s.a, b: { x: s.a.x + ux * t0, y: s.a.y + uy * t0 }, kind: s.kind });
        if (t1 < L - 0.02) next.push({ a: { x: s.a.x + ux * t1, y: s.a.y + uy * t1 }, b: s.b, kind: s.kind });
      });
      out = next;
    });
    return out.map((s) => [s.a.x, s.a.y, s.b.x, s.b.y, s.kind !== 'inner', s.kind]);
  }

  // A layout from the import (CRM → «Планировки»): the same format; checked here before it is saved (the server checks too).
  function validate(src) {
    const errs = [];
    if (!src || typeof src !== 'object') return ['format'];
    const okPoly = (p) => Array.isArray(p) && p.length >= 3 && p.length <= 64 && p.every((q) => Array.isArray(q) && q.length >= 2 && q.every(Number.isFinite));
    if (!okPoly(src.outline)) errs.push('outline');
    if (!Array.isArray(src.rooms) || !src.rooms.length || !src.rooms.every((r) => Array.isArray(r) && typeof r[0] === 'string' && okPoly(r[1]))) errs.push('rooms');
    if (!errs.length && src.rooms.some((r) => area(r[1].map(P)) < 0.5)) errs.push('roomArea');
    if (src.balcony && !okPoly(src.balcony.poly)) errs.push('balcony');
    return errs;
  }


  // ---------- the generator: a layout inside the apartment's own outline on the floor ----------
  // The unit comes from S.geom.band / S.geom.floor: its polygon, facade and stations (s along the facade, the facade point o
  // and the corridor point i). A point (s, d) of the unit — d metres from the facade towards the corridor — is
  // o + (i − o)·d/depth between the stations around s. The rooms are cells of a grid in (s, d): columns along the facade and
  // three rows in depth — [0, Df] the rooms at the facade, [Df, Dh] the rooms over the hall go deeper, [Dh, D] the hall at the
  // corridor; the bath takes [Df, D] of its column. A room is the union of its cells, so the rooms tile the unit exactly and
  // their areas add up to the apartment's area. Deterministic: the same unit gives the same plan (PlanGenerator.cs — the same).
  // Rules (concept, docs/DECISIONS.md): wet rooms (bath, kitchen) at one end by the risers and the corridor; the hall at the
  // entrance — 1.4 m from the corridor wall, as short as the doors allow (≤ 10 % of the area); every living room at the
  // facade (a window); bedrooms ≥ 9 m² and ≥ 2.6 m wide; the kitchen 8–14 m² (a studio — a kitchen nook in the room); a
  // dressing room from the master bedroom from 4 rooms; a penthouse — a terrace along its facade (not in the area).
  const GEN = { hall: 1.4, wet: 2.4, studioWet: 1.8, kitchenOverHall: 1.3, bedroom: 3.0, dressing: 1.3, door: 0.9, room: 0.8, wetDoor: 0.7 };

  // The columns of a program: [width (m along the facade) | 'rest', [row0, row1, row2], kitchen area of row 0 (the wet
  // column: its width follows the kitchen's area, so a slanted end of the unit does not swell the kitchen)].
  // variant — which room is the full-depth one at the far end (0 — the living room, k — the k-th bedroom); the others are over
  // the hall. The picker tries every variant on both sides of the unit (a corner falls into the big end room).
  // store — the layout variant with a dressing room: from the last bedroom over the hall (2–3 rooms) or at the far end of the
  // bedroom (1 room). A big flat (the end room would be wider than 7 m: a penthouse, a big 4-room one) gets a dining room by
  // the kitchen and, if still wide, a study; a deep one (a penthouse) — the master bedroom's own bathroom (bath2).
  function program(rooms, L, area, D, variant, store, plain) {
    const n = Math.max(0, Math.min(4, rooms | 0));
    if (n === 0) {
      // Studio: the kitchen nook and the bath at one end, the room, the hall at the entrance under the room.
      const wb = Math.min(2.4, Math.max(1.8, L * 0.38));
      return { wet: GEN.studioWet, restMin: 1.2, cols: [[wb, ['kitchen', 'bath', 'bath']], ['rest', ['living', 'bath', 'bath']], [1.5, ['living', 'hall', 'hall']]] };
    }
    // The kitchen: an L over the bath column and the first hall column; ~13 % of the area, 9–13 m².
    const kOver = n >= 3 ? 1.2 : n === 1 ? 1.5 : GEN.kitchenOverHall, kitchen = Math.max(9, Math.min(13, area * 0.13));
    // A deep unit (a penthouse of 8 m): the wet zone grows, so the rooms over it stay 3.6 m deep; the kitchen keeps to the
    // facade row and the hall under it is deeper — the kitchen stays 8–14 m².
    const wet = Math.max(GEN.wet, D - 3.6), Df = D - wet, Dh = D - GEN.hall, deep = Dh - Df >= 1.6;
    const kitchenFront = Math.max(1.6 * Df, kitchen - kOver * (deep ? Df : Dh));
    const cols = [[1.6, ['kitchen', 'bath', 'bath'], kitchenFront], [kOver, ['kitchen', deep ? 'hall' : 'kitchen', 'hall']]];
    const beds = n === 1 ? [] : ['bedroom', 'bedroom2', 'bedroom3'].slice(0, n - 1);
    const all = n === 1 ? ['bedroom'] : ['living'].concat(beds);
    const v = Math.max(0, Math.min(all.length - 1, variant | 0));
    const end = all[v], over = all.filter((k, q) => q !== v);
    // A 2-room flat with a long facade widens its bedroom up to 3.6 m before the living room grows; the living room over the
    // hall (when a bedroom is the end room) is 3.6 m wide.
    const fixed = 1.6 + kOver + over.length * GEN.bedroom;
    const bw = n === 2 ? Math.min(3.6, GEN.bedroom + Math.max(0, L - fixed - 6) / 3) : n >= 4 ? GEN.bedroom - 0.1 : GEN.bedroom;
    // The master bedroom: the last bedroom over the hall; in the store variant of a flat without a dining room — the first one
    // (its dressing room on the other side of the flat).
    const bedsOver = over.filter((k) => k !== 'living');
    const owner0 = n >= 4 ? bedsOver[bedsOver.length - 1] : null;
    // A big flat (the end living room would be wider than 7 m: a penthouse, a big 4-room one): a dining room the whole depth of
    // the unit next to the living room, open to it — before it (entered from the hall, the living room through it) or, in the
    // store variant, at the far end; a study over the hall when the hall stays within its 10 %. A deep one (a penthouse) — the
    // master bedroom's own bathroom (bath2) by its dressing room. Only with the living room at the end.
    const big = plain !== 2 && plain !== true && n >= 3 && end === 'living' && L - fixed - 1.6 > 7;
    const owner = n >= 4 && store && !big ? bedsOver[0] : owner0;
    const storeIn = store && !big && n >= 2 && n <= 3 ? bedsOver[bedsOver.length - 1] || null : null;
    const hallEst = (kOver + over.reduce((t, k) => t + (k === 'living' ? 3.6 : bw), 0)) * GEN.hall + (deep ? kOver * (Dh - Df) : 0);
    const ensuite = big && plain !== 1 && n >= 4 && deep && !!owner;
    const study = big && plain !== 1 && !deep && n >= 4 && L - fixed - 3.6 - 1.6 > 7 && hallEst + 3.4 * GEN.hall <= area * 0.095;
    // The dining room is as wide as the living room needs to stay about 6 m (3.6–8 m).
    const dw = plain === 1 ? 3.6 : Math.max(3.6, Math.min(8, L - fixed - (study ? 3.4 : 0) - 1.6 - 6.5 - (ensuite ? GEN.dressing : 0)));
    over.forEach((k) => {
      const w = k === 'living' ? 3.6 : bw;
      // From 4 rooms the master bedroom (the last bedroom over the hall) keeps a dressing room between itself and the hall,
      // entered from it: its column is split, so the hall is no longer than for the bedroom alone.
      // A deep master bedroom of a big flat (a penthouse): the dressing room and its own bathroom side by side behind it.
      if (k === owner && ensuite) cols.push([w - GEN.dressing, [k, k, 'hall']], [GEN.dressing, [k, 'dressing', 'hall']], [GEN.dressing, [k, 'bath2', 'hall']]);
      else if (k === owner || k === storeIn) cols.push([w - GEN.dressing, [k, k, 'hall']], [GEN.dressing, [k, 'dressing', 'hall']]);
      else cols.push([w, [k, k, 'hall']]);
    });
    if (study) cols.push([3.4, ['study', 'study', 'hall']]);
    const farDining = big && store;
    if (big && !farDining) cols.push([dw, ['dining', 'dining', 'dining']]);
    cols.push(['rest', [end, end, end]]);
    if (farDining) cols.push([dw, ['dining', 'dining', 'dining']]);
    // A bedroom at the end without a dressing room over the hall (1 room, or 2 with the bedroom at the end): the dressing room
    // at its far end, behind it — as narrow as 0.9 m when the unit is short.
    const free = L - (1.6 + kOver) - over.reduce((t, k) => t + (k === 'living' ? 3.6 : bw), 0) - 2.65;
    const store1 = store && !storeIn && !big && /^bedroom/.test(end) && n <= 2 && free >= 0.9;
    if (store1) cols.push([Math.min(GEN.dressing, free), [end, 'dressing', 'dressing']]);
    // via — a room entered from another one, not from the hall: [room, from, width | 'open'].
    const via = [];
    if (big) via.push(farDining ? ['dining', 'living', 'open'] : ['living', 'dining', 'open']);
    const bigOff = (plain === 2 || plain === true) && n >= 3 && end === 'living' && L - fixed - 1.6 > 7;
    return { wet, cols, last: owner || storeIn || (store1 ? end : null), variants: all.length, big, bigOff, store: !!(storeIn || store1 || farDining || (owner && owner !== owner0)), via,
      open: cols[2] && /^(living|dining)$/.test(cols[2][1][0]) ? cols[2][1][0] : null };
  }

  // The wet zone of a plan (kitchen, bath — by the risers): their polygons, rounded to the centimetre.
  const wetSig = (g) => g.rooms.filter((r) => (g.wing ? /^(bath2?|wc)$/.test(r[0]) : r[0] === 'kitchen' || r[0] === 'bath')).map((r) => r[0] + ':' + r[1].map((p) => p[0].toFixed(2) + ',' + p[1].toFixed(2)).join(' ')).join('|');
  const roomSig = (g) => g.rooms.map((r) => r[0] + ':' + area(r[1].map(P)).toFixed(1)).join('|');

  // The layout variants of a position (PROMPT_PLANHO_GUNOGUN, PR А): the first is the plan the picker finds (every end room
  // on both sides, the fewest failed checks); the others keep its side, so the kitchen and the bath stand on the same risers
  // through all the floors, and differ in the dry rooms — another end room (a kitchen-living room when the living room comes
  // next to the kitchen), a dressing room. A variant with more failed checks than the first, or another wet zone, is not one.
  // Up to 3; a studio has one (its bath takes the whole depth of the unit).
  // The variants of a position are the same on every floor of its group and for every card: computed once (the catalog draws
  // hundreds of apartments; one position takes ~50 ms).
  const VCACHE = new Map();
  function variants(unit, rooms, opts) {
    opts = opts || {};
    const ck = JSON.stringify([unit.poly, unit.area, unit.depth, rooms | 0, !!opts.mirror, opts.prefer | 0, !!opts.terrace, opts.code || null, (unit.section && unit.section.key) || null]);
    if (VCACHE.has(ck)) return VCACHE.get(ck);
    if (VCACHE.size > 500) VCACHE.clear();
    const out = variantsOf(unit, rooms, opts);
    VCACHE.set(ck, out);
    return out;
  }
  function variantsOf(unit, rooms, opts) {
    if (unit.section) return unit.section.wetEnd != null ? wingVariants(unit, rooms, opts) : sectionVariants(unit, rooms, opts);
    const prefer = !!opts.mirror, n = Math.max(0, Math.min(4, rooms | 0)), count = n >= 2 ? n : 1, v0 = (opts.prefer | 0) % count;
    const large = unit.area >= 150 && n >= 3;
    // The share of the living room in the flat; the score of a plan: the failed checks first, then (150 m² and more) the living
    // room at the end and not over 40 % of the flat, then the split of a big flat.
    const share = (g) => g.rooms.filter((r) => r[0] === 'living').reduce((t, r) => t + area(r[1].map(P)), 0) / unit.area;
    const score = (g, v) => check(layout(rooms, unit.area, null, g), rooms).length * 8 + (large && v !== 0 ? 4 : 0) + (large && share(g) > 0.4 ? 2 : 0) + (g.big ? 0 : 1);
    let best = null;
    // plain: 0 — as the rules say, 1 — only a narrow dining room (3.6 m; no study, no own bathroom), 2 — no split (none fits).
    // A big flat may have its dining room at the far end (store) when it does not fit by the living room.
    for (let vi = 0; vi < count; vi++) for (const m of [prefer, !prefer]) for (const plain of [0, 1, 2]) for (const store of [false, true]) {
      const vq = (v0 + vi) % count;
      const g = generate(unit, rooms, Object.assign({}, opts, { mirror: m, variant: vq, store, plain, pick: false, layout: null }));
      if (!g || (plain === 2 && !g.bigOff) || (plain === 1 && !g.big) || (store && !g.big)) continue;
      // a big flat split (a dining room by the living room) wins over the same number of failed checks without it; a flat of
      // 150 m² and more keeps the living room at the end (a bedroom there would be 40–80 m²)
      const e = score(g, vq);
      if (!best || e < best.e) best = { g, e, m, v: vq, plain, store };
    }
    if (!best) return [];
    const list = [best.g], seen = new Set([roomSig(best.g)]), wet0 = wetSig(best.g), cands = [];
    // a big flat: also the other width of its dining room (as the rules say / narrow)
    for (const plain of best.g.big ? [best.plain, 1 - best.plain] : [best.plain]) {
      for (let vi = 0; vi < count; vi++) if (vi || plain !== best.plain) cands.push({ v: (best.v + vi) % count, store: false, plain });
      for (let vi = 0; vi < count; vi++) cands.push({ v: (best.v + vi) % count, store: !best.store, plain });
    }
    for (const c of cands) {
      if (list.length >= 3) break;
      const g = generate(unit, rooms, Object.assign({}, opts, { mirror: best.m, variant: c.v, store: c.store, plain: c.plain, pick: false, layout: null }));
      if (!g || (c.store && !g.store) || (c.plain === 2 && !g.bigOff) || (best.g.big && !g.big) || wetSig(g) !== wet0) continue;
      if ((best.g.big || (large && best.v === 0)) && c.v !== best.v) continue;
      if (score(g, c.v) > best.e || (large && share(g) > 0.4)) continue;
      const sg = roomSig(g); if (seen.has(sg)) continue;
      seen.add(sg); list.push(g);
    }
    list.forEach((g, i) => { g.layout = i + 1; g.layouts = list.length; });
    return list;
  }

  // The variant of an apartment: its own (Apartment.LayoutCode «v1»…«v3», CRM), otherwise by the group of floors — 3–8, 9–14,
  // 15 and up (floors below 3 are in the first) — turned by the position, so two groups one over the other never get the same
  // variant (when the position has two or more) and the positions of one floor differ.
  const GROUP = { from: 3, size: 6, count: 3 };
  function groupOf(floor) { return Math.min(GROUP.count - 1, Math.floor(Math.max(0, (floor | 0) - GROUP.from) / GROUP.size)); }
  function layoutOf(code, floor, slot, count) {
    const m = /^v([1-3])$/.exec(String(code || ''));
    if (m && +m[1] <= count) return +m[1];
    return count > 0 ? ((groupOf(floor) + (slot | 0)) % count) + 1 : 1;
  }
  // The look of a plan — the same on the drawing, the colour plan and in the 3D tour, for every apartment with this plan:
  // arr — the arrangement of the furniture (0–2: the bed at another wall, a corner or a straight sofa, the table by the
  // window or in the middle); style — the finish of the example (modern, classic, dark, light). Both follow the position and
  // the variant, so two neighbours on a floor never share a style (slot + 2·variant differs by an odd number;
  // in a wing — the place in the row, seat: the rows are data and the slots there do not go one by one).
  const STYLES = ['modern', 'classic', 'dark', 'light'];
  function lookOf(slot, lay) { const k = Math.max(1, lay | 0) - 1; return { arr: ((slot | 0) + k) % 3, style: STYLES[((slot | 0) + 2 * k) % 4] }; }

  // ---------- a corridor section (решение владельца 24.12, PROMPT_FORMA_CHATGPT v2) ----------
  // The apartment is a rectangle F (along the facade) × D (to the corridor); every room a rectangle, every wall square.
  // Columns along the facade, from the wet end (by the risers):
  //   the wet column — the kitchen at the facade [0, Df], under it the bath at the wet end and a bay of the hall;
  //   a room column — the room [0, D − h] at the facade, the hall [D − h, D] at the corridor (h = 1.5);
  //   the end room — the whole depth when it is wide enough for its proportion (≤ 1 : 2.2), otherwise like a room column.
  // A studio — the room the whole width at the facade (the kitchen is a niche in it), the bath and the hall behind it.
  // A room wider than 2.2 × its depth is split: a dining room next to the living room, open to it. The end of a row (the end
  // wall is a facade too) takes the end room: the plan is turned so that it stands there.
  // The minimum sizes, in the clear — between the finished walls (решение владельца 24.12, as the norms): the kitchen 1.8,
  // the hall 1.4 at the entrance, a corridor inside the flat 0.9, a WC 0.8 (from 1.2 deep), a bathroom 1.5 × 1.7 with a tub or
  // 1.2 × 1.5 with a shower, a bedroom 2.4, the living room 3.0, the room of a one-room flat (a studio too) 2.8; a living
  // room not longer than 1 : 2.2. The generator sizes the rooms on the wall axes with 0.2 m for the walls.
  const RULE = { clear: { kitchen: 1.8, hall: 1.4, corridor: 0.9, wc: [0.8, 1.2], tub: [1.5, 1.7], shower: [1.2, 1.5], bedroom: 2.4, living: 3.0, single: 2.8 },
    ratio: 2.2, walls: 0.2, hall: 1.6 };
  const LIVING = (key) => /^(bedroom|living)/.test(key);
  function clearMin(key, n) {
    const c = RULE.clear;
    if (key === 'kitchen') return c.kitchen;
    if (key === 'bath' || key === 'bath2') return c.shower[0];
    if (key === 'hall') return c.corridor;
    if (LIVING(key)) return (n | 0) <= 1 ? c.single : key === 'living' ? c.living : c.bedroom;
    return 0;
  }
  // the axis width the generator gives a room (a bathroom — wide enough for a tub)
  // walls — what the walls on both sides take: a room between rooms 0.12, at a party wall 0.16, at an end wall (the facade) 0.26
  const minW = (key, n, walls) => (key === 'bath' || key === 'bath2' ? RULE.clear.tub[0] + 0.1 : key === 'hall' ? RULE.clear.hall : key === 'dining' ? RULE.clear.bedroom : clearMin(key, n)) + (walls == null ? RULE.walls : walls);
  // The order of the dry rooms along the facade, after the wet column (PROMPT_PLANHO_GUNOGUN on the section): the rooms over
  // the hall and the end room. order 0 — the bedrooms over the hall, the living room at the end; 1 — the living room by the
  // kitchen, the last bedroom at the end; 2 (3–4 rooms) — the living room between the bedrooms. A kitchen-living room (open)
  // and a one-room flat have one order. null — no such order.
  function sectionOrder(n, open, v) {
    const beds = n === 1 ? ['bedroom'] : ['bedroom', 'bedroom2', 'bedroom3'].slice(0, Math.max(0, n - 1));
    if (n <= 1) return v ? null : { over: [], end: 'bedroom' };
    if (open) return v ? null : { over: ['living'].concat(beds.slice(0, -1)), end: beds[beds.length - 1] };
    if (v === 0) return { over: beds, end: 'living' };
    if (v === 1) return { over: ['living'].concat(beds.slice(0, -1)), end: beds[beds.length - 1] };
    if (v === 2 && n >= 3) return { over: [beds[0], 'living'].concat(beds.slice(1, -1)), end: beds[beds.length - 1] };
    return null;
  }
  // The plan of a section apartment: the separate kitchen first; a kitchen-living room when the rooms do not fit along the facade.
  function sectionPick(unit, rooms, opts) {
    const g = sectionPlan(unit, rooms, Object.assign({}, opts, { open: false, order: 0 }));
    if ((rooms | 0) < 2 || !checkV2(layout(rooms, unit.area, null, g), rooms).errors.length) return g;
    const g2 = sectionPlan(unit, rooms, Object.assign({}, opts, { open: true, order: 0 }));
    return checkV2(layout(rooms, unit.area, null, g2), rooms).errors.length <= checkV2(layout(rooms, unit.area, null, g), rooms).errors.length ? g2 : g;
  }
  // The layout variants of a section apartment: the first is its plan (sectionPick); the others keep the wet column — the
  // kitchen and the bath on the same risers through all the floors (wetSig) — and change the order of the dry rooms. A variant
  // with more failed checks than the first, a living room over 40 % of the flat, a bedroom at the end over 25 m² (32 in a penthouse, its rows are 8 m deep) or a repeat is
  // not one.
  function sectionVariants(unit, rooms, opts) {
    const n = Math.max(0, Math.min(4, rooms | 0));
    const errs = (g) => checkV2(layout(rooms, unit.area, null, g), rooms).errors.length;
    const share = (g, k) => g.rooms.filter((r) => r[0] === k).reduce((t, r) => t + area(r[1].map(P)), 0);
    const base = sectionPick(unit, rooms, opts), list = [base], e0 = errs(base), wet0 = wetSig(base), seen = new Set([roomSig(base)]);
    if (n >= 2 && !base.open) {
      for (let v = 1; v <= 2; v++) {
        const g = sectionPlan(unit, rooms, Object.assign({}, opts, { open: false, order: v }));
        if (!g || wetSig(g) !== wet0 || errs(g) > e0) continue;
        const end = sectionOrder(n, false, v).end;
        if (share(g, 'living') > 0.4 * unit.area || share(g, end) > (unit.section.D > 7.5 ? 32 : 25)) continue;
        const sg = roomSig(g); if (seen.has(sg)) continue;
        seen.add(sg); list.push(g);
      }
    }
    list.forEach((g, i) => { g.layout = i + 1; g.layouts = list.length; });
    return list;
  }

  // ---------- a flat of a wing (PROMPT_RICH_TOWER_MAKSIMUM, этап 2) ----------
  // The rooms by the table of the owner's prompt, x — from the core's side (the risers), y — from the facade. The wet rooms stand
  // at the same place in every variant: the kitchen, the bath and the WC at x = 0, the master bedroom's bath behind it. order —
  // the variant; null — this flat has no such one. Returns the cells and the doors by the rooms' keys (PlanGenerator.WingCells).
  //   studio       — a room with a kitchen niche (≥ 19 m²), the bath, the hall; variant 2 — a wardrobe room in the hall;
  //   1 room       — the kitchen 14 m², the room over the hall; variant 2 — a kitchen-dining room 16 m²;
  //   2 rooms      — from 75 m² a kitchen-dining room and a separate WC; variant 2 — the living room by the kitchen;
  //   3 rooms      — a kitchen-dining room, a bath and a WC, two bedrooms; the living room at the end, by the kitchen or between;
  //   4 rooms      — the master bedroom with a wardrobe room and a bath, a dining room; from 175 m² a storage-laundry;
  //                  variant 2 — the dining room at the end;
  //   a penthouse  — (the row is 8 m deep) + a study, a guest WC; from 25 m along the facade a dining room.
  const WING = { hall: 1.6, bath: 1.7, bathTight: 1.64, kitchenTight: 2.66, kitchenDTight: 4.8, bathW: 1.9, bathD: 1.8, wc: 1.25, kitchen: 2.8, kitchenD: 5, dine: 3.9, dinePent: 3.6, ensuite: 2.15, ensuiteD: 1.9, storage: 175, dineFrom: 75, pentDining: 25 };
  // widths: each from its minimum to its cap, what is left of the facade shared by the room between them
  function shareOut(min, cap, total) {
    const left = total - min.reduce((a, b) => a + b, 0), room = cap.reduce((a, b, i) => a + b - min[i], 0);
    return left < -1e-9 ? null : min.map((v, i) => v + (room > 0 ? left * (cap[i] - v) / room : 0));
  }
  function wingCells(n, F, D, area, order) {
    const W = WING, deep = D - W.hall, cells = [], doors = [], v = order | 0, pent = D > 7.5;
    const over = (key, x, w) => { cells.push([key, x, 0, x + w, deep], ['hall', x, deep, x + w, D]); if (key !== 'dining') doors.push(['hall', key, GEN.room]); };
    const hallDoor = (key, w) => doors.push(['hall', key, w]);
    if (n === 0) {
      const y = D - 2.2, bw = 1.8, hw = 1.56, closet = F - bw - hw;
      if (v > 1 || (v === 1 && closet < 0.65)) return null;
      cells.push(['living', 0, 0, F, y], ['bath', 0, y, bw, D]);
      if (v === 0) cells.push(['hall', bw, y, F, D]); else cells.push(['hall', bw, y, bw + hw, D], ['dressing', bw + hw, y, F, D]);
      hallDoor('living', GEN.room); hallDoor('bath', GEN.wetDoor); if (v === 1) hallDoor('dressing', GEN.wetDoor);
      return { cells, doors };
    }
    const dine = pent || n === 3 || (n === 2 && area >= W.dineFrom);
    let kw = pent ? W.dinePent : dine ? W.dine : W.kitchen;
    if (n === 1 && v === 1) { kw = 3.2; if (F - kw < 3.3) return null; }
    // the smallest two-room flat (F < 9): a narrower wet column, so that a 1.4 m bed with 0.6 m passages stands in the bedroom
    const tight = n === 2 && !dine && F < 9, bw = tight ? W.bathTight : W.bath, kd = tight ? W.kitchenDTight : W.kitchenD; if (tight) kw = W.kitchenTight;
    if (dine) {
      const yk = D - W.bathD - W.wc;
      cells.push(['kitchen', 0, 0, kw, yk], ['bath', 0, yk, W.bathW, yk + W.bathD], ['wc', 0, yk + W.bathD, W.bathW, D], ['hall', W.bathW, yk, kw, D]);
      hallDoor('kitchen', GEN.room); hallDoor('bath', GEN.wetDoor); hallDoor('wc', GEN.wetDoor);
    } else {
      cells.push(['kitchen', 0, 0, kw, kd], ['bath', 0, kd, bw, D], ['hall', bw, kd, kw, D]);
      hallDoor('kitchen', GEN.room); hallDoor('bath', GEN.wetDoor);
    }
    const rest = F - kw;
    const end = (key, x) => { cells.push([key, x, 0, F, D]); hallDoor(key, GEN.room); };
    if (n === 1) { if (v > 1) return null; over('bedroom', kw, rest); return { cells, doors }; }
    if (n === 2) {
      if (v === 0) { const lv = tight ? 3.26 : Math.min(Math.max(3.32, rest * 0.52), rest - 2.52); over('bedroom', kw, rest - lv); end('living', F - lv); return { cells, doors }; }
      if (v > 1) return null;
      const full = rest >= 3.4 + 3.2, b = full ? Math.max(3.4, Math.min(3.5, rest * 0.45)) : tight ? 2.86 : Math.max(2.68, rest * 0.42);
      over('living', kw, rest - b); if (full) end('bedroom', F - b); else over('bedroom', F - b, b);
      return { cells, doors };
    }
    if (n === 3) {
      if (v === 0) { const lv = Math.max(3.4, Math.min(5.4, rest * 0.37)), b = (rest - lv) / 2; over('bedroom', kw, b); over('bedroom2', kw + b, b); end('living', F - lv); return { cells, doors }; }
      if (v > 2) return null;
      const be = Math.max(3.4, Math.min(3.5, rest * 0.31)), b = Math.max(3.04, rest * 0.29), lv = rest - be - b;
      if (v === 1) { over('living', kw, lv); over('bedroom', kw + lv, b); } else { over('bedroom', kw, b); over('living', kw + b, lv); }
      end('bedroom2', F - be); return { cells, doors };
    }
    // 4 rooms: bedroom, bedroom2, the master bedroom (its bath and wardrobe room behind it), then the rooms of the day
    if (v > 1) return null;
    const store = !pent && area >= W.storage, din = pent ? F >= W.pentDining : true;
    const min = pent ? [2.92, 2.92, 3.9, 2.92].concat(din ? [3.0] : [], [3.8]) : [3.02, 3.02, 4.2, store ? 3.5 : 2.6, 5.2];
    const cap = pent ? [4.0, 4.0, 5.2, 3.4].concat(din ? [5.0] : [], [5.6]) : [3.8, 3.8, 5.1, 4.2, 5.5];
    const w = shareOut(min, cap, rest); if (!w) return null;
    let x = kw; const master = () => { const m = w[2], y = deep - W.ensuiteD;
      cells.push(['bedroom3', x, 0, x + m, y], ['bath2', x, y, x + W.ensuite, deep], ['dressing', x + W.ensuite, y, x + m, deep], ['hall', x, deep, x + m, D]);
      hallDoor('dressing', GEN.room); doors.push(['dressing', 'bedroom3', GEN.room], ['bedroom3', 'bath2', GEN.wetDoor]); x += m; };
    const put = (key, k) => { over(key, x, w[k]); x += w[k]; };
    if (pent) {
      if (v === 0) { put('bedroom', 0); put('bedroom2', 1); master(); put('study', 3); } else { put('study', 0); put('bedroom', 1); master(); put('bedroom2', 3); }
      if (din) { put('dining', 4); doors.push(['dining', 'living', 'open']); }
      end('living', x); return { cells, doors };
    }
    put('bedroom', 0); put('bedroom2', 1); master();
    // the dining room and the living room, open to each other: one over the hall, the other at the end
    const first = v === 0 ? 'dining' : 'living', last = v === 0 ? 'living' : 'dining', T = w[3] + w[4], w1 = v === 0 ? w[3] : T - Math.max(3.4, T - 6.2);
    cells.push([first, x, 0, x + w1, deep], [last, x + w1, 0, F, D]); hallDoor(first, GEN.room); doors.push(['dining', 'living', 'open']);
    if (store) { cells.push(['hall', x, deep, x + 1.5, D], ['storage', x + 1.5, deep, x + w1, D]); hallDoor('storage', GEN.wetDoor); } else { cells.push(['hall', x, deep, x + w1, D]); hallDoor(last, GEN.room); }
    return { cells, doors };
  }
  // The variants of a flat of a wing: those that pass every check.
  function wingVariants(unit, rooms, opts) {
    const list = [], seen = new Set();
    for (let v = 0; v < 3; v++) {
      const g = sectionPlan(unit, rooms, Object.assign({}, opts, { order: v })); if (!g) continue;
      if (list.length && checkV2(layout(rooms, unit.area, null, g), rooms).errors.length) continue;
      const sg = roomSig(g); if (seen.has(sg)) continue; seen.add(sg); list.push(g);
    }
    list.forEach((g, i) => { g.layout = i + 1; g.layouts = list.length; });
    return list;
  }

  function sectionPlan(unit, rooms, opts) {
    const sec = unit.section, F = sec.F, D = sec.D, n = Math.max(0, Math.min(4, rooms | 0)), h = RULE.hall;
    const wing = sec.wetEnd != null ? wingCells(n, F, D, unit.area, opts.order) : null;
    if (sec.wetEnd != null && !wing) return null;
    // (in a wing every flat has its wet side to the core)
    const mirror = sec.wetEnd != null ? sec.wetEnd : sec.endStart ? true : sec.endEnd ? false : !!opts.mirror;
    const cells = []; // [key, x0, y0, x1, y1]
    const R = RULE.ratio, deep = D - h;
    if (wing) cells.push(...wing.cells);
    else if (n === 0) {
      const wb = Math.max(minW('bath'), Math.min(2.0, F * 0.4)), Df = D - Math.max(RULE.clear.tub[1] + RULE.walls, Math.min(2.8, 4.2 / wb));
      cells.push(['living', 0, 0, F, Df], ['bath', 0, Df, wb, D], ['hall', wb, Df, F, D]);
    } else {
      // the bath's depth and the kitchen's: the kitchen ~13 % of the area (9–13 m²), at least 2.4 wide and in proportion
      const bathD = Math.min(2.8, Math.max(RULE.clear.tub[1] + RULE.walls + 0.1, D - 5.6)), Df = D - bathD;
      const kTarget = Math.max(9, Math.min(13, unit.area * 0.13));
      // the bay of the hall under the kitchen (its door, 1.4 m wide) next to the bath
      // the bath: wide enough for a tub; in a one-room flat short of width — a shower bath (1.2 in the clear)
      const bay = RULE.clear.corridor + THICK.inner;
      let wb = minW('bath');
      // open — the kitchen opens to the living room next to it (a kitchen-living room): no bay of the hall under it
      const open = !!opts.open && n >= 2;
      let wk = Math.max(minW('kitchen'), kTarget / Df, open ? wb : wb + bay);
      const endWalls0 = sec.endStart || sec.endEnd ? THICK.inner / 2 + THICK.outer / 2 + 0.01 : THICK.inner / 2 + THICK.party / 2 + 0.01;
      // (a shower bath is deeper: the shower, the WC and the basin along its long wall)
      let bDepth = bathD;
      if (n === 1 && F - wk < minW('bedroom', n, endWalls0)) { wb = RULE.clear.shower[0] + THICK.inner / 2 + THICK.party / 2 + 0.14; wk = Math.max(minW('kitchen'), kTarget / Df, wb + bay); bDepth = Math.max(bathD, 2.4); }
      const beds = n === 1 ? ['bedroom'] : ['bedroom', 'bedroom2', 'bedroom3'].slice(0, n - 1);
      const ord = sectionOrder(n, open, opts.order | 0);
      if (!ord) return null;
      const endKey = ord.end, over = ord.over;
      const bedW = Math.max(minW('bedroom', n), (deep - RULE.walls) / R + RULE.walls, 3.0);
      let rest = F - wk - over.reduce((t, k) => t + (k === 'living' ? Math.max(minW('living', n), (deep - RULE.walls) / R + RULE.walls) : bedW), 0);
      // the end room: the whole depth if it keeps the proportion, otherwise over the hall
      const endFull = rest >= D / R;
      let endDepth = endFull ? D : deep;
      // narrow bedrooms (down to the minimum) when the end room is short of its own minimum
      let bw = bedW;
      const endWalls = sec.endStart || sec.endEnd ? THICK.inner / 2 + THICK.outer / 2 + 0.01 : THICK.inner / 2 + THICK.party / 2 + 0.01;
      // (a bedroom at the end of a variant: 10 cm over its proportion, the end and party walls are thicker than the allowance)
      const endMin = Math.max(minW(endKey, n, endWalls), (endDepth - RULE.walls) / R + RULE.walls) + ((opts.order | 0) > 0 ? 0.1 : 0);
      const owMin = (k) => Math.max(minW(k, n), (deep - RULE.walls) / R + RULE.walls);
      if (rest < endMin && over.length) { bw = Math.max(minW('bedroom', n), (deep - RULE.walls) / R + RULE.walls, (F - wk - endMin) / over.length); rest = F - wk - over.length * bw; }
      // a kitchen-living room: the bath the whole width under the kitchen (the kitchen has no door to the hall)
      const Dk = D - bDepth;
      cells.push(['kitchen', 0, 0, wk, Dk], ['bath', 0, Dk, open ? wk : wb, D]);
      if (!open && wk - wb > 1e-6) cells.push(['hall', wb, Dk, wk, D]);
      let x = wk;
      // a living room over the hall longer than its proportion (a variant of a big flat): the rest goes to a dining room before
      // it (at least its minimum), open to it, up to 6 m, and the rest of that to a study (entered from the hall)
      const capL = 2.1 * (deep - RULE.walls) + RULE.walls;
      over.forEach((k, i) => { let w = k === 'living' ? Math.max(owMin('living'), F - x - (over.length - 1 - i) * bw - endMin) : bw;
        if (k === 'living' && (opts.order | 0) > 0 && w > capL && w - minW('dining') >= owMin('living')) {
          let extra = Math.max(w - capL, minW('dining')); w -= extra;
          const sw = extra > 6 && extra - 6 >= minW('dining') ? extra - 6 : 0;
          if (sw) { cells.push(['study', x, 0, x + sw, deep], ['hall', x, deep, x + sw, D]); x += sw; extra -= sw; }
          cells.push(['dining', x, 0, x + extra, deep], ['hall', x, deep, x + extra, D]); x += extra;
        } cells.push([k, x, 0, x + w, deep], ['hall', x, deep, x + w, D]); x += w; });
      // the end room; split when it is wider than its proportion allows (a dining room before it, open to it)
      let ew = F - x;
      // (and when the living room would take more than 40 % of the flat: the dining room takes the rest over 35 %)
      const liveW = 0.35 * unit.area / endDepth;
      if (endKey === 'living' && (ew > endDepth * R || (n >= 3 && ew > 0.4 * unit.area / endDepth))) { const dw = Math.max(minW('dining'), ew > endDepth * R ? ew - endDepth * R + 0.5 : 0, ew - liveW); cells.push(['dining', x, 0, x + dw, endDepth]); if (!endFull) cells.push(['hall', x, deep, x + dw, D]); x += dw; ew = F - x; }
      cells.push([endKey, x, 0, F, endDepth]);
      if (!endFull) cells.push(['hall', x, deep, F, D]);
    }
    // the hall: one polygon of its cells (a «Г» with the bay under the kitchen)
    const hallCells = cells.filter((c) => c[0] === 'hall'), roomsC = cells.filter((c) => c[0] !== 'hall');
    const X = (x) => (mirror ? F - x : x);
    const rectP = (c) => { const a = X(c[1]), b = X(c[3]); const x0 = Math.min(a, b), x1 = Math.max(a, b); return [[x0, c[2]], [x1, c[2]], [x1, c[4]], [x0, c[4]]]; };
    const segs = [];
    hallCells.forEach((c) => { const pts = rectP(c); for (let e = 0; e < 4; e++) splitEdge(pts[e], pts[(e + 1) % 4], [0].concat(...cells.map((q) => [X(q[1]), X(q[3])]), [F]).sort((a, b) => a - b).filter((v, i, a) => !i || v - a[i - 1] > 1e-9), [0].concat(...cells.map((q) => [q[2], q[4]]), [D]).sort((a, b) => a - b).filter((v, i, a) => !i || v - a[i - 1] > 1e-9)).forEach((sg) => segs.push(sg)); });
    const rr = roomsC.map((c) => [c[0], rectP(c)]);
    const hallPoly = hallCells.length ? tracePoly(segs) : null;
    if (hallPoly) rr.push(['hall', hallPoly]);
    const idx = (k) => rr.findIndex((r) => r[0] === k), hallI = idx('hall');
    const doors = [];
    if (wing) wing.doors.forEach(([a, b, w]) => doors.push([idx(a), idx(b), w]));
    else rr.forEach((r, i) => {
      if (i === hallI) return;
      if (r[0] === 'dining') { doors.push([hallI, i, GEN.door]); doors.push([i, idx('living'), 'open']); return; }
      if (r[0] === 'kitchen' && opts.open && (rooms | 0) >= 2 && !(rr[hallI] && touches(rr[hallI][1].map(P), { a: P(r[1][3]), b: P(r[1][2]) }))) { doors.push([i, idx('living'), 'open']); return; }
      if (r[0] === 'living' && idx('dining') >= 0) { const hasHall = touches(rr[hallI][1].map(P), { a: P(r[1][3]), b: P(r[1][2]) }); if (!hasHall) return; }
      doors.push([hallI, i, r[0] === 'bath' ? 0.8 : GEN.door]);
    });
    // the facade: edge 0 (y = 0) and the end wall of a row's end (x = 0 or x = F of the unit's own frame)
    const outline = [[0, 0], [F, 0], [F, D], [0, D]];
    const facade = [0];
    // (the mirror flips the rooms, not the unit: its end wall stays where the row ends)
    if (sec.endEnd) facade.push(1);
    if (sec.endStart) facade.push(3);
    // the frame: a point (x, y) of the plan is o + u·x + n·y of the block (u along the facade, n into the unit)
    const ang = Math.atan2(sec.u.y, sec.u.x), c = Math.cos(-ang), sn = Math.sin(-ang);
    const x0 = sec.o.x * c - sec.o.y * sn, y0 = sec.o.x * sn + sec.o.y * c;
    return { code: null, generated: true, section: true, wing: !!wing, open: n >= 2 && !!opts.open, outline, facade: [...new Set(facade)].sort(), rooms: rr, doors, entrance: hallI, frame: { ang, x0, y0 },
      balcony: sectionBalcony(sec, rr), pier: !!sec.reach, entryX: sec.wetEnd == null ? null : sec.wetEnd ? F : 0 };
  }

  // The balcony of a flat of a wing: the piece of the floor slab in front of it, between the partitions to the neighbours, by the
  // slab's wave on this floor (S.geom.slabReach); the door — from the living room, else from the largest bedroom at the facade. Its
  // area is a line of its own: not in the flat's area, not in the price. A penthouse has a terrace instead.
  function balconyPoly(sec, mould) {
    const n = Math.max(2, Math.ceil(sec.F / 0.5)), top = [];
    for (let i = 0; i <= n; i++) { const x = sec.F * i / n; top.push([x, -sec.reach(x, mould)]); }
    return [[sec.F, 0], [0, 0]].concat(top);
  }
  function sectionBalcony(sec, rr) {
    if (!sec.reach || sec.terrace) return null;
    const front = rr.map((r, i) => ({ i, key: r[0], w: Math.max(...r[1].map((p) => p[0])) - Math.min(...r[1].map((p) => p[0])), on: r[1].filter((p) => Math.abs(p[1]) < 1e-9).length >= 2 })).filter((r) => r.on && LIVING(r.key));
    if (!front.length) return null;
    const room = front.reduce((a, b) => ((b.key === 'living') - (a.key === 'living') || b.w - a.w) > 0 ? b : a);
    return { kind: 'balcony', room: room.i, coef: 0, poly: balconyPoly(sec) };
  }

  // The rules of a plan (PROMPT_FORMA_CHATGPT v2, решение владельца 24.12): walls square, every room a rectangle (the hall may be
  // a «Г»), the minimum sizes in the clear (RULE.clear), a living room not longer than 1 : 2.2, a window in every living room and
  // the kitchen. Returns { errors, rooms: [{ key, area, axis, clear, long, ratio, tub }] } — the sizes for the reports.
  function checkV2(lay, rooms) {
    const errs = [], out = [], n = rooms | 0, c = RULE.clear;
    const onOut = (p, q) => edges(lay.outline).some(([u, v]) => overlap(u, v, p, q));
    const half = (p, q) => (onOut(p, q) ? (lay.facade.some(([u, v]) => overlap(u, v, p, q)) ? THICK.outer / 2 : THICK.party / 2) : THICK.inner / 2);
    // half the wall on a side of a rectangle room (the thickest of its edges there)
    const sideHalf = (pts, b, side) => {
      const on = edges(pts).filter(([p, q]) => (side === 'x0' ? Math.abs(p.x - b.x) < 1e-6 && Math.abs(q.x - b.x) < 1e-6 : side === 'x1' ? Math.abs(p.x - b.x - b.w) < 1e-6 && Math.abs(q.x - b.x - b.w) < 1e-6
        : side === 'y0' ? Math.abs(p.y - b.y) < 1e-6 && Math.abs(q.y - b.y) < 1e-6 : Math.abs(p.y - b.y - b.h) < 1e-6 && Math.abs(q.y - b.y - b.h) < 1e-6));
      return on.length ? Math.max(...on.map(([p, q]) => half(p, q))) : THICK.inner / 2;
    };
    // the narrowest chord of a rectilinear polygon (a «Г» hall): across every strip between its vertices' lines
    const chords = (pts) => {
      const xs = [...new Set(pts.map((p) => +p.x.toFixed(6)))].sort((a, b) => a - b), ys = [...new Set(pts.map((p) => +p.y.toFixed(6)))].sort((a, b) => a - b);
      let m = Infinity;
      for (let i = 1; i < xs.length; i++) { const x = (xs[i - 1] + xs[i]) / 2; const hits = ys.slice(1).map((y, j) => [ys[j], y]).filter(([a, b]) => contains(pts, { x, y: (a + b) / 2 })); let run = 0; hits.forEach(([a, b], k) => { run += b - a; if (k === hits.length - 1 || Math.abs(hits[k + 1][0] - b) > 1e-6) { m = Math.min(m, run); run = 0; } }); }
      for (let i = 1; i < ys.length; i++) { const y = (ys[i - 1] + ys[i]) / 2; const hits = xs.slice(1).map((x, j) => [xs[j], x]).filter(([a, b]) => contains(pts, { x: (a + b) / 2, y })); let run = 0; hits.forEach(([a, b], k) => { run += b - a; if (k === hits.length - 1 || Math.abs(hits[k + 1][0] - b) > 1e-6) { m = Math.min(m, run); run = 0; } }); }
      return m;
    };
    lay.rooms.forEach((r) => {
      const pts = r.poly, square = pts.every((p, i) => { const q = pts[(i + 1) % pts.length]; return Math.abs(q.x - p.x) < 1e-6 || Math.abs(q.y - p.y) < 1e-6; });
      if (!square) errs.push('slanted:' + r.key);
      const rect = pts.length === 4 && square, b = bbox(pts);
      if (!rect && r.key !== 'hall') errs.push('notRect:' + r.key);
      let axis, clear, long = null, ratio = null, tub = null;
      if (rect) {
        const cx = b.w - sideHalf(pts, b, 'x0') - sideHalf(pts, b, 'x1'), cy = b.h - sideHalf(pts, b, 'y0') - sideHalf(pts, b, 'y1');
        axis = Math.min(b.w, b.h); clear = Math.min(cx, cy); long = Math.max(cx, cy); ratio = long / clear;
      } else { axis = chords(pts); clear = axis - THICK.inner; }
      const need = clearMin(r.key, n);
      if (r.key === 'bath' || r.key === 'bath2') {
        tub = clear >= c.tub[0] - 1e-6 && long >= c.tub[1] - 1e-6;
        if (!(clear >= c.shower[0] - 1e-6 && long >= c.shower[1] - 1e-6)) errs.push(`bath ${clear.toFixed(2)}×${long.toFixed(2)}<${c.shower[0]}×${c.shower[1]}`);
      } else if (r.key === 'wc') {
        if (!(clear >= c.wc[0] - 1e-6 && long >= c.wc[1] - 1e-6)) errs.push(`wc ${clear.toFixed(2)}×${long.toFixed(2)}`);
      } else if (need && clear < need - 1e-6) errs.push(`clear:${r.key} ${clear.toFixed(2)}<${need}`);
      // the hall at the entrance: 1.4 across, from the door of the flat
      if (r.key === 'hall') {
        const ent = lay.doors.find((d) => d.entrance);
        if (ent) { const mx = (ent.a.x + ent.b.x) / 2, my = (ent.a.y + ent.b.y) / 2, vert = Math.abs(ent.a.y - ent.b.y) < 1e-6; let d = 0; for (let t = 0.05; t < 6; t += 0.05) { const q = vert ? { x: mx, y: my + (my > b.y + b.h / 2 ? -t : t) } : { x: mx + (mx > b.x + b.w / 2 ? -t : t), y: my }; if (!contains(pts, q)) break; d = t; } if (d - THICK.party / 2 - THICK.inner / 2 < c.hall - 0.05 - 1e-6) errs.push(`hallEntrance ${(d - THICK.party / 2 - THICK.inner / 2).toFixed(2)}<${c.hall}`); }
      }
      if ((LIVING(r.key) || (lay.wing && /^(kitchen|dining|study)$/.test(r.key))) && ratio && ratio > RULE.ratio + 1e-6) errs.push(`ratio:${r.key} ${ratio.toFixed(2)}`);
      if ((LIVING(r.key) || r.key === 'kitchen') && !lay.windows.some((w) => w.room === r.i)) errs.push('window:' + r.key);
      out.push({ key: r.key, area: +r.area.toFixed(2), axis: +axis.toFixed(2), clear: +clear.toFixed(2), long: long && +long.toFixed(2), ratio: ratio && +ratio.toFixed(2), tub });
    });
    if (lay.unplaced) errs.push('door');
    lay.doors.forEach((d) => { if (!d.open && !d.entrance && Math.hypot(d.b.x - d.a.x, d.b.y - d.a.y) < 0.7 - 1e-6) errs.push('doorWidth'); });
    if (n > 0 && !lay.rooms.some((r) => r.key === 'kitchen')) errs.push('kitchen');
    return { errors: errs, rooms: out };
  }

  function generate(unit, rooms, opts) {
    opts = opts || {};
    if (unit && unit.section) {
      const list = variants(unit, rooms, opts);
      return list[Math.max(1, Math.min(list.length, opts.layout | 0 || 1)) - 1];
    }
    if (opts.mirror === undefined || opts.pick) {
      const list = variants(unit, rooms, opts);
      if (!list.length) return null;
      return list[Math.max(1, Math.min(list.length, opts.layout | 0 || 1)) - 1];
    }
    const D = unit.depth || (S.geom && S.geom.DEPTH.residential) || 6;
    if (!unit.stations || unit.stations.length < 2) return null;
    const st = refine(unit.stations), L = st[st.length - 1].s;
    if (!(L > 0)) return null;
    const prog = program(rooms, L, unit.area, D, opts.variant, opts.store, opts.plain);
    const wet = Math.min(prog.wet, D * 0.45), hall = Math.min(GEN.hall, wet);
    const rows = [0, D - wet, D - hall, D].filter((v, i, a) => i === 0 || v - a[i - 1] > 1e-6);
    // Row index of each logical row (a studio has no middle row: its hall is as deep as the bath).
    const rowOf = rows.length === 4 ? [0, 1, 2] : [0, 1, 1];
    // The point of the plan for (s, d).
    function at(s, d) {
      let q = 1; while (q < st.length - 1 && st[q].s < s - 1e-9) q++;
      const a = st[q - 1], b = st[q], u = b.s - a.s < 1e-9 ? 0 : (s - a.s) / (b.s - a.s);
      const o = { x: a.o.x + (b.o.x - a.o.x) * u, y: a.o.y + (b.o.y - a.o.y) * u }, i = { x: a.i.x + (b.i.x - a.i.x) * u, y: a.i.y + (b.i.y - a.i.y) * u };
      const f = d / D;
      return { x: o.x + (i.x - o.x) * f, y: o.y + (i.y - o.y) * f };
    }
    // Length of the line at depth d between s0 and s1 (it bends at the stations).
    function lineLen(s0, s1, d) {
      const lo = Math.min(s0, s1), hi = Math.max(s0, s1);
      const ss = [lo].concat(st.map((x) => x.s).filter((x) => x > lo + 1e-9 && x < hi - 1e-9), [hi]);
      let len = 0; for (let q = 1; q < ss.length; q++) { const p = at(ss[q - 1], d), r = at(ss[q], d); len += Math.hypot(r.x - p.x, r.y - p.y); }
      return len;
    }
    // From s0 towards dir (+1 / −1): the nearest s where the column is w wide on the facade and on the corridor line.
    // loose — a room the whole depth by its facade (the dining room of a big flat): only its facade is w wide, a corner may
    // narrow its corridor side.
    function advance(s0, w, dir, loose) {
      const lim = dir > 0 ? L : 0, wide = (a, b) => (loose ? lineLen(a, b, 0) : Math.min(lineLen(a, b, 0), lineLen(a, b, D)));
      let lo = s0, hi = lim;
      if (wide(s0, lim) < w) return null;
      for (let it = 0; it < 50; it++) { const mid = (lo + hi) / 2; if (wide(s0, mid) < w) lo = mid; else hi = mid; }
      return hi;
    }
    // Area of the cell [s0, s1] × [d0, d1] on the plan.
    function cellArea(s0, s1, d0, d1) {
      const lo = Math.min(s0, s1), hi = Math.max(s0, s1), poly = densify([[lo, d0], [hi, d0], [hi, d1], [lo, d1]], st).map(([x, y]) => at(x, y));
      return area(poly);
    }
    // A column from s0 towards dir: at least w wide (advance) and, for the wet column, as wide as its kitchen's area needs.
    function place(s0, c, dir) {
      const x = advance(s0, c.w, dir, c.loose);
      if (x == null || !c.front) return x;
      const lim = dir > 0 ? L : 0, Df = rows[1];
      if (cellArea(s0, x, 0, Df) >= c.front) return x;
      if (cellArea(s0, lim, 0, Df) < c.front) return null;
      let lo = x, hi = lim;
      for (let it = 0; it < 50; it++) { const mid = (lo + hi) / 2; if (cellArea(s0, mid, 0, Df) < c.front) lo = mid; else hi = mid; }
      return hi;
    }
    // Columns: the fixed ones from the unit's ends inwards, the 'rest' column between them; mirrored for the other side.
    let cols = prog.cols.map((c) => ({ w: c[0], cells: c[1], front: c[2] || 0, loose: c[1][0] === 'dining' }));
    if (opts.mirror) cols.reverse();
    const ri = cols.findIndex((c) => c.w === 'rest');
    const xs = new Array(cols.length + 1); xs[0] = 0; xs[cols.length] = L;
    let ok = true;
    for (let q = 0; q < ri && ok; q++) { const x = place(xs[q], cols[q], 1); if (x == null) ok = false; else xs[q + 1] = x; }
    for (let q = cols.length - 1; q > ri && ok; q--) { const x = place(xs[q + 1], cols[q], -1); if (x == null) ok = false; else xs[q] = x; }
    const restMin = prog.restMin || 2.6;
    if (ok && xs[ri + 1] - xs[ri] < restMin) ok = false;
    // a big flat split that does not fit is no plan (the picker takes the narrower dining room or none)
    if (!ok && prog.big) return null;
    if (!ok) {
      // A unit too short for its program: the widths shrink in proportion (the checks will say what does not fit).
      const fixedSum = cols.reduce((t, c) => t + (c.w === 'rest' ? 0 : c.w), 0), k = Math.min(1, (L - restMin) / fixedSum);
      for (let q = 0; q < cols.length; q++) xs[q + 1] = xs[q] + (cols[q].w === 'rest' ? Math.max(restMin, L - fixedSum * k) : cols[q].w * k);
      const sc = L / xs[cols.length]; for (let q = 0; q <= cols.length; q++) xs[q] *= sc;
    }
    // Cells → rooms (union of cells as a rectilinear polygon in (s, d), then mapped; edges along s pass the stations).
    const keys = [];
    cols.forEach((c) => c.cells.forEach((key) => { if (!keys.includes(key)) keys.push(key); }));
    const rooms0 = keys.map((key) => {
      const segs = [];
      cols.forEach((c, ci) => [0, 1, 2].forEach((r) => {
        if (c.cells[r] !== key) return;
        const r0 = rowOf[r], s0 = xs[ci], s1 = xs[ci + 1];
        // Rows 1 and 2 of a studio are one row: only once.
        if (r === 2 && rowOf[2] === rowOf[1] && c.cells[1] === key) return;
        const d0 = rows[r0], d1 = rows[r0 + 1];
        // Clockwise in (s, d) (s right, d down): the cell's edges, split at the grid lines.
        const pts = [[s0, d0], [s1, d0], [s1, d1], [s0, d1]];
        for (let e = 0; e < 4; e++) splitEdge(pts[e], pts[(e + 1) % 4], xs, rows).forEach((sg) => segs.push(sg));
      }));
      return { key, poly: tracePoly(segs).map(([s, d]) => [s, d]) };
    }).filter((r) => r.poly.length >= 3);
    // Map to the plan, passing the stations along the s-edges.
    const mapped = rooms0.map((r) => ({ key: r.key, poly: densify(r.poly, st).map(([s, d]) => at(s, d)) }));
    // Local frame: the longest facade piece along +x, the facade on top (the rooms to +y).
    const longest = unit.facade.reduce((b, f) => { const l = Math.hypot(f.b.x - f.a.x, f.b.y - f.a.y); return l > b.l ? { l, f } : b; }, { l: -1, f: unit.facade[0] }).f;
    const ang = Math.atan2(longest.b.y - longest.a.y, longest.b.x - longest.a.x), ca = Math.cos(-ang), sa = Math.sin(-ang);
    const rot = (p) => ({ x: p.x * ca - p.y * sa, y: p.x * sa + p.y * ca });
    const outlineW = unit.poly.map(rot), all = outlineW.concat(mapped.flatMap((r) => r.poly.map(rot)));
    const x0 = Math.min(...all.map((p) => p.x)), y0 = Math.min(...all.map((p) => p.y));
    const loc = (p) => { const q = rot(p); return [q.x - x0, q.y - y0]; };
    const outline = unit.poly.map(loc), facadeSegs = unit.facade.map((f) => [loc(f.a), loc(f.b)]);
    const facade = outline.map((p, i) => i).filter((i) => {
      const a = P(outline[i]), b = P(outline[(i + 1) % outline.length]);
      return facadeSegs.some(([u, v]) => overlap(P(u), P(v), a, b));
    });
    const rr = mapped.map((r) => [r.key, r.poly.map(loc)]);
    const idx = (k) => rr.findIndex((r) => r[0] === k);
    const doors = [];
    const hallI = idx('hall');
    rr.forEach((r, i) => {
      if (i === hallI) return;
      if (r[0] === 'kitchen' && (rooms | 0) === 0) { doors.push([i, idx('living'), 'open']); return; }
      if (r[0] === 'dressing' || r[0] === 'bath2') { doors.push([idx(prog.last), i, 0.8]); return; }
      const v = prog.via && prog.via.find((x) => x[0] === r[0]);
      if (v) { doors.push([idx(v[1]), i, v[2]]); return; }
      // A kitchen-living (or kitchen-dining) room: the kitchen opens to the room next to it, without a door.
      if (r[0] === 'kitchen' && prog.open) { doors.push([hallI, i, GEN.door]); doors.push([i, idx(prog.open), 'open']); return; }
      doors.push([hallI, i, r[0] === 'bath' || r[0] === 'wc' ? 0.8 : GEN.door]);
    });
    let balcony = null;
    if (opts.terrace) {
      // The terrace along the facade of the living room (not in the area): 2.5 m out of the facade, the room's width.
      const lv = rr[idx('living')] || rr[0];
      const top = lv[1].filter((p) => p[1] < 0.05);
      if (top.length >= 2) { const xa = Math.min(...top.map((p) => p[0])), xb = Math.max(...top.map((p) => p[0])); balcony = { kind: 'terrace', room: idx('living'), poly: rect(xa, -2.5, xb - xa, 2.5) }; }
    }
    // frame: the plan's own axes in the block's outline — a point of the plan (x, y) is rot⁻¹(x + x0, y + y0) of the block
    // (the 3D tour stands the apartment exactly where it is in its block: js/rich-site.js)
    return { code: opts.code || null, generated: true, outline, facade, rooms: rr, doors, entrance: hallI, balcony, frame: { ang, x0, y0 }, store: !!prog.store, bigOff: !!prog.bigOff, big: !!prog.big };
  }

  // The unit's stations refined: between two stations the facade piece AB and the corridor piece ab are parallel; the feet
  // of the perpendiculars split them into a rectangle (no skew: a room there has right angles) and wedges at the corners — a
  // convex corner keeps the corridor point and sweeps the facade, a concave one keeps the facade point and sweeps the corridor.
  // s is measured along the middle line, so a wedge of either kind has its own length in s and no area is lost.
  function refine(st0) {
    const out = [{ o: st0[0].o, i: st0[0].i }];
    const dot = (p, q) => p.x * q.x + p.y * q.y, sub = (p, q) => ({ x: p.x - q.x, y: p.y - q.y }), add = (p, u, t) => ({ x: p.x + u.x * t, y: p.y + u.y * t });
    for (let q = 1; q < st0.length; q++) {
      const A = st0[q - 1].o, B = st0[q].o, a = st0[q - 1].i, b = st0[q].i;
      const LA = Math.hypot(B.x - A.x, B.y - A.y), La = Math.hypot(b.x - a.x, b.y - a.y);
      if (LA > 1e-6 && La > 1e-6) {
        const u = { x: (B.x - A.x) / LA, y: (B.y - A.y) / LA }, v = { x: (b.x - a.x) / La, y: (b.y - a.y) / La };
        const ta = dot(sub(a, A), u), tb = dot(sub(b, A), u);
        if (ta > 1e-6 && ta < LA - 1e-6) out.push({ o: add(A, u, ta), i: a });
        else if (ta < -1e-6) { const tA = dot(sub(A, a), v); if (tA > 1e-6 && tA < La - 1e-6) out.push({ o: A, i: add(a, v, tA) }); }
        if (tb < LA - 1e-6 && tb > Math.max(ta, 0) + 1e-6) out.push({ o: add(A, u, tb), i: b });
        else if (tb > LA + 1e-6) { const tB = dot(sub(B, a), v); if (tB > 1e-6 && tB < La - 1e-6) out.push({ o: B, i: add(a, v, tB) }); }
      }
      out.push({ o: B, i: b });
    }
    let len = 0;
    out.forEach((p, q) => { if (q) len += (Math.hypot(p.o.x - out[q - 1].o.x, p.o.y - out[q - 1].o.y) + Math.hypot(p.i.x - out[q - 1].i.x, p.i.y - out[q - 1].i.y)) / 2; p.s = len; });
    return out.filter((p, q) => q === 0 || p.s - out[q - 1].s > 1e-7);
  }

  // A cell's edge split at the grid lines it passes (so equal pieces of two cells cancel out).
  function splitEdge(a, b, xs, rows) {
    const out = [];
    if (Math.abs(a[1] - b[1]) < 1e-9) {
      const cuts = xs.filter((x) => x > Math.min(a[0], b[0]) + 1e-9 && x < Math.max(a[0], b[0]) - 1e-9);
      const pts = [a[0]].concat(a[0] < b[0] ? cuts : cuts.slice().reverse(), [b[0]]);
      for (let q = 1; q < pts.length; q++) out.push([[pts[q - 1], a[1]], [pts[q], a[1]]]);
    } else {
      const cuts = rows.filter((y) => y > Math.min(a[1], b[1]) + 1e-9 && y < Math.max(a[1], b[1]) - 1e-9);
      const pts = [a[1]].concat(a[1] < b[1] ? cuts : cuts.slice().reverse(), [b[1]]);
      for (let q = 1; q < pts.length; q++) out.push([[a[0], pts[q - 1]], [a[0], pts[q]]]);
    }
    return out;
  }
  // The outline of a union of cells: the edges that no other cell shares, chained into a ring; straight runs merged.
  function tracePoly(segs) {
    const key = (p) => p[0].toFixed(6) + ',' + p[1].toFixed(6);
    const count = {};
    segs.forEach(([a, b]) => { const k = key(a) + '>' + key(b), rk = key(b) + '>' + key(a); if (count[rk]) count[rk]--; else count[k] = (count[k] || 0) + 1; });
    const edges = segs.filter(([a, b]) => { const k = key(a) + '>' + key(b); if (count[k] > 0) { count[k]--; return true; } return false; });
    if (!edges.length) return [];
    const next = {}; edges.forEach(([a, b]) => { next[key(a)] = b; });
    const ring = [edges[0][0]]; let cur = edges[0][1], guard = 0;
    while (key(cur) !== key(ring[0]) && guard++ < 1000) { ring.push(cur); cur = next[key(cur)]; if (!cur) break; }
    // Drop the points in the middle of a straight run.
    return ring.filter((p, q) => { const a = ring[(q - 1 + ring.length) % ring.length], b = ring[(q + 1) % ring.length]; return Math.abs((p[0] - a[0]) * (b[1] - p[1]) - (p[1] - a[1]) * (b[0] - p[0])) > 1e-9; });
  }
  // The stations strictly inside an s-edge become vertices (the edge bends where the facade bends).
  function densify(poly, st) {
    const out = [];
    poly.forEach((p, q) => {
      const b = poly[(q + 1) % poly.length];
      out.push(p);
      if (Math.abs(p[1] - b[1]) < 1e-9 && Math.abs(p[0] - b[0]) > 1e-9) {
        const mids = st.map((x) => x.s).filter((s) => s > Math.min(p[0], b[0]) + 1e-6 && s < Math.max(p[0], b[0]) - 1e-6);
        (p[0] < b[0] ? mids : mids.reverse()).forEach((s) => out.push([s, p[1]]));
      }
    });
    return out;
  }

  function hull(pts) {
    const p = pts.map((q) => ({ x: q.x, y: q.y })).sort((a, b) => a.x - b.x || a.y - b.y), cr = (o, a, b) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
    const lo = [], up = [];
    p.forEach((q) => { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); });
    p.slice().reverse().forEach((q) => { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); });
    return lo.slice(0, -1).concat(up.slice(0, -1));
  }
  function width(poly) {
    const h = hull(poly); let best = Infinity;
    h.forEach((a, i) => { const b = h[(i + 1) % h.length], L = Math.hypot(b.x - a.x, b.y - a.y); if (L < 1e-6) return; const nx = -(b.y - a.y) / L, ny = (b.x - a.x) / L;
      const ds = h.map((q) => (q.x - a.x) * nx + (q.y - a.y) * ny); best = Math.min(best, Math.max(...ds) - Math.min(...ds)); });
    return best;
  }

  // The checks of a generated (or any) layout: [] — fine. lay — the result of layout(); rooms — the API's rooms.
  function check(lay, rooms) {
    // a corridor section (PROMPT_FORMA_CHATGPT v2): its own rules
    if (lay.section) return checkV2(lay, rooms).errors;
    const errs = [];
    const area = lay.area, sum = lay.rooms.reduce((s, r) => s + r.area, 0);
    if (Math.abs(sum - area) / area > 0.01) errs.push('area');
    const hall = lay.rooms.find((r) => r.key === 'hall');
    if (!hall) errs.push('hall');
    else {
      if (hall.area > area * 0.1 + 1e-6) errs.push('hallShare');
      if (width(hall.poly) < 1.4 - 0.02) errs.push('hallWidth');
    }
    lay.rooms.forEach((r) => {
      if (INNER[r.key]) return;
      if (r.key !== 'kitchen' && !lay.windows.some((w) => w.room === r.i)) errs.push('window:' + r.key);
      if (/^bedroom/.test(r.key)) { if (r.area < 9 - 1e-6) errs.push('bedroomArea:' + r.key); if (width(r.poly) < 2.6 - 0.05) errs.push('bedroomWidth:' + r.key); }
      // A flat from 150 m² (a penthouse) may have a kitchen-dining room up to 20 m².
      if (r.key === 'kitchen' && (rooms | 0) > 0 && (r.area < 8 - 1e-6 || r.area > (area >= 150 ? 20 : 14) + 1e-6)) errs.push('kitchenArea');
    });
    if (lay.unplaced) errs.push('door');
    lay.doors.forEach((d) => {
      const ks = d.rooms.map((i) => (i >= 0 && lay.rooms[i] ? lay.rooms[i].key : 'out'));
      if (ks.includes('bath') && ks.includes('kitchen')) errs.push('bathToKitchen');
      if (!d.open && Math.hypot(d.b.x - d.a.x, d.b.y - d.a.y) < 0.8 - 1e-6) errs.push('doorWidth');
    });
    return errs;
  }

  // The layout of an apartment of a block: its unit on its floor (S.geom.floor with the floor's areas in slot order) and the
  // generated plan inside it. block: { footprint, setbacks, floors }, n — the floor, areas — the floor's apartments' areas by
  // slot, slot — the apartment's position, rooms — its rooms; penthouse — a terrace along the living room.
  function forUnit(block, n, areas, slot, rooms, o) {
    if (!S.geom || !block || !block.footprint || !areas || !areas.length || slot == null || slot < 0 || slot >= areas.length) return null;
    const plan = S.geom.band(S.geom.footprintOf(block, n), S.geom.depthOf(block, n), areas.map((a) => a || 1), S.geom.wingsOf(block, n));
    const unit = plan.units[slot];
    if (!unit) return null;
    o = o || {};
    const list = variants(unit, rooms, Object.assign({ mirror: slot % 2 === 1, prefer: Math.floor(slot / 2) }, o));
    if (!list.length) return null;
    const g = list[layoutOf(o.layoutCode, n, slot, list.length) - 1];
    g.look = lookOf(unit.section && unit.section.seat != null ? unit.section.seat : slot, g.layout);
    return g;
  }

  // ---------- the merge of apartments (PROMPT_PLANHO_GUNOGUN, PR Б) ----------
  // The plan of 2–3 neighbours on a floor: the plans of the apartments side by side in the frame of the first one (the same
  // rooms, the same risers: the kitchens and baths stay where they are). The party wall gets an opening (0.9 m) between the
  // rooms that share it, halls first; the entrances but the first are closed; the extra kitchen becomes a dining room, the
  // extra bath a second bath, the extra living room a second one, the bedrooms are counted on. The server builds the same
  // (PlanGenerator.Merge, the golden of merges in plans-golden.json). list: [{ unit, gen }] in the order of the merge.
  // A two-level apartment (kind 'Vertical'): its levels are the plans of the two apartments, the upper one without its
  // entrance and with its kitchen as a dining room; the stair (1.0 × 2.8 m) stands at (stair.x, stair.y) on both levels.
  const STAIR = { w: 1.0, h: 2.8 };
  function renameFor(k, n, counts) {
    if (k === 'kitchen' && counts.kitchen) return 'dining';
    if (k === 'bath' && counts.bath) return 'bath2';
    if (k === 'living' && counts.living) return 'living2';
    if (/^bedroom/.test(k)) { const c = (counts.bedroom || 0) + 1; counts.bedroom = c; return c === 1 ? 'bedroom' : 'bedroom' + c; }
    return k;
  }
  function mergePlans(list, kind, stair) {
    if (!list || list.length < 2 || list.some((x) => !x.gen || !x.unit || !x.unit.section)) return null;
    if (kind === 'Vertical') {
      const lower = list[0].gen, upper = list[1].gen;
      const up = Object.assign({}, upper, { rooms: upper.rooms.map((r) => [r[0] === 'kitchen' ? 'dining' : r[0] === 'bath' ? 'bath2' : r[0], r[1]]), entrance: -1, upper: true });
      const st = stair ? [[stair.x, stair.y], [stair.x + STAIR.w, stair.y], [stair.x + STAIR.w, stair.y + STAIR.h], [stair.x, stair.y + STAIR.h]] : null;
      return { kind: 'Vertical', levels: [Object.assign({}, lower, { stair: st }), Object.assign(up, { stair: st })] };
    }
    const a = list[0].unit.section;
    const toA = (sec) => (q) => { const bx = sec.o.x + sec.u.x * q[0] + sec.n.x * q[1], by = sec.o.y + sec.u.y * q[0] + sec.n.y * q[1], dx = bx - a.o.x, dy = by - a.o.y; return [dx * a.u.x + dy * a.u.y, dx * a.n.x + dy * a.n.y]; };
    const rooms = [], doors = [], counts = {};
    let entrance = -1;
    list.forEach((x, k) => {
      const base = rooms.length, map = toA(x.unit.section);
      x.gen.rooms.forEach((r) => { const key = k === 0 ? r[0] : renameFor(r[0], k, counts); if (k === 0 && /^bedroom/.test(r[0])) counts.bedroom = (counts.bedroom || 0) + 1; rooms.push([key, r[1].map(map)]); });
      if (k === 0) ['kitchen', 'bath', 'living'].forEach((q) => { if (x.gen.rooms.some((r) => r[0] === q)) counts[q] = 1; });
      x.gen.doors.forEach((d) => doors.push([d[0] + base, d[1] + base, d[2]]));
      if (k === 0) entrance = x.gen.entrance;
    });
    // the frame: from the least x (a neighbour may stand before the first one), the rooms rounded to the millimetre
    const x0 = Math.min(...rooms.flatMap((r) => r[1].map((q) => q[0])));
    rooms.forEach((r) => { r[1] = r[1].map((q) => [Math.round((q[0] - x0) * 1000) / 1000, Math.round(q[1] * 1000) / 1000]); });
    const F = Math.max(...rooms.flatMap((r) => r[1].map((q) => q[0]))), D = Math.max(...rooms.flatMap((r) => r[1].map((q) => q[1])));
    // the openings in the party walls: between consecutive apartments, the pair of rooms sharing the most wall (halls first)
    let start = 0;
    for (let k = 1; k < list.length; k++) {
      const n0 = list[k - 1].gen.rooms.length, from = start, mid = start + n0, to = mid + list[k].gen.rooms.length;
      let best = null;
      for (let i = from; i < mid; i++) for (let j = mid; j < to; j++) {
        const len = sharedLen(rooms[i][1], rooms[j][1]);
        if (len < 0.9) continue;
        const wet = /^(bath|bath2|kitchen|dining|wc)$/;
        const score = (rooms[i][0] === 'hall' ? 4 : 0) + (rooms[j][0] === 'hall' ? 4 : 0) - (wet.test(rooms[i][0]) || wet.test(rooms[j][0]) ? 10 : 0) + Math.min(len, 3) / 10;
        if (!best || score > best.score) best = { i, j, score };
      }
      if (best) doors.push([best.i, best.j, GEN.door]);
      start = mid;
    }
    const secs = list.map((x) => x.unit.section), facade = [0].concat(secs.some((q) => q.endEnd) ? [1] : [], secs.some((q) => q.endStart) ? [3] : []);
    return { code: null, generated: true, section: true, merged: true, outline: [[0, 0], [F, 0], [F, D], [0, D]], facade, rooms, doors, entrance, frame: list[0].gen.frame,
      balcony: mergedBalcony(list, rooms, x0, toA), pier: list.some((x) => x.gen.pier), entryX: a.wetEnd == null ? null : a.wetEnd ? F : 0 };
  }
  // the balconies of merged flats — one: the partitions between them go with the walls
  function mergedBalcony(list, rooms, x0, toA) {
    if (list.some((x) => !x.gen.balcony)) return null;
    const parts = list.map((x) => { const map = toA(x.unit.section); return x.gen.balcony.poly.slice(2).map((p) => { const q = map(p); return [Math.round((q[0] - x0) * 1000) / 1000, q[1]]; }); }).sort((p, q) => p[0][0] - q[0][0]);
    const top = parts.flat(); return { kind: 'balcony', room: list[0].gen.balcony.room, coef: 0, poly: [[top[top.length - 1][0], 0], [top[0][0], 0]].concat(top) };
  }
  // the common length of two rectangles' sides that lie on one line (the wall between them)
  function sharedLen(p, q) {
    let t = 0;
    for (let i = 0; i < p.length; i++) {
      const a = p[i], b = p[(i + 1) % p.length];
      for (let j = 0; j < q.length; j++) {
        const c = q[j], d = q[(j + 1) % q.length];
        if (Math.abs(a[0] - b[0]) < 1e-6 && Math.abs(c[0] - d[0]) < 1e-6 && Math.abs(a[0] - c[0]) < 0.05) t += Math.max(0, Math.min(Math.max(a[1], b[1]), Math.max(c[1], d[1])) - Math.max(Math.min(a[1], b[1]), Math.min(c[1], d[1])));
        else if (Math.abs(a[1] - b[1]) < 1e-6 && Math.abs(c[1] - d[1]) < 1e-6 && Math.abs(a[1] - c[1]) < 0.05) t += Math.max(0, Math.min(Math.max(a[0], b[0]), Math.max(c[0], d[0])) - Math.max(Math.min(a[0], b[0]), Math.min(c[0], d[0])));
      }
    }
    return t;
  }
  // The common wall of two apartments of a floor, m (as MergeMath.SharedWall): neighbours share at least 2 m.
  const MIN_SHARED_WALL = 2;
  function sharedWall(a, b) {
    let total = 0;
    for (let i = 0; i < a.length; i++) {
      const p1 = a[i], p2 = a[(i + 1) % a.length], dx = p2.x - p1.x, dy = p2.y - p1.y, len = Math.hypot(dx, dy);
      if (len < 1e-9) continue;
      const ux = dx / len, uy = dy / len, off = (q) => Math.abs((q.x - p1.x) * uy - (q.y - p1.y) * ux), T = (q) => (q.x - p1.x) * ux + (q.y - p1.y) * uy;
      for (let j = 0; j < b.length; j++) {
        const q1 = b[j], q2 = b[(j + 1) % b.length];
        if (off(q1) > 0.05 || off(q2) > 0.05) continue;
        const t1 = T(q1), t2 = T(q2);
        total += Math.max(0, Math.min(len, Math.max(t1, t2)) - Math.max(0, Math.min(t1, t2)));
      }
    }
    return total;
  }
  // The merge of apartments of a block floor by their slots (as forUnit): null — not neighbours or no plans.
  function forMerge(block, n, areas, slots, roomsOf, o, kind, stair) {
    o = o || {};
    if (kind === 'Vertical') {
      const g = slots.map((sl, k) => { const fl = n + k, ar = (o.areasOf ? o.areasOf(fl) : areas); return { unit: (S.geom.band(S.geom.footprintOf(block, fl), S.geom.depthOf(block, fl), ar.map((v) => v || 1), S.geom.wingsOf(block, fl)).units || [])[sl], gen: forUnit(block, fl, ar, sl, roomsOf[k], Object.assign({}, o, { layoutCode: (o.codes || [])[k] })) }; });
      return mergePlans(g, kind, stair);
    }
    const plan = S.geom.band(S.geom.footprintOf(block, n), S.geom.depthOf(block, n), areas.map((v) => v || 1), S.geom.wingsOf(block, n));
    return mergePlans(slots.map((sl, k) => ({ unit: plan.units[sl], gen: forUnit(block, n, areas, sl, roomsOf[k], Object.assign({}, o, { layoutCode: (o.codes || [])[k] })) })), kind, stair);
  }

  S.plans = {
    layout, walls, shafts, validate, check, checkV2, RULE, clearMin, generate, sectionPlan, variants, mergePlans, forMerge, STAIR, sharedWall, MIN_SHARED_WALL, forUnit, layoutOf, groupOf, lookOf, STYLES, WINDOW_H, GROUP, wetSig, area: (poly) => area(poly.map(P)), THICK, COEF, innerRect,
    types: [0, 1, 2, 3], corners: Object.keys(CORNER),
    nominalArea: (type) => Math.round(layout(type, 0).roomsArea * 10) / 10,
    // Real layouts from the API: [{ code, layout }]; a layout with a real code is drawn without «концепт».
    setReal(list) { Object.keys(REAL).forEach((k) => delete REAL[k]); (list || []).forEach((x) => { if (x && x.code && x.layout && !validate(x.layout).length) REAL[x.code] = x.layout; }); },
    isReal: (code) => !!(code && REAL[code]),
  };
})();
