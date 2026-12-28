// The ground floor one can walk into: glass doors in metal frames, the vestibule, the lobby with the lifts and the stairs (the
// same room as the tour's «Вход», baked into a few draw calls) and the shops of the API's «groundFloorCommercial». The panes of
// the tower's own façade are taken out where a room stands. Nothing is teleported: it is all in the scene of the street.
import { Group, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, PlaneGeometry, Vector3 } from 'three';
import { BLOCKS, CORE_X, ENTRIES, OUTLINES, toLocal, toWorld, rectWorld } from './layout.js';
import { Kit, canvasTexture, litGeometry, plane } from './kit.js';

export const FLOOR = 0.36, FRONT = 10.62; // the floor over the plaza; the glass line, metres from the middle of a block
const CORE = { inner: 9, z: 2.5 }; // a winged block: the inner doors at the lift hall, the corridor's axis (js/rich-tour.js, rtWingLobby)
const INNER = 8.3, LOBBY = { z: 2.2, h: 6, k: 0.86 }, SHOP = { x: 9, hx: 2.85, back: 4.7 }, SLIDE = 1 / 0.8;
const DARK = 0x232b2c, METAL = 0x9aa3a6, WALL = 0xece3d3;
const KINDS = ['food', 'pharmacy', 'cafe'];
const GOODS = { food: [0xd9482f, 0xe9a13a, 0x7fae3d, 0xf1e4c8, 0xb23a48], pharmacy: [0xe8f3f1, 0x7cc3b8, 0xffffff, 0xb8d9e8, 0x3f9f8f], cafe: [0xf0ddbf, 0xc98a4b, 0x8d5a34, 0xe8c48f, 0x5c8a5a] };
const BG = { food: '#1f5a3c', pharmacy: '#15706b', cafe: '#6a3f24' };

// A pair of sliding leaves across x: opens when somebody is near, in 0.8 s, and closes behind them.
class Door {
  constructor(o, glass) { // x, z — the middle of the opening; w — its width; room — what is behind
    Object.assign(this, o); this.open = 0; this.want = 0; this.leaves = []; this.group = new Group(); this.group.position.set(this.x, FLOOR, this.z);
    const lw = this.w / 2, H = 2.2;
    for (const s of [-1, 1]) {
      const k = new Kit(), g = new Group();
      for (const y of [0.04, H - 0.04]) k.box(METAL, 0, y, 0, lw, 0.08, 0.05); for (const x of [-1, 1]) k.box(METAL, x * (lw / 2 - 0.03), H / 2, 0, 0.06, H, 0.05);
      for (const z of [-1, 1]) k.box(0xd7dcdd, -s * (lw / 2 - 0.13), 1.05, z * 0.055, 0.035, 0.5, 0.035); // the handles
      g.add(k.build(false)); const p = new Mesh(new PlaneGeometry(lw - 0.1, H - 0.14), glass); p.position.y = H / 2; g.add(p); this.group.add(g); this.leaves.push([g, s]);
    }
    this.place();
  }
  place() { const e = this.open * this.open * (3 - 2 * this.open); for (const [g, s] of this.leaves) g.position.x = s * (this.w / 4 + e * this.w * 0.47); }
  // pass — somebody may walk through (the leaves are aside)
  get pass() { return this.open > 0.6; }
  update(dt, bodies) {
    // in the block's frame (the door runs along its local x): lx/lz — the door, the body turned into the frame
    this.want = bodies.some((b) => { const [x, z] = this.frame ? toLocal(this.frame, b.x, b.z) : [b.x, b.z]; return Math.abs(z - this.lz) < b.near && Math.abs(x - this.lx) < this.w / 2 + 0.7; }) ? 1 : 0;
    if (this.open === this.want) return; this.open = this.want ? Math.min(1, this.open + dt * SLIDE) : Math.max(0, this.open - dt * SLIDE); this.place();
  }
}

