// The apartment of the tour from the same generator as the plan in the catalog (S.plans.forUnit) and the same walls and
// furniture example as its 3D (js/modeli-3d-kvartira-script.js). It is turned so that the windows look to their side from the
// API; the sun shines from its real place, so its light lies on the floor only when it stands on the side of the windows.
import * as T from 'three';
const KIT = { Group: T.Group, Mesh: T.Mesh, BoxGeometry: T.BoxGeometry, CylinderGeometry: T.CylinderGeometry, ShapeGeometry: T.ShapeGeometry, Shape: T.Shape, Vector2: T.Vector2, Vector3: T.Vector3, Color: T.Color, MeshStandardMaterial: T.MeshStandardMaterial, MeshBasicMaterial: T.MeshBasicMaterial, CanvasTexture: T.CanvasTexture, RepeatWrapping: T.RepeatWrapping, DoubleSide: T.DoubleSide, sRGBEncoding: T.SRGBColorSpace };
const DIR = { N: [0, -1], E: [1, 0], S: [0, 1], W: [-1, 0] };
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
export function makeFlat(S, u, t) { // u: { block: {footprint, setbacks, floors}, floor, areas, slot, rooms, area, kind, sides, model: {x, z, front} }
  if (!S || !S.plans || !S.House3D || !S.House3D.interior || u.slot == null || !(u.slot >= 0)) return null;
  const gen = S.plans.forUnit(u.block, u.floor, u.areas, u.slot, u.rooms, { terrace: u.kind === 'penthouse' }); if (!gen) return null;
  const lay = S.plans.layout(u.rooms, u.area, null, gen); if (!lay || !lay.rooms || !lay.rooms.length || !lay.windows.length) return null;
  const built = S.House3D.interior.build(KIT, lay, { lin: (h) => new T.Color(h) }), g = built.group, cx = lay.w / 2, cz = lay.d / 2;
  built.textures.forEach((x) => { x.colorSpace = T.SRGBColorSpace; x.needsUpdate = true; }); built.inner.position.set(-cx, 0, -cz); g.updateMatrixWorld(true);
  let ceiling = null; built.inner.children.forEach((m) => { if (m.isMesh && m.material.side === T.DoubleSide && !m.visible) ceiling = m; }); // the roof keeps the sun out over the wall tops (the ceiling ends in the middle of the walls)
  const roof = new T.Mesh(new T.BoxGeometry(lay.w + 1, 0.1, lay.d + 1), new T.MeshBasicMaterial()); roof.position.set(0, 2.76, 0); roof.castShadow = true; roof.visible = false; g.add(roof);
  const P = (p) => ({ x: p.x - cx, z: p.y - cz }), walls = built.walls.map(([a, b, c, d]) => [a - cx, b - cz, c - cx, d - cz]);
  // windows: their middles and outward normals; the side with most of the glass is the first side of the API
  const inside = (x, y) => { let r = false; const o = lay.outline; for (let i = 0, j = o.length - 1; i < o.length; j = i++) if (o[i].y > y !== o[j].y > y && x < ((o[j].x - o[i].x) * (y - o[i].y)) / (o[j].y - o[i].y) + o[i].x) r = !r; return r; };
  const win = lay.windows.map((w) => { const L = Math.hypot(w.b.x - w.a.x, w.b.y - w.a.y) || 1, mx = (w.a.x + w.b.x) / 2, my = (w.a.y + w.b.y) / 2; let nx = (w.b.y - w.a.y) / L, ny = -(w.b.x - w.a.x) / L; if (inside(mx + nx * 0.2, my + ny * 0.2)) { nx = -nx; ny = -ny; } return { room: w.room, L, x: mx - cx, z: my - cz, nx, nz: ny }; });
  // The API counts a window of a room by its wall on the facade, from 0.9 m (BuildingTourMath.MinWindowWall); a narrower facet of a
  // rounded corner has a window in the picture but not in the count.
  const wallOf = (w) => { const r = lay.rooms.find((q) => q.i === w.room); if (!r) return 9; let best = 0; r.poly.forEach((p, i) => { const q = r.poly[(i + 1) % r.poly.length], L = Math.hypot(q.x - p.x, q.y - p.y) || 1, off = (a) => Math.abs((a.x - p.x) * (q.y - p.y) - (a.y - p.y) * (q.x - p.x)) / L, m = { x: (w.a.x + w.b.x) / 2, y: (w.a.y + w.b.y) / 2 }, k = ((m.x - p.x) * (q.x - p.x) + (m.y - p.y) * (q.y - p.y)) / L; if (off(w.a) < 0.03 && off(w.b) < 0.03 && k > -0.05 && k < L + 0.05) best = Math.max(best, L); }); return best; };
  lay.windows.forEach((w, i) => { win[i].counted = wallOf(w) >= 0.9; }); if (!win.some((w) => w.counted)) win.forEach((w) => { w.counted = true; });
  const sum = new Map(); for (const w of win) { const k = Math.round(Math.atan2(w.nx, -w.nz) / (Math.PI / 4)); const s = sum.get(k) || [0, 0, 0]; s[0] += w.L; s[1] += w.nx * w.L; s[2] += w.nz * w.L; sum.set(k, s); }
  const side = u.sides && u.sides.length ? u.sides[0] : u.model.front ? 'S' : 'N', [dx, dz] = DIR[side];
  // Turn about y (θ takes (x, z) to (x cosθ + z sinθ, −x sinθ + z cosθ)): every direction of the windows is tried as the API's first
  // side; the one that gives the API's whole list wins (a corner apartment has two or three sides), then the one with more glass.
  const sideOf = (x, z) => (Math.abs(x) > Math.abs(z) ? (x > 0 ? 'E' : 'W') : z > 0 ? 'S' : 'N'), listOf = (c, n) => { const k = {}; for (const w of win) { if (!w.counted) continue; const q = sideOf(w.nx * c + w.nz * n, -w.nx * n + w.nz * c); k[q] = (k[q] || 0) + 1; } return Object.keys(k).sort((x, y) => k[y] - k[x] || 'NESW'.indexOf(x) - 'NESW'.indexOf(y)); };
  const want = (u.sides || []).join(), set = (l) => [...l].sort().join();
  // (The plan of the catalog is already turned inside the apartment's own axes, so the turn is found from the list. Windows on
  // bevelled corners stand between two sides: small turns, up to 44°, are tried as well, the smallest one that fits is taken.)
  // A turn that makes the plan wider than the tower (28.1 × 22.1 m by the slabs) loses to one that fits.
  const span = (v) => Math.max(...v) - Math.min(...v), beyond = (th) => { const c = Math.cos(th), n = Math.sin(th); return Math.max(0, span(lay.outline.map((q) => q.x * c + q.y * n)) - 28.1, span(lay.outline.map((q) => -q.x * n + q.y * c)) - 22.1); };
  const best = [...sum.values()].flatMap(([L, x, z]) => [0, 4, -4, 8, -8, 12, -12, 16, -16, 20, -20, 24, -24, 28, -28, 32, -32, 36, -36, 40, -40, 44, -44].map((d) => { const th = wrap(Math.atan2(dx, dz) - Math.atan2(x, z) + (d * Math.PI) / 180), l = listOf(Math.cos(th), Math.sin(th)); return { th, mx: x / L, mz: z / L, score: (l.join() === want ? 2e3 : set(l) === set(u.sides || []) ? 1e3 : 0) + L - Math.abs(d) * 4 - beyond(th) * 150 }; })).sort((x, y) => y.score - x.score)[0];
  const { mx, mz, th: turn } = best, cos = Math.cos(turn), sin = Math.sin(turn), out = (x, z) => [x * cos + z * sin, -x * sin + z * cos];
  const front = win.filter((w) => w.nx * mx + w.nz * mz > 0.9), fx = front.reduce((a, w) => a + w.x, 0) / front.length, fz = front.reduce((a, w) => a + w.z, 0) / front.length, [ox, oz] = out(fx, fz);
  const at = { x: (dx ? u.model.bx + dx * 13.6 : u.model.x) - ox, z: (dz ? u.model.bz + dz * 10.7 : u.model.z) - oz };
  // In its place in the tower: the plan (without its balcony) is moved along the walls until it stands inside the tower's outline.
  const TOWER = { hx: 14.05, hz: 11.05 } /* by the edge of the slabs */, world = (list) => list.map((p) => { const [x, z] = out(p.x - cx, p.y - cz); return [x + at.x, z + at.z]; });
  const fit = (c, half, k) => { const v = world(lay.outline).map((q) => q[k]), lo = Math.min(...v) - (c - half), hi = c + half - Math.max(...v); return lo < 0 && hi < 0 ? (hi - lo) / 2 : lo < 0 ? -lo : hi < 0 ? hi : 0; };
  at.x += fit(u.model.bx, TOWER.hx, 0); at.z += fit(u.model.bz, TOWER.hz, 1);
  const plan = world(lay.outline), over = Math.max(0, ...plan.map(([x, z]) => Math.max(Math.abs(x - u.model.bx) - TOWER.hx, Math.abs(z - u.model.bz) - TOWER.hz)));
  const polyIn = (poly, x, y) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) if (poly[i].y > y !== poly[j].y > y && x < ((poly[j].x - poly[i].x) * (y - poly[i].y)) / (poly[j].y - poly[i].y) + poly[i].x) c = !c; return c; };
  const outside = lay.rooms.filter((q) => /balcony|terrace|loggia/.test(q.key || '')).map((q) => q.poly).concat(lay.balcony && lay.balcony.poly ? [lay.balcony.poly] : []);
  const NAME = { living: 'living', kitchen: 'kitchen', bath: 'bath', wc: 'bath', hall: 'hall', dressing: 'dressing', balcony: 'balcony', loggia: 'balcony', terrace: 'terrace' }, beds = built.rooms.filter((r) => /^bedroom/.test(r.key)).length; let bed = 0;
  // The first look at a room: from a free place (0.45 m from the walls and the furniture) to where the view is the longest, best of
  // all towards the window — not into a wall or a wardrobe.
  // Counted on the plan (walls and the footprints of the furniture), not by rays through the meshes: a few milliseconds.
  const bx3 = new T.Box3(), rectOf = (o, tall) => { bx3.setFromObject(o); return { x0: bx3.min.x, z0: bx3.min.z, x1: bx3.max.x, z1: bx3.max.z, tall, top: bx3.max.y }; };
  // the whole item on the floor, and apart from it its parts on the height of the eyes (a wardrobe, the upper cupboards, a mirror)
  const foot = built.furniture.children.flatMap((q) => { const parts = []; q.traverse((m) => { if (m.isMesh) { const r = rectOf(m, true); if (r.top > 1.25) parts.push(r); } }); return [rectOf(q, false), ...parts]; });
  const sides = foot.filter((q) => q.tall).flatMap((q) => [[q.x0, q.z0, q.x1, q.z0], [q.x1, q.z0, q.x1, q.z1], [q.x1, q.z1, q.x0, q.z1], [q.x0, q.z1, q.x0, q.z0]]), lines = walls.map((w) => [w, 0.1]).concat(sides.map((w) => [w, 0.02]));
  let open = false; // a terrace has no wall on every side; a look that meets nothing in a room started inside a wall
  const far = (x, z, yaw) => {
    const dx = -Math.sin(yaw), dz = -Math.cos(yaw); let best = 1e9;
    for (const [[x1, z1, x2, z2], half] of lines) { const ex = x2 - x1, ez = z2 - z1, det = ex * dz - ez * dx; if (Math.abs(det) < 1e-9) continue; const t = (ex * (z1 - z) - ez * (x1 - x)) / det, k = (dx * (z1 - z) - dz * (x1 - x)) / det; if (t > 0 && k >= -0.01 && k <= 1.01) best = Math.min(best, t - half); }
    return best > 1e8 ? (open ? 9 : 0) : Math.max(0, best);
  };
  const room4 = (x, z) => { let d = 9; for (const [x1, z1, x2, z2] of walls) { const ux = x2 - x1, uz = z2 - z1, q = Math.max(0, Math.min(1, ((x - x1) * ux + (z - z1) * uz) / (ux * ux + uz * uz || 1))); d = Math.min(d, Math.hypot(x - x1 - ux * q, z - z1 - uz * q) - 0.08); } for (const q of foot) { const f = Math.hypot(Math.max(q.x0 - x, 0, x - q.x1), Math.max(q.z0 - z, 0, z - q.z1)); d = Math.min(d, q.tall || !f ? f : f + 0.25); } return d; }; // one may stand close to a table: the eyes are above it
  const within = (poly, x, y) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) if (poly[i].y > y !== poly[j].y > y && x < ((poly[j].x - poly[i].x) * (y - poly[i].y)) / (poly[j].y - poly[i].y) + poly[i].x) c = !c; return c; };
  function stand(r, x0, z0, yaw0) {
    open = /balcony|terrace|loggia/.test(r.key); const room = lay.rooms.find((q) => q.i === r.i), poly = room && room.poly, pts = [[x0, z0]]; let best = { x: x0, z: z0, yaw: yaw0, clear: 0, score: -1 };
    if (poly) { const xs = poly.map((p) => p.x), ys = poly.map((p) => p.y), ax = Math.min(...xs), bx = Math.max(...xs), ay = Math.min(...ys), by = Math.max(...ys); const n = Math.min(7, Math.max(4, Math.round(Math.max(bx - ax, by - ay) / 0.5))); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const px = ax + ((bx - ax) * (i + 0.5)) / n, py = ay + ((by - ay) * (j + 0.5)) / n; if (within(poly, px, py)) pts.push([px - cx, py - cz]); } }
    for (const least of [0.35, 0.2, 0.05]) { if (best.score > 0) break; for (const [x, z] of pts) { // a narrow room: closer to its walls
      const tight = room4(x, z); if (tight < least) continue; const d = []; for (let k = 0; k < 16; k++) d.push(far(x, z, (k * Math.PI) / 8));
      for (let k = 0; k < 16; k++) { const a = (k * Math.PI) / 8, c = Math.min(d[k], d[(k + 1) % 16] * 1.15, d[(k + 15) % 16] * 1.15), w = Math.cos(a - yaw0); const score = Math.min(c, 5) + Math.min(tight, 0.5) + (w > 0.8 ? 1.2 : w > 0.3 ? 0.4 : 0); if (score > best.score) best = { x, z, yaw: a, clear: c, score }; }
    } }
    return best;
  }
  const rooms = built.rooms.map((r) => {
    const x = r.cx - cx, z = r.cy - cz, own = win.filter((w) => w.room === r.i).sort((a, b) => b.L - a.L)[0]; const to = own ? [own.x - x, own.z - z] : /balcony|terrace|loggia/.test(r.key) ? [mx, mz] : [-x || 0.01, -z];
    const v = stand(r, x, z, Math.atan2(-to[0], -to[1])); // where one enters the room and what one sees first
    const n = /^bedroom/.test(r.key) ? (beds > 1 ? t('room.bedroom', { n: ++bed }) : t('room.bedroomOne')) : t('room.' + (NAME[r.key] || 'second')); return { key: r.key, name: n, area: r.area, x: v.x, z: v.z, yaw: v.yaw, clear: v.clear };
  }).sort((a, b) => (a.key === 'living' ? -1 : b.key === 'living' ? 1 : 0));
  const r0 = 0.28;
  return {
    group: g, ceiling: { get visible() { return ceiling ? ceiling.visible : false; }, set visible(v) { built.setCeiling(v); roof.visible = v; } }, rooms, turn, at, side, size: Math.max(lay.w, lay.d), kind: 'generated',
    sides: listOf(cos, sin), plan, over, // the outline in the scene of the street; how far it sticks out of the tower, metres
    // For the tests: pieces of furniture that run into each other (> 2 cm) or stand in a wall.
    clashes() {
      const box = new T.Box3(), L = built.furniture.children.map((q) => ({ o: q.userData.o || 'chairs', b: box.setFromObject(q).clone() })), bad = [];
      for (let i = 0; i < L.length; i++) {
        for (let j = i + 1; j < L.length; j++) { const a = L[i].b, b = L[j].b, d = Math.min(...['x', 'y', 'z'].map((k) => Math.min(a.max[k], b.max[k]) - Math.max(a.min[k], b.min[k]))); if (d > 0.02) bad.push([L[i].o, L[j].o, +d.toFixed(3)]); }
        const { min, max } = L[i].b; for (const [x1, z1, x2, z2] of walls) { let t0 = 0, t1 = 1; const cut = (p0, d, lo, hi) => { if (Math.abs(d) < 1e-9) { if (p0 < lo || p0 > hi) t1 = -1; return; } const a = (lo - p0) / d, b = (hi - p0) / d; t0 = Math.max(t0, Math.min(a, b)); t1 = Math.min(t1, Math.max(a, b)); }; cut(x1, x2 - x1, min.x + 0.09, max.x - 0.09); cut(z1, z2 - z1, min.z + 0.09, max.z - 0.09); if (t1 - t0 > 1e-6) { bad.push([L[i].o, 'wall', 0]); break; } }
      }
      return bad;
    },
    inside: (x, z) => polyIn(lay.outline, x + cx, z + cz) || outside.some((q) => polyIn(q, x + cx, z + cz)),
    move(x, z) { for (let k = 0; k < 4; k++) for (const [x1, z1, x2, z2] of walls) { const ux = x2 - x1, uz = z2 - z1, q = Math.max(0, Math.min(1, ((x - x1) * ux + (z - z1) * uz) / (ux * ux + uz * uz || 1))), ex = x - x1 - ux * q, ez = z - z1 - uz * q, d = Math.hypot(ex, ez); if (d < r0) { x += (ex / (d || 1)) * (r0 - d); z += (ez / (d || 1)) * (r0 - d); } } return [x, z]; },
    near(x, z) { return rooms.reduce((a, r) => (Math.hypot(r.x - x, r.z - z) < Math.hypot(a.x - x, a.z - z) ? r : a)); },
    // the sun in the apartment's own axes and how much of it meets the windows (0…1)
    sun(s) { const x = s.x * cos - s.z * sin, z = s.x * sin + s.z * cos; let f = 0; for (const w of win) f = Math.max(f, (x * w.nx + z * w.nz) / (Math.hypot(x, s.y, z) || 1)); return { x, y: s.y, z, meets: Math.max(0, f) }; },
    dispose() { g.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); built.textures.forEach((x) => x.dispose()); },
  };
}
