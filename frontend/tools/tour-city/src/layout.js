// The plan of the tour's model (metres, x — east, z — south). Without the database's site: ChatGPT's plaza ±69 × ±45, streets with
// the axes z = ±51 and x = ±75 (12 m wide), zebras at x = 0, the blocks where rich-tour.js puts them (Ft). With RT.site
// (js/rich-site.js, PROMPT_FORMA_CHATGPT): the plaza of the site's size, the blocks by their places, the pitch, the playground
// and the ramp from the site plan.
const SITE = (typeof window !== 'undefined' && window.RT && window.RT.site) || null;
// A block's frame: its main door looks along local +z; (x, z) — the middle of a virtual 24 × 18 m box whose front glass line
// is the door's (10.62 m out, as on ChatGPT's towers), rot — the turn of the frame, exactly the facade's (a block may stand at
// any angle on the site). The old blocks: rot 0.
export const BLOCKS = SITE
  ? SITE.blocks.map((b) => { const rot = b.door.angle, nx = Math.sin(rot), nz = Math.cos(rot); return { x: b.door.x - nx * 9, z: b.door.z - nz * 9, code: b.code, rot, L: b.door.L, ent: b.door.entrance || null }; })
  : [{ x: -42, z: -2, code: 'A', rot: 0, L: 24 }, { x: 0, z: -19, code: 'B', rot: 0, L: 24 }, { x: 42, z: -1, code: 'C', rot: 0, L: 24 }];
