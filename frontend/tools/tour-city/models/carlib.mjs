// The cars of the tour: where they come from, which materials are paint, glass and lights, what is cut off (badges, letters, plates).
// Used by cars.mjs (compresses) and comp.mjs (finds the pieces to cut). Sources are outside the repository; authors — frontend/img/rich/CREDITS.md.
const same = (m, f) => f.slice(0, 3);
const dark = (m, f) => f.slice(0, 3).map((x) => Math.max(0.015, x));
const white = () => [1, 1, 1];
const S1 = '../sketchfab/', S2 = '../sketchfab2/';
export const CARS = {
  sonata: { file: S1 + '20_hyundai_sonata__rover.glb', length: 4.9, drop: /^(logo|plate|text|Shadow|shadow|Body\.001|axle|flag|lidar|lights_28|nuts|wheel\.00[567]|camera)/, wheel: /^(FL|FR|RL|RR)_/,
    part: (m, g) => (g !== 'body' ? 'trim' : /^(paint|red)/.test(m) ? 'paint' : m === 'lights' ? 'front' : /^(tail|brake)/.test(m) ? 'rear' : 'trim'),
    color: (m, f, p) => (p === 'paint' ? ({ 1: [0.92, 0.92, 0.92], 2: [0.84, 0.84, 0.84], 3: [1, 1, 1] })[m.slice(-1)] : f.slice(0, 3)) },
  hiace: { file: S1 + 'low_poly_2013_toyota_hiace.glb', length: 4.7, dropMat: /BADGE|glass_with|^glass$|white/, wheel: /wheel(\.\d+)?$/,
    part: (m, g) => (g !== 'body' ? 'trim' : m === 'base' ? 'paint' : m === 'window' ? 'glass' : /^headlight/.test(m) ? 'front' : /tail|brake/.test(m) ? 'rear' : 'trim'),
    color: (m, f, p) => (p === 'paint' ? [1, 1, 1] : m === 'indicator_light' ? [0.8, 0.35, 0.05] : m === 'rubber' ? [0.02, 0.02, 0.02] : m === 'hubcaps' || m === 'wheel' ? [0.42, 0.43, 0.44] : dark(m, f)) },
  bus: { file: '../out/src/bus.glb', length: 11.75, ratio: 1, low: 0.5, wheel: /^(FL|FR|RL|RR)_/, // our own model (bus.py)
    part: (m, g) => (g !== 'body' ? 'trim' : ({ paint: 'paint', lower: 'paint', glass: 'glass', front: 'front', rear: 'rear' })[m] || 'trim'), color: same },
  vestasw: { file: S2 + 'lada_vesta_sw_ng.glb', length: 4.42, drop: /^(badges|plate|shadow)/, wheel: /^(FL|FR|RL|RR)_/,
    part: (m, g) => (g !== 'body' ? 'trim' : /^paint/.test(m) ? 'paint' : m === 'lights' ? 'front' : /^(tai|brake)/.test(m) ? 'rear' : 'trim'),
    color: (m, f, p) => (p === 'paint' ? ({ 1: [0.94, 0.94, 0.94], 2: [0.84, 0.84, 0.84], 3: [1, 1, 1] })[m.slice(-1)] : dark(m, f)) },
  vesta: { file: S2 + 'low_poly_lada_vesta.glb', length: 4.41, ratio: 1, low: 0.6, wheel: /^(FR|FL|BR|BL)_Wheel/, smooth: 32,
    part: (m, g) => (g !== 'body' ? 'trim' : ({ CarPaint: 'paint', FrontLights: 'front', Window: 'glass', RearLights: 'rear' })[m] || 'trim'),
    color: (m, f, p) => (p === 'paint' ? white() : m === 'Rims' ? [0.45, 0.46, 0.47] : [0.025, 0.026, 0.028]) },
  volvo: { file: S2 + 'volvo_ex30_-_free_low_poly.glb', length: 4.23, wheel: /^(FL|FR|RL|RR)(tire|rim)/, smooth: 32,
    part: (m, g) => (g !== 'body' ? 'trim' : m === 'Main_color' ? 'paint' : m === 'Glass' ? 'glass' : /^Headlights/.test(m) ? 'front' : /^(Backlights|reflectors)/.test(m) ? 'rear' : 'trim'),
    color: (m, f, p) => (p === 'paint' ? white() : m === 'Turnsignal' ? [0.8, 0.35, 0.05] : /^tire/.test(m) ? [0.02, 0.02, 0.02] : /^rimmain/.test(m) ? [0.07, 0.072, 0.075] : /^rimsec/.test(m) ? [0.5, 0.52, 0.54] : /^(Mirror|reverselights)/.test(m) ? [0.5, 0.52, 0.54] : dark(m, f)) },
  tucson: { file: S2 + '2015_hyundai_tucson.glb', length: 4.475, drop: /(interior|driving_wh)/, wheel: /_(FR|FL|BR|BL)_wheel/, smooth: 32, cut: [[-0.12, 0.12, 0.7, 0.9, 2.05, 2.3], [-0.12, 0.12, 1.03, 1.17, -2.3, -2.1]],
    part: (m, g) => (g !== 'body' ? 'trim' : m === 'varnish' ? 'paint' : m === 'glass' ? 'glass' : m === 'front_lamps' ? 'front' : m === 'brakelights_red' ? 'rear' : 'trim'),
    color: (m, f, p) => (p === 'paint' ? white() : /blinker/.test(m) ? [0.8, 0.35, 0.05] : /^mirror|rearlights/.test(m) ? [0.6, 0.62, 0.64] : m === 'wheel_rubber' ? [0.02, 0.02, 0.02] : m === 'black_plastic' ? [0.03, 0.031, 0.033] : /^(chrome|metal)$/.test(m) ? [0.55, 0.57, 0.59] : dark(m, f)) },
  octavia: { file: S2 + 'low-poly_skoda_octavia_rs_2020.glb', length: 4.7, turn: 'x', dropMat: /^material_7$/, wheel: /^[23](\.\d+)?_\d+$/, smooth: 30,
    cut: [[-0.28, 0.28, 0.32, 0.48, 2.3, 2.4, /^material(_5)?$/], [-0.06, 0.06, 0.69, 0.79, 2.15, 2.3, /_5$/], [-0.34, 0.34, 0.72, 1, -2.35, -2.2, /^material(_5)?$/]],
    part: (m, g) => (g !== 'body' ? 'trim' : /^material(_2)?$/.test(m) ? 'paint' : /_[16]$/.test(m) ? 'glass' : m === 'material_3' ? 'front' : m === 'material_9' ? 'rear' : 'trim'),
    color: (m, f, p) => (p === 'paint' ? white() : /_[58]$/.test(m) ? [0.5, 0.52, 0.54] : [0.03, 0.031, 0.033]) },
  elantra: { file: S2 + 'hyundai_elantra_n_2021.glb', length: 4.68, ratio: 0.055, low: 0.022, error: [0.004, 0.02], cut: [[-0.2, 0.2, 0.45, 0.65, 2.25, 2.4, /wireframes/], [-0.2, 0.25, 0.68, 0.86, -2.35, -2.15, /wireframes/]], drop: /^(brakes|wheel cover|wheels cover)/, wheel: /^(main shape|main iron|second main shape|front left tire|Plane|idk this one)/, smooth: 35,
    part: (m, g, q) => (g !== 'body' ? 'trim' : /light_glass/.test(m) ? (q && q.pos[0][2] < 0 ? 'rear' : 'front') : m === 'Procedural_Car_paint' ? 'paint' : /windshield/.test(m) ? 'glass' : m === 'front_light' ? 'front' : m === 'back_lighting' ? 'rear' : 'trim'),
    color: (m, f, p) => (p === 'paint' ? white() : /Tire|pearl_black|air_filter|wireframes|Black/.test(m) ? [0.025, 0.026, 0.028] : /light_glass/.test(m) ? [0.35, 0.37, 0.39] : /iron|Iron|Metal|metal|Material\.003/.test(m) ? [0.4, 0.41, 0.42] : dark(m, f)) },
};
const mul = (m, p) => [0, 1, 2].map((r) => m[r] * p[0] + m[4 + r] * p[1] + m[8 + r] * p[2] + m[12 + r]);
export const bounds = (ps) => { const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; ps.forEach((q) => q.pos.forEach((p) => p.forEach((v, i) => { lo[i] = Math.min(lo[i], v); hi[i] = Math.max(hi[i], v); }))); return [lo, hi]; };
// The source as parts { mat, pos, idx, wheel } in metres: the nose to +z, the ground at y = 0, the middle at x = z = 0.
export async function readCar(io, c) {
  const src = await io.read(c.file), parts = [];
  const walk = (n, names) => {
    const path = names.concat(n.getName());
    if (c.drop && path.some((x) => c.drop.test(x))) return;
    if (n.getMesh()) for (const p of n.getMesh().listPrimitives()) {
      const mat = p.getMaterial(); if (c.dropMat && c.dropMat.test(mat.getName())) continue;
      const a = p.getAttribute('POSITION'), m = n.getWorldMatrix(), pos = [], t = [];
      for (let i = 0; i < a.getCount(); i++) { let v = mul(m, a.getElement(i, t)); if (c.turn === 'x') v = [v[2], v[1], -v[0]]; pos.push(v); }
      const det = m[0] * (m[5] * m[10] - m[6] * m[9]) - m[4] * (m[1] * m[10] - m[2] * m[9]) + m[8] * (m[1] * m[6] - m[2] * m[5]);
      const idx = p.getIndices() ? Array.from(p.getIndices().getArray()) : pos.map((_, i) => i); if (det < 0) for (let i = 0; i < idx.length; i += 3) [idx[i], idx[i + 1]] = [idx[i + 1], idx[i]];
      parts.push({ mat, pos, idx, wheel: path.some((x) => c.wheel.test(x)) });
    }
    n.listChildren().forEach((k) => walk(k, path));
  };
  src.getRoot().listScenes()[0].listChildren().forEach((n) => walk(n, []));
  const [lo, hi] = bounds(parts), k = c.length / (hi[2] - lo[2]), off = [(lo[0] + hi[0]) / 2, bounds(parts.filter((q) => q.wheel))[0][1], (lo[2] + hi[2]) / 2];
  parts.forEach((q) => (q.pos = q.pos.map((p) => p.map((v, i) => (v - off[i]) * k))));
  // `cut`: boxes [x0, x1, y0, y1, z0, z1, material?]; a connected piece that lies wholly inside one is dropped
  if (c.cut) for (const q of parts) if (!q.wheel) {
    const gone = new Set(); for (const p of pieces(q)) if (c.cut.some((b) => (!b[6] || b[6].test(q.mat.getName())) && [0, 1, 2].every((i) => p.lo[i] >= b[i * 2] && p.hi[i] <= b[i * 2 + 1]))) p.tri.forEach((t) => gone.add(t));
    if (gone.size) { q.idx = q.idx.filter((_, i) => !gone.has(Math.floor(i / 3))); c.gone = (c.gone || 0) + gone.size; }
  }
  return parts.filter((q) => q.idx.length);
}
// Connected pieces of a part (corners at the same place are one corner): { tri: [numbers of triangles], lo, hi }.
export function pieces(q) {
  const id = new Map(), at = q.pos.map((p) => { const k = p.map((v) => Math.round(v * 5000)).join(); if (!id.has(k)) id.set(k, id.size); return id.get(k); });
  const up = [...Array(id.size).keys()], find = (i) => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; };
  for (let i = 0; i < q.idx.length; i += 3) { const a = find(at[q.idx[i]]); up[find(at[q.idx[i + 1]])] = a; up[find(at[q.idx[i + 2]])] = find(a); }
  const out = new Map();
  for (let i = 0; i < q.idx.length; i += 3) {
    const r = find(at[q.idx[i]]); if (!out.has(r)) out.set(r, { tri: [], lo: [1e9, 1e9, 1e9], hi: [-1e9, -1e9, -1e9] });
    const p = out.get(r); p.tri.push(i / 3); for (let k = 0; k < 3; k++) q.pos[q.idx[i + k]].forEach((v, j) => { p.lo[j] = Math.min(p.lo[j], v); p.hi[j] = Math.max(p.hi[j], v); });
  }
  return [...out.values()];
}
