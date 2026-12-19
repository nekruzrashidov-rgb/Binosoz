// node cars.mjs [name…] — the sources (carlib.mjs) → out/car-<name>.glb and -low: badges, letters and plates removed, body + 4
// wheels, metres, front +Z, ground y = 0, meshopt. Colours live in the vertex colours, so there are no textures at all.
import { Document, NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { weld, simplify, meshopt, dedup, prune } from '@gltf-transform/functions';
import { MeshoptEncoder, MeshoptSimplifier, MeshoptDecoder } from 'meshoptimizer';
import fs from 'fs';
import { CARS, readCar, bounds } from './carlib.mjs';
await MeshoptEncoder.ready; await MeshoptSimplifier.ready; await MeshoptDecoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });
const LOOK = { glass: [[0.02, 0.03, 0.035, 1], 0.08], front: [[0.9, 0.9, 0.86, 1], 0.55], rear: [[0.5, 0.02, 0.02, 1], 0.55], paint: [[1, 1, 1, 1], 0.28], trim: [[1, 1, 1, 1], 0.55] };
// Smooth normals with hard edges: a corner takes the mean of the neighbours that turn less than `deg` (the models' own normals do not survive the simplifier).
function normals(doc, deg) {
  const lim = Math.cos((deg * Math.PI) / 180), buf = doc.getRoot().listBuffers()[0];
  for (const prim of doc.getRoot().listMeshes().flatMap((m) => m.listPrimitives())) {
    const P = prim.getAttribute('POSITION'), C = prim.getAttribute('COLOR_0'), I = prim.getIndices().getArray(), at = new Map(), face = [], p = [], key = [];
    for (let i = 0; i < P.getCount(); i++) { p.push(P.getElement(i, [])); key.push(p[i].map((v) => Math.round(v * 2e4)).join()); }
    for (let f = 0; f < I.length; f += 3) {
      const [a, b, c] = [p[I[f]], p[I[f + 1]], p[I[f + 2]]], u = b.map((v, i) => v - a[i]), w = c.map((v, i) => v - a[i]);
      const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = Math.hypot(...n) || 1e-12; face.push({ n, u: n.map((v) => v / l) });
      for (let k = 0; k < 3; k++) { const q = key[I[f + k]]; if (!at.has(q)) at.set(q, []); at.get(q).push(f / 3); }
    }
    const out = new Map(), pos = [], nor = [], col = [], idx = [], t = [];
    for (let f = 0; f < face.length; f++) for (let k = 0; k < 3; k++) {
      const i = I[f * 3 + k], n = [0, 0, 0], me = face[f].u; for (const g of at.get(key[i])) { const h = face[g]; if (h.u[0] * me[0] + h.u[1] * me[1] + h.u[2] * me[2] >= lim) h.n.forEach((v, j) => { n[j] += v; }); }
      const l = Math.hypot(...n) || 1, m = n.map((v) => v / l), q = key[i] + '|' + m.map((v) => Math.round(v * 100)).join() + '|' + (C ? C.getElement(i, t).map((v) => Math.round(v * 255)).join() : '');
      if (!out.has(q)) { out.set(q, pos.length / 3); pos.push(...p[i]); nor.push(...m); if (C) col.push(...C.getElement(i, t)); } idx.push(out.get(q));
    }
    const acc = (type, a) => doc.createAccessor().setType(type).setArray(a).setBuffer(buf);
    prim.setAttribute('POSITION', acc('VEC3', new Float32Array(pos))).setAttribute('NORMAL', acc('VEC3', new Float32Array(nor))).setIndices(acc('SCALAR', new Uint32Array(idx))); if (C) prim.setAttribute('COLOR_0', acc('VEC3', new Float32Array(col)));
  }
}
for (const [name, c] of Object.entries(CARS)) {
  if (process.argv.length > 2 && !process.argv.includes(name)) continue;
  const parts = await readCar(io, c), groups = { body: parts.filter((q) => !q.wheel) };
  for (const q of parts.filter((x) => x.wheel)) { const [a, b] = bounds([q]); const key = 'wheel_' + (a[2] + b[2] > 0 ? 'f' : 'r') + (a[0] + b[0] > 0 ? 'l' : 'r'); (groups[key] = groups[key] || []).push(q); }
  const doc = new Document(), buf = doc.createBuffer(), scene = doc.createScene(name), mats = new Map();
  for (const [g, ps] of Object.entries(groups)) {
    const box = bounds(ps), ctr = g === 'body' ? [0, 0, 0] : box[0].map((v, i) => (v + box[1][i]) / 2), mesh = doc.createMesh(g), by = new Map();
    ps.forEach((q) => { const k = c.part(q.mat.getName(), g, q); by.set(k, (by.get(k) || []).concat(q)); });
    for (const [pn, qs] of by) {
      if (!mats.has(pn)) mats.set(pn, doc.createMaterial(pn).setBaseColorFactor(LOOK[pn][0]).setMetallicFactor(0).setRoughnessFactor(LOOK[pn][1]).setDoubleSided(true));
      const P = [], I = [], C = [];
      for (const q of qs) { const n0 = P.length / 3, col = c.color(q.mat.getName(), q.mat.getBaseColorFactor(), pn); q.pos.forEach((p) => { P.push(p[0] - ctr[0], p[1] - ctr[1], p[2] - ctr[2]); C.push(...col); }); q.idx.forEach((i) => I.push(i + n0)); }
      const prim = doc.createPrimitive().setMaterial(mats.get(pn)).setAttribute('POSITION', doc.createAccessor().setType('VEC3').setArray(new Float32Array(P)).setBuffer(buf)).setIndices(doc.createAccessor().setType('SCALAR').setArray(new Uint32Array(I)).setBuffer(buf));
      if (pn === 'paint' || pn === 'trim') prim.setAttribute('COLOR_0', doc.createAccessor().setType('VEC3').setArray(new Float32Array(C)).setBuffer(buf));
      mesh.addPrimitive(prim);
    }
    scene.addChild(doc.createNode(g).setMesh(mesh).setTranslation(ctr));
  }
  fs.mkdirSync('../out', { recursive: true });
  const count = (d) => d.getRoot().listMeshes().reduce((s, m) => s + m.listPrimitives().reduce((x, p) => x + p.getIndices().getCount() / 3, 0), 0);
  await doc.transform(weld(), dedup()); const t0 = count(doc); await io.write(`../out/raw-${name}.glb`, doc);
  for (const [lod, ratio, error] of [['', c.ratio || 0.75, (c.error || [0.0015])[0]], ['-low', c.low || 0.3, (c.error || [0, 0.008])[1]]]) {
    const d = await io.read(`../out/raw-${name}.glb`);
    await d.transform(simplify({ simplifier: MeshoptSimplifier, ratio, error }), prune()); if (c.smooth) { normals(d, c.smooth); await d.transform(prune()); }
    await d.transform(meshopt({ encoder: MeshoptEncoder, level: 'medium' })); await io.write(`../out/car-${name}${lod}.glb`, d);
    console.log(name + lod, 'tri', t0, '→', count(d), (fs.statSync(`../out/car-${name}${lod}.glb`).size / 1024).toFixed(0) + ' KB', Object.keys(groups).length - 1 + ' wheels', 'cut', c.gone || 0);
  }
}
