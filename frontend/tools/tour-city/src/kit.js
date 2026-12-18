// Small building set: boxes, cylinders and balls of one colour are collected and drawn as a few InstancedMesh.
import { BoxGeometry, CanvasTexture, Color, CylinderGeometry, Group, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, MeshLambertMaterial, Object3D, PlaneGeometry, SphereGeometry, SRGBColorSpace } from 'three';
const GEO = { box: new BoxGeometry(), cyl: new CylinderGeometry(0.5, 0.5, 1, 14), ball: new SphereGeometry(0.5, 14, 10) };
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
  light(shape, c, ...a) { return this.put(shape, 'light', c, ...a); }
  build(shadow = true) {
    const g = new Group(), col = new Color();
    for (const [k, list] of Object.entries(this.parts)) {
      const [shape, kind] = k.split('|'), m = new InstancedMesh(GEO[shape], kind === 'light' ? new MeshBasicMaterial() : new MeshLambertMaterial(), list.length);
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
