// The plan of the tour's model (metres, x — east, z — south). Without the database's site: ChatGPT's plaza ±69 × ±45, streets with
// the axes z = ±51 and x = ±75 (12 m wide), zebras at x = 0, the blocks where rich-tour.js puts them (Ft). With RT.site
// (js/rich-site.js, PROMPT_FORMA_CHATGPT): the plaza of the site's size, the blocks by their places, the pitch, the playground
// and the ramp from the site plan.
const SITE = (typeof window !== 'undefined' && window.RT && window.RT.site) || null;
// A block's frame: its main door looks along local +z; (x, z) — the middle of a virtual 24 × 18 m box whose front glass line
// is the door's (10.62 m out, as on ChatGPT's towers), rot — the turn of the frame (a multiple of 90°: the doors stand on
// straight facades along the axes). The old blocks: rot 0.
const snap = (a) => Math.round(a / (Math.PI / 2)) * (Math.PI / 2);
export const BLOCKS = SITE
  ? SITE.blocks.map((b) => { const rot = snap(b.door.angle), nx = Math.sin(rot), nz = Math.cos(rot); return { x: b.door.x - nx * 9, z: b.door.z - nz * 9, code: b.code, rot, L: b.door.L }; })
  : [{ x: -42, z: -2, code: 'A', rot: 0, L: 24 }, { x: 0, z: -19, code: 'B', rot: 0, L: 24 }, { x: 42, z: -1, code: 'C', rot: 0, L: 24 }];
// local (x along the door's facade, z out of the door) ↔ the scene
export const toWorld = (b, x, z) => { const c = Math.cos(b.rot), s = Math.sin(b.rot); return [b.x + x * c + z * s, b.z - x * s + z * c]; };
export const toLocal = (b, x, z) => { const c = Math.cos(b.rot), s = Math.sin(b.rot), dx = x - b.x, dz = z - b.z; return [dx * c - dz * s, dx * s + dz * c]; };
// an axis-aligned rect of the frame { x, z, hx, hz } (or { x0, x1, z0, z1 }) in the scene — still axis-aligned (rot × 90°)
export function rectWorld(b, r) {
  const q = r.x0 != null ? { x: (r.x0 + r.x1) / 2, z: (r.z0 + r.z1) / 2, hx: (r.x1 - r.x0) / 2, hz: (r.z1 - r.z0) / 2 } : r;
  const [x, z] = toWorld(b, q.x, q.z), turn = Math.abs(Math.round(b.rot / (Math.PI / 2))) % 2 === 1, hx = turn ? q.hz : q.hx, hz = turn ? q.hx : q.hz;
  return r.x0 != null ? { x0: x - hx, x1: x + hx, z0: z - hz, z1: z + hz } : Object.assign({}, r, { x, z, hx, hz });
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