// local (x along the door's facade, z out of the door) ↔ the scene
export const toWorld = (b, x, z) => { const c = Math.cos(b.rot), s = Math.sin(b.rot); return [b.x + x * c + z * s, b.z - x * s + z * c]; };
export const toLocal = (b, x, z) => { const c = Math.cos(b.rot), s = Math.sin(b.rot), dx = x - b.x, dz = z - b.z; return [dx * c - dz * s, dx * s + dz * c]; };
// a rect of the frame { x, z, hx, hz } (or { x0, x1, z0, z1 }) in the scene: its middle, half sizes and turn
export function rectWorld(b, r) {
  const q = r.x0 != null ? { x: (r.x0 + r.x1) / 2, z: (r.z0 + r.z1) / 2, hx: (r.x1 - r.x0) / 2, hz: (r.z1 - r.z0) / 2 } : r;
  const [x, z] = toWorld(b, q.x, q.z); return { x, z, hx: q.hx, hz: q.hz, rot: b.rot };
}
export const HALF = { x: 14.5, z: 11.5 };
export const PLAZA = SITE ? { x: SITE.px, z: SITE.pz } : { x: 69, z: 45 };
// the streets: from the genplan's «road» zones when there are (RT.site.road.fromGenplan), else 6 m outside the plaza
export const ROAD = SITE ? { x: SITE.road.x, z: SITE.road.z, half: SITE.road.half || 6, lane: 2.56 } : { x: 75, z: 51, half: 6, lane: 2.56 };
export const FOUNTAIN = SITE ? null : { x: 0, z: 21, r: 8.7 };
const zr = (r, d) => (r ? { x: r.x, z: r.z, hx: r.hx, hz: r.hz } : d);
export const FIELD = SITE ? zr(SITE.field, null) : { x: -41, z: -29.5, hx: 12.5, hz: 8 }; // football_field
export const PLAY = SITE ? zr(SITE.play, null) : { x: 41, z: -29.5, hx: 12, hz: 8 }; // playground
export const STOP = { x: 30, z: PLAZA.z - 1.8 };
// is the ground taken (a building, the pitch, the playground, the ramp)? — trees, benches and people keep off
export const busy = (x, z, pad) => (SITE ? SITE.busy(x, z, pad) : false);
// a block's outline in the scene (for the walkers' grid): null — the old box
export const OUTLINES = SITE ? SITE.blocks.map((b) => b.ground) : null;
export const inOutline = (ring, x, z) => { let c = false; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) if (ring[i].z > z !== ring[j].z > z && x < ((ring[j].x - ring[i].x) * (z - ring[i].z)) / (ring[j].z - ring[i].z) + ring[i].x) c = !c; return c; };
const ringDist = (g, x, z) => { let d = 1e9; for (let i = 0; i < g.length; i++) { const a = g[i], b = g[(i + 1) % g.length], ux = b.x - a.x, uz = b.z - a.z, q = Math.max(0, Math.min(1, ((x - a.x) * ux + (z - a.z) * uz) / (ux * ux + uz * uz || 1))); d = Math.min(d, Math.hypot(x - a.x - ux * q, z - a.z - uz * q)); } return d; };
// the podium's glass stands PODIUM metres out of a block's outline (js/rich-site.js); is a point closer to the block than d?
export const PODIUM = 1.62;
export const nearBlock = (x, z, d) => !!OUTLINES && OUTLINES.some((g) => inOutline(g, x, z) || ringDist(g, x, z) < d);
// Where the ground floor's rooms stand in a block's frame. lobby — how far the lobby moves aside to stay inside the podium (the
// core of a winged block is narrower than the lobby); shops — { side, x, dz }: the middle and the facade of each shop, dz — from
// the door's facade. The shops stand on the straight facades that look the way the door does, next to the lobby on each side.
const LOBBY_X = 6.05, SHOP_X = 2.95;
// A winged block: the entrances stand in the recessed cores (6.4 m each, side by side), a shop on the front of each wing, by the core.
export const CORE_X = 3.05;
function wingShops(b, ring) {
  const g = ring.map((q) => toLocal(b, q.x, q.z)), cz = g.reduce((a, q) => a + q[1], 0) / g.length, shops = [];
  for (const side of [-1, 1]) {
    let best = null;
    g.forEach((p, i) => {
      const q = g[(i + 1) % g.length], x0 = Math.min(p[0], q[0]), x1 = Math.max(p[0], q[0]), z = (p[1] + q[1]) / 2; if (Math.abs(p[1] - q[1]) > 0.05 || x1 - x0 < SHOP_X * 2 + 1.2 || z < cz || (x0 + x1) * side < 0) return;
      const near = side > 0 ? x0 + SHOP_X + 0.6 : x1 - SHOP_X - 0.6; if (!best || Math.abs(near) < Math.abs(best.x)) best = { side, x: near, dz: z - 9 };
    });
    if (best) shops.push(best);
  }
  return shops;
}
function roomsOf(b, ring) {
  if (!ring) return { lobby: 0, wing: false, shops: [-1, 1].map((side) => ({ side, x: side * 9, dz: 0 })) };
  if (b.ent) return { lobby: 0, wing: true, shops: wingShops(b, ring) };
  const reach = (s) => { let x = 4.4; for (; x < LOBBY_X * 2; x += 0.05) for (let z = -3.1; z <= 8.3; z += 0.3) { const [X, Z] = toWorld(b, s * x, z); if (!inOutline(ring, X, Z) && ringDist(ring, X, Z) > PODIUM - 0.12) return x - 0.05; } return x; };
  const right = reach(1), left = reach(-1), lobby = right < LOBBY_X && left >= 2 * LOBBY_X - right ? right - LOBBY_X : left < LOBBY_X && right >= 2 * LOBBY_X - left ? LOBBY_X - left : 0;
  const g = ring.map((q) => toLocal(b, q.x, q.z)), cz = g.reduce((a, q) => a + q[1], 0) / g.length, shops = [];
  for (const side of [-1, 1]) {
    let best = null;
    g.forEach((p, i) => {
      const q = g[(i + 1) % g.length], x0 = Math.min(p[0], q[0]), x1 = Math.max(p[0], q[0]), z = (p[1] + q[1]) / 2; if (Math.abs(p[1] - q[1]) > 0.05 || x1 - x0 < SHOP_X * 2 || z < cz) return;
      const edge = side * lobby > 0 ? LOBBY_X + Math.abs(lobby) : LOBBY_X - Math.abs(lobby), x = side > 0 ? Math.max(x0 + SHOP_X, edge + SHOP_X + 0.1) : Math.min(x1 - SHOP_X, -edge - SHOP_X - 0.1); if (x < x0 + SHOP_X - 0.01 || x > x1 - SHOP_X + 0.01) return;
      if (!best || Math.abs(x) < Math.abs(best.x)) best = { side, x, dz: z - 9 };
    });
    if (best) shops.push(best);
  }
  return { lobby, shops };
}
BLOCKS.forEach((b, i) => Object.assign(b, roomsOf(b, OUTLINES && OUTLINES[i])));
// Every door one can walk in: the block's main one first (the same frame), then the other entrances of a winged block.
export const ENTRIES = BLOCKS.flatMap((b, i) => { b.block = i; if (!b.ent) return [b]; return [b].concat(SITE.blocks[i].doors.filter((d) => d.entrance && d.entrance !== b.ent).map((d) => ({ x: d.x - Math.sin(d.angle) * 9, z: d.z - Math.cos(d.angle) * 9, code: b.code, rot: d.angle, L: d.L, ent: d.entrance, lobby: 0, wing: true, shops: [], block: i }))); });
export const inRect = (x, z, r, pad = 0) => Math.abs(x - r.x) < r.hx + pad && Math.abs(z - r.z) < r.hz + pad;

