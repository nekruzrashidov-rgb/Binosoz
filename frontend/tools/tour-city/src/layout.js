// The plan of the tour's model (metres, x — east, z — south): the plaza ±69 × ±45, streets with the axes z = ±51 and x = ±75
// (12 m wide), zebras at x = 0. Blocks stand where rich-tour.js puts them (Ft).
export const BLOCKS = [{ x: -42, z: -2, code: 'A' }, { x: 0, z: -19, code: 'B' }, { x: 42, z: -1, code: 'C' }];
export const HALF = { x: 14.5, z: 11.5 };
export const PLAZA = { x: 69, z: 45 };
export const ROAD = { x: 75, z: 51, half: 6, lane: 2.56 };
export const FOUNTAIN = { x: 0, z: 21, r: 8.7 };
export const FIELD = { x: -41, z: -29.5, hx: 12.5, hz: 8 }; // football_field
export const PLAY = { x: 41, z: -29.5, hx: 12, hz: 8 }; // playground
export const STOP = { x: 30, z: 43.2 };
export const inRect = (x, z, r, pad = 0) => Math.abs(x - r.x) < r.hx + pad && Math.abs(z - r.z) < r.hz + pad;

// The ramps into the underground parking: from the street on the API's side down under the plaza (rich-tour.js, rtRampSpot).
export function rampSpot(i, side) {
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
