// Plane geometry for the drawings and the Blender scenes (metres; x to the right, y down the plan, as in the site's code).
// A point is { x, y }; a polygon is a list of points.

export const E = 1e-6;
export const P = (p) => (Array.isArray(p) ? { x: +p[0], y: +p[1] } : { x: +p.x, y: +p.y });
export const sub = (a, b) => ({ x: a.x - b.x, y: a.y - b.y });
export const add = (a, b) => ({ x: a.x + b.x, y: a.y + b.y });
export const mul = (a, k) => ({ x: a.x * k, y: a.y * k });
export const dot = (a, b) => a.x * b.x + a.y * b.y;
export const len = (a) => Math.hypot(a.x, a.y);
export const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const norm = (a) => { const l = len(a); return l < E ? { x: 0, y: 0 } : { x: a.x / l, y: a.y / l }; };
export const rot = (p, ang) => { const c = Math.cos(ang), s = Math.sin(ang); return { x: p.x * c - p.y * s, y: p.x * s + p.y * c }; };
export const edges = (poly) => poly.map((p, i) => [p, poly[(i + 1) % poly.length]]);
export const round = (v, k = 3) => Math.round(v * 10 ** k) / 10 ** k;

export function area(poly) {
  let s = 0;
  for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length]; s += a.x * b.y - b.x * a.y; }
  return Math.abs(s) / 2;
}
export function bbox(polys) {
  const pts = polys.flat();
  const xs = pts.map((p) => p.x), ys = pts.map((p) => p.y);
  return { x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys) };
}
export function contains(poly, p) {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i], b = poly[j];
    if ((a.y > p.y) !== (b.y > p.y) && p.x < (b.x - a.x) * (p.y - a.y) / (b.y - a.y) + a.x) c = !c;
  }
  return c;
}
export function segDist(p, a, b) {
  const ab = sub(b, a), l2 = dot(ab, ab);
  const t = l2 < E ? 0 : Math.max(0, Math.min(1, dot(sub(p, a), ab) / l2));
  return dist(p, add(a, mul(ab, t)));
}
function cross(o, a, b) { return (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x); }
export function segsCross(a, b, c, d) {
  const d1 = cross(c, d, a), d2 = cross(c, d, b), d3 = cross(a, b, c), d4 = cross(a, b, d);
  return ((d1 > E && d2 < -E) || (d1 < -E && d2 > E)) && ((d3 > E && d4 < -E) || (d3 < -E && d4 > E));
}
// Distance between two segments (0 when they cross).
export function segSegDist(a, b, c, d) {
  if (segsCross(a, b, c, d)) return 0;
  return Math.min(segDist(a, c, d), segDist(b, c, d), segDist(c, a, b), segDist(d, a, b));
}
// Distance from a convex polygon to a segment (0 when they overlap).
export function polySegDist(poly, a, b) {
  if (contains(poly, a) || contains(poly, b)) return 0;
  return Math.min(...edges(poly).map(([p, q]) => segSegDist(p, q, a, b)));
}
// Two convex polygons overlap (separating axis theorem); touching within tol does not count.
export function overlaps(A, B, tol = 0.005) {
  for (const poly of [A, B]) {
    for (const [p, q] of edges(poly)) {
      const n = norm({ x: -(q.y - p.y), y: q.x - p.x });
      const pa = A.map((v) => dot(v, n)), pb = B.map((v) => dot(v, n));
      if (Math.max(...pa) <= Math.min(...pb) + tol || Math.max(...pb) <= Math.min(...pa) + tol) return false;
    }
  }
  return true;
}
// The common part of two segments on one line, or null.
export function overlap(p1, p2, q1, q2, tol = 2e-3) {
  const d = sub(p2, p1), L = len(d); if (L < E) return null;
  const u = mul(d, 1 / L);
  const off = (q) => Math.abs((q.x - p1.x) * u.y - (q.y - p1.y) * u.x);
  if (off(q1) > tol || off(q2) > tol) return null;
  const t = (q) => dot(sub(q, p1), u);
  const a = Math.max(0, Math.min(t(q1), t(q2))), b = Math.min(L, Math.max(t(q1), t(q2)));
  if (b - a < 0.05) return null;
  return { a: add(p1, mul(u, a)), b: add(p1, mul(u, b)), t0: a, t1: b };
}
// A rectangle (w along the angle a, d across) around its centre c.
export function rect(c, w, d, a) {
  return [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]].map(([x, y]) => add(c, rot({ x, y }, a)));
}
// The inward normal of edge p→q of a polygon.
export function inward(poly, p, q) {
  const u = norm(sub(q, p)), n = { x: -u.y, y: u.x }, m = mul(add(p, q), 0.5);
  return contains(poly, add(m, mul(n, 0.05))) ? n : mul(n, -1);
}
// SHA-1-free stable hash (FNV-1a, 32 bits) of a string, as 8 hex digits.
export function hash(str) {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return h.toString(16).padStart(8, '0');
}
