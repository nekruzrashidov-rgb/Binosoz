// Small building set: boxes, cylinders and balls of one colour are collected and drawn as a few InstancedMesh.
import { BoxGeometry, BufferAttribute, BufferGeometry, CanvasTexture, Color, CylinderGeometry, Group, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, MeshLambertMaterial, Object3D, PlaneGeometry, SphereGeometry, SRGBColorSpace } from 'three';
const GEO = { box: new BoxGeometry(), cyl: new CylinderGeometry(0.5, 0.5, 1, 14), ball: new SphereGeometry(0.5, 14, 10) };
// The same shapes with the light painted on the faces (top bright, sides darker, below dark): rooms look lit by day and by night.
export function litGeometry(src) {
  const g = new BufferGeometry(); for (const k of ['position', 'normal', 'uv']) { const a = src.getAttribute(k); if (a) g.setAttribute(k, new BufferAttribute(a.array, a.itemSize, a.normalized)); }
  if (src.index) g.setIndex(new BufferAttribute(src.index.array, 1));
  const n = src.getAttribute('normal'), c = new Float32Array(n.count * 3); for (let i = 0; i < n.count; i++) { const v = 0.8 + 0.2 * n.getY(i) + 0.07 * n.getZ(i) + 0.04 * n.getX(i); c.fill(Math.min(1, n.getY(i) < -0.5 ? 0.74 : v), i * 3, i * 3 + 3); }
  g.setAttribute('color', new BufferAttribute(c, 3)); return g;
}
let LIT = null;
export class Kit {
  constructor() { this.parts = {}; this.o = new Object3D(); this.base = new Matrix4(); }
  at(x = 0, y = 0, z = 0, ry = 0) { const o = new Object3D(); o.position.set(x, y, z); o.rotation.y = ry; o.updateMatrix(); this.base = o.matrix.clone(); return this; }
  put(shape, kind, color, x, y, z, sx, sy, sz, ry = 0, rx = 0, rz = 0) {
    const o = this.o; o.position.set(x, y, z); o.rotation.set(rx, ry, rz, 'YXZ'); o.scale.set(sx, sy, sz); o.updateMatrix();
    (this.parts[shape + '|' + kind] ||= []).push([this.base.clone().multiply(o.matrix), color]); return this;
  }
  box(c, ...a) { return this.put('box', 'solid', c, ...a); }
  cyl(c, ...a) { return this.put('cyl', 'solid', c, ...a); }
  ball(c, ...a) { return this.put('ball', 'solid', c, ...a); }
  lit(c, ...a) { return this.put('box', 'lit', c, ...a); }
  light(shape, c, ...a) { return this.put(shape, 'light', c, ...a); }
  build(shadow = true) {
    const g = new Group(), col = new Color();
    for (const [k, list] of Object.entries(this.parts)) {
      const [shape, kind] = k.split('|'), m = kind === 'lit' ? new InstancedMesh((LIT ||= litGeometry(GEO.box)), new MeshBasicMaterial({ vertexColors: true }), list.length) : new InstancedMesh(GEO[shape], kind === 'light' ? new MeshBasicMaterial() : new MeshLambertMaterial(), list.length);
      list.forEach(([mx, c], i) => { m.setMatrixAt(i, mx); m.setColorAt(i, col.set(c)); });
      m.castShadow = shadow && kind === 'solid'; m.receiveShadow = kind === 'solid'; m.userData.kind = kind; g.add(m);
    }
    this.parts = {}; return g;
  }
}
export function canvasTexture(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; return t;
}
export function plane(w, h, tex, o = {}) { const m = new Mesh(new PlaneGeometry(w, h), new (o.basic ? MeshBasicMaterial : MeshLambertMaterial)({ map: tex, transparent: !!o.transparent })); m.receiveShadow = !o.basic; return m; }
