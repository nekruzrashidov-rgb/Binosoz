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

  const INNER = { hall: 1, bath: 1, bath2: 1, wc: 1, dressing: 1 };
  const WET = { bath: 1, bath2: 1, wc: 1, kitchen: 1 };
  const P = (p) => ({ x: +p[0], y: +p[1] });
  function area(poly) { let s = 0; for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length]; s += a.x * b.y - b.x * a.y; } return Math.abs(s) / 2; }
  function bbox(poly) { const xs = poly.map((p) => p.x), ys = poly.map((p) => p.y); return { x: Math.min(...xs), y: Math.min(...ys), w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys) }; }
  const contains = (poly, p) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const a = poly[i], b = poly[j]; if ((a.y > p.y) !== (b.y > p.y) && p.x < (b.x - a.x) * (p.y - a.y) / (b.y - a.y) + a.x) c = !c; } return c; };
  // The point to write a room's name: the middle of its bounding box when inside, otherwise the inside point nearest it.
  function labelPoint(poly) {
    const b = bbox(poly), c = { x: b.x + b.w / 2, y: b.y + b.h / 2 };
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
    const bal0 = src.balcony ? Object.assign({}, src.balcony, { poly: src.balcony.poly.map(P) }) : null;
    const nominal = rooms0.reduce((s, r) => s + area(r.poly), 0) + (bal0 ? area(bal0.poly) * (COEF[bal0.kind] || 0) : 0);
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
      const L = best.L, width = wd === 'open' ? L : Math.min(wd, L - 0.3), m = { x: (best.o.a.x + best.o.b.x) / 2, y: (best.o.a.y + best.o.b.y) / 2 };
      const ux = (best.o.b.x - best.o.a.x) / L, uy = (best.o.b.y - best.o.a.y) / L;
      doors.push(seg({ rooms: [i, j], a: { x: m.x - ux * width / 2, y: m.y - uy * width / 2 }, b: { x: m.x + ux * width / 2, y: m.y + uy * width / 2 }, open: wd === 'open' }));
    });
    const ent = rooms[src.entrance] || rooms[0];
    let eb = null;
    edges(ent.poly).forEach(([p, q]) => {
      if (onFacade(p, q)) return;
      const onOutline = edges(outline).some(([u, v]) => overlap(u, v, p, q));
      const L = Math.hypot(q.x - p.x, q.y - p.y);
      // The corridor side: deeper in the house (the largest y) wins among the outline edges.
      const score = (onOutline ? 1000 : 0) + (p.y + q.y) / 2 * 10 + L;
      if (!eb || score > eb.score) eb = { p, q, L, score };
    });
    if (eb) { const m = { x: (eb.p.x + eb.q.x) / 2, y: (eb.p.y + eb.q.y) / 2 }, ux = (eb.q.x - eb.p.x) / eb.L, uy = (eb.q.y - eb.p.y) / eb.L; doors.push(seg({ rooms: [src.entrance, -1], a: { x: m.x - ux * 0.45, y: m.y - uy * 0.45 }, b: { x: m.x + ux * 0.45, y: m.y + uy * 0.45 }, entrance: true })); }
    // Windows: on every room edge that lies on a facade edge (not the inner rooms), about half of it (1–1.8 m) per 3 m;
    // the room with the balcony gets a glazed door to it.
    const windows = [];
    rooms.forEach((r) => {
      if (INNER[r.key]) return;
      edges(r.poly).forEach(([p, q]) => {
        facadeEdges.forEach(([u, v]) => {
          const o = overlap(u, v, p, q); if (!o) return;
          const L = Math.hypot(o.b.x - o.a.x, o.b.y - o.a.y), ux = (o.b.x - o.a.x) / L, uy = (o.b.y - o.a.y) / L;
          const n = Math.max(1, Math.floor(L / 3.2)), ww = Math.max(0.8, Math.min(1.8, L / n * 0.55));
          for (let s = 0; s < n; s++) {
            const c = (s + 0.5) * L / n;
            const door = balcony && balcony.room === r.i && s === 0 && touches(balcony.poly, o);
            windows.push(seg({ room: r.i, a: { x: o.a.x + ux * (c - ww / 2), y: o.a.y + uy * (c - ww / 2) }, b: { x: o.a.x + ux * (c + ww / 2), y: o.a.y + uy * (c + ww / 2) }, door }));
          }
        });
      });
    });
    const roomsArea = rooms.reduce((s, r) => s + r.area, 0) + (balcony ? balcony.area * (COEF[balcony.kind] || 0) : 0);
    const exact = !(area0 > 0) || Math.abs(roomsArea - area0) / area0 <= 0.03;
    const bb = bbox(outline.concat(balcony ? balcony.poly : []));
    const lay = { unplaced, generated: !!own, type: Math.max(0, Math.min(4, type | 0)), code: code && (REAL[code] || CORNER[code]) ? code : null, real: !!real, outline, facade: facadeEdges, rooms, doors, windows, balcony,
      area: area0 > 0 ? area0 : roomsArea, roomsArea, exact, scale: k, x0: bb.x, y0: bb.y, w: bbox(outline).w, d: bbox(outline).h,
      look: own && own.look ? own.look : null, layoutN: own && own.layout ? own.layout : null, layouts: own && own.layouts ? own.layouts : null };
    // Compatibility with the rectangular callers: the facade is y = 0 for the typical ones.
    return lay;
  }
  function seg(o) {
    const dx = o.b.x - o.a.x, dy = o.b.y - o.a.y;
    // Axis-aligned segments also carry the old fields (axis, at, from, to).
    if (Math.abs(dy) < E) Object.assign(o, { axis: 'x', at: o.a.y, from: Math.min(o.a.x, o.b.x), to: Math.max(o.a.x, o.b.x) });
    else if (Math.abs(dx) < E) Object.assign(o, { axis: 'y', at: o.a.x, from: Math.min(o.a.y, o.b.y), to: Math.max(o.a.y, o.b.y) });
    return o;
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
  const GEN = { hall: 1.4, wet: 2.4, studioWet: 1.8, kitchenOverHall: 1.3, bedroom: 3.0, dressing: 1.3, door: 0.9 };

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
  const wetSig = (g) => g.rooms.filter((r) => r[0] === 'kitchen' || r[0] === 'bath').map((r) => r[0] + ':' + r[1].map((p) => p[0].toFixed(2) + ',' + p[1].toFixed(2)).join(' ')).join('|');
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
    const ck = JSON.stringify([unit.poly, unit.area, unit.depth, rooms | 0, !!opts.mirror, opts.prefer | 0, !!opts.terrace, opts.code || null]);
    if (VCACHE.has(ck)) return VCACHE.get(ck);
    if (VCACHE.size > 500) VCACHE.clear();
    const out = variantsOf(unit, rooms, opts);
    VCACHE.set(ck, out);
    return out;
  }
  function variantsOf(unit, rooms, opts) {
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
  // the variant, so two neighbours on a floor never share a style (slot + 2·variant differs by an odd number).
  const STYLES = ['modern', 'classic', 'dark', 'light'];
  function lookOf(slot, lay) { const k = Math.max(1, lay | 0) - 1; return { arr: ((slot | 0) + k) % 3, style: STYLES[((slot | 0) + 2 * k) % 4] }; }

  function generate(unit, rooms, opts) {
    opts = opts || {};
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
    const plan = S.geom.band(S.geom.footprintOf(block, n), S.geom.depthOf(block, n), areas.map((a) => a || 1));
    const unit = plan.units[slot];
    if (!unit) return null;
    o = o || {};
    const list = variants(unit, rooms, Object.assign({ mirror: slot % 2 === 1, prefer: Math.floor(slot / 2) }, o));
    if (!list.length) return null;
    const g = list[layoutOf(o.layoutCode, n, slot, list.length) - 1];
    g.look = lookOf(slot, g.layout);
    return g;
  }

  S.plans = {
    layout, walls, validate, check, generate, variants, forUnit, layoutOf, groupOf, lookOf, STYLES, GROUP, wetSig, area: (poly) => area(poly.map(P)), THICK, COEF, innerRect,
    types: [0, 1, 2, 3], corners: Object.keys(CORNER),
    nominalArea: (type) => Math.round(layout(type, 0).roomsArea * 10) / 10,
    // Real layouts from the API: [{ code, layout }]; a layout with a real code is drawn without «концепт».
    setReal(list) { Object.keys(REAL).forEach((k) => delete REAL[k]); (list || []).forEach((x) => { if (x && x.code && x.layout && !validate(x.layout).length) REAL[x.code] = x.layout; }); },
    isReal: (code) => !!(code && REAL[code]),
  };
})();
