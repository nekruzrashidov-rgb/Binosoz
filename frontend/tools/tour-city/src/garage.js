// The underground parking inside (opened from the tour's «Паркинг» and the lifts): the same car models as on the street stand in
// the bays, some bays are empty; one car at a time comes down the ramp, waits for the barrier, parks nose-in or tail-in and
// later leaves. The room is the tour's: 28 × 22 m, bays along both walls, the lifts at −z, the ramp at +z.
import { Group, Mesh, MeshBasicMaterial, PlaneGeometry } from 'three';
import { Kit, canvasTexture, plane } from './kit.js';

const BAY_X = 8.15, STEP = 2.41, GATE = 11.4, TOP = 27, RISE = 2.9, RUN = 13, SPEED = 2.8, BACK = 1.15;
const bayZ = (k) => k * STEP + 1.17;
const MOVING = [[1, -2], [-1, -2], [1, 1], [-1, 1]]; // bays between the columns: there is room to turn into them
export const rampY = (z) => Math.max(0, Math.min(1, (z - GATE - 0.2) / RUN)) * RISE;

// A line of points sampled by its length; beyond the ends it goes straight on (the axles are ahead of and behind the middle).
class Way {
  constructor(p) { this.p = p; this.l = [0]; for (let i = 1; i < p.length; i++) this.l.push(this.l[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); this.length = this.l[this.l.length - 1]; }
  at(s) { let i = 1; while (i < this.p.length - 1 && this.l[i] < s) i++; const a = this.p[i - 1], b = this.p[i], k = (s - this.l[i - 1]) / (this.l[i] - this.l[i - 1]); return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; }
}
// From the lane (x) into the bay: the quarter turn starts at z0 + k·R.
function turn(lane, side, z0, k) {
  const R = Math.sign(lane) === side ? 4 : 4.4, cx = lane + side * R, cz = z0 + k * R, p = [];
  for (let i = 0; i <= 14; i++) { const a = (i / 14) * (Math.PI / 2); p.push([cx - side * R * Math.cos(a), cz - k * R * Math.sin(a)]); }
  p.push([side * BAY_X, z0]); return p;
}
export function garage(api, o) { // api: makeCar(name, color, taxi, parent), paints, kinds (models that stand here), t; o: level, spaces, free, visitor(), still
  const g = new Group(), { t } = api, kit = new Kit(); g.name = 'garage'; g.userData.rtSkip = true;
  // ---------- the ramp, the barriers, the board ----------
  const tilt = Math.atan2(RISE, RUN), run = Math.hypot(RISE, RUN), mid = GATE + 0.2 + RUN / 2;
  kit.box(0x565d60, 0, RISE / 2 - 0.06, mid, 6.2, 0.12, run, 0, -tilt).box(0x565d60, 0, RISE - 0.06, GATE + RUN + 2.2, 6.2, 0.12, 4.2);
  for (const s of [-1, 1]) kit.box(0x8f979a, s * 3.2, 4.2, GATE + 8.1, 0.2, 9.6, 17.4).box(0xe8b23c, s * 3.08, 0.9, mid, 0.04, 0.16, run, 0, -tilt);
  for (let i = 0; i < 5; i++) kit.box(0xf0d9a0, 0, RISE * ((i + 0.5) / 5) + 0.02, GATE + 0.2 + RUN * ((i + 0.5) / 5), 0.1, 0.02, 1.1, 0, -tilt);
  kit.box(0x565d60, 0, -0.06, 11.35, 6.2, 0.12, 0.9); // the floor between the room and the slope
  kit.light('box', 0xcfe2ee, 0, 4.6, GATE + RUN + 4.3, 6.2, 6.4, 0.1); // daylight at the top
  for (const s of [-1, 1]) kit.box(0xd9dcdc, s * 2.82, 0.5, GATE - 0.1, 0.26, 1.0, 0.26).box(0xc8472b, s * 2.82, 1.03, GATE - 0.1, 0.28, 0.06, 0.28);
  g.add(kit.build(false));
  const arm = (s) => { const a = new Group(), k = new Kit(); for (let i = 0; i < 6; i++) k.box(i % 2 ? 0xd6382a : 0xf4f4f0, -s * (0.22 + i * 0.43), 0, 0, 0.43, 0.09, 0.05); a.add(k.build(false)); a.position.set(s * 2.82, 0.92, GATE - 0.1); g.add(a); return { a, s, open: 0, want: 0 }; };
  const gates = { in: arm(1), out: arm(-1) }; // into the parking on the right, out on the right: lanes x = +1.5 and −1.5
  const lamp = (x, c) => { const m = new Mesh(new PlaneGeometry(0.2, 0.2), new MeshBasicMaterial({ color: c })); m.position.set(x, 3.2, 10.86); m.rotation.y = Math.PI; g.add(m); return m; };
  const red = lamp(-2.5, '#4a1712'), green = lamp(-2.22, '#27e06a');
  const text = o.free != null ? t('city.freeSpaces', { n: o.free }) : o.spaces != null ? t('sign.spaces', { n: o.spaces }) : null;
  if (text) {
    const b = plane(4, 0.46, canvasTexture(1024, 118, (c, w, h) => { c.fillStyle = '#0d1a16'; c.fillRect(0, 0, w, h); c.fillStyle = '#5cf0a0'; c.font = '700 62px Onest, Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, w / 2, h / 2 + 3, w - 40); }), { basic: true });
    b.position.set(0.1, 3.2, 10.86); b.rotation.y = Math.PI; g.add(b);
  }
  const arrowTex = canvasTexture(128, 256, (c) => { c.fillStyle = '#fff'; c.fillRect(50, 96, 28, 150); c.beginPath(); c.moveTo(64, 6); c.lineTo(114, 106); c.lineTo(14, 106); c.fill(); });
  for (const z of [8.2, 1.2, -5.6]) for (const s of [1, -1]) { const a = plane(0.7, 1.4, arrowTex, { basic: true, transparent: true }); a.material.opacity = 0.8; a.rotation.set(-Math.PI / 2, 0, s > 0 ? 0 : Math.PI); a.position.set(s * 1.5, 0.02, z); g.add(a); }
  // ---------- the cars ----------
  const cars = [], make = (i) => { const n = api.kinds[i % api.kinds.length], tone = api.paints[n], m = api.makeCar(n, tone[(i * 3 + 1) % tone.length], false, g); const c = { obj: m.outer, wheels: m.wheels, head: m.head, tail: m.tail, length: m.length, half: m.half, yaw: 0, roll: 0 }; cars.push(c); return c; };
  const put = (c, x, z, yaw) => { c.obj.position.set(x, rampY(z), z); c.yaw = yaw; c.obj.rotation.set(0, yaw, 0); };
  let n = 0; const still = o.phone ? 4 : 8;
  for (const s of [1, -1]) for (let k = -3; k <= 3; k++) { if (MOVING.some((m) => m[0] === s && m[1] === k) || (k + (s > 0 ? 1 : 0)) % 4 === 0 || n >= still) continue; put(make(n++), s * BAY_X, bayZ(k), ((k + n) % 2 ? s : -s) * Math.PI / 2); }
  const bays = MOVING.map(([side, k]) => ({ side, z: bayZ(k), car: null, nose: true }));
  for (const i of [0, 3]) { const b = bays[i], c = make(n++); b.car = c; put(c, b.side * BAY_X, b.z, b.side * Math.PI / 2); }
  const spare = [make(n++), make(n++)]; spare.forEach((c) => { c.obj.visible = false; });
  let job = null, wait = 1.5, turnNo = 0, done = { in: 0, out: 0 };
  function begin() {
    const full = bays.filter((b) => b.car), empty = bays.filter((b) => !b.car), come = empty.length > 2 || (empty.length > 1 && turnNo % 2 === 0); turnNo++;
    if (come && spare.length) {
      const b = empty[turnNo % empty.length], c = spare.shift(), nose = turnNo % 3 !== 0; c.obj.visible = true; b.car = c; b.nose = nose;
      const legs = nose ? [{ way: new Way([[1.5, TOP], ...turn(1.5, b.side, b.z, 1)]) }] : [{ way: new Way([[1.5, TOP], [1.5, b.z - (b.side > 0 ? 4 : 4.4)]]) }, { way: new Way(turn(1.5, b.side, b.z, -1)), back: true }];
      job = { c, legs, i: 0, s: 0, v: SPEED, gate: gates.in, kind: 'in' }; place(c, legs[0], 0);
    } else if (full.length) {
      const b = full[turnNo % full.length], c = b.car, k = b.nose ? -1 : 1, p = turn(-1.5, b.side, b.z, k).reverse(); b.car = null;
      const legs = b.nose ? [{ way: new Way(p), back: true }, { way: new Way([p[p.length - 1], [-1.5, TOP]]) }] : [{ way: new Way([...p, [-1.5, TOP]]) }];
      job = { c, legs, i: 0, s: 0, v: 0, gate: gates.out, kind: 'out' };
    }
  }
  const place = (c, leg, s) => { const a = leg.way.at(s + 1.35), b = leg.way.at(s - 1.35), q = leg.back ? -1 : 1, ya = rampY(a[1]), yb = rampY(b[1]); c.obj.position.set((a[0] + b[0]) / 2, (ya + yb) / 2, (a[1] + b[1]) / 2); c.yaw = Math.atan2((a[0] - b[0]) * q, (a[1] - b[1]) * q); c.obj.rotation.set(-Math.atan2((ya - yb) * q, Math.hypot(a[0] - b[0], a[1] - b[1])), c.yaw, 0, 'YXZ'); };
  function drive(dt) {
    const { c, legs } = job, leg = legs[job.i], left = leg.way.length - job.s, p = c.obj.position, q = leg.back ? -1 : 1, dx = Math.sin(c.yaw) * q, dz = Math.cos(c.yaw) * q;
    let free = left;
    // the barrier: opens for this car, the car waits in front of it
    const toGate = (GATE - 0.1 - p.z) * Math.sign(dz || 1) - c.length / 2; const near = Math.abs(p.z - GATE) < 7.5 && Math.abs(dz) > 0.9;
    job.gate.want = near && toGate > -c.length - 0.8 ? 1 : 0; if (job.gate.open < 0.92 && toGate > 0.1 && toGate < 7) free = Math.min(free, toGate - 0.7);
    // the visitor on the way: wait (on the line between the lanes, where the visit begins, nobody is in the way)
    const me = o.visitor(); if (me) { const mx = me.x - p.x, mz = me.z - p.z, ahead = mx * dx + mz * dz, side = Math.abs(mx * dz - mz * dx); if (side < c.half + 0.3 && ahead > 0) free = Math.min(free, ahead - c.length / 2 - 1.1); }
    const want = Math.min(leg.back ? BACK : SPEED, Math.sqrt(Math.max(0, 1.6 * free))); job.v += Math.max(-4 * dt, Math.min(1.4 * dt, want - job.v)); if (free < 0.02) job.v = 0;
    job.s = Math.min(leg.way.length, job.s + Math.max(0, job.v) * dt); place(c, leg, job.s); c.roll += job.v * dt * 3 * q;
    for (const w of c.wheels) { w.node.rotation.x = c.roll; }
    c.head.forEach((m) => { m.material.opacity = 0.75; }); c.tail.forEach((m) => { m.material.opacity = want < job.v - 0.02 || job.v < 0.1 || leg.back ? 0.9 : 0.35; });
    if (left < 0.05) { job.i++; job.s = 0; job.v = 0; if (job.i >= legs.length) { [...c.head, ...c.tail].forEach((m) => { m.material.opacity = 0; }); if (job.kind === 'out') { c.obj.visible = false; spare.push(c); } job.gate.want = 0; done[job.kind]++; job = null; wait = 2.5; } }
  }
  function tick(dt) {
    if (o.still) return; dt = Math.min(dt, 0.1);
    if (job) drive(dt); else if ((wait -= dt) < 0) begin();
    let open = false; for (const k of ['in', 'out']) { const b = gates[k]; b.open += Math.max(-0.7 * dt, Math.min(0.9 * dt, b.want - b.open)); b.a.rotation.z = -b.s * b.open * 1.45; open = open || b.open > 0.9; }
    green.material.color.set(open ? '#27e06a' : '#123f22'); red.material.color.set(open ? '#4a1712' : '#ff3b2a');
  }
  tick(0);
  return {
    group: g, tick,
    blocked(x, z) { return cars.some((c) => { if (!c.obj.visible || c.obj.position.z > 13) return false; const dx = x - c.obj.position.x, dz = z - c.obj.position.z, s = Math.sin(c.yaw), k = Math.cos(c.yaw); return Math.abs(dx * s + dz * k) < c.length / 2 + 0.3 && Math.abs(dx * k - dz * s) < c.half + 0.3; }); },
    state: () => ({ cars: cars.filter((c) => c.obj.visible).length, empty: 14 - cars.filter((c) => c.obj.visible && Math.abs(c.obj.position.x) > 7).length, moving: job ? job.kind : null, done: { ...done }, gate: { in: +gates.in.open.toFixed(2), out: +gates.out.open.toFixed(2) }, at: job ? [job.c.obj.position.x, job.c.obj.position.y, job.c.obj.position.z].map((v) => +v.toFixed(2)) : null, text,
      boxes: cars.filter((c) => c.obj.visible).map((c) => [c.obj.position.x, c.obj.position.z, c.yaw, c.length, c.half].map((v) => +v.toFixed(3))) }),
    dispose() { g.traverse((m) => { if (m.userData.own && m.geometry) m.geometry.dispose(); }); },
  };
}
