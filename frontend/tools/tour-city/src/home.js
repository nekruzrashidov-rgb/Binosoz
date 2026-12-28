// The apartment inside (the tour, «Квартира»): walls, panoramic windows as on the facade of the tower, and an example of furniture.
// The plan is the generator's (S.plans.layout) and is not changed: only the glass of a window takes the whole wall of its room, as the
// glazing outside does. Furniture: simple parts drawn through InstancedMesh with a few shared materials; textures are drawn here
// (≤ 512 px, repeated), nothing is downloaded. Everything is in the plan's coordinates: x, z — the plan, y — up, metres.
import * as T from 'three';
import STYLES from '../../blender/lib/styles.json';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export const WALL_H = 2.7;
const TOP = 2.4, LOW = 0.8, DOOR_H = 2.1; // a window as in a real house (PROMPT_FORMA_CHATGPT v2): the sill at 0.8 m, the lintel at 2.4 m — the same as the facade
const half = (S, kind) => ((S.plans.THICK[kind] || 0.12) * (kind === 'outer' ? 0.7 : 1)) / 2;

// ---------- shared: textures, materials, shapes (made once, kept for the next apartments) ----------
let KIT = null;
const tex = (w, h, draw, size) => {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; if (size) t.repeat.set(1 / size, 1 / size); return t;
};
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
function kit() {
  if (KIT) return KIT;
  seed = 7;
  const parquet = tex(512, 512, (g, w, h) => { // planks 0.2 × 1.2 m, shifted row by row; the picture is 2.4 × 1.6 m
    for (let r = 0; r < 8; r++) for (let k = -1; k < 3; k++) {
      const x = k * 256 + ((r * 97) % 256), y = r * 64, v = rnd() * 26 - 13; g.fillStyle = `rgb(${188 + v},${148 + v},${104 + v * 0.8})`; g.fillRect(x, y, 255, 63);
      g.strokeStyle = 'rgba(96,62,32,.13)'; g.lineWidth = 1; for (let i = 0; i < 7; i++) { const q = y + 6 + i * 8 + rnd() * 4; g.beginPath(); g.moveTo(x + 3, q); g.bezierCurveTo(x + 80, q + rnd() * 6 - 3, x + 170, q + rnd() * 6 - 3, x + 252, q); g.stroke(); }
      g.fillStyle = 'rgba(70,44,22,.42)'; g.fillRect(x, y + 63, 256, 1); g.fillRect(x + 255, y, 1, 64);
    }
  }); parquet.repeat.set(1 / 2.4, 1 / 1.6);
  const tile = (base, line, n, size, vary) => tex(256, 256, (g, w, h) => {
    const q = w / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const v = (rnd() - 0.5) * vary; g.fillStyle = `rgb(${base.map((c) => Math.max(0, Math.min(255, c + v))).join()})`; g.fillRect(i * q, j * q, q, q); }
    g.strokeStyle = line; g.lineWidth = 3; for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(i * q, 0); g.lineTo(i * q, h); g.moveTo(0, i * q); g.lineTo(w, i * q); g.stroke(); }
  }, size);
  const plaster = tex(256, 256, (g, w, h) => { g.fillStyle = '#f6f3ee'; g.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${rnd() > 0.5 ? '255,255,255' : '120,104,84'},${0.015 + rnd() * 0.03})`; g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 2, 1 + rnd()); } }, 1.6);
  const weave = tex(128, 128, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); for (let i = 0; i < w; i += 4) for (let j = 0; j < h; j += 4) { g.fillStyle = `rgba(0,0,0,${((i + j) / 4) % 2 ? 0.07 : 0.015 + rnd() * 0.03})`; g.fillRect(i, j, 4, 4); } });
  const grain = tex(256, 256, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { const y = rnd() * h; g.strokeStyle = `rgba(60,34,14,${0.04 + rnd() * 0.1})`; g.lineWidth = 0.6 + rnd() * 1.6; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w / 3, y + rnd() * 8 - 4, (w * 2) / 3, y + rnd() * 8 - 4, w, y); g.stroke(); } });
  const rug = tex(256, 256, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(0,0,0,.28)'; g.lineWidth = 3; g.strokeRect(12, 12, w - 24, h - 24); g.lineWidth = 1.5; g.strokeRect(20, 20, w - 40, h - 40); g.strokeStyle = 'rgba(0,0,0,.15)'; for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) { const x = 46 + i * 33, y = 46 + j * 33; g.beginPath(); g.moveTo(x, y - 11); g.lineTo(x + 11, y); g.lineTo(x, y + 11); g.lineTo(x - 11, y); g.closePath(); g.stroke(); } });
  const art = [['#e8ddcb', '#b4603f', '#2e4d4a', '#d9a35b'], ['#dfe5e6', '#37536b', '#c98b5a', '#8fa9a2']].map(([bg, a, b, c]) => { const t = tex(256, 192, (g, w, h) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = c; g.beginPath(); g.arc(w * 0.66, h * 0.36, 26, 0, 7); g.fill(); g.fillStyle = b; g.beginPath(); g.moveTo(0, h * 0.75); g.quadraticCurveTo(w * 0.3, h * 0.35, w * 0.62, h * 0.72); g.quadraticCurveTo(w * 0.85, h * 0.5, w, h * 0.66); g.lineTo(w, h); g.lineTo(0, h); g.fill(); g.fillStyle = a; g.beginPath(); g.moveTo(0, h * 0.9); g.quadraticCurveTo(w * 0.45, h * 0.6, w, h * 0.92); g.lineTo(w, h); g.lineTo(0, h); g.fill(); }); return t; });
  const glare = tex(64, 128, (g, w, h) => { const q = g.createLinearGradient(0, 0, w, h); q.addColorStop(0, '#c9d4d6'); q.addColorStop(0.45, '#9fb0b4'); q.addColorStop(0.55, '#dbe4e5'); q.addColorStop(1, '#8ea0a5'); g.fillStyle = q; g.fillRect(0, 0, w, h); });
  const blob = tex(64, 64, (g) => { const q = g.createRadialGradient(32, 32, 6, 32, 32, 32); q.addColorStop(0, 'rgba(30,20,10,.5)'); q.addColorStop(0.55, 'rgba(30,20,10,.3)'); q.addColorStop(1, 'rgba(30,20,10,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); });
  const edge = tex(4, 64, (g, w, h) => { const q = g.createLinearGradient(0, h, 0, 0); q.addColorStop(0, 'rgba(46,32,18,.3)'); q.addColorStop(0.35, 'rgba(46,32,18,.11)'); q.addColorStop(1, 'rgba(46,32,18,0)'); g.fillStyle = q; g.fillRect(0, 0, w, h); });
  const std = (o) => new T.MeshStandardMaterial(Object.assign({ roughness: 0.85, metalness: 0 }, o)), basic = (o) => new T.MeshBasicMaterial(o);
  const drape = new T.PlaneGeometry(1, 1, 36, 1); { const p = drape.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin((p.getX(i) + 0.5) * Math.PI * 12) * 0.5); drape.computeVertexNormals(); }
  const mats = {
    parquet: std({ map: parquet, roughness: 0.5 }), wet: std({ map: tile([218, 217, 211], '#b9b5ab', 2, 1.2, 7), roughness: 0.3 }), deck: std({ map: tile([196, 184, 166], '#9d9484', 4, 1.2, 10), roughness: 0.8 }),
    wall: std({ map: plaster, roughness: 0.95 }), facade: std({ color: '#d9d2c4', roughness: 0.9 }), bathWall: std({ map: tile([232, 235, 233], '#c3cac8', 2, 0.8, 5), roughness: 0.6 }), splash: std({ map: tile([214, 224, 221], '#f2f2ee', 4, 0.5, 12), roughness: 0.25 }),
    ceiling: std({ color: '#f4f1ea', roughness: 0.97 }), glass: std({ color: '#b9d2dc', roughness: 0.05, transparent: true, opacity: 0.12, depthWrite: false }), frosted: std({ color: '#e9f1f2', roughness: 0.6, transparent: true, opacity: 0.72, depthWrite: false }),
    edge: basic({ map: edge, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }),
    // the furniture: the colour is the instance's
    matte: std({ roughness: 0.82 }), satin: std({ roughness: 0.42 }), gloss: std({ roughness: 0.14 }), metal: std({ roughness: 0.32, metalness: 0.35 }), fabric: std({ map: weave, roughness: 1 }), wood: std({ map: grain, roughness: 0.55 }),
    drape: std({ map: weave, roughness: 1, side: T.DoubleSide }), pane: std({ roughness: 0.05, transparent: true, opacity: 0.2, depthWrite: false }), rug: std({ map: rug, roughness: 1 }), mirror: basic({ map: glare }), glow: basic({}),
    blob: basic({ map: blob, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }), art0: std({ map: art[0], roughness: 0.9 }), art1: std({ map: art[1], roughness: 0.9 }),
  };
  const flatUp = new T.PlaneGeometry(1, 1); flatUp.rotateX(-Math.PI / 2);
  const geos = { box: new T.BoxGeometry(1, 1, 1), soft: new RoundedBoxGeometry(1, 1, 1, 2, 0.14), cyl: new T.CylinderGeometry(0.5, 0.5, 1, 18), cone: new T.CylinderGeometry(0.34, 0.5, 1, 18), ball: new T.SphereGeometry(0.5, 14, 10), drape, flat: flatUp, pic: new T.PlaneGeometry(1, 1) };
  return (KIT = { mats, geos });
}

// ---------- architecture: flat pieces with the texture in metres, one mesh per material ----------
class Sheets {
  constructor() { this.by = {}; }
  quad(mat, a, b, c, d, uv) { const q = (this.by[mat] ||= { p: [], n: [], u: [], i: [] }), k = q.p.length / 3, u = new T.Vector3().subVectors(b, a), v = new T.Vector3().subVectors(d, a), n = u.cross(v).normalize(); for (const [j, x] of [a, b, c, d].entries()) { q.p.push(x.x, x.y, x.z); q.n.push(n.x, n.y, n.z); q.u.push(uv[j][0], uv[j][1]); } q.i.push(k, k + 1, k + 2, k, k + 2, k + 3); }
  // a wall's face between two points of the plan, seen from the side of n
  face(mat, x1, z1, x2, z2, y0, y1, n, off) { if (y1 - y0 < 0.005) return; const L = Math.hypot(x2 - x1, z2 - z1); if (L < 0.01) return; const V = (x, y, z) => new T.Vector3(x + n.x * off, y, z + n.z * off), flip = (z2 - z1) * n.x - (x2 - x1) * n.z > 0; const A = flip ? [x2, z2] : [x1, z1], B = flip ? [x1, z1] : [x2, z2]; this.quad(mat, V(A[0], y0, A[1]), V(B[0], y0, B[1]), V(B[0], y1, B[1]), V(A[0], y1, A[1]), [[0, y0], [L, y0], [L, y1], [0, y1]]); }
  build(mats, group, cast) { for (const k in this.by) { const q = this.by[k], g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(q.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(q.n, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(q.u, 2)); g.setIndex(q.i); const m = new T.Mesh(g, mats[k]); m.name = k; m.receiveShadow = k !== 'edge' && k !== 'glass'; m.castShadow = cast(k); if (k === 'edge') m.renderOrder = 1; if (k === 'glass' || k === 'frosted') m.renderOrder = 3; group.add(m); } }
}

// ---------- the furniture: an item is a list of parts in its own axes: x — along the wall, z — from the wall into the room ----------
const C = { white: '#f3f1ec', cream: '#e9e2d4', oak: '#c79a68', walnut: '#8a5f3d', dark: '#2c2d30', steel: '#c4c8ca', top: '#4a4743', sand: '#cdbda4', clay: '#b9785a', sage: '#93a393', sea: '#4f6b78', linen: '#ddd4c4', leaf: '#4f7d45', leaf2: '#6c9a56', pot: '#b98d6b', green: '#2f5d57' };
class Item {
  constructor(o, w, d) { this.o = o; this.w = w; this.d = d; this.parts = []; }
  add(mat, geo, color, w, h, d, x, y, z, rx = 0, ry = 0, rz = 0) { this.parts.push({ mat, geo, color, w, h, d, x, y, z, rx, ry, rz }); return this; }
  // y0 — the bottom of a part, as one reads a drawing
  box(mat, color, w, h, d, x, y0, z, geo = 'box') { return this.add(mat, geo, color, w, h, d, x, y0 + h / 2, z); }
  cyl(mat, color, r, h, x, y0, z) { return this.add(mat, 'cyl', color, r * 2, h, r * 2, x, y0 + h / 2, z); }
  plant(x, z, k = 1, y = 0) { this.add('matte', 'cone', C.pot, 0.34 * k, 0.32 * k, 0.34 * k, x, y + 0.16 * k, z, Math.PI); for (let i = 0; i < 13; i++) { const a = i * 2.4, r = (0.07 + (i % 4) * 0.045) * k, h = (0.5 + (i % 5) * 0.15) * k; this.add('matte', 'ball', i % 3 ? C.leaf : C.leaf2, 0.13 * k, 0.42 * k, 0.035 * k, x + Math.sin(a) * r, y + h, z + Math.cos(a) * r, 0.5 * Math.cos(a), a, -0.35 * Math.sin(a)); } return this; }
  lamp(x, y, z) { return this.cyl('metal', C.steel, 0.07, 0.02, x, y, z).cyl('metal', C.steel, 0.012, 0.2, x, y, z).add('glow', 'cone', '#ffe6bd', 0.2, 0.17, 0.2, x, y + 0.27, z); }
  books(x0, x1, y, z) { const col = [C.sea, C.clay, C.linen, C.sage, C.walnut, C.white]; for (let x = x0, i = 0; x < x1 - 0.03; i++) { const t = 0.022 + (i % 3) * 0.009; this.box('matte', col[(i * 5) % 6], t, 0.17 + (i % 4) * 0.018, 0.14, x + t / 2, y, z); x += t + 0.003; } return this; }
}
const ITEMS = {
  sofa(w) { const s = new Item('sofa', w, 0.95), n = w > 1.9 ? 3 : 2, q = (w - 0.36) / n; s.box('fabric', C.sea, w, 0.3, 0.9, 0, 0.1, 0.47, 'soft').box('fabric', C.sea, w, 0.55, 0.24, 0, 0.28, 0.14, 'soft'); for (const k of [-1, 1]) s.box('fabric', C.sea, 0.2, 0.5, 0.9, k * (w / 2 - 0.1), 0.12, 0.47, 'soft'); for (let i = 0; i < n; i++) { const x = -w / 2 + 0.18 + q * (i + 0.5); s.box('fabric', '#5f7c89', q - 0.02, 0.16, 0.64, x, 0.36, 0.57, 'soft').add('fabric', 'soft', '#5f7c89', q - 0.03, 0.4, 0.16, x, 0.68, 0.29, -0.16); } s.add('fabric', 'soft', C.linen, 0.42, 0.4, 0.13, -w / 2 + 0.42, 0.7, 0.44, -0.3, 0, 0.08).add('fabric', 'soft', C.clay, 0.4, 0.38, 0.13, w / 2 - 0.42, 0.69, 0.44, -0.3, 0, -0.1); for (const x of [-1, 1]) for (const z of [0.12, 0.82]) s.cyl('wood', C.walnut, 0.025, 0.11, x * (w / 2 - 0.12), 0, z); return s; },
  tv(w) { const s = new Item('tv', w, 0.42); s.box('wood', C.walnut, w, 0.38, 0.4, 0, 0.1, 0.2).box('matte', C.dark, w - 0.1, 0.1, 0.32, 0, 0, 0.18); const n = w > 1.5 ? 3 : 2; for (let i = 0; i < n; i++) s.box('satin', C.cream, w / n - 0.03, 0.31, 0.018, -w / 2 + (w / n) * (i + 0.5), 0.135, 0.405); const t = Math.min(1.35, w - 0.1); s.box('satin', '#15171a', t, t * 0.56, 0.04, 0, 0.66, 0.09).box('matte', C.dark, 0.3, 0.02, 0.2, 0, 0.48, 0.14).box('matte', C.dark, 0.05, 0.18, 0.04, 0, 0.49, 0.09); s.plant(-w / 2 + 0.14, 0.2, 0.38, 0.48); return s; },
  coffee() { const s = new Item('coffee', 1.9, 1.35); s.low = true; s.box('rug', '#d9c3a5', 1.9, 0.012, 1.35, 0, 0.002, 0.675).box('wood', C.oak, 0.95, 0.045, 0.55, 0, 0.36, 0.675).box('wood', C.oak, 0.85, 0.025, 0.46, 0, 0.14, 0.675); for (const x of [-1, 1]) for (const z of [-1, 1]) s.box('metal', C.dark, 0.03, 0.36, 0.03, x * 0.43, 0, 0.675 + z * 0.23); s.books(-0.3, -0.18, 0.405, 0.67).cyl('gloss', C.white, 0.05, 0.12, 0.22, 0.405, 0.66); return s; },
  shelf(w) { const s = new Item('shelf', w, 0.34); s.tall = true; for (const k of [-1, 1]) s.box('wood', C.oak, 0.03, 1.95, 0.32, k * (w / 2 - 0.015), 0, 0.16); s.box('wood', C.oak, w - 0.04, 1.93, 0.012, 0, 0, 0.008); for (let i = 0; i < 6; i++) { const y = 0.06 + i * 0.372; s.box('wood', C.oak, w - 0.05, 0.025, 0.31, 0, y, 0.16); if (i < 5) { s.books(-w / 2 + 0.05 + (i % 2) * 0.16, -w / 2 + 0.05 + (i % 2) * 0.16 + w * 0.42, y + 0.025, 0.15); if (i % 2) s.cyl('gloss', C.clay, 0.05, 0.14, w / 2 - 0.14, y + 0.025, 0.16); else s.box('fabric', C.linen, 0.2, 0.16, 0.2, w / 2 - 0.16, y + 0.025, 0.16); } } return s; },
  // the shelves of a dressing room (rails with clothes, folded things, boxes on top) and of a storage room (boxes, jars, a basket)
  rack(w) { const s = new Item('shelf', w, 0.5), n = Math.max(1, Math.round(w / 0.9)), q = w / n, col = [C.sea, C.linen, C.clay, C.dark, C.sage, C.white, C.sand]; s.tall = true;
    for (let i = 0; i <= n; i++) s.box('wood', C.oak, 0.025, 2.2, 0.48, Math.max(-w / 2 + 0.013, Math.min(w / 2 - 0.013, -w / 2 + q * i)), 0, 0.24); s.box('wood', C.oak, w - 0.02, 2.18, 0.012, 0, 0.01, 0.008);
    for (let i = 0; i < n; i++) { const x = -w / 2 + q * (i + 0.5); for (const y of [0.06, 1.86]) s.box('wood', C.oak, q - 0.03, 0.025, 0.46, x, y, 0.24); s.box('fabric', C.linen, q * 0.42, 0.22, 0.34, x - q * 0.22, 1.89, 0.24).box('fabric', C.sand, q * 0.38, 0.18, 0.34, x + q * 0.22, 1.89, 0.24);
      if (i % 2) { for (let k = 1; k < 5; k++) { const y = 0.06 + k * 0.36; s.box('wood', C.oak, q - 0.03, 0.022, 0.46, x, y, 0.24); for (const a of [-1, 1]) for (let m = 0; m < 3; m++) s.box('fabric', col[(k * 3 + m + a + 7) % 7], q * 0.36, 0.05, 0.32, x + a * q * 0.22, y + 0.022 + m * 0.054, 0.24, 'soft'); } }
      else { s.add('metal', 'cyl', C.steel, 0.024, q - 0.04, 0.024, x, 1.74, 0.25, 0, 0, Math.PI / 2); const m = Math.floor((q - 0.16) / 0.075); for (let k = 0; k < m; k++) s.box('fabric', col[(k * 3 + i) % 7], 0.05, 0.72 + (k % 3) * 0.12, 0.4, x - q / 2 + 0.1 + k * 0.075, 1.68 - 0.72 - (k % 3) * 0.12, 0.25, 'soft'); for (const a of [-0.2, 0, 0.2]) s.box('satin', a ? C.dark : C.clay, 0.09, 0.08, 0.27, x + a * q, 0.09, 0.26, 'soft'); } } return s; },
  larder(w) { const s = new Item('shelf', w, 0.38); s.tall = true; for (const k of [-1, 1]) for (const z of [0.03, 0.35]) s.box('metal', C.dark, 0.03, 1.95, 0.03, k * (w / 2 - 0.015), 0, z);
    for (let i = 0; i < 5; i++) { const y = 0.12 + i * 0.44; s.box('wood', C.oak, w, 0.025, 0.37, 0, y, 0.19); if (i > 3) continue; if (i % 2) for (let x = -w / 2 + 0.11, k = 0; x < w / 2 - 0.09; x += 0.15, k++) s.cyl('gloss', [C.clay, C.sage, '#d8c79c', C.white][k % 4], 0.05, 0.15 + (k % 2) * 0.05, x, y + 0.025, 0.19).cyl('metal', C.steel, 0.052, 0.015, x, y + 0.175 + (k % 2) * 0.05, 0.19); else for (const a of [-1, 1]) s.box(i ? 'fabric' : 'wood', a > 0 ? C.linen : C.sand, w * 0.42, 0.25, 0.3, a * w * 0.24, y + 0.025, 0.19); } return s; },
  plant() { return new Item('plant', 0.5, 0.5).plant(0, 0.25, 1.15); },
  floorlamp() { const s = new Item('floor lamp', 0.4, 0.4); return s.cyl('metal', C.dark, 0.14, 0.025, 0, 0, 0.2).cyl('metal', C.dark, 0.012, 1.45, 0, 0.02, 0.2).add('glow', 'cone', '#ffe6bd', 0.36, 0.28, 0.36, 0, 1.56, 0.2); },
  armchair() { const s = new Item('armchair', 0.8, 0.8); s.box('fabric', C.clay, 0.78, 0.3, 0.74, 0, 0.12, 0.4, 'soft').box('fabric', C.clay, 0.76, 0.5, 0.2, 0, 0.34, 0.12, 'soft'); for (const k of [-1, 1]) { s.box('fabric', C.clay, 0.15, 0.42, 0.72, k * 0.32, 0.16, 0.4, 'soft'); for (const z of [0.12, 0.68]) s.cyl('wood', C.walnut, 0.02, 0.13, k * 0.3, 0, z); } return s; },
  bed(w, side) { // side — the width with the night tables
    const s = new Item('bed', side, 2.12), n = side > w + 0.3; s.box('fabric', C.sand, w + 0.12, 1.02, 0.09, 0, 0, 0.045, 'soft').box('wood', C.walnut, w + 0.06, 0.2, 2.02, 0, 0.08, 1.09).box('fabric', C.white, w, 0.2, 1.96, 0, 0.27, 1.08, 'soft').box('fabric', C.sage, w + 0.05, 0.13, 1.38, 0, 0.38, 1.4, 'soft').box('fabric', C.linen, w + 0.06, 0.135, 0.36, 0, 0.385, 0.86, 'soft');
    const k = w > 1.2 ? 2 : 1; for (let i = 0; i < k; i++) { const x = k > 1 ? (i - 0.5) * w * 0.5 : 0; s.add('fabric', 'soft', C.white, Math.min(0.66, w * 0.46), 0.15, 0.44, x, 0.55, 0.36, 0.22).add('fabric', 'soft', C.clay, 0.38, 0.13, 0.34, x, 0.62, 0.52, 0.75); }
    for (const x of [-1, 1]) for (const z of [0.2, 1.98]) s.box('wood', C.walnut, 0.06, 0.09, 0.06, x * (w / 2 - 0.08), 0, z);
    if (n) for (const q of [-1, 1]) { const x = q * (w / 2 + 0.06 + (side - w - 0.12) / 4), t = Math.min(0.44, (side - w - 0.14) / 2); s.box('wood', C.walnut, t, 0.36, 0.38, x, 0.1, 0.2).box('satin', C.cream, t - 0.05, 0.13, 0.012, x, 0.29, 0.395).box('satin', C.cream, t - 0.05, 0.13, 0.012, x, 0.13, 0.395).lamp(x, 0.46, 0.18); for (const a of [-1, 1]) for (const b of [0.05, 0.35]) s.box('wood', C.walnut, 0.03, 0.1, 0.03, x + a * (t / 2 - 0.03), 0, b); } return s;
  },
  wardrobe(w, mirror) { const s = new Item(mirror ? 'closet' : 'wardrobe', w, 0.62); s.tall = true; s.box('matte', C.dark, w - 0.04, 0.08, 0.54, 0, 0, 0.28).box('wood', mirror ? C.oak : C.cream, w, 2.32, 0.58, 0, 0.08, 0.29); const n = Math.max(2, Math.round(w / 0.6)), q = w / n; for (let i = 0; i < n; i++) { const x = -w / 2 + q * (i + 0.5); if (mirror && i === (n >> 1)) s.box('mirror', '#ffffff', q - 0.03, 2.24, 0.012, x, 0.12, 0.588); else { s.box('satin', mirror ? C.cream : '#f0ebe0', q - 0.012, 2.28, 0.022, x, 0.1, 0.59); if (!mirror) s.box('metal', C.steel, 0.014, 0.34, 0.02, x + (i % 2 ? -1 : 1) * (q / 2 - 0.05), 1, 0.608); } } if (mirror) for (const y of [0.08, 2.385]) s.box('metal', C.steel, w, 0.022, 0.05, 0, y, 0.59); return s; },
  desk(w) { const s = new Item('desk', w, 1); s.box('wood', C.oak, w, 0.035, 0.56, 0, 0.72, 0.28); for (const k of [-1, 1]) for (const z of [0.06, 0.5]) s.box('metal', C.dark, 0.035, 0.72, 0.035, k * (w / 2 - 0.05), 0, z); s.box('satin', '#17191c', 0.52, 0.32, 0.02, 0, 0.85, 0.14).box('metal', C.steel, 0.16, 0.1, 0.1, 0, 0.755, 0.14).lamp(w / 2 - 0.14, 0.755, 0.14); chair(s, 0, 0.72, Math.PI); return s; },
  kitchen([w, flip]) { // flip — the fridge at the other end
    // the run: fridge · sink · drawers · hob with the oven, the hood over it; upper cupboards between the fridge and the hood
    const s = new Item('kitchen', w, 0.64), f = w >= 2.2 ? 0.62 : 0; s.tall = true; const x0 = -w / 2; if (f) s.box('metal', '#d4d7d8', f - 0.03, 1.96, 0.6, x0 + f / 2, 0.04, 0.31).box('matte', C.dark, f - 0.06, 0.04, 0.5, x0 + f / 2, 0, 0.28).box('matte', '#8f9496', f - 0.03, 0.012, 0.004, x0 + f / 2, 0.72, 0.612).box('metal', C.steel, 0.022, 0.5, 0.03, x0 + f - 0.08, 0.86, 0.625).box('metal', C.steel, 0.022, 0.3, 0.03, x0 + f - 0.08, 0.36, 0.625);
    const L = w - f, n = Math.max(2, Math.round(L / 0.6)), q = L / n, X = (i) => x0 + f + q * (i + 0.5), mid = x0 + f + L / 2; s.box('matte', C.dark, L, 0.1, 0.5, mid, 0, 0.25).box('satin', C.white, L, 0.76, 0.56, mid, 0.1, 0.28).box('satin', C.top, L + 0.005, 0.04, 0.62, mid, 0.86, 0.31);
    const hob = n - 1, sink = 0;
    for (let i = 0; i < n; i++) { const x = X(i); if (i === hob) { s.box('satin', '#1b1c1f', q - 0.02, 0.58, 0.02, x, 0.2, 0.575).box('gloss', '#2f3236', q - 0.12, 0.34, 0.006, x, 0.28, 0.588).box('metal', C.steel, q - 0.1, 0.02, 0.03, x, 0.69, 0.6).box('gloss', '#131416', q - 0.06, 0.012, 0.5, x, 0.9, 0.3); for (const a of [-0.12, 0.12]) for (const b of [0.18, 0.42]) s.cyl('matte', '#3a3d42', 0.075, 0.004, x + a, 0.912, b); } else { const d = i === 1 && n > 2 ? 3 : 1; for (let k = 0; k < d; k++) s.box('satin', C.sage, q - 0.012, 0.74 / d - 0.012, 0.02, x, 0.11 + (0.74 / d) * k, 0.575).box('metal', C.steel, 0.16, 0.014, 0.022, x, 0.11 + (0.74 / d) * (k + 1) - 0.06, 0.592); if (i === sink) s.box('metal', '#aeb3b6', q - 0.14, 0.012, 0.4, x, 0.897, 0.31).box('metal', '#7f8588', q - 0.22, 0.014, 0.3, x, 0.897, 0.33).cyl('metal', C.steel, 0.016, 0.26, x, 0.9, 0.1).add('metal', 'cyl', C.steel, 0.026, 0.18, 0.026, x, 1.15, 0.18, Math.PI / 2); } }
    for (let i = 0; i < n - 1; i++) s.box('satin', C.white, q, 0.72, 0.33, X(i), 1.46, 0.165).box('satin', '#f6f4ef', q - 0.012, 0.7, 0.018, X(i), 1.47, 0.338).box('metal', C.steel, 0.12, 0.012, 0.018, X(i), 1.5, 0.352); s.box('glow', '#fff1d6', L - q - 0.1, 0.012, 0.03, mid - q / 2, 1.448, 0.24);
    s.box('metal', C.steel, q - 0.06, 0.07, 0.46, X(hob), 1.6, 0.24).box('metal', C.steel, 0.26, 0.75, 0.24, X(hob), 1.67, 0.14).cyl('gloss', '#a8442f', 0.1, 0.12, X(hob) + 0.12, 0.916, 0.2); if (n > 2) s.cyl('metal', C.steel, 0.075, 0.17, X(1) - 0.12, 0.9, 0.2).cyl('matte', C.dark, 0.03, 0.03, X(1) - 0.12, 1.07, 0.2).box('wood', C.walnut, 0.03, 0.28, 0.2, X(1) + 0.1, 0.9, 0.1); if (n > 3) for (const [k, h] of [[0, 0.2], [1, 0.16], [2, 0.12]]) s.cyl('gloss', [C.linen, C.clay, C.sage][k], 0.045, h, X(2) - 0.1 + k * 0.11, 0.9, 0.13); s.splash = [x0 + f, w / 2]; if (flip) { for (const p of s.parts) p.x = -p.x; s.splash = [-w / 2, -x0 - f]; } s.fridge = flip ? w / 2 : -w / 2; return s;
  },
  table(n, len) { const L = len || 0.85, s = new Item('table', n > 2 ? L : 0.8, n > 2 ? 1.85 : 1.8); const z = s.d / 2; s.box('wood', C.oak, s.w, 0.035, 0.8, 0, 0.72, z); for (const a of [-1, 1]) for (const b of [-1, 1]) s.box('wood', C.oak, 0.045, 0.72, 0.045, a * (s.w / 2 - 0.06), 0, z + b * 0.34); const xs = n > 2 && s.w > 1.1 ? [-s.w / 4, s.w / 4] : [0]; for (const x of xs) { chair(s, x, z - 0.6, 0); chair(s, x, z + 0.6, Math.PI); for (const a of [-1, 1]) s.cyl('gloss', C.white, 0.115, 0.012, x, 0.755, z + a * 0.25).cyl('gloss', '#e8e3d8', 0.075, 0.008, x, 0.766, z + a * 0.25).cyl('pane', '#dcecef', 0.032, 0.11, x + 0.15, 0.755, z + a * 0.2); } s.cyl('gloss', C.white, 0.045, 0.16, 0, 0.755, z).plant(0, z, 0.3, 0.8); return s; },
  tub(w) { const s = new Item('tub', w, 0.75); s.box('gloss', C.white, w, 0.56, 0.74, 0, 0, 0.375).box('gloss', '#dfe7e8', w - 0.16, 0.008, 0.56, 0, 0.557, 0.385, 'box').box('gloss', '#cfe0e3', w - 0.3, 0.006, 0.44, 0, 0.564, 0.385); s.cyl('metal', C.steel, 0.014, 1.35, -w / 2 + 0.16, 0.62, 0.05).add('metal', 'cyl', C.steel, 0.18, 0.02, 0.18, -w / 2 + 0.16, 1.98, 0.16).box('metal', C.steel, 0.03, 0.03, 0.14, -w / 2 + 0.16, 0.7, 0.09); s.box('pane', '#cfe6ea', w * 0.5, 1.4, 0.012, -w / 4, 0.56, 0.72).box('metal', C.steel, 0.02, 1.4, 0.02, 0, 0.56, 0.72); return s; },
  shower(k = 0.9) { const s = new Item('shower', k, 0.9); s.box('gloss', C.white, k, 0.07, 0.9, 0, 0, 0.45).cyl('metal', C.steel, 0.04, 0.006, 0, 0.07, 0.45).box('pane', '#cfe6ea', k, 1.95, 0.012, 0, 0.07, 0.885).box('pane', '#cfe6ea', 0.012, 1.95, 0.88, k / 2 - 0.01, 0.07, 0.45); for (const x of [0.01 - k / 2, k / 2 - 0.01]) s.box('metal', C.steel, 0.02, 1.97, 0.02, x, 0.07, 0.885); s.box('metal', C.steel, k, 0.022, 0.022, 0, 2.02, 0.885).cyl('metal', C.steel, 0.014, 1.2, 0, 0.95, 0.05).add('metal', 'cyl', C.steel, 0.2, 0.02, 0.2, 0, 2.1, 0.2).box('metal', C.steel, 0.025, 0.025, 0.2, 0, 2.12, 0.12); return s; },
  sink(w) { const s = new Item('sink', w, 0.48); s.box('matte', C.dark, w - 0.06, 0.08, 0.38, 0, 0, 0.2).box('wood', C.oak, w, 0.68, 0.45, 0, 0.08, 0.225).box('satin', C.cream, w / 2 - 0.015, 0.58, 0.016, -w / 4, 0.13, 0.456).box('satin', C.cream, w / 2 - 0.015, 0.58, 0.016, w / 4, 0.13, 0.456).box('gloss', C.white, w, 0.1, 0.47, 0, 0.76, 0.235, 'soft').add('gloss', 'ball', '#dfe7e8', w * 0.6, 0.05, 0.3, 0, 0.855, 0.26).cyl('metal', C.steel, 0.014, 0.16, 0, 0.85, 0.07).add('metal', 'cyl', C.steel, 0.022, 0.12, 0.022, 0, 1, 0.12, Math.PI / 2); s.box('satin', C.white, w, 0.7, 0.13, 0, 1.2, 0.065).box('mirror', '#ffffff', w - 0.04, 0.64, 0.006, 0, 1.23, 0.134).box('glow', '#fff4df', w * 0.7, 0.025, 0.05, 0, 1.92, 0.12); return s; },
  toilet() { const s = new Item('toilet', 0.42, 0.66); s.box('gloss', C.white, 0.38, 0.4, 0.17, 0, 0.42, 0.095, 'soft').add('gloss', 'cone', C.white, 0.34, 0.4, 0.4, 0, 0.2, 0.38, Math.PI).add('gloss', 'ball', C.white, 0.39, 0.13, 0.52, 0, 0.4, 0.39).add('satin', 'cyl', '#ece9e2', 0.37, 0.03, 0.48, 0, 0.455, 0.4).box('metal', C.steel, 0.07, 0.012, 0.04, 0, 0.82, 0.095); return s; },
  washer() { const s = new Item('washer', 0.62, 0.6); s.box('satin', C.white, 0.6, 0.85, 0.56, 0, 0, 0.29).add('metal', 'cyl', '#9aa0a3', 0.36, 0.02, 0.36, 0, 0.42, 0.572, Math.PI / 2).add('gloss', 'cyl', '#3a444a', 0.28, 0.02, 0.28, 0, 0.42, 0.58, Math.PI / 2).box('satin', '#d9dcdc', 0.56, 0.1, 0.01, 0, 0.73, 0.573); return s; },
  bench(w) { // the bench, the hooks with a coat, the mirror over it
    const s = new Item('bench', w, 0.38); s.box('wood', C.walnut, w, 0.04, 0.36, 0, 0.12, 0.18).box('wood', C.walnut, w, 0.04, 0.36, 0, 0.38, 0.18).box('fabric', C.clay, w - 0.04, 0.07, 0.34, 0, 0.42, 0.18, 'soft'); for (const k of [-1, 1]) s.box('wood', C.walnut, 0.04, 0.42, 0.36, k * (w / 2 - 0.02), 0, 0.18); for (const x of [-0.14, 0.02]) s.box('satin', C.dark, 0.1, 0.07, 0.26, x, 0.16, 0.2, 'soft');
    s.box('wood', C.walnut, w, 0.12, 0.022, 0, 1.68, 0.012); for (let i = 0; i < 4; i++) s.add('metal', 'cyl', C.dark, 0.02, 0.07, 0.02, -w / 2 + (w / 4) * (i + 0.5), 1.73, 0.05, Math.PI / 2); s.box('fabric', C.green, 0.3, 0.86, 0.1, -w / 2 + w / 8, 0.84, 0.075, 'soft'); return s;
  },
  hooks(w) { const s = new Item('hooks', w, 0.14), n = w > 0.6 ? 4 : 2; s.hung = true; s.box('wood', C.walnut, w, 0.12, 0.022, 0, 1.68, 0.012); for (let i = 0; i < n; i++) s.add('metal', 'cyl', C.dark, 0.02, 0.07, 0.02, -w / 2 + (w / n) * (i + 0.5), 1.73, 0.05, Math.PI / 2); s.box('fabric', C.green, Math.min(0.32, w * 0.6), 0.9, 0.1, -w / 2 + w / n / 2 + 0.06, 0.8, 0.075, 'soft'); const x = w / 2 - w / n / 2; return s.box('fabric', C.clay, 0.06, 0.75, 0.035, x - 0.03, 0.98, 0.05).box('fabric', C.clay, 0.06, 0.55, 0.035, x + 0.035, 1.18, 0.05); },
  hallmirror(w) { const s = new Item('mirror', w, 0.05); s.hung = true; return s.box('wood', C.walnut, w, 1.5, 0.024, 0, 0.45, 0.014).box('mirror', '#ffffff', w - 0.07, 1.43, 0.006, 0, 0.485, 0.029); },
  picture(w, k) { const s = new Item('picture', w, 0.04); s.hung = true; const h = w * 0.72; return s.box('wood', C.walnut, w, h, 0.022, 0, 1.62 - h / 2, 0.013).box('matte', C.white, w - 0.05, h - 0.05, 0.004, 0, 1.645 - h / 2, 0.025).add('art' + (k % 2), 'pic', '#ffffff', w - 0.16, h - 0.14, 0.001, 0, 1.62, 0.029); },
  towels() { const s = new Item('towel rail', 0.5, 0.1); s.hung = true; for (const x of [-0.23, 0.23]) s.cyl('metal', C.steel, 0.014, 0.8, x, 0.95, 0.06); for (let i = 0; i < 7; i++) s.add('metal', 'cyl', C.steel, 0.02, 0.46, 0.02, 0, 1 + i * 0.12, 0.06, 0, 0, Math.PI / 2); for (const x of [-0.23, 0.23]) s.box('metal', C.steel, 0.02, 0.02, 0.06, x, 1.35, 0.03); s.box('fabric', C.clay, 0.34, 0.44, 0.035, 0, 1.16, 0.075, 'soft'); return s; },
  pouf() { return new Item('pouf', 0.5, 0.5).add('fabric', 'cyl', C.sand, 0.48, 0.42, 0.48, 0, 0.21, 0.25); },
  outdoor() { const s = new Item('balcony table', 1.5, 0.62); s.cyl('wood', C.oak, 0.24, 0.03, 0, 0.6, 0.31).cyl('metal', C.dark, 0.02, 0.6, 0, 0, 0.31).cyl('metal', C.dark, 0.15, 0.015, 0, 0, 0.31); chair(s, -0.5, 0.31, Math.PI / 2); chair(s, 0.5, 0.31, -Math.PI / 2); return s; },
};
function chair(s, x, z, turn) { // the seat looks along +z when turn = 0
  const c = Math.cos(turn), n = Math.sin(turn), at = (a, b) => [x + a * c + b * n, z - a * n + b * c]; const put = (mat, col, w, h, d, a, y0, b, geo, rx = 0) => { const [px, pz] = at(a, b); s.add(mat, geo || 'box', col, w, h, d, px, y0 + h / 2, pz, rx, turn, 0); };
  put('fabric', C.sand, 0.42, 0.06, 0.42, 0, 0.42, 0, 'soft'); put('fabric', C.sand, 0.42, 0.4, 0.05, 0, 0.5, -0.19, 'soft'); for (const a of [-0.18, 0.18]) for (const b of [-0.18, 0.18]) put('wood', C.walnut, 0.032, 0.43, 0.032, a, 0, b);
}

// ---------- the plan's geometry ----------
const dist = (px, pz, x1, z1, x2, z2) => { const ux = x2 - x1, uz = z2 - z1, t = Math.max(0, Math.min(1, ((px - x1) * ux + (pz - z1) * uz) / (ux * ux + uz * uz || 1))); return Math.hypot(px - x1 - ux * t, pz - z1 - uz * t); };
export const within = (poly, x, z) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) if (poly[i].y > z !== poly[j].y > z && x < ((poly[j].x - poly[i].x) * (z - poly[i].y)) / (poly[j].y - poly[i].y) + poly[i].x) c = !c; return c; };
// Two turned rectangles (four corners each): the depth of their overlap, ≤ 0 — apart.
export function overlap(a, b) { let best = 1e9; for (const q of [a, b]) for (let i = 0; i < 2; i++) { const ex = q[i + 1][0] - q[i][0], ez = q[i + 1][1] - q[i][1], L = Math.hypot(ex, ez) || 1, nx = -ez / L, nz = ex / L; const pr = (r) => { const v = r.map(([x, z]) => x * nx + z * nz); return [Math.min(...v), Math.max(...v)]; }; const [a0, a1] = pr(a), [b0, b1] = pr(b); best = Math.min(best, Math.min(a1, b1) - Math.max(a0, b0)); if (best <= 0) return best; } return best; }
const crosses = (r, x1, z1, x2, z2) => { const [o, p, , q] = r, ux = p[0] - o[0], uz = p[1] - o[1], vx = q[0] - o[0], vz = q[1] - o[1], uu = ux * ux + uz * uz, vv = vx * vx + vz * vz; let t0 = 0, t1 = 1; for (const [wx, wz, ww] of [[ux, uz, uu], [vx, vz, vv]]) { const a = ((x1 - o[0]) * wx + (z1 - o[1]) * wz) / ww, d = ((x2 - x1) * wx + (z2 - z1) * wz) / ww; if (Math.abs(d) < 1e-9) { if (a <= 0 || a >= 1) return false; continue; } const m = (0 - a) / d, n = (1 - a) / d; t0 = Math.max(t0, Math.min(m, n)); t1 = Math.min(t1, Math.max(m, n)); } return t1 - t0 > 1e-6; };

// given — the furniture of the drawing (tools/blender/lib/plan-record.mjs → furniture.mjs) in the plan's coordinates:
// [{ type, room, c: {x, y}, n: {x, y} (from its back into the room), w, d, fridgeX }]; the tour's own models stand where the
// drawing puts them (PROMPT_FORMA_CHATGPT). No list — the tour's own arrangement below.
// The finish style of the example (lib/styles.json, one source with the colour plans in Blender): the floors, the walls and
// the tiles take its colours (PROMPT_PLANHO_GUNOGUN; S.plans.lookOf — by the position and the variant).
const STYLED = {};
function styled(mats, style) {
  const p = STYLES[style], m0 = STYLES.modern;
  if (!p || style === 'modern') return mats;
  if (STYLED[style]) return STYLED[style];
  const tint = (mat, to, from) => { const m = mat.clone(), a = new T.Color(to), b = new T.Color(from); m.color.setRGB(a.r / Math.max(0.05, b.r), a.g / Math.max(0.05, b.g), a.b / Math.max(0.05, b.b)); return m; };
  return (STYLED[style] = Object.assign({}, mats, { parquet: tint(mats.parquet, p.parquet[0], m0.parquet[0]), wet: tint(mats.wet, p.tile[0], m0.tile[0]), wall: tint(mats.wall, p.wall, '#ffffff'), bathWall: tint(mats.bathWall, p.tile[1], m0.tile[1]) }));
}

export function buildHome(S, lay, given) {
  const base = kit(), geos = base.geos, mats = styled(base.mats, lay.look && lay.look.style), group = new T.Group(), inner = new T.Group(), sheets = new Sheets(); group.add(inner);
  const V = (x, y, z) => new T.Vector3(x, y, z), segs = S.plans.walls(lay), collision = [], zones = []; let balcony = lay.balcony;
  const on = (x1, z1, x2, z2, p) => { const L = Math.hypot(x2 - x1, z2 - z1); return Math.abs((p.x - x1) * (z2 - z1) - (p.y - z1) * (x2 - x1)) / L < 0.02; };
  // The walls of every room: its edges with the normal inwards, the half thickness, the doors and the windows on them.
  const rooms = lay.rooms.map((r) => {
    const n = r.poly.length, walls = r.poly.map((p, i) => { const q = r.poly[(i + 1) % n], L = Math.hypot(q.x - p.x, q.y - p.y), ux = (q.x - p.x) / L, uz = (q.y - p.y) / L; let nx = -uz, nz = ux; if (!within(r.poly, (p.x + q.x) / 2 + nx * 0.05, (p.y + q.y) / 2 + nz * 0.05)) { nx = -nx; nz = -nz; } return { i, x: p.x, z: p.y, ex: q.x, ez: q.y, L, ux, uz, nx, nz, h: 0.06, doors: [], wins: [] }; }).filter((w) => w.L > 0.02);
    const t = (w, p) => (p.x - w.x) * w.ux + (p.y - w.z) * w.uz;
    for (const w of walls) {
      for (const [x1, z1, x2, z2, , kind] of segs) if (on(w.x, w.z, w.ex, w.ez, { x: x1, y: z1 }) && on(w.x, w.z, w.ex, w.ez, { x: x2, y: z2 })) { const a = t(w, { x: x1, y: z1 }), b = t(w, { x: x2, y: z2 }); if (Math.min(w.L, Math.max(a, b)) - Math.max(0, Math.min(a, b)) > 0.05) w.h = Math.max(w.h, half(S, kind)); }
      for (const d of lay.doors) if (on(w.x, w.z, w.ex, w.ez, d.a) && on(w.x, w.z, w.ex, w.ez, d.b)) { const a = t(w, d.a), b = t(w, d.b), lo = Math.max(0, Math.min(a, b)), hi = Math.min(w.L, Math.max(a, b)); if (hi - lo > 0.2) w.doors.push({ a: lo, b: hi, open: !!d.open, entrance: !!d.entrance, d }); }
      // a window on this piece of the wall: its part within the piece, when the piece runs along the window (≤ 0.3 m from it) —
      // a window over two pieces on one line, or a chord over the facets of a rounded corner, is drawn on each of them
      for (const v of lay.windows) {
        // (a window crossing a partition's end goes on to the next room's piece of the facade, as the drawing shows it)
        const a = t(w, v.a), b = t(w, v.b), lo = Math.max(0, Math.min(a, b)), hi = Math.min(w.L, Math.max(a, b)); if (hi - lo < 0.05) continue;
        const off = (p) => Math.abs((p.x - w.x) * w.uz - (p.y - w.z) * w.ux), mid = { x: w.x + w.ux * (lo + hi) / 2, y: w.z + w.uz * (lo + hi) / 2 }, vx = v.b.x - v.a.x, vy = v.b.y - v.a.y, k = Math.max(0, Math.min(1, ((mid.x - v.a.x) * vx + (mid.y - v.a.y) * vy) / (vx * vx + vy * vy || 1)));
        if (!(Math.hypot(mid.x - v.a.x - vx * k, mid.y - v.a.y - vy * k) <= 0.3 && Math.max(off(v.a), off(v.b)) <= 0.6)) continue;
        // a facet of a rounded corner under a chord: only the part between the chord's ends (along the chord)
        const VL = Math.hypot(vx, vy) || 1, cu = (w.ux * vx + w.uz * vy) / VL, ch = (q) => ((w.x + w.ux * q - v.a.x) * vx + (w.z + w.uz * q - v.a.y) * vy) / VL;
        let l2 = lo, h2 = hi; if (Math.abs(cu) > 1e-3) { const q0 = lo + (0 - ch(lo)) / cu, q1 = lo + (VL - ch(lo)) / cu; l2 = Math.max(lo, Math.min(q0, q1)); h2 = Math.min(hi, Math.max(q0, q1)); }
        if (h2 - l2 > 0.05) w.wins.push({ a: l2, b: h2, door: v.door, lay: v });
      }
    }
    // The glazing: the plan's own openings — the same width and place as on the drawing (PROMPT_FORMA_CHATGPT), with the wall
    // between two windows; a bathroom keeps a small frosted one.
    const wet = /^(bath2?|wc)$/.test(r.key);
    walls.forEach((w, k) => { w.wins.sort((p, q) => p.a - q.a); const own = w.wins.map((v) => ({ ...v })); w.wins.forEach((v, j) => { v.leaf = v.door ? [own[j].a, own[j].b] : null; v.frost = wet; v.y0 = wet ? 1.1 : v.door ? 0.03 : LOW; v.y1 = wet ? 2.1 : TOP; }); });
    return { r, key: r.key, poly: r.poly, walls, wet, tiled: wet || r.key === 'kitchen' || r.key === 'storage', items: [] };
  });

  // ---------- floors, ceiling, walls ----------
  const flat = (poly, y, mat, up = true) => { const g = new T.ShapeGeometry(new T.Shape(poly.map((p) => new T.Vector2(p.x, up ? -p.y : p.y)))); g.rotateX(up ? -Math.PI / 2 : Math.PI / 2); g.translate(0, y, 0); const m = new T.Mesh(g, mats[mat]); m.receiveShadow = true; inner.add(m); return m; };
  for (const q of rooms) flat(q.poly, 0, q.tiled ? 'wet' : 'parquet').name = 'floor'; flat(lay.outline, -0.16, 'facade', false); if (balcony) { flat(balcony.poly, -0.01, 'deck').name = 'floor'; flat(balcony.poly, -0.16, 'facade', false); }
  const ceiling = flat(lay.outline, WALL_H, 'ceiling', false); ceiling.name = 'ceiling';
  // the solid body of the walls: it keeps the light out and is seen from above on the 3D plan
  const unit = new T.BoxGeometry(1, 1, 1), solid = [], body = (x1, z1, x2, z2, h, y0, y1, grow = 0) => { const L = Math.hypot(x2 - x1, z2 - z1); if (L > 0.01 && y1 - y0 > 0.005) solid.push([(x1 + x2) / 2, (y0 + y1) / 2, (z1 + z2) / 2, L + grow, y1 - y0, h * 2, -Math.atan2(z2 - z1, x2 - x1)]); };
  const outerWins = rooms.flatMap((q) => q.walls.flatMap((w) => w.wins.map((v) => ({ w, v })))), openings = []; // openings — the facade's openings, for the tests
  for (const [x1, z1, x2, z2, , kind] of segs) {
    const h = half(S, kind) - 0.004, L = Math.hypot(x2 - x1, z2 - z1), ux = (x2 - x1) / L, uz = (z2 - z1) / L, P = (t) => [x1 + ux * t, z1 + uz * t];
    const byLay = kind !== 'outer' ? [] : lay.windows.filter((v) => on(x1, z1, x2, z2, v.a) && on(x1, z1, x2, z2, v.b)).map((v) => {
      const t = (q) => (q.x - x1) * ux + (q.y - z1) * uz, a = t(v.a), b = t(v.b), own = outerWins.find((o) => o.v.lay === v), wet = own ? own.v.frost : false;
      return { a: Math.max(0, Math.min(a, b)), b: Math.min(L, Math.max(a, b)), v: own ? own.v : { y0: v.door ? 0.03 : LOW, y1: TOP, leaf: v.door ? [0, 0] : null, a: 0, b: 0 }, lay: v, wet };
    }).filter((q) => q.b - q.a > 0.01); // (a window may reach 3–4 cm onto the next piece of the same wall)
    const open = kind !== 'outer' ? [] : outerWins.filter(({ v }) => !byLay.some((q) => q.lay === v.lay)).filter(({ w }) => on(x1, z1, x2, z2, { x: w.x, y: w.z }) && on(x1, z1, x2, z2, { x: w.ex, y: w.ez })).map(({ w, v }) => { const t = (q) => (w.x + w.ux * q - x1) * ux + (w.z + w.uz * q - z1) * uz, a = t(v.a), b = t(v.b); return { a: Math.max(0, Math.min(a, b)), b: Math.min(L, Math.max(a, b)), v }; }).filter((q) => q.b - q.a > 0.05).concat(byLay).sort((p, q) => p.a - q.a);
    for (const o of open) { const lw = o.lay || o.v.lay; openings.push({ i: lw ? lay.windows.indexOf(lw) : -1, room: lw ? lw.room : -1, ends: [P(o.a), P(o.b)] }); }
    let cur = 0; const full = (a, b) => { if (b - a < 0.01) return; const p = P(a), q = P(b), end = (a < 0.01 ? h : 0) + (b > L - 0.01 ? h : 0), sh = ((b > L - 0.01 ? h : 0) - (a < 0.01 ? h : 0)) / 2; body(p[0] + ux * sh, p[1] + uz * sh, q[0] + ux * sh, q[1] + uz * sh, h, 0, WALL_H, end); collision.push([...p, ...q]); };
    for (const { a, b, v } of open) { full(cur, a); const p = P(a), q = P(b); body(...p, ...q, h, -0.02, v.y0); body(...p, ...q, h, v.y1, WALL_H); if (v.leaf) { const s0 = a + Math.abs(v.leaf[0] - v.a), s1 = b - Math.abs(v.b - v.leaf[1]); const A = P(Math.min(s0, s1)), B = P(Math.max(s0, s1)); collision.push([...p, ...A], [...B, ...q]); } else collision.push([...p, ...q]); cur = b; } full(cur, L);
  }
  for (const d of lay.doors) if (!d.open) body(d.a.x, d.a.y, d.b.x, d.b.y, half(S, d.entrance ? 'party' : 'inner') - 0.004, DOOR_H, WALL_H);
  const walls3 = new T.InstancedMesh(unit, mats.facade, Math.max(1, solid.length)), o3 = new T.Object3D(); solid.forEach(([x, y, z, w, h, d, ry], i) => { o3.position.set(x, y, z); o3.rotation.set(0, ry, 0); o3.scale.set(w, h, d); o3.updateMatrix(); walls3.setMatrixAt(i, o3.matrix); }); walls3.castShadow = true; walls3.receiveShadow = true; walls3.name = 'walls'; inner.add(walls3);

  // ---------- the things ----------
  const parts = [], fixed = new Item('trim', 0, 0), put = (it, x, z, ry) => { const c = Math.cos(ry), n = Math.sin(ry), e = new T.Euler(), q = new T.Quaternion(), qy = new T.Quaternion().setFromAxisAngle(V(0, 1, 0), ry); for (const p of it.parts) { q.setFromEuler(e.set(p.rx, p.ry, p.rz)).premultiply(qy); parts.push({ p, m: new T.Matrix4().compose(V(x + p.x * c + p.z * n, p.y, z - p.x * n + p.z * c), q.clone(), V(p.w, p.h, p.d)) }); } };
  const trim = (mat, color, w, h, d, x, y, z, ry) => fixed.add(mat, 'box', color, w, h, d, x, y, z, 0, ry, 0);
  for (const q of rooms) for (const w of q.walls) {
    const ry = -Math.atan2(w.uz, w.ux), n = { x: w.nx, z: w.nz }, P = (t) => [w.x + w.ux * t, w.z + w.uz * t], skin = q.wet ? 'bathWall' : 'wall', f = (a, b, y0, y1, m = skin) => sheets.face(m, ...P(a), ...P(b), y0, y1, n, w.h);
    const holes = [...w.doors.map((d) => ({ a: d.a, b: d.b, y0: 0, y1: d.open ? WALL_H : DOOR_H, door: d })), ...w.wins.map((v) => ({ a: v.a, b: v.b, y0: v.y0, y1: v.y1, win: v }))].sort((a, b) => a.a - b.a); let cur = 0;
    const low = (a, b) => { if (b - a < 0.03) return; const p = P(a), e = P(b); sheets.face('edge', ...p, ...e, 0.004, 0.2, n, w.h + 0.004); if (!q.wet) trim('satin', C.white, b - a, 0.08, 0.016, (p[0] + e[0]) / 2 + n.x * (w.h + 0.008), 0.04, (p[1] + e[1]) / 2 + n.z * (w.h + 0.008), ry); };
    for (const o of holes) {
      f(cur, o.a, 0, WALL_H); low(cur, o.a); f(o.a, o.b, 0, o.y0); f(o.a, o.b, o.y1, WALL_H); cur = Math.max(cur, o.b);
      const mid = P((o.a + o.b) / 2), wd = o.b - o.a;
      if (o.door) { { const deep = q.wet ? 0.6 : q.r.area < 8 ? 0.7 : 1.12, k = q.r.area < 8 ? 0 : Math.max(0, (1.02 - wd) / 2); zones.push({ q, r: zone(w, o.a - k, o.b + k, deep) }); } if (!o.door.open) { for (const t of [o.a, o.b]) { const p = P(t); trim('satin', C.white, 0.07, DOOR_H + 0.06, 0.022, p[0] + n.x * (w.h + 0.011), (DOOR_H + 0.06) / 2, p[1] + n.z * (w.h + 0.011), ry); trim('satin', C.white, 0.02, DOOR_H, w.h * 2, p[0], DOOR_H / 2, p[1], ry); } trim('satin', C.white, wd + 0.07, 0.07, 0.022, mid[0] + n.x * (w.h + 0.011), DOOR_H + 0.03, mid[1] + n.z * (w.h + 0.011), ry); } }
      if (o.win) {
        const v = o.win, hh = v.y1 - v.y0; const out = -w.h * 0.35, X = (t, k) => { const p = P(t); return [p[0] + n.x * k, p[1] + n.z * k]; }; const gl = (a, b, y0, y1) => { const A = X(a, out), B = X(b, out); sheets.face(v.frost ? 'frosted' : 'glass', ...A, ...B, y0, y1, n, 0); };
        if (v.leaf) { gl(v.a, v.leaf[0], v.y0, v.y1); gl(v.leaf[1], v.b, v.y0, v.y1); } else gl(v.a, v.b, v.y0, v.y1);
        const bar = (t, y0, y1, ww = 0.055) => { const p = X(t, out); trim('satin', C.dark, ww, y1 - y0, 0.075, p[0], (y0 + y1) / 2, p[1], ry); }, rail = (a, b, y, hhh = 0.055) => { const p = X((a + b) / 2, out); trim('satin', C.dark, b - a, hhh, 0.075, p[0], y, p[1], ry); };
        const cuts = v.leaf ? [v.a, v.leaf[0], v.leaf[1], v.b] : Array.from({ length: Math.max(1, Math.round(wd / 1.15)) + 1 }, (_, i, A) => v.a + (wd * i) / (Math.max(1, Math.round(wd / 1.15)))); cuts.forEach((t, i) => bar(i === 0 ? t + 0.028 : i === cuts.length - 1 ? t - 0.028 : t, v.y0, v.y1)); rail(v.a, v.b, v.y1 - 0.028); if (v.leaf) { rail(v.a, v.leaf[0], v.y0 + 0.028); rail(v.leaf[1], v.b, v.y0 + 0.028); } else rail(v.a, v.b, v.y0 + 0.028);
        if (!v.leaf) { const p = X((v.a + v.b) / 2, w.h / 2 + 0.03); trim('satin', C.white, wd, 0.03, w.h + 0.12, p[0], v.y0 - 0.005, p[1], ry); } // the window sill
        for (const t of [v.a, v.b]) { const a = P(t); trim('satin', C.white, 0.012, hh, w.h * 1.3, a[0] + n.x * w.h * 0.35, (v.y0 + v.y1) / 2, a[1] + n.z * w.h * 0.35, ry); }
        if (!v.frost && q.key !== 'kitchen' && (wd > 2 || q.walls.reduce((m, x) => m + x.wins.length, 0) < 3)) { // curtains: drawn to the sides of the glass
          const cw = Math.min(0.42, wd * 0.16), p0 = X(v.a + cw / 2 + 0.01, w.h + 0.075), p1 = X(v.b - cw / 2 - 0.01, w.h + 0.075), c = X((v.a + v.b) / 2, w.h + 0.075), a = Math.atan2(n.x, n.z); for (const p of [p0, p1]) fixed.add('drape', 'drape', C.linen, cw, 2.56, 0.07, p[0], 1.31, p[1], 0, a, 0); trim('metal', C.dark, wd + 0.1, 0.022, 0.022, c[0], 2.6, c[1], ry);
        }
      }
    }
    f(cur, w.L, 0, WALL_H); low(cur, w.L);
  }
  // the ventilation ducts and risers (S.plans.shafts): boxes from the floor to the ceiling; no thing stands in their place
  for (const [i, x0, z0, x1, z1] of S.plans.shafts ? S.plans.shafts(lay) : []) {
    const q = rooms.find((e) => e.r.i === i); if (!q) continue; trim('matte', q.wet ? '#e9e6df' : C.white, x1 - x0, WALL_H, z1 - z0, (x0 + x1) / 2, WALL_H / 2, (z0 + z1) / 2, 0);
    zones.push({ q, r: [[x0, z0], [x1, z0], [x1, z1], [x0, z1]] });
  }
  function zone(w, a, b, depth) { const p = [w.x + w.ux * a, w.z + w.uz * a], q = [w.x + w.ux * b, w.z + w.uz * b]; return [p, q, [q[0] + w.nx * depth, q[1] + w.nz * depth], [p[0] + w.nx * depth, p[1] + w.nz * depth]]; }
  // the entrance door, shut: behind it is the corridor
  const ent = lay.doors.find((d) => d.entrance); if (ent) { const L = Math.hypot(ent.b.x - ent.a.x, ent.b.y - ent.a.y), ry = -Math.atan2(ent.b.y - ent.a.y, ent.b.x - ent.a.x), mx = (ent.a.x + ent.b.x) / 2, mz = (ent.a.y + ent.b.y) / 2, ux = Math.cos(ry), uz = -Math.sin(ry), w = rooms.flatMap((q) => q.walls).find((x) => x.doors.some((d) => d.entrance)); trim('wood', C.walnut, L - 0.03, DOOR_H - 0.02, 0.07, mx, DOOR_H / 2, mz, ry); collision.push([ent.a.x, ent.a.y, ent.b.x, ent.b.y]); if (w) { const k = 0.04; for (const y of [0.55, 1.5]) trim('wood', '#7a5334', L - 0.3, 0.72, 0.012, mx + w.nx * k, y, mz + w.nz * k, ry); trim('metal', C.steel, 0.13, 0.022, 0.05, mx + ux * (L / 2 - 0.13) + w.nx * 0.07, 1.02, mz + uz * (L / 2 - 0.13) + w.nz * 0.07, ry); trim('metal', C.steel, 0.05, 0.2, 0.012, mx + ux * (L / 2 - 0.1) + w.nx * 0.042, 1.04, mz + uz * (L / 2 - 0.1) + w.nz * 0.042, ry); trim('rug', '#8d7a63', 0.75, 0.014, 0.48, mx + w.nx * (w.h + 0.36), 0.009, mz + w.nz * (w.h + 0.36), ry); } }
  // the balcony: a glass railing on its free edges
  if (balcony) balcony.poly.forEach((p, i) => { const q = balcony.poly[(i + 1) % balcony.poly.length]; if (lay.outline.some((u, k) => { const v = lay.outline[(k + 1) % lay.outline.length]; return on(u.x, u.y, v.x, v.y, p) && on(u.x, u.y, v.x, v.y, q); })) return; const L = Math.hypot(q.x - p.x, q.y - p.y), ry = -Math.atan2(q.y - p.y, q.x - p.x), mx = (p.x + q.x) / 2, mz = (p.y + q.y) / 2; trim('pane', '#bcd8dc', L, 1, 0.02, mx, 0.52, mz, ry); trim('satin', C.dark, L + 0.05, 0.05, 0.06, mx, 1.06, mz, ry); collision.push([p.x, p.y, q.x, q.y]); });

  // ---------- the arrangement ----------
  const placed = []; // { o, rect, room, hung, low, tall, item, x, z, ry }
  const rectOf = (w, t, off, wd, d) => { const x = w.x + w.ux * t + w.nx * off, z = w.z + w.uz * t + w.nz * off, a = wd / 2; return [[x - w.ux * a, z - w.uz * a], [x + w.ux * a, z + w.uz * a], [x + w.ux * a + w.nx * d, z + w.uz * a + w.nz * d], [x - w.ux * a + w.nx * d, z - w.uz * a + w.nz * d]]; };
  const inset = (r, k) => { const cx = (r[0][0] + r[2][0]) / 2, cz = (r[0][1] + r[2][1]) / 2; return r.map(([x, z]) => { const d = Math.hypot(x - cx, z - cz) || 1; return [x - ((x - cx) / d) * k, z - ((z - cz) / d) * k]; }); };
  function room4(q, r, own, o) { // is the rectangle free: inside the room, off its walls, the doors' places and the other things
    if (!r.every(([x, z]) => within(q.poly, x, z)) || q.walls.some((w) => w !== own && (crosses(inset(r, 0.005), w.x, w.z, w.ex, w.ez) || r.some(([x, z]) => dist(x, z, w.x, w.z, w.ex, w.ez) < w.h + 0.01)))) return false;
    if (!o.mat && zones.some((z) => z.q === q && overlap(z.r, r) > 0.01)) return false;
    return !placed.some((p) => p.q === q && !(p.low && o.over) && !(o.hang && !p.tall && !p.hung && p.o !== 'tv' && p.o !== 'sink') && overlap(p.rect, r) > (o.gap ? -o.gap : 0.005));
  }
  const free = (q, r) => r.every(([x, z]) => within(q.poly, x, z)) && !q.walls.some((w) => crosses(inset(r, 0.01), w.x, w.z, w.ex, w.ez)) && !placed.some((p) => p.q === q && !p.low && !p.hung && overlap(p.rect, r) > 0.05);
  function set(q, w, t, off, it) { const ry = Math.atan2(w.nx, w.nz), x = w.x + w.ux * t + w.nx * off, z = w.z + w.uz * t + w.nz * off, e = { o: it.o, q, rect: rectOf(w, t, off, it.w, it.d), hung: !!it.hung, low: !!it.low, tall: !!it.tall, it, w, t, off, x, z, ry }; placed.push(e); put(it, x, z, ry); if (!e.hung && !it.low) parts.push({ p: { mat: 'blob', geo: 'flat', color: '#ffffff' }, m: new T.Matrix4().compose(V(x + w.nx * (it.d / 2), 0.016, z + w.nz * (it.d / 2)), new T.Quaternion().setFromAxisAngle(V(0, 1, 0), ry), V(it.w + 0.3, 1, it.d + 0.3)) }); return e; }
  // Along a wall: o.score(w, t) — the best place wins; low things may stand in front of the glass, tall and hung ones may not.
  function along(q, make, sizes, o = {}) {
    for (const s of sizes) {
      const it = make(s); let best = null;
      for (const w of q.walls) {
        if (w.L < it.w + 0.1 || (o.wall && !o.wall(w))) continue;
        const stop = [...w.doors.map((d) => [d.a - 0.08, d.b + 0.08]), ...w.wins.filter((v) => !(o.glass && !v.leaf)).map((v) => [v.a - 0.02, v.b + 0.02])], glass = o.glass && w.wins.length;
        const n = Math.max(1, Math.ceil((w.L - it.w) / 0.1)); for (let k = 0; k <= n; k++) {
          const t = it.w / 2 + ((w.L - it.w) * k) / n, a = t - it.w / 2, b = t + it.w / 2; if (stop.some(([x, y]) => a < y - 1e-6 && b > x + 1e-6)) continue;
          const off = w.h + (glass ? 0.2 : it.hung ? 0 : 0.018), r = rectOf(w, t, off, it.w, it.d); if (!room4(q, r, w, it.hung ? { mat: true, ...o } : o)) continue;
          if (o.front && !free(q, rectOf(w, t, off + it.d, it.w * 0.8, o.front))) continue; // room to pass and to open it
          const v = (o.score ? o.score(w, t, it) : 0) - (glass ? 3 : 0); if (!best || v > best.v) best = { v, w, t, off };
        }
      }
      if (best) return set(q, best.w, best.t, best.off, it);
    }
    return null;
  }
  const edgeOf = (w, t, it) => Math.max(t - it.w / 2, w.L - t - it.w / 2), mid = (w, t) => -Math.abs(t - w.L / 2), corner = (w, t, it) => -Math.min(t - it.w / 2, w.L - t - it.w / 2);
  const glassN = (q) => { let x = 0, z = 0; for (const w of q.walls) for (const v of w.wins) { x += w.nx * (v.b - v.a); z += w.nz * (v.b - v.a); } const L = Math.hypot(x, z); return L ? [x / L, z / L] : null; };
  const steps = (a, b, s) => Array.from({ length: Math.max(1, Math.round((a - b) / s) + 1) }, (_, i) => +(a - i * s).toFixed(2));
  const opposite = (e) => (w) => w.nx * e.w.nx + w.nz * e.w.nz < -0.9; let pic = 0;
  const over = (e, w) => { if (!e) return; const it = ITEMS.picture(w, pic++), r = rectOf(e.w, e.t, e.w.h, it.w, it.d); if (!e.w.wins.length) placed.push({ o: it.o, q: e.q, rect: r, hung: true, it, w: e.w, t: e.t, off: e.w.h, x: r[0][0], z: r[0][1], over: e }), put(it, e.w.x + e.w.ux * e.t + e.w.nx * e.w.h, e.w.z + e.w.uz * e.t + e.w.nz * e.w.h, Math.atan2(e.w.nx, e.w.nz)); };
  function living(q) {
    const g = glassN(q), side = (w) => (g ? 1 - Math.abs(w.nx * g[0] + w.nz * g[1]) : 0);
    // the sofa looks at the wall with the television: both walls are tried together
    let sofa = null; for (const L of [2.3, 2, 1.7]) { let best = null; const it = ITEMS.sofa(L); for (const w of q.walls) { if (w.wins.length || w.L < L + 0.1) continue; for (let t = L / 2; t <= w.L - L / 2 + 1e-6; t += 0.2) { if (w.doors.some((d) => t - L / 2 < d.b + 0.08 && t + L / 2 > d.a - 0.08)) continue; const r = rectOf(w, t, w.h + 0.018, L, 0.95); if (!room4(q, r, w, {})) continue; const cx = w.x + w.ux * t, cz = w.z + w.uz * t; let face = 0; for (const u of q.walls) { if (u.nx * w.nx + u.nz * w.nz > -0.9 || u.wins.length) continue; const s = (cx - u.x) * u.ux + (cz - u.z) * u.uz, D = Math.abs((cx - u.x) * u.nx + (cz - u.z) * u.nz); if (s > 0.7 && s < u.L - 0.7 && D > 2.2 && !u.doors.some((d) => s > d.a - 0.6 && s < d.b + 0.6)) face = Math.max(face, D < 5 ? 3 : 2); } const v = face + side(w) + mid(w, t) * 0.25; if (!best || v > best.v) best = { v, w, t }; } } if (best) { sofa = set(q, best.w, best.t, best.w.h + 0.018, it); break; } }
    if (!sofa) sofa = along(q, ITEMS.sofa, [2, 1.6], { glass: true, score: mid });
    if (sofa) { const cx = sofa.w.x + sofa.w.ux * sofa.t, cz = sofa.w.z + sofa.w.uz * sofa.t; const c = ITEMS.coffee(), r = rectOf(sofa.w, sofa.t, sofa.off + 0.98, c.w, c.d); if (room4(q, r, sofa.w, { mat: true })) set(q, sofa.w, sofa.t, sofa.off + 0.98, c); along(q, ITEMS.tv, [2, 1.6, 1.3], { wall: opposite(sofa), score: (w, t) => -Math.abs((cx - w.x) * w.ux + (cz - w.z) * w.uz - t) }) || along(q, ITEMS.tv, [1.6, 1.3, 1], { score: mid }) || along(q, ITEMS.tv, [1.3, 1], { glass: true, score: (w, t) => -Math.abs(Math.hypot(w.x + w.ux * t - sofa.x, w.z + w.uz * t - sofa.z) - 2.6) }); over(sofa, 0.95); }
    for (let i = 0; i < (q.r.area > 35 ? 3 : 1); i++) along(q, ITEMS.shelf, [1.2, 0.9], { gap: 0.1, score: corner }); along(q, ITEMS.plant, [0], { glass: true, score: (w, t, it) => corner(w, t, it) + (w.wins.length ? 3.5 : 0) }); along(q, ITEMS.floorlamp, [0], { glass: true, score: (w, t, it) => (sofa ? -Math.hypot(w.x + w.ux * t - sofa.x, w.z + w.uz * t - sofa.z) : corner(w, t, it)) }); if (q.r.area > 24) dine(q, null, [[4, 1.5]]); if (q.r.area > 20) along(q, ITEMS.armchair, [0], { glass: true, gap: 0.1, score: (w, t) => (sofa ? -Math.hypot(w.x + w.ux * t - sofa.x, w.z + w.uz * t - sofa.z) : 0) });
  }
  function bedroom(q, main) {
    const g = glassN(q), bed = along(q, ([w, s]) => ITEMS.bed(w, s), main ? [[1.6, 2.6], [1.6, 1.72], [1.4, 2.3], [1.4, 1.52], [0.9, 1.5], [0.9, 1.02]] : [[1.4, 2.3], [1.4, 1.52], [0.9, 1.5], [0.9, 1.02]], { score: (w, t) => (g ? 1.4 * (1 - Math.abs(w.nx * g[0] + w.nz * g[1])) : 0) + mid(w, t) * 0.3 }) || along(q, ([w, s]) => ITEMS.bed(w, s), [[1.4, 1.52], [0.9, 1.02]], { glass: true, score: mid });
    along(q, (w) => ITEMS.wardrobe(w), steps(q.r.area > 14 ? 2.4 : 1.8, 0.9, 0.3), { gap: 0.04, front: 0.5, score: (w, t, it) => corner(w, t, it) + (bed && w === bed.w ? -1.5 : 0) + (g ? -0.6 * Math.max(0, w.nx * g[0] + w.nz * g[1]) : 0) });
    over(bed, 0.8); if (!rooms.some((x) => x.key === 'living') && q.r.area > 18) { const e = along(q, ITEMS.sofa, [2, 1.7], { gap: 0.3, score: mid }); if (e) over(e, 0.8); along(q, ITEMS.tv, [1.6, 1.3], { gap: 0.1, score: mid }); } else if (q.r.area > 12) along(q, (w) => ITEMS.desk(w), [1.2, 1], { glass: true, gap: 0.08, score: (w) => (w.wins.length ? 3.2 : 0) });
    along(q, ITEMS.plant, [0], { glass: true, gap: 0.05, score: (w, t, it) => corner(w, t, it) + (w.wins.length ? 3.5 : 0) });
  }
  // A dining table where it touches nothing, 0.7 m off the kitchen's run, as far from the walls as it goes.
  function dine(q, k, sizes) {
    let best = null; for (const [n, L] of sizes) { const it = ITEMS.table(n, L); for (const u of q.walls.filter((x) => x.L > 0.6)) for (let t = it.w / 2; t < u.L; t += 0.2) for (let o = u.h + 0.12; o < 5; o += 0.2) { const r = rectOf(u, t, o, it.w, it.d); if (!room4(q, r, u, { gap: 0.1 })) continue; if (k) { const front = rectOf(k.w, k.t, k.off, k.it.w, k.it.d + 0.7); if (overlap(front, r) > 0.02) continue; } const cx = (r[0][0] + r[2][0]) / 2, cz = (r[0][1] + r[2][1]) / 2, v = Math.min(2, ...q.walls.map((x) => dist(cx, cz, x.x, x.z, x.ex, x.ez) - x.h)) + (k && u === k.w ? 0.1 : 0) + (k ? 0 : -0.5 * Math.max(0, 2.6 - Math.min(9, ...placed.filter((p) => p.q === q && !p.hung).map((p) => Math.hypot(p.x - cx, p.z - cz))))); if (!best || v > best.v) best = { v, u, t, o, it }; } if (best) break; }
    if (best) set(q, best.u, best.t, best.o, best.it);
  }
  function kitchen(q) {
    const size = steps(3.6, 1.8, 0.3).concat(1.5, 1.2).find((w) => { const n = placed.length, p = parts.length, e = along(q, ITEMS.kitchen, [[w, false]]); placed.length = n; parts.length = p; return e; });
    // the tall fridge stands at the end that is farther from the window
    const win = q.walls.flatMap((w) => w.wins.map((v) => [w.x + (w.ux * (v.a + v.b)) / 2, w.z + (w.uz * (v.a + v.b)) / 2])); let k = null;
    if (size) { const keep = [placed.length, parts.length], sc = { score: (w, t, it) => corner(w, t, it) * 0.5 + w.L * 0.05 }, far = (e) => { const s = e.ry, x = e.x + e.it.fridge * Math.cos(s), z = e.z - e.it.fridge * Math.sin(s); return win.length ? Math.min(...win.map(([a, b]) => Math.hypot(a - x, b - z))) : 0; }; const a = along(q, ITEMS.kitchen, [[size, false]], sc), fa = far(a); placed.length = keep[0]; parts.length = keep[1]; const b = along(q, ITEMS.kitchen, [[size, true]], sc); if (far(b) >= fa) k = b; else { placed.length = keep[0]; parts.length = keep[1]; k = along(q, ITEMS.kitchen, [[size, false]], sc); } }
    if (k) { const s = k.it.splash, c = Math.cos(k.ry), n = Math.sin(k.ry), at = (x) => [k.x + x * c - k.w.nx * 0.015, k.z - x * n - k.w.nz * 0.015]; sheets.face('splash', ...at(s[0]), ...at(s[1]), 0.9, 1.46, { x: k.w.nx, z: k.w.nz }, 0.004); }
    dine(q, k, [[4, 1.5], [4, 0.95], [2, 0.8]]); along(q, ITEMS.plant, [0], { glass: true, wall: (w) => w.wins.length, gap: 0.05, score: (x, t, it) => corner(x, t, it) + (x.wins.length ? 3.5 : 0) });
  }
  function bath(q) {
    // the bath or the shower that leaves room for the basin and the toilet: from the largest one down
    const toilet = () => along(q, ITEMS.toilet, [0], { gap: 0.1, front: 0.4, score: corner }) || along(q, ITEMS.toilet, [0], { front: 0.3, score: corner }), sink = () => along(q, ITEMS.sink, q.r.area > 4 ? [0.9, 0.75, 0.6, 0.5] : [0.6, 0.5], { gap: 0.04, front: 0.4, score: mid }) || along(q, ITEMS.sink, [0.5], { front: 0.3, score: corner });
    const wash = (q.key === 'wc' ? [] : [...(q.r.area > 3 ? [1.7, 1.6, 1.5].map((w) => () => along(q, ITEMS.tub, [w], { score: corner })) : []), () => along(q, ITEMS.shower, [0.9], { score: corner }), () => along(q, ITEMS.shower, [0.8], { score: corner })]).concat(() => true); const n0 = placed.length, p0 = parts.length;
    for (const w of wash) { if (w() && toilet() && sink()) break; if (w !== wash[wash.length - 1]) { placed.length = n0; parts.length = p0; } }
    if (q.r.area > 4.5) along(q, ITEMS.washer, [0], { gap: 0.03, score: corner }); along(q, ITEMS.towels, [0], { score: mid });
  }
  function hall(q) {
    const c = along(q, (w) => ITEMS.wardrobe(w, true), steps(2.1, 0.9, 0.3), { front: 0.7, score: (w, t, it) => corner(w, t, it) + w.L * 0.05 }) || along(q, (w) => ITEMS.wardrobe(w, true), [1.2, 0.9], { front: 0.5, score: corner }); const b = along(q, ITEMS.bench, [1, 0.8], { gap: 0.05, front: 0.55, score: (w, t) => (c ? -0.2 * Math.hypot(w.x + w.ux * t - c.x, w.z + w.uz * t - c.z) : 0) }) || along(q, ITEMS.hooks, [0.8, 0.5, 0.36], { gap: 0.03, score: mid }); along(q, ITEMS.hallmirror, [0.55, 0.4, 0.3], { gap: 0.04, score: (w, t) => (b ? -Math.hypot(w.x + w.ux * t - b.x, w.z + w.uz * t - b.z) : mid(w, t)) });
  }
  // The drawing's furniture: each item is the tour's model of its type, its back where the drawing puts it.
  function placeGiven() {
    const thin = (it, d) => { const k = Math.min(1, d / it.d); for (const p of it.parts) { p.z *= k; p.d *= k; } it.d *= k; return it; };
    const mk = {
      kitchen: (f) => ITEMS.kitchen([f.w, f.fridgeX > 0]), dining: (f) => ITEMS.table(Math.max(f.w, f.d) > 1 ? 4 : 2, Math.max(f.w, f.d) > 1 ? Math.max(0.85, Math.min(f.w, 1.6)) : 0.85),
      bed: (f) => ITEMS.bed(f.w, f.w), wardrobe: (f) => ITEMS.wardrobe(f.w), tub: (f) => ITEMS.tub(f.w), shower: (f) => ITEMS.shower(Math.min(1, Math.max(0.8, f.w))),
      toilet: () => ITEMS.toilet(), sink: (f) => (f.decor ? new Item('sink', f.w, f.d).box('gloss', C.white, f.w, 0.1, f.d, 0, 0.87, f.d / 2, 'soft').box('metal', '#9aa0a3', 0.03, 0.16, 0.03, 0, 0.97, 0.05) : ITEMS.sink(Math.max(0.5, f.w))), /* over the washing machine — the basin alone, on its worktop */ washer: () => ITEMS.washer(), sofa: (f) => ITEMS.sofa(f.w),
      // the drawing's coffee table alone (its rug is an item of its own)
      coffee: (f) => { const it = new Item('coffee', f.w, f.d); it.low = true; return it.box('wood', C.oak, f.w, 0.04, f.d, 0, 0.38, f.d / 2).box('matte', C.dark, f.w - 0.1, 0.36, f.d - 0.1, 0, 0.02, f.d / 2); },
      tv: (f) => ITEMS.tv(f.w), shelves: (f, q) => (q.key === 'dressing' ? thin(ITEMS.rack(f.w), f.d) : q.key === 'storage' ? ITEMS.larder(f.w) : ITEMS.shelf(f.w)), chaise: (f) => new Item('chaise', f.w, f.d).box('fabric', C.sea, f.w, 0.4, f.d - 0.02, 0, 0, f.d / 2, 'soft').box('fabric', '#5f7c89', f.w - 0.06, 0.12, f.d - 0.08, 0, 0.4, f.d / 2, 'soft'),
      desk: (f) => { const it = new Item('desk', f.w, f.d).box('wood', C.oak, f.w, 0.035, f.d - 0.02, 0, 0.72, f.d / 2); for (const k of [-1, 1]) it.box('metal', C.dark, 0.04, 0.72, f.d - 0.06, k * (f.w / 2 - 0.04), 0, f.d / 2); return it; },
      nightstand: (f) => new Item('nightstand', f.w, f.d).box('wood', C.walnut, f.w, 0.5, f.d - 0.02, 0, 0, f.d / 2),
      bench: (f) => new Item('bench', f.w, f.d).box('wood', C.oak, f.w, 0.45, f.d - 0.02, 0, 0, f.d / 2),
      rug: (f) => { const it = new Item('rug', f.w, f.d); it.low = true; return it.box('rug', '#d9c3a4', f.w, 0.012, f.d, 0, 0, f.d / 2); },
    };
    for (const f of given) {
      const q = rooms.find((r) => r.r.i === f.room), make = mk[f.type]; if (!q || !make) continue;
      // against a wall — the back where the drawing's back is; standing free (a table, a rug) — the middle where its middle is
      const it = make(f, q), back = /^(dining|coffee|rug)$/.test(f.type) ? it.d / 2 : f.d / 2, bx = f.c.x - f.n.x * back, bz = f.c.y - f.n.y * back;
      // a wall of one item: its back line, the room on its normal's side (the model's local x is (nz, −nx) in put())
      set(q, { x: bx, z: bz, nx: f.n.x, nz: f.n.y, ux: f.n.y, uz: -f.n.x, h: 0, L: it.w, wins: [], doors: [] }, 0, 0, it);
    }
  }
  // What a drawing does not show and a home has: pictures, plants, lamps, armchairs, a mirror, towels — only where it is free.
  function decorate() {
    for (const q of rooms) {
      const own = (...o) => placed.find((p) => p.q === q && o.includes(p.o)), A = q.r.area, by = (e) => (w, t) => (e ? -Math.hypot(w.x + w.ux * t - e.x, w.z + w.uz * t - e.z) : mid(w, t)),
        art = (e, sizes, more) => along(q, (w) => ITEMS.picture(w, pic++), sizes, Object.assign({ hang: true, gap: 0.05, wall: (w) => !w.wins.length, score: (w, t) => by(e)(w, t) + (e && w.nx * e.w.nx + w.nz * e.w.nz > 0.9 ? 3 : 0) }, more)),
        green = () => along(q, ITEMS.plant, [0], { glass: true, gap: 0.05, score: (w, t, it) => corner(w, t, it) + (w.wins.length ? 3.5 : 0) });
      if (q.key === 'living') {
        const sofa = own('sofa'), coffee = own('coffee'); art(sofa, [1.3, 0.95, 0.7]); green(); along(q, ITEMS.floorlamp, [0], { glass: true, gap: 0.03, score: by(sofa) });
        if (A > 22) along(q, ITEMS.armchair, [0], { glass: true, gap: 0.1, score: by(coffee || sofa) }); if (A > 32) { green(); art(own('table'), [1.2, 0.9]); along(q, ITEMS.armchair, [0], { glass: true, gap: 0.1, score: by(coffee || sofa) }); }
        if (A > 45) { green(); art(null, [1.2, 0.9]); along(q, ITEMS.pouf, [0], { gap: 0.1, score: by(coffee || sofa) }); if (!own('shelf')) along(q, ITEMS.shelf, [1.2, 0.9], { gap: 0.1, score: corner }); }
      } else if (/^bedroom/.test(q.key)) {
        const bed = own('bed'); art(bed, [0.95, 0.7]); if (A > 11) green(); if (A > 14) along(q, ITEMS.pouf, [0], { glass: true, gap: 0.12, score: by(bed) }); if (A > 19) { along(q, ITEMS.armchair, [0], { glass: true, gap: 0.12, score: (w, t, it) => corner(w, t, it) + (w.wins.length ? 3.5 : 0) }); along(q, ITEMS.floorlamp, [0], { glass: true, gap: 0.03, score: by(own('armchair')) }); art(null, [0.9, 0.7]); }
      } else if (q.key === 'kitchen') { green(); if (A > 9) art(own('table'), [0.7, 0.55]); }
      else if (q.key === 'hall') { if (!own('mirror', 'closet')) along(q, ITEMS.hallmirror, [0.55, 0.4], { gap: 0.04, score: by(own('bench')) }); if (own('bench')) along(q, ITEMS.hooks, [0.8, 0.5], { hang: true, gap: 0.03, score: by(own('bench')) }); if (A > 6) art(null, [0.7, 0.55]); if (A > 14) { art(null, [0.7, 0.55]); green(); } }
      else if (q.key === 'wc' || q.wet) { if (q.key !== 'wc') along(q, ITEMS.towels, [0], { score: mid }); }
      else if (q.key === 'dressing') { along(q, ITEMS.hallmirror, [0.55, 0.4], { gap: 0.04, score: mid }); along(q, ITEMS.pouf, [0], { gap: 0.15, score: mid }); }
      else if (q.key !== 'storage' && q.key !== 'balcony' && A > 6) { art(null, [0.9, 0.7]); green(); }
    }
  }
  if (given && given.length) { placeGiven(); const n = placed.length; decorate(); placed.slice(n).forEach((e) => { e.decor = true; }); }
  else {
  let main = true; for (const q of rooms) { if (q.key === 'living') living(q); else if (/^bedroom/.test(q.key)) { bedroom(q, main); main = false; } else if (q.key === 'kitchen') kitchen(q); else if (q.wet) bath(q); else if (q.key === 'hall') hall(q); else if (q.key === 'storage') { along(q, ITEMS.washer, [0], { gap: 0.03, score: corner }); along(q, ITEMS.shelf, [1.2, 0.9, 0.7], { score: mid }); } else if (q.key === 'dressing') { for (let i = 0; i < 2; i++) along(q, (w) => ITEMS.wardrobe(w), steps(2.4, 0.9, 0.3), { gap: 0.04, score: (w) => w.L }); along(q, ITEMS.pouf, [0], { gap: 0.1, score: mid }); if (!placed.some((p) => p.q === q)) along(q, ITEMS.shelf, [0.9, 0.7], { score: mid }) || along(q, ITEMS.hooks, [0.8, 0.5], { score: mid }); } }
  }
  // the balcony's table: by the balcony's own outline (the edge of a slab may be a wave) — where it stands freest, nearer the middle; no room — no table
  if (balcony) { const b = balcony, B = b.poly, free = (x, z) => Math.min(...B.map((p, i) => { const q = B[(i + 1) % B.length]; return dist(x, z, p.x, p.y, q.x, q.y); })); let best = null;
    for (const turn of [0, Math.PI / 2]) { const c = Math.cos(turn), n = Math.sin(turn); for (let i = 1; i < 24; i++) for (let k = 1; k < 16; k++) { const x = b.x + (b.w * i) / 24, z = b.y + (b.h * k) / 16, ox = x - 0.31 * n, oz = z - 0.31 * c, P = (a, d) => [ox + a * c + d * n, oz - a * n + d * c], rect = [P(-0.75, 0), P(0.75, 0), P(0.75, 0.62), P(-0.75, 0.62)];
      if (!rect.concat([P(-0.4, 0), P(0, 0), P(0.4, 0), P(-0.4, 0.62), P(0, 0.62), P(0.4, 0.62)]).every(([u, v]) => within(B, u, v) && free(u, v) > 0.06)) continue;
      const score = Math.min(0.25, ...rect.map(([u, v]) => free(u, v))) - Math.abs(x - b.x - b.w / 2) * 0.02 - Math.abs(z - b.y - b.h / 2) * 0.01; if (!best || score > best.score + 1e-6) best = { score, ox, oz, turn, rect }; } }
    if (best) { const it = ITEMS.outdoor(); put(it, best.ox, best.oz, best.turn); placed.push({ o: it.o, q: null, rect: best.rect, it, x: best.ox, z: best.oz, ry: best.turn }); } }
  // ---------- the lamps on the ceiling ----------
  const spots = rooms.map((q) => { let best = [q.r.label.x, q.r.label.y, -1]; const xs = q.poly.map((p) => p.x), zs = q.poly.map((p) => p.y); for (let i = 1; i < 10; i++) for (let j = 1; j < 10; j++) { const x = Math.min(...xs) + ((Math.max(...xs) - Math.min(...xs)) * i) / 10, z = Math.min(...zs) + ((Math.max(...zs) - Math.min(...zs)) * j) / 10; if (!within(q.poly, x, z)) continue; const d = Math.min(...q.walls.map((w) => dist(x, z, w.x, w.z, w.ex, w.ez))); if (d > best[2] + 0.02) best = [x, z, d]; } return { key: q.key, i: q.r.i, x: best[0], z: best[1], free: best[2] }; });
  const ceilParts = new Item('lamps', 0, 0); for (const s of spots) { const big = /^(living|bedroom|kitchen)/.test(s.key); if (big) ceilParts.add('metal', 'cyl', C.dark, 0.1, 0.03, 0.1, s.x, WALL_H - 0.015, s.z).add('metal', 'cyl', C.dark, 0.008, 0.26, 0.008, s.x, WALL_H - 0.15, s.z).add('glow', 'cone', '#ffe9c4', 0.46, 0.17, 0.46, s.x, WALL_H - 0.33, s.z); else ceilParts.add('glow', 'cyl', '#fff0d4', 0.34, 0.05, 0.34, s.x, WALL_H - 0.03, s.z).add('metal', 'cyl', C.steel, 0.38, 0.02, 0.38, s.x, WALL_H - 0.012, s.z); }

  // ---------- into meshes ----------
  put(fixed, 0, 0, 0); sheets.build(mats, inner, (k) => k === 'wall' || k === 'bathWall');
  const furniture = new T.Group(); furniture.name = 'furniture'; inner.add(furniture); const overhead = new T.Group(); overhead.name = 'lamps'; inner.add(overhead); const col = new T.Color(), NO = { blob: 1, pane: 1, glow: 1, mirror: 1, rug: 1 };
  const draw = (list, to) => { const by = new Map(); for (const e of list) { const k = e.p.mat + '|' + e.p.geo; if (!by.has(k)) by.set(k, []); by.get(k).push(e); } for (const [k, l] of by) { const [m, g] = k.split('|'), im = new T.InstancedMesh(geos[g], mats[m], l.length); l.forEach((e, i) => { im.setMatrixAt(i, e.m); im.setColorAt(i, col.set(e.p.color)); }); im.castShadow = !NO[m]; im.receiveShadow = m !== 'glow' && m !== 'blob' && m !== 'mirror'; im.name = k; if (m === 'blob') im.renderOrder = 1; if (m === 'pane') im.renderOrder = 4; im.frustumCulled = false; to.add(im); } };
  draw(parts, furniture); const n0 = parts.length; parts.length = 0; put(ceilParts, 0, 0, 0); draw(parts, overhead);
  // the footprint of an item by its real parts, for the checks
  const real = placed.map((e) => { let a0 = 1e9, a1 = -1e9, d0 = 1e9, d1 = -1e9, y0 = 1e9, y1 = -1e9; const v = V(0, 0, 0), q = new T.Quaternion(), eu = new T.Euler(); for (const p of e.it.parts) { q.setFromEuler(eu.set(p.rx, p.ry, p.rz)); for (let i = 0; i < 8; i++) { const k = p.geo === 'ball' ? 0.62 : 1; v.set((i & 1 ? 0.5 : -0.5) * p.w * k, (i & 2 ? 0.5 : -0.5) * p.h * k, (i & 4 ? 0.5 : -0.5) * p.d * k).applyQuaternion(q); a0 = Math.min(a0, p.x + v.x); a1 = Math.max(a1, p.x + v.x); d0 = Math.min(d0, p.z + v.z); d1 = Math.max(d1, p.z + v.z); y0 = Math.min(y0, p.y + v.y); y1 = Math.max(y1, p.y + v.y); } } const ry = e.ry == null ? Math.atan2(e.w.nx, e.w.nz) : e.ry, ox = e.over ? e.w.x + e.w.ux * e.t + e.w.nx * e.off : e.x, oz = e.over ? e.w.z + e.w.uz * e.t + e.w.nz * e.off : e.z, c = Math.cos(ry), n = Math.sin(ry), P = (a, d) => [ox + a * c + d * n, oz - a * n + d * c]; return { o: e.o, room: e.q ? e.q.r.i : -1, key: e.q ? e.q.key : 'balcony', rect: [P(a0, d0), P(a1, d0), P(a1, d1), P(a0, d1)], y0, y1, back: d0, hung: e.hung, low: e.low, tall: !!e.it.tall, decor: !!e.decor }; });
  const out = lay.rooms.map((r) => ({ i: r.i, key: r.key, area: r.area, cx: r.label.x, cy: r.label.y })); if (balcony) out.push({ i: lay.rooms.length, key: balcony.kind === 'terrace' ? 'terrace' : balcony.kind === 'loggia' ? 'loggia' : 'balcony', area: balcony.area, cx: balcony.x + balcony.w / 2, cy: balcony.y + balcony.h / 2 });
  return { openings, group, inner, rooms: out, geo: rooms, walls: collision, items: real, spots, parts: n0, windows: rooms.flatMap((q) => q.walls.flatMap((w) => w.wins.map((v) => ({ room: q.r.i, key: q.key, wall: +w.L.toFixed(2), width: +(v.b - v.a).toFixed(2), y0: v.y0, y1: v.y1, frosted: !!v.frost, x: w.x + (w.ux * (v.a + v.b)) / 2, z: w.z + (w.uz * (v.a + v.b)) / 2, nx: -w.nx, nz: -w.nz, ends: [[w.x + w.ux * v.a, w.z + w.uz * v.a], [w.x + w.ux * v.b, w.z + w.uz * v.b]] })))),
    setCeiling(v) { ceiling.visible = overhead.visible = v; }, dispose() { group.traverse((o) => { if (o.isInstancedMesh) { o.dispose(); if (o.geometry === unit) unit.dispose(); } else if (o.geometry) o.geometry.dispose(); }); } };
}
