// The apartment of the tour from the same generator as the plan in the catalog (S.plans.forUnit), built and furnished by home.js. It is turned so that the windows look to their side from the
// API; the sun shines from its real place, so its light lies on the floor only when it stands on the side of the windows.
import * as T from 'three';
import { buildHome, overlap, within } from './home.js';
const DIR = { N: [0, -1], E: [1, 0], S: [0, 1], W: [-1, 0] };
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const MAIN = { bed: 5, sofa: 4, kitchen: 4, sink: 3, toilet: 2, tub: 2, shower: 2, closet: 2, table: 2 }; // what must be in the first look at a room
export function makeFlat(S, u, t) { // u: { block: {footprint, setbacks, floors}, floor, areas, slot, rooms, area, kind, sides, model: {x, z, front} }
  if (!S || !S.plans || u.slot == null || !(u.slot >= 0)) return null;
  const gen = S.plans.forUnit(u.block, u.floor, u.areas, u.slot, u.rooms, { terrace: u.kind === 'penthouse' }); if (!gen) return null;
  const lay = S.plans.layout(u.rooms, u.area, null, gen); if (!lay || !lay.rooms || !lay.rooms.length || !lay.windows.length) return null;
  const built = buildHome(S, lay), g = built.group, cx = lay.w / 2, cz = lay.d / 2; built.inner.position.set(-cx, 0, -cz); g.updateMatrixWorld(true);
  // over the ceiling: keeps the sun out where the ceiling ends in the middle of the outer walls
  const roof = new T.Mesh(new T.BoxGeometry(lay.w + 1, 0.1, lay.d + 1), new T.MeshBasicMaterial()); roof.position.set(0, 2.78, 0); roof.castShadow = true; roof.visible = false; g.add(roof); let shut = false;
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
  // The first look at a room: from its doorway inwards, so that the whole room and its window are in the picture; not closer than 0.5 m
  // to a wall or a thing (a bathroom of 3 m² has no such place — the freest one there is). Counted on the plan, a few milliseconds.
  const local = (r) => r.map(([x, z]) => [x - cx, z - cz]), things = built.items.filter((q) => !q.hung && !q.low).map((q) => ({ ...q, rect: local(q.rect) })), tall = things.filter((q) => q.tall).flatMap((q) => q.rect.map((a, i) => [...a, ...q.rect[(i + 1) % 4]]));
  const blocks = walls.concat(tall), segD = (x, z, [x1, z1, x2, z2]) => { const ux = x2 - x1, uz = z2 - z1, q = Math.max(0, Math.min(1, ((x - x1) * ux + (z - z1) * uz) / (ux * ux + uz * uz || 1))); return Math.hypot(x - x1 - ux * q, z - z1 - uz * q); };
  const inRect = (x, z, r) => { let c = true; for (let i = 0; i < 4; i++) { const a = r[i], b = r[(i + 1) % 4]; if ((b[0] - a[0]) * (z - a[1]) - (b[1] - a[1]) * (x - a[0]) < 0) c = false; } let d = true; for (let i = 0; i < 4; i++) { const a = r[i], b = r[(i + 1) % 4]; if ((b[0] - a[0]) * (z - a[1]) - (b[1] - a[1]) * (x - a[0]) > 0) d = false; } return c || d; };
  const room4 = (x, z) => { let d = 9; for (const w of walls) d = Math.min(d, segD(x, z, w) - 0.08); for (const q of things) d = Math.min(d, inRect(x, z, q.rect) ? -1 : Math.min(...q.rect.map((a, i) => segD(x, z, [...a, ...q.rect[(i + 1) % 4]])))); return d; };
  const hit = (x, z, tx, tz) => { const dx = tx - x, dz = tz - z; let best = 1; for (const [x1, z1, x2, z2] of blocks) { const ex = x2 - x1, ez = z2 - z1, det = ex * dz - ez * dx; if (Math.abs(det) < 1e-9) continue; const t = (ex * (z1 - z) - ez * (x1 - x)) / det, k = (dx * (z1 - z) - dz * (x1 - x)) / det; if (t > 1e-4 && k >= -0.001 && k <= 1.001) best = Math.min(best, t); } return best; };
  const q0 = (r) => /^(bath|wc|hall|dressing)/.test(r.key);
  function stand(r) {
    const q = built.geo.find((e) => e.r.i === r.i), poly = q ? q.poly : lay.balcony && lay.balcony.poly; if (!poly) return { x: r.cx - cx, z: r.cy - cz, yaw: 0, clear: 0, free: 0, seen: 0 };
    const xs = poly.map((p) => p.x), ys = poly.map((p) => p.y), ax = Math.min(...xs), bx = Math.max(...xs), ay = Math.min(...ys), by = Math.max(...ys), dots = [], spots = [], aims = [], N = 9;
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const x = ax + ((bx - ax) * (i + 0.5)) / N, z = ay + ((by - ay) * (j + 0.5)) / N; if (within(poly, x, z)) dots.push([x - cx, z - cz]); }
    for (const p of poly) { const mx = (ax + bx) / 2, mz = (ay + by) / 2; dots.push([p.x + (mx - p.x) * 0.06 - cx, p.y + (mz - p.y) * 0.06 - cz]); }
    for (const t of built.items) if (t.room === r.i && !t.low) { const a = t.rect, m = [(a[0][0] + a[2][0]) / 2 - cx, (a[0][1] + a[2][1]) / 2 - cz], f = [(a[2][0] + a[3][0]) / 2 - cx, (a[2][1] + a[3][1]) / 2 - cz]; aims.push([f[0] + (f[0] - m[0]) * 0.1, f[1] + (f[1] - m[1]) * 0.1, MAIN[t.o] || 1]); }
    const wins = q ? q.walls.flatMap((w) => w.wins.filter((v) => !v.frost).map((v) => [0.25, 0.5, 0.75].map((k) => { const t = v.a + (v.b - v.a) * k; return [w.x + w.ux * t + w.nx * 0.25 - cx, w.z + w.uz * t + w.nz * 0.25 - cz]; }))) : [];
    let door = null; if (q) for (const w of q.walls) for (const d of w.doors) { const t = (d.a + d.b) / 2; if (d.entrance) door = [w.x + w.ux * t + w.nx * 0.2 - cx, w.z + w.uz * t + w.nz * 0.2 - cz]; if (d.entrance && q.key === 'hall') continue; for (const k of (r.area < 8 ? [0.1, 0.25, 0.4, 0.6, 0.75, 0.95] : [0.6, 0.75, 0.95, 1.2])) for (const l of [0, -0.3, 0.3, -0.6, 0.6]) spots.push([w.x + w.ux * (t + l) + w.nx * (w.h + k) - cx, w.z + w.uz * (t + l) + w.nz * (w.h + k) - cz, 1]); }
    for (const d of dots) spots.push([...d, 0]); // the rest of the room: when a thing or a corner is in the way at the door
    const half = innerWidth < innerHeight ? 0.34 : 0.78; /* half of what the screen takes in: a phone held upright sees less */  let best = null;
    for (const least of r.area < 8 ? [0.3, 0.2, 0.05] : [0.5, 0.4, 0.3, 0.2, 0.05]) {
      for (const [x, z, at] of spots) {
        if (!within(poly, x + cx, z + cz)) continue; const free = room4(x, z); if (free < least) continue;
        const see = dots.map(([a, b]) => ({ a: Math.atan2(-(a - x), -(b - z)), ok: Math.hypot(a - x, b - z) > 0.3 && hit(x, z, a, b) > 0.98 })), as = aims.map(([a, b, k]) => ({ k, a: Math.atan2(-(a - x), -(b - z)), ok: Math.hypot(a - x, b - z) > (r.area > 8 ? 1.3 : 0.35) && hit(x, z, a, b) > 0.97 })), ws = wins.map((w) => w.map(([a, b]) => ({ a: Math.atan2(-(a - x), -(b - z)), ok: hit(x, z, a, b) > 0.97 })));
        for (let k = 0; k < 32; k++) {
          const yaw = (k * Math.PI) / 16, inv = (e) => e.ok && Math.abs(wrap(e.a - yaw)) < half, room = see.filter(inv).length / see.length, glass = ws.length ? ws.reduce((m, w) => Math.max(m, w.filter(inv).length / 3), 0) : 0, ahead = hit(x, z, x - Math.sin(yaw) * 12, z - Math.cos(yaw) * 12) * 12;
          const ent = door && r.key === 'hall' && Math.abs(wrap(Math.atan2(-(door[0] - x), -(door[1] - z)) - yaw)) < half * 0.75 && hit(x, z, door[0], door[1]) > 0.97 ? 0.9 : 0, things1 = as.length ? as.filter((e) => e.ok && Math.abs(wrap(e.a - yaw)) < half * 0.7).reduce((q, e) => q + e.k, 0) / as.reduce((q, e) => q + e.k, 0) : 0, score = room * (half < 0.5 ? 0.45 : 1) + things1 * (half < 0.5 ? 1.2 : 0.8) + glass * (half < 0.5 ? 0.15 : 0.5) + (at ? 0.2 : 0) + ent + Math.min(ahead, r.key === 'hall' ? 1.5 : 4) * 0.07 - Math.max(0, 0.5 - free) * 0.8;
          if (!best || score > best.score) best = { x, z, yaw, clear: ahead, free, seen: room, glass, score };
        }
      }
      if (best) break;
    }
    return best;
  }
  const rooms = built.rooms.map((r) => {
    const v = stand(r); // where one enters the room and what one sees first
    const n = /^bedroom/.test(r.key) ? (beds > 1 ? t('room.bedroom', { n: ++bed }) : t('room.bedroomOne')) : t('room.' + (NAME[r.key] || 'second')); return { i: r.i, key: r.key, name: n, area: r.area, x: v.x, z: v.z, yaw: v.yaw, clear: v.clear, free: v.free, seen: v.seen, glass: v.glass, pitch: r.area < 8 && q0(r) ? -0.26 : r.area < 14 ? -0.15 : -0.1 };
  }).sort((a, b) => (a.key === 'living' ? -1 : b.key === 'living' ? 1 : 0));
  const r0 = 0.28;
  return {
    group: g, ceiling: { get visible() { return shut; }, set visible(v) { shut = v; built.setCeiling(v); roof.visible = v; } }, rooms, turn, at, side, size: Math.max(lay.w, lay.d), kind: 'generated',
    sides: listOf(cos, sin), plan, over, // the outline in the scene of the street; how far it sticks out of the tower, metres
    items: built.items, windows: built.windows,
    // what each window looks through, in the scene of the street: its middle, the way out, half its width
    looks: built.windows.filter((w) => !w.frosted).map((w) => { const [x, z] = out(w.x - cx, w.z - cz), [nx, nz] = out(w.nx, w.nz); return [x + at.x, z + at.z, nx, nz, w.width / 2]; }), lamps: built.spots.map((q) => ({ key: q.key, x: q.x - cx, z: q.z - cz })),
    // For the tests: things that run into each other (> 2 cm), stand in a wall or hang in the air.
    clashes() {
      const L = things, bad = [], all = built.items; for (let i = 0; i < all.length; i++) {
        const a = all[i]; for (let j = i + 1; j < all.length; j++) { const b = all[j]; if ((a.low && !b.tall) || (b.low && !a.tall)) continue; const d = Math.min(overlap(a.rect, b.rect), Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0)); if (d > 0.02) bad.push([a.o, b.o, +d.toFixed(3)]); }
        if (!a.hung && a.y0 > 0.03) bad.push([a.o, 'in the air', +a.y0.toFixed(3)]); if (a.hung && a.back > 0.03) bad.push([a.o, 'off the wall', +a.back.toFixed(3)]);
      }
      for (const a of L) for (const [x1, z1, x2, z2] of walls) { const n = 24; for (let k = 0; k <= n; k++) if (inRect(x1 + ((x2 - x1) * k) / n, z1 + ((z2 - z1) * k) / n, a.rect)) { bad.push([a.o, 'wall', 0]); break; } }
      return bad;
    },
    inside: (x, z) => polyIn(lay.outline, x + cx, z + cz) || outside.some((q) => polyIn(q, x + cx, z + cz)),
    move(x, z) { for (let k = 0; k < 4; k++) for (const [x1, z1, x2, z2] of walls) { const ux = x2 - x1, uz = z2 - z1, q = Math.max(0, Math.min(1, ((x - x1) * ux + (z - z1) * uz) / (ux * ux + uz * uz || 1))), ex = x - x1 - ux * q, ez = z - z1 - uz * q, d = Math.hypot(ex, ez); if (d < r0) { x += (ex / (d || 1)) * (r0 - d); z += (ez / (d || 1)) * (r0 - d); } } return [x, z]; },
    near(x, z) { return rooms.reduce((a, r) => (Math.hypot(r.x - x, r.z - z) < Math.hypot(a.x - x, a.z - z) ? r : a)); },
    lampAt(x, z) { const q = built.geo.find((e) => within(e.poly, x + cx, z + cz)), s = built.spots.find((e) => q && e.i === q.r.i) || built.spots[0]; const A = (lay.rooms.find((e) => e.i === s.i) || { area: 14 }).area; return { x: s.x - cx, z: s.z - cz, k: Math.max(0.22, Math.min(1, A / 15)) }; },
    // the sun in the apartment's own axes and how much of it meets the windows (0…1)
    sun(s) { const x = s.x * cos - s.z * sin, z = s.x * sin + s.z * cos; let f = 0; for (const w of win) f = Math.max(f, (x * w.nx + z * w.nz) / (Math.hypot(x, s.y, z) || 1)); return { x, y: s.y, z, meets: Math.max(0, f) }; },
    dispose() { built.dispose(); roof.geometry.dispose(); roof.material.dispose(); },
  };
}
