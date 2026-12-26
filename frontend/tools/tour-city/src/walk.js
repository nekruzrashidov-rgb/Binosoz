// The walk: eyes at 1.65 m, W A S D or the arrows, on a phone a joystick on the left and looking by dragging. Walls, trees,
// fences and cars cannot be passed. Everything runs in the tour's own render loop.
import { FOUNTAIN, OUTLINES, PODIUM, ROAD, nearBlock } from './layout.js';
export class Walk {
  constructor(o) { Object.assign(this, o); this.on = false; this.keys = new Set(); this.joy = [0, 0]; this.yaw = 0; this.pitch = 0; this.x = 0; this.z = 0; this.bob = 0; this.v = 0; this.bind(); } // camera, canvas, circles, boxes, cars(), limits
  bind() {
    const w = window, MAP = { KeyW: 'f', ArrowUp: 'f', KeyS: 'b', ArrowDown: 'b', KeyA: 'l', ArrowLeft: 'l', KeyD: 'r', ArrowRight: 'r', ShiftLeft: 'run' }; this.off = [];
    const on = (el, ev, fn, opt) => { el.addEventListener(ev, fn, opt); this.off.push(() => el.removeEventListener(ev, fn, opt)); };
    on(w, 'keydown', (e) => { if (!this.on) return; if (e.code === 'Escape') { e.stopImmediatePropagation(); this.stop(); return; } if (MAP[e.code]) { e.preventDefault(); e.stopImmediatePropagation(); this.keys.add(MAP[e.code]); } if (e.code === 'KeyE' && this.door) this.enter(this.door); }, true);
    on(w, 'keyup', (e) => { if (this.on && MAP[e.code]) this.keys.delete(MAP[e.code]); }, true); on(w, 'blur', () => this.keys.clear());
    let drag = null;
    for (const ev of ['pointerdown', 'pointermove', 'pointerup', 'pointercancel', 'wheel', 'click']) on(this.canvas.parentNode || document, ev, (e) => {
      if (!this.on || e.target !== this.canvas) return; e.stopPropagation(); if (ev === 'wheel') { e.preventDefault(); return; }
      if (ev === 'pointerdown') { drag = { id: e.pointerId, x: e.clientX, y: e.clientY }; this.canvas.setPointerCapture?.(e.pointerId); } else if (ev === 'pointermove' && drag && drag.id === e.pointerId) { const k = e.pointerType === 'touch' ? 0.0052 : 0.0036; this.yaw += (e.clientX - drag.x) * k; this.pitch = Math.max(-1.1, Math.min(1.1, this.pitch + (e.clientY - drag.y) * k)); drag.x = e.clientX; drag.y = e.clientY; } else if (ev !== 'pointermove') drag = null;
    }, { capture: true, passive: false });
    const pad = this.pad; if (pad) { const knob = pad.firstElementChild, R = 44; let id = null; const set = (e) => { const r = pad.getBoundingClientRect(); let x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2; const d = Math.hypot(x, y), k = d > R ? R / d : 1; x *= k; y *= k; knob.style.transform = `translate(${x}px,${y}px)`; this.joy = [x / R, -y / R]; }; const end = () => { id = null; this.joy = [0, 0]; knob.style.transform = ''; };
      on(pad, 'pointerdown', (e) => { id = e.pointerId; pad.setPointerCapture(id); set(e); e.preventDefault(); }); on(pad, 'pointermove', (e) => { if (e.pointerId === id) set(e); }); on(pad, 'pointerup', end); on(pad, 'pointercancel', end); }
  }
  start(x, z, yaw) { this.on = true; this.x = x; this.z = z; this.yaw = yaw; this.pitch = 0; this.v = 0; this.floor = 0; this.keys.clear(); this.saved = { p: this.camera.position.clone(), near: this.camera.near, fov: this.camera.fov }; this.camera.near = 0.12; this.camera.fov = innerWidth < innerHeight ? 72 : 60; this.camera.updateProjectionMatrix(); this.onchange(true); }
  stop() { if (!this.on) return; this.on = false; this.keys.clear(); this.camera.near = this.saved.near; this.camera.fov = this.saved.fov; this.camera.updateProjectionMatrix(); this.onchange(false); }
  hit(x, z, r = 0.34) {
    if (Math.abs(x) > ROAD.x + 17 || Math.abs(z) > ROAD.z + 15) return true; const f = this.rooms.free(x, z, r); if (f === false) return true; // a wall, a pane or a closed door of a block
    if (f === null && OUTLINES && nearBlock(x, z, PODIUM + r * 0.6)) return true; // the rest of a block of the database: its podium's glass
    if (FOUNTAIN && Math.hypot(x - FOUNTAIN.x, z - FOUNTAIN.z) < FOUNTAIN.r + r) return true; for (const c of this.circles) if (Math.hypot(x - c.x, z - c.z) < c.r + r) return true;
    for (const b of this.boxes) { let dx = x - b.x, dz = z - b.z; if (b.rot) { const c = Math.cos(b.rot), s = Math.sin(b.rot); [dx, dz] = [dx * c - dz * s, dx * s + dz * c]; } if (Math.abs(dx) < b.hx + r && Math.abs(dz) < b.hz + r) return true; }
    for (const c of this.cars()) { const dx = x - c.obj.position.x, dz = z - c.obj.position.z, s = Math.sin(c.yaw || 0), k = Math.cos(c.yaw || 0); if (c.obj.visible && Math.abs(dx * s + dz * k) < c.length / 2 + r && Math.abs(dx * k - dz * s) < (c.half || 1) + r) return true; } return false;
  }
  update(dt) {
    const k = this.keys; let f = (k.has('f') ? 1 : 0) - (k.has('b') ? 1 : 0) + this.joy[1], r = (k.has('r') ? 1 : 0) - (k.has('l') ? 1 : 0) + this.joy[0]; const n = Math.hypot(f, r); if (n > 1) { f /= n; r /= n; }
    const want = Math.min(1, n) * (k.has('run') ? 3.4 : 1.75); this.v += (want - this.v) * Math.min(1, dt * 9); if (n > 0.05) { this.f = f / (n > 1 ? 1 : n); this.r = r / (n > 1 ? 1 : n); }
    // yaw 0 looks along +z, as a figure does
    const s = Math.sin(this.yaw), c = Math.cos(this.yaw), dx = ((this.f || 0) * s - (this.r || 0) * c) * this.v * dt, dz = ((this.f || 0) * c + (this.r || 0) * s) * this.v * dt;
    const was = this.hit(this.x, this.z); if (was || !this.hit(this.x + dx, this.z)) this.x += dx; if (was || !this.hit(this.x, this.z + dz)) this.z += dz;
    this.bob += this.v * dt * 4.3; this.floor = (this.floor || 0) + (this.rooms.y(this.x, this.z) - (this.floor || 0)) * Math.min(1, dt * 10); const y = this.floor + 1.65 + (this.still ? 0 : Math.sin(this.bob) * 0.018 * Math.min(1, this.v)), cp = Math.cos(this.pitch); this.camera.position.set(this.x, y, this.z); this.camera.lookAt(this.x + s * cp, y - Math.sin(this.pitch), this.z + c * cp);
    const e = this.rooms.exitAt(this.x, this.z), d = e ? e.block + 1 + e.kind : null; this.exit = e; if (d !== this.door) { this.door = d; this.ondoor(e); }
  }
  dispose() { this.off.forEach((f) => f()); }
}