// The ramps into the underground parking: from the street on the API's side down under the plaza (rich-tour.js, rtRampSpot).
// With the site plan: the ramp is its «parking_ramp» zone — from the plaza's edge nearest to it, inwards across the zone (one ramp
// for the site: the first block whose parking is underground has it).
export const siteRamp = () => (SITE && SITE.rampSpot ? SITE.rampSpot() : null);
export function rampSpot(i, side) {
  if (SITE) return siteRamp();
  const s = side === 'S' || side === 'E' ? 1 : -1;
  if (side === 'S' || side === 'N') return { x: side === 'S' ? [-39.2, 6.6, 39.2][i] : [-23, 8, 23][i], z: 44.6 * s, dx: 0, dz: -s, len: side === 'S' ? 13 : 11 };
  return { x: 68.6 * s, z: [-12, 0, 12][i], dx: -s, dz: 0, len: 11 };
}
export const RAMP_W = 6, RAMP_DEPTH = 2.9;

// A closed loop of the street: side +1 — the outer lane (counter-clockwise from above), −1 — the inner one. Right-hand traffic.
export function laneLoop(side) {
  const ex = ROAD.x + side * ROAD.lane, ez = ROAD.z + side * ROAD.lane, r = 7, p = [];
  const arc = (cx, cz, a0) => { for (let k = 0; k <= 10; k++) { const a = a0 - (k / 10) * (Math.PI / 2); p.push([cx + Math.cos(a) * r, cz + Math.sin(a) * r]); } };
  arc(ex - r, ez - r, Math.PI / 2); arc(ex - r, -ez + r, 0); arc(-ex + r, -ez + r, -Math.PI / 2); arc(-ex + r, ez - r, -Math.PI);
  if (side < 0) p.reverse();
  return new Path(p, true);
}
export class Path {
  constructor(pts, closed) {
    this.p = closed ? pts.concat([pts[0]]) : pts; this.closed = closed; this.s = [0];
    for (let i = 1; i < this.p.length; i++) this.s.push(this.s[i - 1] + Math.hypot(this.p[i][0] - this.p[i - 1][0], this.p[i][1] - this.p[i - 1][1]));
    this.length = this.s[this.s.length - 1];
  }
  at(s, out = {}) {
    const L = this.length; s = this.closed ? ((s % L) + L) % L : Math.max(0, Math.min(L, s));
    let a = 0, b = this.s.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (this.s[m] <= s) a = m; else b = m; }
    const k = (s - this.s[a]) / (this.s[b] - this.s[a] || 1), p = this.p[a], q = this.p[b];
    out.x = p[0] + (q[0] - p[0]) * k; out.z = p[1] + (q[1] - p[1]) * k; return out;
  }
  // The nearest s to a point (a coarse scan is enough: used once, when a route is built).
  near(x, z) { let best = 0, d = 1e9; const o = {}; for (let s = 0; s < this.length; s += 0.25) { this.at(s, o); const e = Math.hypot(o.x - x, o.z - z); if (e < d) { d = e; best = s; } } return best; }
}
