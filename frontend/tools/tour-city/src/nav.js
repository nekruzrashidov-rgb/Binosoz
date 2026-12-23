// Where people can walk: a 1 m grid of the plaza and the far pavements. Buildings, trees, the fountain, ramps and fences are
// closed, the roadway is open only on the zebras, lawns are dear. A*, then the path is straightened.
import { BLOCKS, HALF, FOUNTAIN, FIELD, PLAY, PLAZA, ROAD, RAMP_W, STOP, OUTLINES, inOutline, inRect } from './layout.js';
// the grid covers the plaza, the streets and the far pavements (ChatGPT's plaza: 170 × 130 m)
const W = 2 * Math.ceil(ROAD.x + 10), H = 2 * Math.ceil(ROAD.z + 14), OX = -W / 2, OZ = -H / 2;
const near = (ring, x, z, d) => { for (let i = 0; i < ring.length; i++) { const a = ring[i], b = ring[(i + 1) % ring.length], ux = b.x - a.x, uz = b.z - a.z, q = Math.max(0, Math.min(1, ((x - a.x) * ux + (z - a.z) * uz) / (ux * ux + uz * uz || 1))); if (Math.hypot(x - a.x - ux * q, z - a.z - uz * q) < d) return true; } return false; };
export class Nav {
  constructor(o) {
    this.c = new Float32Array(W * H).fill(1); const c = this.c;
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      const x = OX + i + 0.5, z = OZ + j + 0.5, ax = Math.abs(x), az = Math.abs(z); let v = 1;
      const plaza = ax < PLAZA.x - 0.4 && az < PLAZA.z - 0.4, far = az > ROAD.z + 6.6 && az < ROAD.z + 12 && ax < PLAZA.x;
      if (!plaza && !far) v = ax < 3 && az < ROAD.z + 7 ? 1.2 : 0;
      if (v && o.lawns.some((r) => inRect(x, z, r, 0.2))) v = 9;
      if (OUTLINES ? OUTLINES.some((r) => inOutline(r, x, z) || near(r, x, z, 0.7)) : BLOCKS.some((b) => ax >= 0 && Math.abs(x - b.x) < HALF.x + 0.7 && Math.abs(z - b.z) < HALF.z + 0.6)) v = 0;
      if (FOUNTAIN && Math.hypot(x - FOUNTAIN.x, z - FOUNTAIN.z) < FOUNTAIN.r + 0.7) v = 0;
      if (o.field && FIELD && inRect(x, z, FIELD, 0.8)) v = 0;
      if (o.play && PLAY && inRect(x, z, PLAY, 0.6)) v = v && 5;
      if (Math.abs(x - STOP.x) < 2.4 && Math.abs(z - STOP.z) < 0.9) v = 0;
      for (const r of o.ramps) { const u = (x - r.x) * r.dx + (z - r.z) * r.dz, w = Math.abs((x - r.x) * r.dz + (z - r.z) * r.dx); if (u > -1 && u < r.len + 1 && w < RAMP_W / 2 + 0.8) v = 0; }
      if (o.solid.some((s) => Math.hypot(x - s.x, z - s.z) < s.r + 0.45)) v = 0;
      c[j * W + i] = v;
    }
  }
  cell(x, z) { const i = Math.floor(x - OX), j = Math.floor(z - OZ); return i < 0 || j < 0 || i >= W || j >= H ? -1 : j * W + i; }
  cost(x, z) { const k = this.cell(x, z); return k < 0 ? 0 : this.c[k]; }
  free(x, z) { // the nearest open cell
    if (this.cost(x, z)) return [x, z];
    for (let r = 1; r < 14; r++) for (let a = 0; a < 16; a++) { const X = x + Math.cos((a * Math.PI) / 8) * r, Z = z + Math.sin((a * Math.PI) / 8) * r; const v = this.cost(X, Z); if (v && v < 4) return [X, Z]; }
    return null;
  }
  clear(ax, az, bx, bz, max) { const d = Math.hypot(bx - ax, bz - az), n = Math.ceil(d / 0.4); for (let i = 0; i <= n; i++) { const v = this.cost(ax + ((bx - ax) * i) / n, az + ((bz - az) * i) / n); if (!v || v > max) return false; } return true; }
  path(ax, az, bx, bz) {
    const A = this.free(ax, az), B = this.free(bx, bz); if (!A || !B) return null;
    const s = this.cell(...A), e = this.cell(...B), g = new Map([[s, 0]]), from = new Map(), heap = [[0, s]], ex = e % W, ez = (e / W) | 0;
    const push = (v) => { heap.push(v); let i = heap.length - 1; while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
    const pop = () => { const r = heap[0], l = heap.pop(); if (heap.length) { heap[0] = l; let i = 0; for (;;) { let m = 2 * i + 1; if (m >= heap.length) break; if (m + 1 < heap.length && heap[m + 1][0] < heap[m][0]) m++; if (heap[i][0] <= heap[m][0]) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } } return r; };
    const done = new Set();
    while (heap.length) {
      const k = pop()[1]; if (k === e) break; if (done.has(k)) continue; done.add(k); const x = k % W, z = (k / W) | 0;
      for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
        if (!dx && !dz) continue; const X = x + dx, Z = z + dz; if (X < 0 || Z < 0 || X >= W || Z >= H) continue; const n = Z * W + X; if (!this.c[n] || (dx && dz && (!this.c[z * W + X] || !this.c[Z * W + x]))) continue;
        const v = g.get(k) + Math.hypot(dx, dz) * this.c[n]; if (v < (g.get(n) ?? 1e9)) { g.set(n, v); from.set(n, k); push([v + Math.hypot(X - ex, Z - ez), n]); }
      }
    }
    if (!g.has(e)) return null;
    const p = []; for (let k = e; k != null; k = from.get(k)) p.push([OX + (k % W) + 0.5, OZ + ((k / W) | 0) + 0.5]); p.reverse(); p[0] = A; p[p.length - 1] = B;
    const out = [p[0]]; let i = 0; while (i < p.length - 1) { let j = Math.min(p.length - 1, i + 40); while (j > i + 1 && !this.clear(...p[i], ...p[j], Math.max(1.3, this.cost(...p[i])))) j--; out.push(p[j]); i = j; } return out;
  }
}