export class Rooms {
  constructor({ scene, t, lobby, shops }) { // lobby(i) → the tour's lobby as a Group (or null), shops — numbers of the blocks with shops
    this.group = new Group(); this.group.name = 'rooms'; this.doors = []; this.boxes = []; this.areas = []; this.towers = BLOCKS.map((b) => scene.getObjectByName('Tower ' + b.code)); this.parts = [];
    this.glass = new MeshBasicMaterial({ color: 0xc4e2ea, transparent: true, opacity: 0.17, depthWrite: false, side: 2 });
    this.hintIn = this.hint(t('city.enter')); this.hintOut = this.hint(t('city.leave')); this.hintMesh = plane(0.84, 0.23, this.hintIn, { basic: true, transparent: true }); this.hintMesh.material.side = 2; this.hintMesh.visible = false; this.group.add(this.hintMesh);
    // Each block's rooms are built in its frame (the door along local +z, the middle of the virtual box at 0, 0), the group is
    // turned into the scene; what the walk needs (areas, boxes, doors) goes to the scene's coordinates, the frame's are kept too.
    this.local = ENTRIES.map(() => ({ areas: [], doors: [] }));
    ENTRIES.forEach((b, e) => {
      const i = b.block, g = new Group(), with_ = b === BLOCKS[i] && shops.includes(i), o = { x: 0, z: 0, i }, a0 = this.areas.length, b0 = this.boxes.length, d0 = this.doors.length;
      g.position.set(b.x, 0, b.z); g.rotation.y = b.rot; this.parts.push(g); this.group.add(g); this.openFront(i, with_, b); g.userData.block = i; if (b.wing) this.wingEntrance(g, i, lobby(i, b.ent)); else this.entrance(g, o, i, lobby(i));
      if (with_) for (const s of b.shops) this.shop(g, { x: s.x - s.side * SHOP.x, z: s.dz, i }, s.side, KINDS[(i * 2 + (s.side + 1) / 2) % 3], t);
      for (let k = a0; k < this.areas.length; k++) { this.local[e].areas.push(this.areas[k]); this.areas[k] = rectWorld(b, this.areas[k]); }
      for (let k = b0; k < this.boxes.length; k++) this.boxes[k] = rectWorld(b, this.boxes[k]);
      for (let k = d0; k < this.doors.length; k++) { const d = this.doors[k]; d.frame = b; d.lx = d.x; d.lz = d.z; [d.x, d.z] = toWorld(b, d.lx, d.lz); this.local[e].doors.push(d); }
    });
  }
  hint(text) { return canvasTexture(256, 70, (c, w, h) => { c.fillStyle = 'rgba(18,44,40,.88)'; c.beginPath(); c.roundRect(2, 2, w - 4, h - 4, 33); c.fill(); c.fillStyle = '#ffe6bd'; c.font = '700 36px Onest, Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, w / 2, h / 2 + 2); }); }
  // The façade's own panes, posts and the lit box behind them leave the places of the rooms.
  openFront(i, shops, entry) {
    if (OUTLINES) { this.openPodium(i, shops, entry); return; }
    const b = BLOCKS[i], zero = new Matrix4().makeScale(0, 0, 0), m = new Matrix4(), p = new Vector3(), inRoom = (x, e) => Math.abs(x) < 4.5 - e || (shops && Math.abs(x) > 6 + e && Math.abs(x) < 12 - e);
    const long = Math.min(20, (b.L || 24) - 1); // a bar along the whole door's facade
    for (const mesh of this.towers[i] ? this.towers[i].children : []) {
      if (!mesh.isInstancedMesh || !/solid|glass/.test(mesh.name)) continue; const a = mesh.instanceMatrix.array; let n = 0;
      for (let k = 0; k < mesh.count; k++) {
        mesh.getMatrixAt(k, m); p.setFromMatrixPosition(m); const [x, z] = toLocal(b, p.x, p.z), w = Math.hypot(a[k * 16], a[k * 16 + 2]), d = Math.hypot(a[k * 16 + 8], a[k * 16 + 10]); if (p.y > 2.7 || z < 9.4 || z > 10.7 || Math.abs(x) > 13) continue;
        const core = Math.abs(w) > long && Math.abs(d) > 1, bar = Math.abs(w) > long && !core, pane = mesh.name === 'glass' && inRoom(x, 0.1), post = mesh.name === 'solid' && Math.abs(w) < 0.12 && inRoom(x, 0.1);
        if (core || bar || pane || post) { mesh.setMatrixAt(k, zero); n++; }
      }
      // the tower's inner walls run from the ground to the roof: where the rooms are they start over the ground floor
      if (mesh.name === 'solid') for (let k = 0; k < mesh.count; k++) {
        const o = k * 16, h = a[o + 5], lo = a[o + 13] - h / 2, [lx, z] = toLocal(b, a[o + 12], a[o + 14]), x = Math.abs(lx) - Math.hypot(a[o], a[o + 2]) / 2; if (h < 20 || lo > 2 || x > 12 || z < -4.5 || z > 10.7 || Math.hypot(a[o + 8], a[o + 10]) > 18) continue;
        const top = a[o + 13] + h / 2, y0 = 3.42; a[o + 5] = top - y0; a[o + 13] = (top + y0) / 2; n++;
      }
      if (n) mesh.instanceMatrix.needsUpdate = true;
    }
  }
  // The same for a block of the database: the podium's glass line is 1.62 m out of the outline on every facade. The panes, the
  // mullions and the pillars in front of a room go; a box along the facade is cut in two around it (the second part takes the
  // place of a removed one).
  openPodium(i, shops, b) {
    const m = new Matrix4(), p = new Vector3(), col = new (this.glass.color.constructor)(), rooms = [{ x: 0, h: b.wing ? CORE_X : 4.4, z: FRONT }].concat(shops ? b.shops.map((s) => ({ x: s.x, h: SHOP.hx, z: FRONT + s.dz })) : []);
    for (const mesh of this.towers[i] ? this.towers[i].children : []) {
      if (!mesh.isInstancedMesh || !/solid|glass/.test(mesh.name)) continue; const free = [], cut = [], hide = (k) => { mesh.setMatrixAt(k, m.makeScale(0, 0, 0)); free.push(k); };
      for (let k = 0; k < mesh.count; k++) {
        mesh.getMatrixAt(k, m); const e = m.elements, w = Math.hypot(e[0], e[2]); p.setFromMatrixPosition(m); if (!w || p.y > 2.7) continue;
        if (Math.abs((e[0] * Math.cos(b.rot) - e[2] * Math.sin(b.rot)) / w) < 0.999) continue; // a box of another facade
        const [x, z] = toLocal(b, p.x, p.z), h = Math.hypot(e[4], e[5], e[6]); if (h < 0.05) continue;
        const r = rooms.find((q) => z > q.z - 1.3 && z < q.z + 0.3 && Math.abs(x - q.x) < q.h + w / 2 - 0.02); if (!r) continue;
        if (w < 2 && mesh.name === 'solid') { if (Math.abs(x - r.x) < r.h) hide(k); } else cut.push([k, x, z, w]);
      }
      for (const [k, x, z, w] of cut) {
        let parts = [[x - w / 2, x + w / 2]]; for (const r of rooms) if (z > r.z - 1.3 && z < r.z + 0.3) parts = parts.flatMap(([a, c]) => [[a, Math.min(c, r.x - r.h)], [Math.max(a, r.x + r.h), c]]).filter(([a, c]) => c - a > 0.05);
        mesh.getMatrixAt(k, m); const e0 = m.elements.slice(); if (mesh.instanceColor) mesh.getColorAt(k, col); hide(k);
        for (const [a, c] of parts) {
          const slot = free.pop(); if (slot == null) break; m.fromArray(e0); const f = (c - a) / w, [X, Z] = toWorld(b, (a + c) / 2, z); for (const n of [0, 1, 2]) m.elements[n] *= f; m.elements[12] = X; m.elements[14] = Z;
          mesh.setMatrixAt(slot, m); if (mesh.instanceColor) mesh.setColorAt(slot, col);
        }
      }
      if (free.length || cut.length) { mesh.instanceMatrix.needsUpdate = true; if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true; }
    }
  }
  wall(list, x0, x1, y0, y1, z, g) { const p = new Mesh(new PlaneGeometry(x1 - x0, y1 - y0), this.glass); p.position.set((x0 + x1) / 2, (y0 + y1) / 2, z); g.add(p); }
  // A glass front between x0 and x1 (world) with an opening of width w at x: frames, panes, the light over the door.
  front(g, k, x0, x1, z, x, w, top) {
    const y = (v) => FLOOR + v; for (const X of [x0, x1]) k.box(DARK, X, y(top / 2), z, 0.1, top, 0.14); k.box(DARK, (x0 + x1) / 2, y(top - 0.05), z, x1 - x0, 0.1, 0.14);
    for (const s of [-1, 1]) {
      const a = s < 0 ? x0 : x + w / 2, e = s < 0 ? x - w / 2 : x1; k.box(DARK, s < 0 ? e : a, y(1.15), z, 0.09, 2.3, 0.16).box(DARK, (a + e) / 2, y(0.05), z, e - a, 0.1, 0.12);
      const n = Math.max(1, Math.round((e - a) / 1.5)); for (let i = 1; i < n; i++) k.box(DARK, a + ((e - a) * i) / n, y(top / 2), z, 0.06, top, 0.1); this.wall(0, a, e, y(0.1), y(top - 0.1), z, g);
    }
    k.box(DARK, x, y(2.28), z, w + 0.1, 0.12, 0.2); this.wall(0, x - w / 2, x + w / 2, y(2.34), y(top - 0.1), z, g);
  }
  entrance(g, b, i, lobby) {
    const k = new Kit(), z0 = b.z + FRONT, z1 = b.z + INNER, y = (v) => FLOOR + v, top = 2.75;
    this.front(g, k, b.x - 4.4, b.x + 4.4, z0, b.x, 2.2, 2.5); this.front(g, k, b.x - 4.4, b.x + 4.4, z1, b.x, 2.2, 2.5);
    // the vestibule: the floor, the side walls, the ceiling with light, mats at both doors
    k.lit(0x8c8f8c, b.x, y(0.005), (z0 + z1) / 2, 8.8, 0.02, z0 - z1).lit(0xf3ead9, b.x, y(top), (z0 + z1) / 2, 8.8, 0.1, z0 - z1 + 0.2); for (const s of [-1, 1]) k.lit(WALL, b.x + s * 4.45, y(top / 2), (z0 + z1) / 2, 0.1, top, z0 - z1).light('box', 0xffefcf, b.x + s * 2.4, y(top - 0.07), (z0 + z1) / 2, 1.8, 0.03, 0.16);
    k.box(0x39403e, b.x, y(0.02), z0 + 0.62, 2.3, 0.03, 0.9).box(0x39403e, b.x, y(0.03), z0 - 0.75, 2.3, 0.03, 1.1);
    for (const s of [-1, 1]) k.lit(0x5b4a3a, b.x + s * 3.5, y(0.25), (z0 + z1) / 2, 0.5, 0.5, 0.5).ball(0x5c8f52, b.x + s * 3.5, y(0.95), (z0 + z1) / 2, 0.75, 0.95, 0.75).ball(0x6da35f, b.x + s * 3.42, y(1.25), (z0 + z1) / 2 + 0.08, 0.5, 0.6, 0.5);
    g.add(k.build(false));
    const cz = b.z + LOBBY.z, lx = b.x + BLOCKS[i].lobby; if (lobby) g.add(this.bake(lobby, new Matrix4().makeTranslation(lx, FLOOR, cz).multiply(new Matrix4().makeScale(1, LOBBY.k, 1))));
    // between the lobby's side walls and the vestibule
    const f = new Kit(); for (const s of [-1, 1]) { const w = 1.7 + s * (lx - b.x); if (w > 0.05) f.lit(WALL, b.x + s * (4.35 + w / 2), y(1.45), z1 - 0.06, w, 2.9, 0.1); } f.lit(WALL, b.x, y(2.72), z1 - 0.06, 8.8, 0.45, 0.1); g.add(f.build(false));
    this.areas.push({ x0: b.x - 4.35, x1: b.x + 4.35, z0: z1, z1: z0 }, { x0: lx - 5.85, x1: lx + 5.85, z0: cz - 5.35, z1: z1 });
    this.add(g, { x: b.x, z: z0, w: 2.2, block: i, kind: 'entrance' }); this.add(g, { x: b.x, z: z1, w: 2.2, block: i, kind: 'lobby' });
    // what stands in the lobby (the tour's own plan of it) and in the vestibule
    const box = (x, z, hx, hz) => this.boxes.push({ x: lx + x, z: cz + z, hx, hz }); box(-5, 0.3, 0.85, 2.5); box(-3.39, 0, 0.6, 0.6); box(4.6, 0, 0.2, 1.65); /* the mailboxes (no reception desk: PROMPT_FORMA_CHATGPT v2) */ box(-4.29, -4.9, 0.4, 0.4); box(5.3, -3.45, 0.32, 0.32); for (const s of [-1, 1]) { box(s * 5.2, 4.9, 0.35, 0.35); this.boxes.push({ x: b.x + s * 3.5, z: (z0 + z1) / 2, hx: 0.3, hz: 0.3 }); }
    const post = Math.min(3.57, BLOCKS[i].L / 2 - 0.355); for (const s of [-1, 1]) this.boxes.push({ x: b.x + s * post, z: b.z + 13.37, hx: 0.12, hz: 0.12 });
  }
  // The entrance of a winged block: the podium's glass doors, a vestibule as wide as the core, the inner doors into the lift
  // hall; the lobby itself (the lift hall, the corridor, the lounge) is the tour's «Вход» — the same rooms (js/rich-tour.js).
  wingEntrance(g, i, lobby) {
    const k = new Kit(), z0 = FRONT, z1 = CORE.inner, y = (v) => FLOOR + v, top = 2.75, hw = CORE_X, lh = 1.25;
    this.front(g, k, -hw, hw, z0, 0, 2.2, 2.5); this.front(g, k, -lh, lh, z1, 0, 2.2, 2.5);
    k.lit(0x8c8f8c, 0, y(0.005), (z0 + z1) / 2, hw * 2, 0.02, z0 - z1).lit(0xf3ead9, 0, y(top), (z0 + z1) / 2, hw * 2, 0.1, z0 - z1 + 0.2).light('box', 0xffefcf, 0, y(top - 0.07), (z0 + z1) / 2, 2.2, 0.03, 0.12); k.box(0x39403e, 0, y(0.02), z0 + 0.62, 2.3, 0.03, 0.9).box(0x39403e, 0, y(0.03), (z0 + z1) / 2, 2.3, 0.03, 1);
    for (const s of [-1, 1]) { k.lit(WALL, s * (hw + 0.05), y(top / 2), (z0 + z1) / 2, 0.1, top, z0 - z1).lit(0xcfc7b8, s * (hw + lh) / 2, y(top / 2), z1, hw - lh, top, 0.12); k.lit(0x5b4a3a, s * 2.5, y(0.25), z1 + 0.42, 0.42, 0.5, 0.42).ball(0x5c8f52, s * 2.5, y(0.9), z1 + 0.42, 0.6, 0.85, 0.6); this.boxes.push({ x: s * 2.5, z: z1 + 0.42, hx: 0.24, hz: 0.24 }); }
    k.lit(0xcfc7b8, 0, y(2.62), z1, lh * 2, 0.3, 0.12); g.add(k.build(false));
    this.areas.push({ x0: -hw, x1: hw, z0: z1, z1: z0 }); const c = lobby && lobby.userData.city;
    if (lobby) { const inside = this.bake(lobby, new Matrix4().makeTranslation(0, FLOOR, CORE.z), !!c), [wx, wz] = toWorld(ENTRIES[i], 0, 0); g.add(inside); (this.insides || (this.insides = [])).push({ g: inside, x: wx, z: wz }); }
    if (c) { for (const a of c.areas) this.areas.push({ x0: a.x0, x1: a.x1, z0: a.z0 + CORE.z, z1: a.z1 + CORE.z }); for (const q of c.boxes) this.boxes.push({ x: q.x, z: q.z + CORE.z, hx: q.hx, hz: q.hz }); }
    this.add(g, { x: 0, z: z0, w: 2.2, block: i, kind: 'entrance' }); this.add(g, { x: 0, z: z1, w: 2.2, block: i, kind: 'lobby' });
  }
  shop(g, b, s, kind, t) {
    const k = new Kit(), cx = b.x + s * SHOP.x, x0 = cx - SHOP.hx, x1 = cx + SHOP.hx, z0 = b.z + FRONT, z1 = b.z + SHOP.back, y = (v) => FLOOR + v, top = 2.75, pal = GOODS[kind]; let seed = Math.abs(BLOCKS[b.i != null ? b.i : BLOCKS.indexOf(b)].x * 7 + s * 13) + 100; const R = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    this.front(g, k, x0, x1, z0, cx, 1.9, 2.5); const cz = (z0 + z1) / 2, d = z0 - z1;
    k.lit(kind === 'cafe' ? 0xa9774d : 0xd9d6cf, cx, y(0.005), cz, SHOP.hx * 2, 0.02, d).lit(0xf6f1e6, cx, y(top), cz, SHOP.hx * 2, 0.1, d + 0.2).lit(kind === 'cafe' ? 0xd9b991 : 0xf0ebdf, cx, y(top / 2), z1, SHOP.hx * 2, top, 0.1); for (const q of [-1, 1]) k.lit(WALL, cx + q * SHOP.hx, y(top / 2), cz, 0.1, top, d);
    for (const dz of [-1.6, 0.2, 2]) for (const q of [-1, 1]) k.light('box', 0xfff3d6, cx + q * 1.3, y(top - 0.07), cz + dz, 1.2, 0.03, 0.16); k.box(0x39403e, cx, y(0.02), z0 + 0.5, 1.9, 0.03, 0.7).box(0xb7b2a7, cx, 0.1, b.z + 11.78, 2.6, 0.2, 0.56); // the mat, the step
    const box = (x, z, hx, hz) => this.boxes.push({ x, z, hx, hz }), rack = (x, z, len, side) => { // shelves along a side wall
      for (let r = 0; r < 4; r++) { const h = 0.35 + r * 0.5; k.lit(0x9a7b57, x, y(h), z, 0.42, 0.04, len); for (let u = -len / 2 + 0.12; u < len / 2 - 0.1; ) { const w = 0.12 + R() * 0.14, q = 0.16 + R() * 0.22; k.lit(pal[Math.floor(R() * pal.length)], x, y(h + 0.02 + q / 2), z + u + w / 2, 0.26, q, w * 0.9); u += w + 0.03; } }
      k.lit(0x7d6243, x + side * 0.2, y(1.1), z, 0.04, 2.2, len); box(x, z, 0.24, len / 2);
    };
    if (kind === 'cafe') {
      for (const [x, z] of [[-1.7, 1.5], [1.7, 1.5], [-1.7, -0.5], [1.7, -0.5]]) { k.lit(0xe9dcc6, cx + x, y(0.74), cz + z, 0.8, 0.05, 0.8).lit(0x3a3f3e, cx + x, y(0.37), cz + z, 0.08, 0.72, 0.08).lit(0xffffff, cx + x + 0.15, y(0.81), cz + z, 0.09, 0.09, 0.09); box(cx + x, cz + z, 0.42, 0.42); for (const q of [-1, 1]) { k.lit(0x5c3b24, cx + x, y(0.45), cz + z + q * 0.66, 0.42, 0.06, 0.42).lit(0x5c3b24, cx + x, y(0.75), cz + z + q * 0.85, 0.42, 0.6, 0.05).lit(0x3a2a1c, cx + x, y(0.22), cz + z + q * 0.66, 0.34, 0.42, 0.34); box(cx + x, cz + z + q * 0.7, 0.2, 0.22); } }
      for (let i = 0; i < 9; i++) k.lit(pal[i % pal.length], cx - 2 + i * 0.5, y(1.75), z1 + 0.22, 0.22, 0.26, 0.2); k.lit(0x7d5a3a, cx, y(1.6), z1 + 0.22, 4.6, 0.04, 0.3).lit(0x20272a, cx + 1.1, y(1.28), z1 + 1.25, 0.6, 0.42, 0.45); // the shelf, the coffee machine
    } else { rack(x0 + 0.36, cz - 0.1, d - 1.4, -1); rack(x1 - 0.36, cz - 0.1, d - 1.4, 1); if (kind === 'food') { k.lit(0x8a6a45, cx + 1.2, y(0.45), cz + 0.2, 1, 0.9, 1.5); for (let i = 0; i < 24; i++) k.lit(pal[i % pal.length], cx + 0.84 + (i % 4) * 0.24, y(0.97), cz - 0.4 + Math.floor(i / 4) * 0.24, 0.2, 0.14, 0.2); box(cx + 1.2, cz + 0.2, 0.52, 0.77); } for (let i = 0; i < 12; i++) k.lit(pal[i % pal.length], cx - 2 + i * 0.36, y(1.7 + (i % 2) * 0.42), z1 + 0.2, 0.26, 0.3, 0.2); k.lit(0x9a7b57, cx, y(1.53), z1 + 0.2, 4.6, 0.04, 0.3).lit(0x9a7b57, cx, y(1.95), z1 + 0.2, 4.6, 0.04, 0.3); }
    // the counter with the till
    k.lit(kind === 'cafe' ? 0x6a3f24 : kind === 'food' ? 0x2f6b4a : 0x1c7f79, cx, y(0.5), z1 + 1.25, 3.4, 1, 0.6).lit(0xf4efe4, cx, y(1.02), z1 + 1.25, 3.5, 0.05, 0.7).lit(0x222a2c, cx - 0.9, y(1.16), z1 + 1.25, 0.36, 0.24, 0.3); box(cx, z1 + 1.25, 1.75, 0.36); g.add(k.build(false));
    const sign = plane(5, 0.44, canvasTexture(1024, 90, (c, w, h) => { c.fillStyle = BG[kind]; c.fillRect(0, 0, w, h); c.fillStyle = '#fff8ea'; c.font = '700 56px Onest, Arial, sans-serif'; c.textBaseline = 'middle'; c.fillText(t('shop.' + kind), 30, h / 2 + 3, 640); c.font = '500 32px Onest, Arial, sans-serif'; c.globalAlpha = 0.85; c.textAlign = 'right'; c.fillText(t('shop.example'), w - 26, h / 2 + 3, 280); }), { basic: true }); sign.position.set(cx, 3.02, b.z + 11.07); sign.userData.window = 1; g.add(sign);
    this.areas.push({ x0: x0 + 0.05, x1: x1 - 0.05, z0: z1 + 0.05, z1: z0 }); this.add(g, { x: cx, z: z0, w: 1.9, block: b.i != null ? b.i : BLOCKS.indexOf(b), kind: 'shop', shop: kind });
  }
  add(g, o) { const d = new Door(o, this.glass); g.add(d.group); this.doors.push(d); }
  // The tour's lobby (about 600 separate meshes) → instanced copies with the light painted on the faces: the same day and night.
  bake(src, at, whole) { // whole — a lobby with its own ceiling and without the wall of the exit
    const by = new Map(), g = new Group(), m = new Matrix4(); src.updateMatrixWorld(true);
    src.traverse((o) => {
      if (!o.isMesh || !o.visible || o.material.blending === 2 || o.material.opacity === 0) return; /* the pools of light are added to the lit floor: here the light is painted */ const n = o.isInstancedMesh ? o.count : 1, map = o.material.map || null;
      for (let i = 0; i < n; i++) {
        if (o.isInstancedMesh) { o.getMatrixAt(i, m); m.premultiply(o.matrixWorld); } else m.copy(o.matrixWorld);
        if (!whole && (m.elements[14] > 5.75 || (m.elements[13] > 3.3 && Math.abs(m.elements[0]) > 11))) continue; // the wall with the exit: here are the doors; its ceiling goes with the vestibule's
        const key = o.geometry.uuid + (map ? map.uuid : '') + (o.material.transparent ? 't' : ''); if (!by.has(key)) by.set(key, { o, map, list: [] });
        by.get(key).list.push([at.clone().multiply(m), o.isInstancedMesh && o.instanceColor ? [o.instanceColor.getX(i), o.instanceColor.getY(i), o.instanceColor.getZ(i)] : o.material.color]);
      }
    });
    const ceil = new Kit(); if (!whole) ceil.lit(0xf7ebd6, 0, 3.36, 0, 12, 0.08, 12); by.forEach(({ o, map, list }) => {
      const mesh = new InstancedMesh(litGeometry(o.geometry), new MeshBasicMaterial({ map, vertexColors: true, transparent: o.material.transparent, opacity: o.material.opacity, side: o.material.side }), list.length), c = new (this.Color || (this.Color = mesh.material.color.constructor))();
      list.forEach(([mx, col], i) => { mesh.setMatrixAt(i, mx); Array.isArray(col) ? c.setRGB(...col) : c.copy(col); mesh.setColorAt(i, c); }); mesh.frustumCulled = false; g.add(mesh);
    });
    if (!whole) { const top = ceil.build(false); top.applyMatrix4(at); g.add(top); } return g;
  }
  // ---------- walking ----------
  // The height of the floor under a point: the plaza, the steps to the doors, the rooms.
  y(x, z) {
    for (let i = 0; i < ENTRIES.length; i++) {
      const b = ENTRIES[i], [lx, lz] = toLocal(b, x, z); if (this.local[i].areas.some((a) => lx > a.x0 - 0.1 && lx < a.x1 + 0.1 && lz > a.z0 - 0.1 && lz < a.z1 + 0.1)) return FLOOR;
      if (Math.abs(lx) < (b.wing ? CORE_X : 5) && lz > FRONT && lz < 12.8) return FLOOR * Math.min(1, Math.max(0, (12.75 - lz) / 1.2));
      if (this.local[i].doors.some((d) => d.kind === 'shop')) for (const s of b.shops) { const dz = lz - s.dz; if (Math.abs(lx - s.x) < 1.3 && dz > FRONT && dz < 12.1) return FLOOR * Math.min(1, (12.1 - dz) / 0.7); }
    }
    return 0;
  }
  // A point of a block's ground floor: may a body of radius r stand there? null — it is not in a block at all.
  free(x, z, r) {
    let out = null; // the blocks' entrances in turn: free in one of them is free, a wall of any — a wall
    for (let i = 0; i < ENTRIES.length; i++) { const v = this.freeAt(i, x, z, r); if (v) return true; if (v === false) out = false; }
    return out;
  }
  freeAt(i, x, z, r) {
    const [lx, lz] = toLocal(ENTRIES[i], x, z), L = this.local[i];
    if (!(OUTLINES ? L.areas.some((a) => lx > a.x0 - r && lx < a.x1 + r && lz > a.z0 - r && lz < a.z1 + r + 1.2) : Math.abs(lx) < 14.5 + r && Math.abs(lz) < 11.2 + r)) return null;
    for (const d of L.doors) if (Math.abs(lx - d.lx) < d.w / 2 - r * 0.75) { const out = d.kind === 'lobby' ? 0.5 : 1.1; if (lz > d.lz - 0.5 && lz < d.lz + out && (d.pass || Math.abs(lz - d.lz) > r + 0.05)) return true; }
    if (L.areas.some((a) => lx > a.x0 + r && lx < a.x1 - r && lz > a.z0 + r && lz < a.z1 - r)) return true;
    return OUTLINES && !L.areas.some((a) => lx > a.x0 - r && lx < a.x1 + r && lz > a.z0 - r && lz < a.z1 + r) ? null : false; // outside the walls: the street
  }
  roomAt(x, z) { let n = 0; for (let i = 0; i < ENTRIES.length; i++) { const [lx, lz] = toLocal(ENTRIES[i], x, z), L = this.local[i].areas, d = L.findIndex((a) => lx > a.x0 && lx < a.x1 && lz > a.z0 && lz < a.z1); if (d >= 0) return n + d; n += L.length; } return null; }
  // Where the visitor can take the lift or the stairs: { block, kind }.
  exitAt(x, z) { for (const b of ENTRIES) { const i = b.block, [lx, lz] = toLocal(b, x, z), dx = lx - b.lobby, dz = lz - LOBBY.z; if (b.wing) { const out = b.ent === 1 ? -1 : 1; if (Math.abs(lx - out * 2.4) < 0.75 && lz > 1.4 && lz < 2.7) return { block: i, kind: 'stairs', ent: b.ent }; if (Math.abs(lx) < 1.25 && lz > 3.5 && lz < 8.7) return { block: i, kind: 'lift', ent: b.ent }; continue; } if (dz < -3.7 && dz > -6 && Math.abs(dx) < 2.7) return { block: i, kind: 'lift' }; if (dz < -4 && dz > -6 && dx >= 2.7 && dx < 5.9) return { block: i, kind: 'stairs' }; } return null; }
  update(dt, bodies, me, cam) {
    // LOD: what stands behind the entrance's glass is drawn only near it (from afar it is a few pixels, and a hundred draws)
    if (this.insides && cam) for (const q of this.insides) q.g.visible = Math.hypot(cam.x - q.x, cam.y - 2, cam.z - q.z) < 55;
    this.parts.forEach((g, i) => { const w = this.towers[g.userData.block]; g.visible = !w || (w.visible && !w.userData.unbuilt); }); for (const d of this.doors) d.update(dt, bodies);
    let hint = null; if (me) for (const d of this.doors) { const e = Math.hypot(me.x - d.x, me.z - d.z); if (d.kind !== 'lobby' && e < 5 && (!hint || e < hint.e)) hint = { d, e, out: (d.frame ? toLocal(d.frame, me.x, me.z)[1] : me.z) < d.lz }; }
    this.hintMesh.visible = !!hint && hint.e > 0.9; if (this.hintMesh.visible) { const d = hint.d, [hx, hz] = d.frame ? toWorld(d.frame, d.lx, d.lz + (hint.out ? -0.14 : 0.14)) : [d.x, d.z + (hint.out ? -0.14 : 0.14)]; this.hintMesh.position.set(hx, FLOOR + 2.29, hz); this.hintMesh.rotation.y = (d.frame ? d.frame.rot : 0) + (hint.out ? Math.PI : 0); const map = hint.out ? this.hintOut : this.hintIn; if (this.hintMesh.material.map !== map) { this.hintMesh.material.map = map; } }
  }
  state() { return this.doors.map((d) => ({ block: 'ABC'[d.block], kind: d.kind, shop: d.shop || null, x: +d.x.toFixed(2), z: +d.z.toFixed(2), open: +d.open.toFixed(2) })); }
}
