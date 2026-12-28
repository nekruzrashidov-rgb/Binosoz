// People: a skinned figure with its own mixer; walkers choose a place, go there by the navigation grid, step round each other
// and the walking visitor, wait for the green light. Steps match the speed: timeScale = speed / the clip's own speed.
import { AnimationMixer, Color, Group, LoopRepeat, LoopOnce, Vector3 } from 'three';
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { BLOCKS, FIELD, PLAY, PLAZA, ROAD, STOP, busy, toLocal, toWorld } from './layout.js';
const R = Math.random, pick = (a) => a[Math.floor(R() * a.length)];
export class Person {
  constructor(model, info) { // info: { speed: {walk, run}, child }
    this.obj = new Group(); this.fig = clone(model.scene); this.obj.add(this.fig); this.info = info; this.child = !!info.child;
    this.mixer = new AnimationMixer(this.fig); this.act = {}; for (const c of model.animations) this.act[c.name] = this.mixer.clipAction(c);
    this.x = 0; this.z = 0; this.y = 0; this.yaw = 0; this.v = 0; this.cur = null; this.acc = 0; this.far = 0;
    if (info.tint) this.fig.traverse((o) => { if (o.isSkinnedMesh) o.material = info.tint(o.material); });
    this.fig.traverse((o) => { if (o.isSkinnedMesh) { o.frustumCulled = true; o.castShadow = false; o.receiveShadow = false; } });
  }
  play(name, fade = 0.28, once) {
    const a = this.act[name] || this.act.Idle_Loop; if (!a || a === this.cur) return a;
    a.reset(); a.enabled = true; a.setEffectiveWeight(1); a.setLoop(once ? LoopOnce : LoopRepeat, Infinity); a.clampWhenFinished = !!once; if (!once) a.time = R() * a.getClip().duration; a.play();
    if (this.cur) this.cur.crossFadeTo(a, fade, false); this.cur = a; this.name = name; return a;
  }
  gait(v, push) { // standing / walking / running by the real speed, with the steps in time
    const s = this.info.speed; if (v < 0.12) { this.play('Idle_Loop'); if (this.cur) this.cur.setEffectiveTimeScale(1); return; }
    const run = v > s.walk * 2 || (this.name === 'Jog_Fwd_Loop' && v > s.walk * 1.7), n = push ? 'Pram' : run ? 'Jog_Fwd_Loop' : 'Walk_Loop', a = this.play(n);
    if (a) a.setEffectiveTimeScale((run && !push ? 0.25 : 0) + (run && !push ? 0.75 : 1) * v / (run && !push ? s.run : s.walk));
  }
  turn(yaw, dt, k = 7) { let d = yaw - this.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); this.yaw += d * Math.min(1, dt * k); }
  draw(dt, cam) { // far figures: the skeleton moves less often
    this.obj.position.set(this.x, this.y, this.z); this.obj.rotation.y = this.yaw;
    const d = Math.hypot(cam.x - this.x, cam.y - this.y, cam.z - this.z); this.acc += dt; this.far = d;
    const step = d < 35 ? 0 : d < 90 ? 0.033 : d < 170 ? 0.066 : 0.13; if (this.acc >= step) { this.mixer.update(this.acc); this.acc = 0; }
  }
}
export class Walkers {
  constructor(o) { Object.assign(this, o); this.list = []; this.places = this.makePlaces(); } // nav, lights, shops, visitor()
  makePlaces() {
    // a door or a shop: in the block's frame (lx — along the facade, lz — out of the door; lin — where one is inside)
    const door = (b, lx, lz, lin, w, kind) => { const [x, z] = toWorld(b, lx, lz); return { x, z, b, lx, lz, lin, w, kind }; };
    const p = []; for (const b of BLOCKS) { p.push(door(b, 0, 14.3, b.wing ? 2.6 : -2.1, 3, 'door')); if (this.shops) for (const s of b.shops) p.push(door(b, s.x, 12.9 + s.dz, 7.1 + s.dz, 1.8, 'shop')); }
    // the far pavements beyond the streets, the plaza's sides and a few places to stand in the yard (only on free ground)
    const fx = PLAZA.x - 3, fz = ROAD.z + 9, sx = PLAZA.x - 2.5;
    p.push({ x: STOP.x - 3.4, z: STOP.z + 0.2, w: 9, kind: 'stop' }, { x: fx, z: fz, w: 1.2 }, { x: -fx, z: fz, w: 1.2 }, { x: fx, z: -fz, w: 1 }, { x: -fx, z: -fz, w: 1 }, { x: sx, z: 0, w: 1 }, { x: -sx, z: 4, w: 1 });
    for (const q of [{ x: 0, z: 32, w: 1.5, kind: 'stand' }, { x: 11, z: 24, w: 1, kind: 'stand' }, { x: -11, z: 18, w: 1, kind: 'stand' }, { x: 22, z: 12, w: 1 }, { x: -22, z: 12, w: 1 }]) if (!busy(q.x, q.z, 1)) p.push(q);
    return p;
  }
  add(p, o = {}) { // dropped somewhere on a random route so that the town is already walking
    p.o = o; p.vmax = p.info.speed.walk * (o.push ? 1.1 : 1.2 + R() * 0.3); const a = pick(this.places), b = this.next(a); p.at = a; p.x = a.x; p.z = a.z; this.route(p, b);
    if (p.path) { const i = Math.floor(R() * (p.path.length - 1)); const [x, z] = p.path[i], [X, Z] = p.path[i + 1], k = R(); const nx = x + (X - x) * k, nz = z + (Z - z) * k; if (Math.abs(nz) < ROAD.z - 6 || Math.abs(nz) > ROAD.z + 6) { p.x = nx; p.z = nz; p.k = i + 1; } p.yaw = Math.atan2(X - x, Z - z); }
    this.list.push(p); return p;
  }
  next(from) { const l = this.places.filter((q) => q !== from && (!from || Math.hypot(q.x - from.x, q.z - from.z) > 12)); let s = l.reduce((a, q) => a + q.w, 0) * R(); for (const q of l) if ((s -= q.w) <= 0) return q; return l[0]; }
  route(p, to) { const j = to.kind === 'door' || to.kind === 'shop' ? 0 : 1.6; p.to = to; p.path = this.nav.path(p.x, p.z, to.x + (R() - 0.5) * j, to.z + (R() - 0.5) * j); p.k = 1; p.wait = 0; p.stuck = 0; }
  onZebra(sign) { return this.list.some((p) => Math.abs(p.x) < 3.6 && Math.abs(p.z * sign - ROAD.z) < 5.9 && !p.hidden); }
  update(dt) {
    const L = this.list, me = this.visitor(); this.alight = Math.max(0, (this.alight || 0) - dt);
    for (const p of L) {
      if (p.riding) { const b = this.bus(); p.wait -= dt; if (p.wait < 0 && b && !this.alight) { this.alight = 0.9; p.riding = p.hidden = false; p.obj.visible = true; p.x = b.x; p.z = b.z; p.out = { x: p.x + 0.4 - R(), z: STOP.z + 0.6 }; p.phase = 'off'; } continue; }
      if (p.hidden) { p.wait -= dt; if (p.wait < 0) { p.hidden = false; p.obj.visible = true; p.phase = 'out'; [p.x, p.z] = toWorld(p.at.b, p.at.lx - 0.36, p.at.lin); } continue; }
      if (p.phase === 'shop') { p.wait -= dt; p.v *= 0.8; p.gait(p.v, p.o.push); p.turn(Math.PI + (p.at.b ? p.at.b.rot : 0), dt, 3); if (p.wait < 0) p.phase = 'out'; continue; } // at the counter
      if (p.phase === 'out' || p.phase === 'in') { // through the doors: straight on, each to the right, waiting for the leaves and for whoever stands in the way
        // straight through the doors in the block's frame: along its local z, each keeping to the right
        const at = p.phase === 'out' ? p.at : p.to, F = at.b, loc = (o) => toLocal(F, o.x, o.z), [px, pz] = loc(p), z = p.phase === 'out' ? at.lz : at.lin, d = z - pz, s = Math.sign(d), lane = at.lx + (p.phase === 'out' ? -0.36 : 0.36);
        const shut = this.rooms.doors.some((q) => { if (q.pass || q.frame !== F) return false; return Math.abs(q.lx - px) < 1.2 && (q.lz - pz) * s > 0 && (q.lz - pz) * s < 0.6; }), man = (o) => { if (!o) return false; const [ox, oz] = loc(o); return Math.abs(ox - px) < 0.6 && (oz - pz) * s > 0 && (oz - pz) * s < 1; };
        if (shut || man(me) || L.some((o) => o !== p && !o.hidden && o.phase === p.phase && man(o))) { p.v *= Math.exp(-dt * 9); p.gait(p.v, p.o.push); p.y = this.rooms.y(p.x, p.z); continue; }
        p.v = Math.min(p.vmax, p.v + dt * 2); const nx = px + Math.max(-0.6 * dt, Math.min(0.6 * dt, lane - px)), nz = pz + s * Math.min(Math.abs(d), p.v * dt); [p.x, p.z] = toWorld(F, nx, nz); p.y = this.rooms.y(p.x, p.z); p.turn((s > 0 ? 0 : Math.PI) + F.rot, dt, 9);
        p.gait(p.v, p.o.push); if (Math.abs(d) < 0.05) { if (p.phase === 'out') { p.phase = null; this.route(p, this.next(p.at)); } else if (p.to.kind === 'shop') { p.at = p.to; p.phase = 'shop'; p.wait = 4 + R() * 9; } else { p.phase = null; p.at = p.to; p.hidden = true; p.obj.visible = false; p.wait = 4 + R() * 14; } } continue;
      }
      if (p.phase === 'on' || p.phase === 'off') { // through the door of the bus
        const dx = p.out.x - p.x, dz = p.out.z - p.z, d = Math.hypot(dx, dz); p.v = Math.min(p.vmax, p.v + dt * 2); p.x += (dx / (d || 1)) * Math.min(d, p.v * dt); p.z += (dz / (d || 1)) * Math.min(d, p.v * dt); p.turn(Math.atan2(dx, dz), dt, 9); p.gait(p.v, p.o.push);
        if (p.phase === 'on' && !this.bus()) { p.phase = null; p.z = Math.min(p.z, STOP.z + 1.2); p.wait = 2; } // left without this one
        else if (d < 0.12) { if (p.phase === 'on') { p.phase = null; p.hidden = p.riding = true; p.obj.visible = false; p.wait = 20 + R() * 40; } else { p.phase = null; p.at = this.places.find((q) => q.kind === 'stop'); this.route(p, this.next(p.at)); } }
        continue;
      }
      if (p.waits > 0) { const b = this.bus(); p.waits -= dt; p.v *= 0.8; p.gait(p.v); p.turn(0, dt, 3); if (b && b.left > 2.6 && !p.o.push) { p.waits = 0; p.phase = 'on'; p.out = { x: b.x, z: b.z }; } else if (p.waits <= 0) this.route(p, this.next(p.at)); continue; }
      if (p.wait > 0) { p.wait -= dt; p.v *= 0.8; p.gait(p.v, p.o.push); if (p.wait <= 0) this.route(p, this.next(p.at)); continue; }
      if (!p.path) { p.wait = 1 + R() * 2; continue; }
      const q = p.path[p.k]; if (!q) { p.at = p.to; if (p.to.kind === 'door' || p.to.kind === 'shop') { p.phase = 'in'; } else if (p.to.kind === 'stop') p.waits = 70 + R() * 50; else p.wait = p.to.kind === 'stand' ? 4 + R() * 9 : 0.1; continue; }
      let dx = q[0] - p.x, dz = q[1] - p.z; const d = Math.hypot(dx, dz); if (d < 0.45) { p.k++; continue; } dx /= d; dz /= d;
      let want = p.vmax;
      if (Math.abs(p.x) < 4) for (const s of [1, -1]) { // at the kerb of a zebra: only with the green signal
        const z = p.z * s - ROAD.z, dir = dz * s, go = this.lights.walk && !this.busy(s); if (Math.abs(dz) > 0.4 && ((dir > 0 && z > -7.6 && z < -6.1) || (dir < 0 && z < 7.6 && z > 6.1)) && !(go && this.lights.t < 22)) want = 0; if (Math.abs(z) < 6.1) want = p.vmax * 1.15;
      }
      let ax = dx, az = dz; const near = (o, r) => { const ex = p.x - o.x, ez = p.z - o.z, e = Math.hypot(ex, ez); if (e > r || e < 1e-3) return; const ahead = -(ex * dx + ez * dz) / e, f = ((r - e) / r) ** 1.5; if (ahead > 0.2) { const s = ex * dz - ez * dx >= 0 ? 1 : -1; ax += dz * s * f * 1.5; az -= dx * s * f * 1.5; if (e < 0.75) want = Math.min(want, p.vmax * 0.35); } ax += (ex / e) * f * 0.5; az += (ez / e) * f * 0.5; };
      for (const o of L) if (o !== p && !o.hidden) near(o, p.o.push || o.o.push ? 2.1 : 1.5); if (me) near(me, 1.7);
      p.v += (want - p.v) * Math.min(1, dt * 4); const n = Math.hypot(ax, az) || 1, sx = (ax / n) * p.v * dt, sz = (az / n) * p.v * dt;
      if (this.nav.cost(p.x + sx, p.z + sz) || !this.nav.cost(p.x, p.z)) { p.x += sx; p.z += sz; } else if (this.nav.cost(p.x + dx * p.v * dt, p.z + dz * p.v * dt)) { p.x += dx * p.v * dt; p.z += dz * p.v * dt; } else if ((p.stuck += dt) > 1.5) this.route(p, p.to);
      if (p.v > 0.1) p.turn(Math.atan2(ax, az), dt, 5); p.gait(p.v, p.o.push);
    }
  }
}
// Children's football: everybody has a post; the nearest of each side goes for the ball, dribbles, passes or shoots; the
// goalkeepers follow the ball along the goal line and throw it back.
export class Football {
  constructor(players, ball) {
    this.ball = { m: ball, x: 0, z: 0, y: 0.11, vx: 0, vz: 0, vy: 0 }; this.p = players; this.pause = 0; const n = players.length / 2, sp = [[0.92, 0], [0.25, -0.45], [0.25, 0.45], [0.5, 0], [0.1, 0]];
    players.forEach((p, i) => { const t = i % 2 ? 1 : -1, s = sp[Math.floor(i / 2)]; p.team = t; p.keeper = i < 2 && n > 1; p.home = [t * s[0] * (FIELD.hx - 0.9), s[1] * FIELD.hz]; p.x = FIELD.x + p.home[0]; p.z = FIELD.z + p.home[1]; p.y = 0.11; p.cool = 0; });
  }
  kick(p, tx, tz, power, lift) {
    const b = this.ball, dx = tx - b.x, dz = tz - b.z, d = Math.hypot(dx, dz) || 1; p.cool = 0.9; p.kicking = 0.42; p.play(p.act.Kick ? 'Kick' : 'Jog_Fwd_Loop', 0.1, !!p.act.Kick); if (p.act.Kick) p.cur.setEffectiveTimeScale(1.5); p.yaw = Math.atan2(dx, dz);
    this.shot = { t: 0.15, vx: (dx / d) * power, vz: (dz / d) * power, vy: lift }; // the foot meets the ball a moment later
  }
  update(dt) {
    const b = this.ball, HX = FIELD.hx - 0.7, HZ = FIELD.hz - 0.3; if (this.shot && (this.shot.t -= dt) <= 0) { const { vx, vz, vy } = this.shot; Object.assign(b, { vx, vz, vy }); this.shot = null; }
    b.x += b.vx * dt; b.z += b.vz * dt; b.y += b.vy * dt; b.vy -= 9.8 * dt; if (b.y < 0.11) { b.y = 0.11; b.vy = Math.abs(b.vy) > 1 ? -b.vy * 0.55 : 0; }
    const f = Math.exp(-dt * (b.y < 0.13 ? 0.75 : 0.1)); b.vx *= f; b.vz *= f; if (Math.abs(b.z) > HZ) { b.z = Math.sign(b.z) * HZ; b.vz *= -0.6; }
    if (Math.abs(b.x) > HX) { if (Math.abs(b.z) < 1.5 && b.y < 2.1) { if (!this.pause) { this.pause = 2.2; this.goals = (this.goals || 0) + 1; } b.vx *= 0.8; b.vz *= 0.8; if (Math.abs(b.x) > HX + 0.8) { b.x = Math.sign(b.x) * (HX + 0.8); b.vx = 0; } } else { b.x = Math.sign(b.x) * HX; b.vx *= -0.6; } }
    if (this.pause && (this.pause -= dt) <= 0) { this.pause = 0; Object.assign(b, { x: 0, z: 0, vx: 0, vz: 0, y: 0.9, vy: 0 }); }
    b.m.position.set(FIELD.x + b.x, 0.11 + b.y, FIELD.z + b.z); b.m.rotation.x += b.vz * dt * 9; b.m.rotation.z -= b.vx * dt * 9;
    for (const t of [-1, 1]) {
      const mates = this.p.filter((p) => p.team === t), field = mates.filter((p) => !p.keeper); let chase = null, best = 1e9;
      for (const p of field.length ? field : mates) { const d = Math.hypot(p.x - FIELD.x - b.x, p.z - FIELD.z - b.z); if (d < best) { best = d; chase = p; } }
      for (const p of mates) {
        const x = p.x - FIELD.x, z = p.z - FIELD.z; let tx, tz, vm = p.info.speed.run * 0.85; p.cool -= dt;
        if (p.kicking > 0) { p.kicking -= dt; p.v *= 0.9; continue; }
        if (this.pause) { tx = p.home[0]; tz = p.home[1]; vm = p.info.speed.walk; }
        else if (p.keeper) { tx = t * (HX - 0.45); tz = Math.max(-1.35, Math.min(1.35, b.z * 0.7 + b.vz * 0.15)); vm = 2.6; const d = Math.hypot(x - b.x, z - b.z); if (d < 0.85 && b.y < 2 && p.cool < 0) { this.kick(p, -t * 2, (R() - 0.5) * 9, 7, 2.8); continue; } }
        else if (p === chase) {
          const lead = Math.min(0.7, best / 5); tx = b.x + b.vx * lead + t * 0.25; tz = b.z + b.vz * lead;
          if (best < 0.75 && p.cool < 0 && b.y < 0.7) { const goal = Math.abs(-t * HX - x); if (goal < 8.5) this.kick(p, -t * (HX + 0.5), (R() - 0.5) * 3.4, 10, 1.2 + R() * 1.6); else { const m = pick(field); if (m !== p && R() < 0.5) this.kick(p, m.x - FIELD.x - t * 2, m.z - FIELD.z, 6.5, 0.4); else this.kick(p, x - t * 4, z + (R() - 0.5) * 3, 4.6, 0); } continue; }
        } else { tx = p.home[0] - t * 1.5 + b.x * 0.55; tz = p.home[1] * 0.8 + b.z * 0.3; vm *= 0.8; }
        tx = Math.max(-HX, Math.min(HX, tx)); tz = Math.max(-HZ, Math.min(HZ, tz)); let dx = tx - x, dz = tz - z; const d = Math.hypot(dx, dz), want = d < 0.25 ? 0 : Math.min(vm, d * 2.2);
        for (const o of this.p) if (o !== p) { const ex = p.x - o.x, ez = p.z - o.z, e = Math.hypot(ex, ez); if (e < 0.8 && e > 0.01) { dx += (ex / e) * (0.8 - e) * 3; dz += (ez / e) * (0.8 - e) * 3; } }
        p.v += (want - p.v) * Math.min(1, dt * 5); const n = Math.hypot(dx, dz) || 1; p.x += (dx / n) * p.v * dt; p.z += (dz / n) * p.v * dt;
        p.turn(p.v > 0.4 && !p.keeper ? Math.atan2(dx, dz) : Math.atan2(b.x - x, b.z - z), dt, 9); p.gait(p.v);
      }
    }
  }
}
// The playground: children run between the things, swing and sit in the sandbox; parents sit on the benches.
export class Play {
  constructor(kids, swings) { this.k = kids; this.sw = swings; kids.forEach((p, i) => { p.y = 0.12; if (i < swings.length && i % 2 === 0) { p.swing = swings[i]; p.play('Sitting_Idle_Loop'); } else { p.x = PLAY.x + (R() - 0.5) * 14; p.z = PLAY.z + (R() - 0.5) * 8; p.goal = null; p.wait = R() * 2; } }); this.spots = [[-3, -2.6], [-2, 1], [-8, 1.5], [3, 0.8], [8.5, 1], [1, 2.2], [-5, 5.4], [8.5, -1.5], [2.6, 5.2]]; }
  update(dt, time) {
    this.sw.forEach((s, i) => { const a = Math.sin(time * 2 + i * 1.9) * 0.5; s.rotation.x = this.still ? 0 : a; });
    for (const p of this.k) {
      if (p.swing) { const a = p.swing.rotation.x; p.x = PLAY.x + p.swing.position.x; p.y = 2.5 - Math.cos(a) * 1.95 + 0.05 * p.info.height - p.info.seat; p.z = PLAY.z + p.swing.position.z - Math.sin(a) * 1.95; p.obj.rotation.x = 0; p.yaw = 0; continue; }
      if (p.wait > 0) { p.wait -= dt; p.v *= 0.85; p.gait(p.v); continue; }
      if (!p.goal) p.goal = pick(this.spots); const dx = PLAY.x + p.goal[0] - p.x, dz = PLAY.z + p.goal[1] - p.z, d = Math.hypot(dx, dz); if (d < 0.4) { p.goal = null; p.wait = R() < 0.4 ? 1 + R() * 4 : 0.01; continue; }
      let ax = dx / d, az = dz / d; for (const o of this.k) if (o !== p && !o.swing) { const ex = p.x - o.x, ez = p.z - o.z, e = Math.hypot(ex, ez); if (e < 1.1 && e > 0.01) { ax += (ex / e) * (1.1 - e) * 1.6; az += (ez / e) * (1.1 - e) * 1.6; } }
      const n = Math.hypot(ax, az) || 1; p.v += (p.info.speed.run * 0.62 - p.v) * Math.min(1, dt * 3); p.x += (ax / n) * p.v * dt; p.z += (az / n) * p.v * dt; p.turn(Math.atan2(ax, az), dt, 7); p.gait(p.v);
    }
  }
}
