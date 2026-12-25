// The yard (only with the amenity in the API): a football pitch with goals and nets, a playground; and the street furniture.
import { BufferGeometry, Float32BufferAttribute, Group, LineBasicMaterial, LineSegments, Mesh, MeshBasicMaterial, RingGeometry } from 'three';
import { Kit, canvasTexture, plane } from './kit.js';
import { FIELD, PLAY, PLAZA, ROAD, STOP, RAMP_W, OUTLINES, busy } from './layout.js';
const edgeOnly = ([x, z]) => !busy(x, z, 0.8) && (!OUTLINES || Math.abs(z) > PLAZA.z - 6); // with the database's yard — only along the plaza's edge

export function football() {
  const g = new Group(), { hx, hz } = FIELD; g.position.set(FIELD.x, 0, FIELD.z); g.name = 'football';
  const tex = canvasTexture(1024, 656, (c, w, h) => {
    for (let i = 0; i < 12; i++) { c.fillStyle = i % 2 ? '#3f8a47' : '#4a9a50'; c.fillRect((i * w) / 12, 0, w / 12 + 1, h); }
    for (let i = 0; i < 9000; i++) { c.fillStyle = `rgba(${20 + Math.random() * 60},${70 + Math.random() * 80},30,.10)`; c.fillRect(Math.random() * w, Math.random() * h, 2, 3); }
    const k = w / (hx * 2), m = 0.7 * k; c.strokeStyle = '#f4f7ee'; c.lineWidth = 0.1 * k;
    c.strokeRect(m, m, w - 2 * m, h - 2 * m); c.beginPath(); c.moveTo(w / 2, m); c.lineTo(w / 2, h - m); c.stroke();
    c.beginPath(); c.arc(w / 2, h / 2, 2 * k, 0, 7); c.stroke(); c.fillStyle = '#f4f7ee'; c.beginPath(); c.arc(w / 2, h / 2, 0.14 * k, 0, 7); c.fill();
    for (const s of [0, 1]) { const x = s ? w - m : m; c.beginPath(); c.arc(x, h / 2, 3.6 * k, s ? Math.PI / 2 : -Math.PI / 2, s ? Math.PI * 1.5 : Math.PI / 2); c.stroke(); }
  });
  const f = plane(hx * 2, hz * 2, tex); f.rotation.x = -Math.PI / 2; f.position.y = 0.11; g.add(f);
  const k = new Kit(), net = [];
  k.box(0xc9cdc8, 0, 0.05, 0, hx * 2 + 0.5, 0.1, hz * 2 + 0.5);
  for (const s of [-1, 1]) {
    const x = s * (hx - 0.7), d = s * 1.0;
    for (const z of [-1.5, 1.5]) { k.cyl(0xf7f7f2, x, 1.1, z, 0.1, 2, 0.1); k.cyl(0xdadfd8, x + d * 0.5, 1.15, z, 0.05, 2.2, 0.05, 0, 0, s * 0.43); }
    k.cyl(0xf7f7f2, x, 2.1, 0, 0.1, 3.1, 0.1, 0, Math.PI / 2);
    for (let i = 0; i <= 15; i++) { const z = -1.5 + i * 0.2; net.push(x, 2.1, z, x + d, 0.1, z); }
    for (let i = 1; i <= 10; i++) { const u = i / 10; net.push(x + d * u, 2.1 - 2 * u, -1.5, x + d * u, 2.1 - 2 * u, 1.5); for (const z of [-1.5, 1.5]) net.push(x, 2.1 - 2 * u, z, x + d * u, 2.1 - 2 * u, z); }
  }
  // a low see-through fence on the long sides and behind the goals; the gate is at the plaza's side
  for (let i = -6; i <= 6; i++) for (const s of [-1, 1]) if (s < 0 || Math.abs(i) > 1) k.cyl(0x4c5a55, (i * hx) / 6, 0.85, s * (hz + 0.2), 0.06, 1.7, 0.06);
  for (const y of [0.5, 1.1, 1.68]) { k.box(0x4c5a55, 0, y, -hz - 0.2, hx * 2, 0.04, 0.04); for (const s of [-1, 1]) { k.box(0x4c5a55, s * (hx * 0.6), y, hz + 0.2, hx * 0.8, 0.04, 0.04); k.box(0x4c5a55, s * hx, y, 0, 0.04, 0.04, hz * 2 + 0.4); } }
  g.add(k.build());
  const lg = new BufferGeometry(); lg.setAttribute('position', new Float32BufferAttribute(net, 3)); g.add(new LineSegments(lg, new LineBasicMaterial({ color: 0xf2f5f0, transparent: true, opacity: 0.55 })));
  return g;
}
export function playground() {
  const g = new Group(); g.position.set(PLAY.x, 0, PLAY.z); g.name = 'playground';
  const tex = canvasTexture(1024, 682, (c, w, h) => {
    c.fillStyle = '#c96f4a'; c.fillRect(0, 0, w, h);
    const blob = (x, y, r, col) => { c.fillStyle = col; c.beginPath(); c.ellipse(x * w, y * h, r * w, r * w * 0.72, 0.4, 0, 7); c.fill(); };
    blob(0.22, 0.3, 0.2, '#3f8f93'); blob(0.75, 0.68, 0.24, '#e0a84e'); blob(0.55, 0.2, 0.11, '#58a067');
    for (let i = 0; i < 26000; i++) { c.fillStyle = Math.random() < 0.5 ? 'rgba(0,0,0,.09)' : 'rgba(255,255,255,.09)'; c.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
  });
  const f = plane(PLAY.hx * 2, PLAY.hz * 2, tex); f.rotation.x = -Math.PI / 2; f.position.y = 0.12; g.add(f);
  const k = new Kit(), steel = 0x9aa5a5, wood = 0xb9814d, red = 0xd2503c, teal = 0x2f8f93, yel = 0xe7b23f;
  k.box(0xc9cdc8, 0, 0.05, 0, PLAY.hx * 2 + 0.4, 0.12, PLAY.hz * 2 + 0.4);
  // the tower with the slide
  k.at(-6.5, 0.1, -2.5);
  for (const x of [-0.8, 0.8]) for (const z of [-0.8, 0.8]) k.cyl(wood, x, 1.6, z, 0.13, 3.2, 0.13);
  k.box(wood, 0, 1.45, 0, 1.7, 0.1, 1.7); for (const z of [-0.8, 0.8]) k.box(teal, 0, 1.85, z, 1.6, 0.7, 0.06); k.box(teal, -0.8, 1.85, 0, 0.06, 0.7, 1.6);
  k.box(red, 0.42, 3.45, 0, 1.25, 0.07, 2, 0, 0, -0.62); k.box(red, -0.42, 3.45, 0, 1.25, 0.07, 2, 0, 0, 0.62);
  k.box(yel, 2.25, 0.8, 0, 3.15, 0.06, 0.74, 0, 0, -0.46); for (const z of [-0.38, 0.38]) k.box(yel, 2.25, 0.92, z, 3.15, 0.28, 0.05, 0, 0, -0.46); k.box(yel, 3.85, 0.13, 0, 0.6, 0.06, 0.74);
  for (let i = 0; i < 6; i++) k.cyl(steel, -1.1 - 0.0 * i, 0.25 + i * 0.23, 0, 0.045, 0.8, 0.045, 0, Math.PI / 2); for (const z of [-0.4, 0.4]) k.cyl(steel, -1.1, 0.8, z, 0.06, 1.6, 0.06);
  // the swing frame (the seats move: main.js)
  k.at(5.5, 0.1, -4.2); for (const x of [-2.3, 2.3]) for (const z of [-0.8, 0.8]) k.cyl(teal, x, 1.2, z * 0.55, 0.09, 2.55, 0.09, 0, -z * 0.36);
  k.cyl(teal, 0, 2.4, 0, 0.1, 4.7, 0.1, 0, 0, Math.PI / 2);
  // the sandbox, the seesaw, two springs and the parents' benches
  k.at(5.2, 0.1, 3.4); k.box(0xe6cd98, 0, 0.1, 0, 3.6, 0.12, 3); for (const s of [-1, 1]) { k.box(wood, 0, 0.17, s * 1.6, 4, 0.3, 0.22); k.box(wood, s * 1.9, 0.17, 0, 0.22, 0.3, 3); }
  k.cyl(red, 0.7, 0.28, 0.3, 0.22, 0.26, 0.22).cyl(teal, -0.6, 0.26, -0.5, 0.2, 0.22, 0.2).ball(0xe6cd98, -0.2, 0.15, 0.6, 1.1, 0.5, 0.9);
  k.at(-1.2, 0.1, 4); k.cyl(steel, 0, 0.25, 0, 0.2, 0.5, 0.2); k.box(yel, 0, 0.52, 0, 3.4, 0.09, 0.3, 0.25, 0, 0.1);
  for (const x of [0.4, 2]) { k.at(x, 0.1, -0.6); k.cyl(steel, 0, 0.22, 0, 0.2, 0.42, 0.2).ball(x > 1 ? red : teal, 0, 0.6, 0, 0.4, 0.42, 0.95).ball(x > 1 ? red : teal, 0, 0.9, 0.42, 0.28, 0.3, 0.34); }
  for (const x of [-8.5, -4.5, 1.5]) bench(k.at(x, 0.1, 7.1), Math.PI);
  k.at(); g.add(k.build()); return g;
}
export function bench(k, ry = 0) { // sits 3, the back behind −z
  const c = Math.cos(ry), s = Math.sin(ry), p = (x, z) => [x * c + z * s, -x * s + z * c];
  const b = (col, x, y, z, sx, sy, sz, rx = 0) => { const [X, Z] = p(x, z); k.box(col, X, y, Z, sx, sy, sz, ry, rx); };
  for (const z of [-0.18, 0, 0.18]) b(0xa9713f, 0, 0.45, z, 1.8, 0.05, 0.14); for (const y of [0.66, 0.84]) b(0xa9713f, 0, y, -0.28, 1.8, 0.14, 0.04, -0.18);
  for (const x of [-0.75, 0.75]) { b(0x2f3a3a, x, 0.22, 0, 0.06, 0.44, 0.48); b(0x2f3a3a, x, 0.68, -0.26, 0.06, 0.55, 0.05, -0.18); }
}
export function street(ramps, t) {
  const g = new Group(), k = new Kit(), dark = 0x2c3838, curb = 0xd9d6cc; g.name = 'street';
  // curbs along the roadway, lowered at the zebras and the ramps
  const gaps = (side) => ramps.filter((r) => (side.x ? r.dx && Math.sign(r.x) === side.x : r.dz && Math.sign(r.z) === side.z)).map((r) => [side.x ? r.z : r.x, RAMP_W / 2 + 0.6]);
  const line = (from, to, holes, put) => { const h = holes.map(([c, w]) => [c - w, c + w]).sort((a, b) => a[0] - b[0]); let a = from; for (const [x, y] of h.concat([[to, to]])) { if (x > a) put((a + x) / 2, x - a); a = Math.max(a, y); } };
  for (const s of [-1, 1]) {
    line(-PLAZA.x, PLAZA.x, gaps({ z: s }).concat([[0, 2.7]]), (c, l) => k.box(curb, c, 0.05, s * (PLAZA.z + 0.02), l, 0.22, 0.28));
    line(-PLAZA.z, PLAZA.z, gaps({ x: s }), (c, l) => k.box(curb, s * (PLAZA.x + 0.02), 0.05, c, 0.28, 0.22, l));
    line(-PLAZA.x, PLAZA.x, [[0, 2.7]], (c, l) => k.box(curb, c, 0.02, s * (ROAD.z + 6.05), l, 0.2, 0.28));
  }
  const lamps = [];
  for (const s of [-1, 1]) for (const x of [-1, 1]) for (const far of [0, 1]) { // a traffic light at every corner of both zebras
    const px = x * 3.1, pz = s * (far ? ROAD.z + 6.6 : PLAZA.z - 0.5), ry = x > 0 ? Math.PI / 2 : -Math.PI / 2; k.cyl(dark, px, 1.6, pz, 0.11, 3.2, 0.11); k.box(dark, px, 3.1, pz, 0.3, 0.95, 0.28);
    const face = far ? -1 : 1; // the pedestrian signal looks across the road
    k.box(dark, px, 2.25, pz + s * face * 0.02, 0.28, 0.5, 0.2);
    lamps.push({ x: px, z: pz, car: x, s, walk: s * face });
  }
  const E = PLAZA.z - 2.4; // the bins and benches along the plaza's edge (ChatGPT's yard ones only where the ground is free)
  for (const [x, z] of [[-22, E], [12, E], [-12, E], [53, E], [-56, E], [15.2, 8], [-15.2, 8], [-27.5, -20], [27.5, -20]].filter(edgeOnly)) { k.cyl(0x3e5350, x, 0.5, z, 0.46, 0.8, 0.46).cyl(dark, x, 0.93, z, 0.5, 0.07, 0.5); }
  for (const [x, z, r] of [[-18, E + 0.3, Math.PI], [18, E + 0.3, Math.PI], [-52, E + 0.3, Math.PI], [-20.5, -20, Math.PI / 2], [20.5, -20, -Math.PI / 2]].filter(edgeOnly)) { k.at(x, 0.06, z); bench(k, r); } k.at();
  // the bus stop
  k.at(STOP.x, 0.06, STOP.z); for (const x of [-2, 2]) k.box(dark, x, 1.25, -0.55, 0.09, 2.5, 0.09).box(dark, x, 1.25, 0.6, 0.09, 2.5, 0.09); k.box(0x27413f, 0, 2.55, 0.05, 4.6, 0.12, 1.8); k.box(0x9fc2c6, 0, 1.35, -0.58, 4, 1.8, 0.03); bench(k, 0);
  k.cyl(dark, 3.4, 1.4, 0.9, 0.07, 2.8, 0.07).box(0x1f6fb2, 3.4, 2.6, 0.9, 0.62, 0.62, 0.05).box(0xffffff, 3.4, 2.62, 0.93, 0.4, 0.26, 0.02); k.at();
  // pavement along the streets: paving of another tone on the plaza's edge
  const cut = (side) => gaps(side).map(([c]) => [c, RAMP_W / 2 + 0.27]);
  for (const s of [-1, 1]) { line(-(PLAZA.x - 0.2), PLAZA.x - 0.2, cut({ z: s }), (c, l) => k.box(0xc7bfae, c, 0.035, s * (PLAZA.z - 2.2), l, 0.06, 4.1)); line(-(PLAZA.z - 4.3), PLAZA.z - 4.3, cut({ x: s }), (c, l) => k.box(0xc7bfae, s * (PLAZA.x - 2.1), 0.03, c, 4, 0.06, l)); }
  g.add(k.build()); return { group: g, lamps };
}
// Warm pools of light under the lamps at night (additive rings, no real lights: they are dear on a phone).
export function glowTexture() { return canvasTexture(128, 128, (c) => { const r = c.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,214,150,.9)'); r.addColorStop(0.4, 'rgba(255,196,120,.35)'); r.addColorStop(1, 'rgba(255,180,90,0)'); c.fillStyle = r; c.fillRect(0, 0, 128, 128); }); }
