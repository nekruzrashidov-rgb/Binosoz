// Cars: lanes of the two street loops, the traffic light at the zebras, people on the zebra, the car ahead, and the ramps.
import { Group, Mesh, MeshBasicMaterial, PlaneGeometry, Color, InstancedMesh, Matrix4, Vector3 } from 'three';
import { laneLoop, rampSpot, RAMP_DEPTH, ROAD, STOP } from './layout.js';

const SPEED = 8.2, ACC = 2.6, BRAKE = 5.2;
export class Lights { // one cycle for both zebras: cars 16 s, people 9 s, with 2 s of «all red» between
  constructor() { this.t = 0; }
  update(dt) { this.t = (this.t + dt) % 29; }
  get cars() { return this.t < 16 ? (this.t > 14 ? 'yellow' : 'green') : 'red'; }
  get walk() { return this.t > 18 && this.t < 24; }
}
export class Traffic {
  constructor(o) { // o: group, models {name: {scene, lights}}, ramps [{i, side}], lights, onZebra(sign) → people on that zebra
    Object.assign(this, o); this.cars = []; this.loops = { 1: laneLoop(1), [-1]: laneLoop(-1) };
    this.zebras = {};
    for (const s of [1, -1]) this.zebras[s] = [this.loops[s].near(0, ROAD.z + s * ROAD.lane), this.loops[s].near(0, -ROAD.z - s * ROAD.lane)];
    this.spots = o.ramps.map((r) => { const q = rampSpot(r.i, r.side); return Object.assign(q, { s: this.loops[-1].near(q.x, q.z), busy: null }); });
    this.tmp = {}; this.tmp2 = {}; this.stopS = this.loops[-1].near(STOP.x - 2, ROAD.z - ROAD.lane);
  }
  add(obj, wheels, length, loop, s, glow) { this.cars.push({ obj, wheels, length, loop, s, v: SPEED * 0.6, vmax: SPEED * (0.85 + Math.random() * 0.25), roll: 0, glow, brake: 0, yaw: null, visits: 0, plan: null, off: 0 }); }
  onZebra(sign) { return this.cars.some((c) => c.obj.visible && Math.abs(c.obj.position.z * sign - ROAD.z) < 6 && Math.abs(c.obj.position.x) < 2.6 + c.length / 2 + (c.v > 0.4 ? 1.2 : 0) && (c.v > 0.4 || Math.abs(c.obj.position.x) < 2.4 + c.length / 2)); }
  // The bus or minibus standing at the stop with its doors open (people get on and off); null — nobody is there.
  atStop() { return this.cars.find((c) => c.transit && c.stand > 0.8) || null; }
  gap(c, at) { const L = this.loops[c.loop].length; return (((at - c.s) % L) + L) % L; }
  update(dt, people) {
    for (const c of this.cars) {
      let free = 60;
      if (c.plan) { this.onRamp(c, dt); continue; }
      for (const o of this.cars) if (o !== c && o.loop === c.loop && !(o.plan && o.plan.deep)) free = Math.min(free, this.gap(c, o.s) - (c.length + o.length) / 2 - 2.2);
      this.zebras[c.loop].forEach((z, k) => {
        const d = this.gap(c, z) - c.length / 2 - 4.2, stop = this.lights.cars !== 'green' || people(k ? -1 : 1);
        if (stop && d > -0.6 && d < 45 && (d > (c.v * c.v) / (2 * BRAKE) - 1 || people(k ? -1 : 1))) free = Math.min(free, d);
        else if (d <= -0.6 && d > -3.4 && people(k ? -1 : 1)) free = 0; // over the line, but somebody is already crossing
      });
      if (c.loop === -1 && c.wish != null) { // slow down for the turn into the parking
        const q = this.spots[c.wish], d = this.gap(c, q.s) - 5.5;
        if (q.busy) c.wish = null; else if (d < 0.35 && d > -1) { q.busy = c; c.plan = { q, t: 0, dir: 1 }; c.wish = null; continue; } else if (d < 30) free = Math.min(free, d + 3.2);
      }
      if (c.transit && c.loop === -1) { // the stop: slow down, pull in to the kerb, stand, then go on
        const d = this.gap(c, this.stopS), L = this.loops[-1].length;
        if (c.stand > 0) { c.stand -= dt; free = 0; if (c.stand <= 0) { c.stand = 0; c.served = true; } }
        else if (!c.served && d < 34) { free = Math.min(free, Math.max(0, d)); if (d < 0.5 || d > L - 1) { c.stand = c.length > 8 ? 9 : 6.5; } }
        else if (c.served && d > 60 && d < L - 60) c.served = false;
        const near = d < 24 && !c.served ? 1 - Math.max(0, d - 4) / 20 : c.served && d > L - 16 ? 1 - (L - d) / 16 : c.stand > 0 ? 1 : 0; c.side = 1.35 * near * near * (3 - 2 * near);
      }
      const want = Math.min(c.vmax, Math.sqrt(Math.max(0, 2 * BRAKE * 0.55 * Math.max(0, free))));
      const a = Math.max(-BRAKE * 1.5, Math.min(ACC, (want - c.v) / 0.25));
      c.v = Math.max(0, c.v + a * dt); c.brake = a < -0.5 || c.v < 0.2 ? 1 : 0;
      c.s += c.v * dt; this.place(c, dt);
    }
    if ((this.next = (this.next || 6) - dt) < 0 && this.spots.length) {
      this.next = 9 + Math.random() * 8; const k = Math.floor(Math.random() * this.spots.length), q = this.spots[k];
      if (!q.busy && !this.cars.some((c) => c.wish === k)) {
        const c = this.cars.filter((x) => x.loop === -1 && !x.transit && !x.plan && x.wish == null && this.gap(x, q.s) > 35).sort((a, b) => this.gap(a, q.s) - this.gap(b, q.s))[0];
        if (c) c.wish = k;
      }
    }
  }
  // The way from the lane down the ramp: a quarter turn, straight on, down the slope; the same way back after a pause.
  onRamp(c, dt) {
    const p = c.plan, q = p.q, L = this.loops[-1], total = 7.5 + q.len + 7;
    if (p.dir === 0) { // parked below; leaves when its lane is free
      p.wait -= dt; p.deep = true;
      if (p.wait < 0 && true) { p.dir = -1; p.t = total; p.go = false; c.obj.visible = true; }
      return;
    }
    const v = p.t < 8 ? 3.4 : 3.9; c.v += (v - c.v) * Math.min(1, dt * 3); p.t += p.dir * c.v * dt; c.brake = p.dir > 0 ? 1 : 0;
    // coming out: give way at the top of the ramp; once on the lane the car counts as a car there (its s moves with it)
    if (p.dir < 0 && !p.go && p.t < 10.5) {
      const at = q.s + 5.5; if (this.cars.some((o) => o !== c && o.loop === -1 && (!o.plan || !o.plan.deep) && (this.gap(o, at) < 30 || this.gap({ loop: -1, s: at }, o.s) < 9 + o.length))) { p.t -= p.dir * c.v * dt; c.v = 0; c.brake = 1; p.deep = true; this.look(c); return; } p.go = true;
    }
    p.deep = p.dir > 0 ? p.t > 12 : !p.go; if (p.go && p.dir < 0) c.s = q.s + 5.5 - Math.min(8, p.t);
    if (p.dir > 0 && p.t >= total) { p.dir = 0; p.wait = 7 + Math.random() * 10; c.obj.visible = false; c.visits++; return; }
    if (p.dir < 0 && p.t <= 0) { q.busy = null; c.plan = null; c.loop = -1; c.s = L.near(this.tmp.x ?? q.x, this.tmp.z ?? q.z); c.s = q.s + 5.5; return; }
    const pos = (t) => this.rampPos(q, t, p.dir);
    const a = pos(p.t + 1.3), b = pos(p.t - 1.3), m = pos(p.t);
    c.obj.position.set(m.x, m.y, m.z);
    const s = p.dir; this.aim(c, (a.x - b.x) * s, (a.y - b.y) * s, (a.z - b.z) * s, dt, true);
    c.roll += (c.v * dt) / 0.34; this.look(c);
  }
  rampPos(q, t, dir) {
    const L = this.loops[-1], side = 1.45 * dir; // the right half of the ramp in and out
    const rx = -q.dz, rz = q.dx; // right of the way down
    const top = { x: q.x + rx * side, z: q.z + rz * side };
    if (t < 7.5) { // from the lane to the top of the ramp: a quadratic curve
      const e = L.at(q.s - 5.5 * dir), k = Math.max(0, t / 7.5), lane = L.at(q.s - 5.5 * dir + 3.6 * dir), c = q.dz ? { x: top.x, z: lane.z } : { x: lane.x, z: top.z }, u = 1 - k;
      return { x: u * u * e.x + 2 * u * k * c.x + k * k * top.x, z: u * u * e.z + 2 * u * k * c.z + k * k * top.z, y: 0 };
    }
    const d = t - 7.5, y = -RAMP_DEPTH * Math.min(1, Math.max(0, d / q.len));
    return { x: top.x + q.dx * d, z: top.z + q.dz * d, y };
  }
  place(c, dt) {
    const h = c.length > 8 ? 2.9 : 1.35, L = this.loops[c.loop], a = L.at(c.s + h, this.tmp), ax = a.x, az = a.z, b = L.at(c.s - h, this.tmp2), dx = ax - b.x, dz = az - b.z, n = Math.hypot(dx, dz) || 1, o = c.side || 0, turn = c.v > 0.2 ? Math.max(-0.09, Math.min(0.09, (o - (c.was || 0)) / Math.max(dt, 1e-3) / Math.max(1, c.v))) : 0;
    c.was = o; c.lean = (c.lean || 0) + (turn - (c.lean || 0)) * Math.min(1, dt * 5); // o — metres to the right (the kerb), lean — the nose turns there
    c.obj.position.set((ax + b.x) / 2 - (dz / n) * o, 0, (az + b.z) / 2 + (dx / n) * o); this.aim(c, dx - dz * c.lean, 0, dz + dx * c.lean, dt);
    c.roll += (c.v * dt) / 0.34; this.look(c);
  }
  aim(c, dx, dy, dz, dt) {
    const yaw = Math.atan2(dx, dz); let steer = 0;
    if (c.yaw != null) { let d = yaw - c.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); steer = c.v > 1 ? Math.max(-0.5, Math.min(0.5, (d / Math.max(dt, 1e-3) / c.v) * 2.7)) : 0; }
    c.steer = (c.steer || 0) + (steer - (c.steer || 0)) * 0.2; c.yaw = yaw;
    c.obj.rotation.set(-Math.atan2(dy, Math.hypot(dx, dz)), yaw, 0, 'YXZ');
  }
  look(c) { for (const w of c.wheels) { w.node.rotation.set(c.roll % 6.28318, w.front ? c.steer : 0, 0, 'YXZ'); } }
}
