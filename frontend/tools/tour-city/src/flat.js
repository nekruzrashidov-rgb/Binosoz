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
  const best = [...sum.values()].flatMap(([L, x, z]) => [0, 4, -4, 8, -8, 12, -12, 16, -16, 20, -20, 24, -24, 28, -28, 32, -32, 36, -36, 40, -40, 44, -44].map((d) => { const th = wrap(Math.atan2(dx, dz) - Math.atan2(x, z) + (d * Math.PI) / 180), l = listOf(Math.cos(th), Math.sin(th)); return { th, mx: x / L, mz: z / L, score: (l.join() === want ? 2e3 : set(l) === set(u.sides || []) ? 1e3 : 0) + L - Math.abs(d) * 4 }; })).sort((x, y) => y.score - x.score)[0];
  const { mx, mz, th: turn } = best, cos = Math.cos(turn), sin = Math.sin(turn), out = (x, z) => [x * cos + z * sin, -x * sin + z * cos];
  const front = win.filter((w) => w.nx * mx + w.nz * mz > 0.9), fx = front.reduce((a, w) => a + w.x, 0) / front.length, fz = front.reduce((a, w) => a + w.z, 0) / front.length, [ox, oz] = out(fx, fz);
  const at = { x: (dx ? u.model.bx + dx * 13.6 : u.model.x) - ox, z: (dz ? u.model.bz + dz * 10.7 : u.model.z) - oz };
  const NAME = { living: 'living', kitchen: 'kitchen', bath: 'bath', wc: 'bath', hall: 'hall', dressing: 'dressing', balcony: 'balcony', loggia: 'balcony', terrace: 'terrace' }, beds = built.rooms.filter((r) => /^bedroom/.test(r.key)).length; let bed = 0;
  // The first look at a room: from a free place (0.45 m from the walls and the furniture) to where the view is the longest, best of
  // all towards the window — not into a wall or a wardrobe.
  const ray = new T.Raycaster(), eye = new T.Vector3(), dir = new T.Vector3(), solid = []; g.traverse((m) => { if (m.isMesh && m !== roof && m !== ceiling) solid.push(m); }); ray.far = 9;
  let open = false; // a terrace has no wall on every side; a ray that meets nothing in a room started inside a wall
  const hit = (x, y, z) => { eye.set(x, y, z); ray.set(eye, dir); const h = ray.intersectObjects(solid, false)[0]; return h ? h.distance : open ? 9 : 0; }, far = (x, z, yaw) => { dir.set(-Math.sin(yaw), 0, -Math.cos(yaw)); return Math.min(hit(x, 1.62, z), hit(x, 0.95, z) * 1.3); };
  const within = (poly, x, y) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) if (poly[i].y > y !== poly[j].y > y && x < ((poly[j].x - poly[i].x) * (y - poly[i].y)) / (poly[j].y - poly[i].y) + poly[i].x) c = !c; return c; };
  function stand(r, x0, z0, yaw0) {
    open = /balcony|terrace|loggia/.test(r.key); const room = lay.rooms.find((q) => q.i === r.i), poly = room && room.poly, pts = [[x0, z0]]; let best = { x: x0, z: z0, yaw: yaw0, clear: 0, score: -1 };
    if (poly) { const xs = poly.map((p) => p.x), ys = poly.map((p) => p.y), ax = Math.min(...xs), bx = Math.max(...xs), ay = Math.min(...ys), by = Math.max(...ys); const n = Math.min(7, Math.max(4, Math.round(Math.max(bx - ax, by - ay) / 0.5))); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const px = ax + ((bx - ax) * (i + 0.5)) / n, py = ay + ((by - ay) * (j + 0.5)) / n; if (within(poly, px, py)) pts.push([px - cx, py - cz]); } }
    for (const least of [0.3, 0.14]) { if (best.score > 0) break; for (const [x, z] of pts) { // a narrow room: closer to its walls
      const d = []; for (let k = 0; k < 16; k++) d.push(far(x, z, (k * Math.PI) / 8)); const tight = Math.min(...d); if (tight < least) continue;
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
    sides: listOf(cos, sin),
    move(x, z) { for (let k = 0; k < 4; k++) for (const [x1, z1, x2, z2] of walls) { const ux = x2 - x1, uz = z2 - z1, q = Math.max(0, Math.min(1, ((x - x1) * ux + (z - z1) * uz) / (ux * ux + uz * uz || 1))), ex = x - x1 - ux * q, ez = z - z1 - uz * q, d = Math.hypot(ex, ez); if (d < r0) { x += (ex / (d || 1)) * (r0 - d); z += (ez / (d || 1)) * (r0 - d); } } return [x, z]; },
    near(x, z) { return rooms.reduce((a, r) => (Math.hypot(r.x - x, r.z - z) < Math.hypot(a.x - x, a.z - z) ? r : a)); },
    // the sun in the apartment's own axes and how much of it meets the windows (0…1)
    sun(s) { const x = s.x * cos - s.z * sin, z = s.x * sin + s.z * cos; let f = 0; for (const w of win) f = Math.max(f, (x * w.nx + z * w.nz) / (Math.hypot(x, s.y, z) || 1)); return { x, y: s.y, z, meets: Math.max(0, f) }; },
    dispose() { g.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); built.textures.forEach((x) => x.dispose()); },
  };
}
