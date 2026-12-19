// node cars.mjs — sketchfab/*.glb → out/car-*.glb: logos and plates removed, body + 4 wheels, metres, front +Z, ground y = 0.
import { Document, NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { weld, simplify, meshopt, dedup, prune, unpartition } from '@gltf-transform/functions';
import { MeshoptEncoder, MeshoptSimplifier, MeshoptDecoder } from 'meshoptimizer';
import fs from 'fs';
await MeshoptEncoder.ready; await MeshoptSimplifier.ready; await MeshoptDecoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });
const CARS = {
  sonata: { src: '20_hyundai_sonata__rover', length: 4.9, drop: /^(logo|plate|text|Shadow|shadow|Body\.001|axle|flag|lidar|lights_28|nuts|wheel\.00[567]|camera)/, wheel: /^(FL|FR|RL|RR)_/,
    part: (m, g) => (g !== 'body' ? 'trim' : /^(paint|red)/.test(m) ? 'paint' : m === 'lights' ? 'front' : /^(tail|brake)/.test(m) ? 'rear' : 'trim'),
    color: (m, f, p) => (p === 'paint' ? ({ 1: [0.92, 0.92, 0.92], 2: [0.84, 0.84, 0.84], 3: [1, 1, 1] })[m.slice(-1)] : f.slice(0, 3)) },
  hiace: { src: 'low_poly_2013_toyota_hiace', length: 4.7, dropMat: /BADGE|glass_with|^glass$|white/, wheel: /wheel(\.\d+)?$/,
    part: (m, g) => (g !== 'body' ? 'trim' : m === 'base' ? 'paint' : m === 'window' ? 'glass' : /^headlight/.test(m) ? 'front' : /tail|brake/.test(m) ? 'rear' : 'trim'),
    color: (m, f, p) => (p === 'paint' ? [1, 1, 1] : m === 'indicator_light' ? [0.8, 0.35, 0.05] : m === 'rubber' ? [0.02, 0.02, 0.02] : m === 'hubcaps' || m === 'wheel' ? [0.42, 0.43, 0.44] : f.slice(0, 3).map((x) => Math.max(0.015, x))) },
  bus: { file: '../out/src/bus.glb', length: 11.75, ratio: 1, wheel: /^(FL|FR|RL|RR)_/, // our own model (bus.py)
    part: (m, g) => (g !== 'body' ? 'trim' : ({ paint: 'paint', lower: 'paint', glass: 'glass', front: 'front', rear: 'rear' })[m] || 'trim'), color: (m, f) => f.slice(0, 3) },
};
const mul = (m, p) => [0, 1, 2].map((r) => m[r] * p[0] + m[4 + r] * p[1] + m[8 + r] * p[2] + m[12 + r]);
for (const [name, c] of Object.entries(CARS)) {
  const src = await io.read(c.file || `../sketchfab/${c.src}.glb`);
  const parts = [];
  const walk = (n, names) => {
    const path = names.concat(n.getName());
    if (c.drop && path.some((x) => c.drop.test(x))) return;
    if (n.getMesh()) for (const p of n.getMesh().listPrimitives()) {
      const mat = p.getMaterial(); if (c.dropMat && c.dropMat.test(mat.getName())) continue;
      const a = p.getAttribute('POSITION'), m = n.getWorldMatrix(), pos = []; const t = [];
      for (let i = 0; i < a.getCount(); i++) pos.push(mul(m, a.getElement(i, t)));
      const det = m[0] * (m[5] * m[10] - m[6] * m[9]) - m[4] * (m[1] * m[10] - m[2] * m[9]) + m[8] * (m[1] * m[6] - m[2] * m[5]);
      const idx = Array.from(p.getIndices().getArray()); if (det < 0) for (let i = 0; i < idx.length; i += 3) [idx[i], idx[i + 1]] = [idx[i + 1], idx[i]];
      parts.push({ mat, pos, idx, wheel: path.some((x) => c.wheel.test(x)) });
    }
    n.listChildren().forEach((k) => walk(k, path));
  };
  src.getRoot().listScenes()[0].listChildren().forEach((n) => walk(n, []));
  const mm = (ps) => { const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; ps.forEach((q) => q.pos.forEach((p) => p.forEach((v, i) => { lo[i] = Math.min(lo[i], v); hi[i] = Math.max(hi[i], v); }))); return [lo, hi]; };
  const [lo, hi] = mm(parts), k = c.length / (hi[2] - lo[2]), off = [(lo[0] + hi[0]) / 2, mm(parts.filter((q) => q.wheel))[0][1], (lo[2] + hi[2]) / 2];
  parts.forEach((q) => (q.pos = q.pos.map((p) => p.map((v, i) => (v - off[i]) * k))));
  const groups = { body: parts.filter((q) => !q.wheel) };
  for (const q of parts.filter((x) => x.wheel)) { const [a, b] = mm([q]); const key = 'wheel_' + (a[2] + b[2] > 0 ? 'f' : 'r') + (a[0] + b[0] > 0 ? 'l' : 'r'); (groups[key] = groups[key] || []).push(q); }
  const doc = new Document(); const buf = doc.createBuffer(); const scene = doc.createScene(name); const mats = new Map();
  for (const [g, ps] of Object.entries(groups)) {
    const tyre = mm(ps), ctr = g === 'body' ? [0, 0, 0] : tyre[0].map((v, i) => (v + tyre[1][i]) / 2);
    const mesh = doc.createMesh(g); const by = new Map(); ps.forEach((q) => { const k2 = c.part(q.mat.getName(), g); by.set(k2, (by.get(k2) || []).concat(q)); });
    for (const [pn, qs] of by) {
      const tint = pn === 'paint' || pn === 'trim'; // the shades of the author's materials live in the vertex colours
      if (!mats.has(pn)) mats.set(pn, doc.createMaterial(pn).setBaseColorFactor(pn === 'glass' ? [0.02, 0.03, 0.035, 1] : pn === 'front' ? [0.9, 0.9, 0.86, 1] : pn === 'rear' ? [0.5, 0.02, 0.02, 1] : [1, 1, 1, 1]).setMetallicFactor(0).setRoughnessFactor(pn === 'glass' ? 0.08 : pn === 'paint' ? 0.28 : 0.55).setDoubleSided(true));
      const P = [], I = [], C = []; for (const q of qs) { const n0 = P.length / 3, col = c.color(q.mat.getName(), q.mat.getBaseColorFactor(), pn); q.pos.forEach((p) => { P.push(p[0] - ctr[0], p[1] - ctr[1], p[2] - ctr[2]); C.push(...col); }); q.idx.forEach((i) => I.push(i + n0)); }
      const prim = doc.createPrimitive().setMaterial(mats.get(pn)).setAttribute('POSITION', doc.createAccessor().setType('VEC3').setArray(new Float32Array(P)).setBuffer(buf)).setIndices(doc.createAccessor().setType('SCALAR').setArray(new Uint32Array(I)).setBuffer(buf));
      if (tint) prim.setAttribute('COLOR_0', doc.createAccessor().setType('VEC3').setArray(new Float32Array(C)).setBuffer(buf));
      mesh.addPrimitive(prim);
    }
    scene.addChild(doc.createNode(g).setMesh(mesh).setTranslation(ctr));
  }
  fs.mkdirSync('../out', { recursive: true });
  const tri = () => doc.getRoot().listMeshes().reduce((s, m) => s + m.listPrimitives().reduce((x, p) => x + p.getIndices().getCount() / 3, 0), 0);
  await doc.transform(weld(), dedup()); const t0 = tri(); await io.write(`../out/raw-${name}.glb`, doc);
  for (const [lod, ratio, error] of [['', c.ratio || 0.75, 0.0015], ['-low', c.ratio ? 0.5 : 0.3, 0.008]]) {
    const d = await io.read(`../out/raw-${name}.glb`);
    await d.transform(simplify({ simplifier: MeshoptSimplifier, ratio, error }), prune(), meshopt({ encoder: MeshoptEncoder, level: 'medium' }));
    await io.write(`../out/car-${name}${lod}.glb`, d);
    const n = d.getRoot().listMeshes().reduce((s, m) => s + m.listPrimitives().reduce((x, p) => x + p.getIndices().getCount() / 3, 0), 0);
    console.log(name + lod, 'tri', t0, '→', n, (fs.statSync(`../out/car-${name}${lod}.glb`).size / 1024).toFixed(0) + ' KB', Object.keys(groups).join(','));
  }
}
