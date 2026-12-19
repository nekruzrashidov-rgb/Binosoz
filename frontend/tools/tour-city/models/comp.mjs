// node comp.mjs <car…>: the colours of each material and the small connected pieces near the middle of the nose and the tail
// (badges, letters, plates) in the car's own metres — to write the `cut` boxes of cars.mjs.
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { CARS, readCar, pieces } from './carlib.mjs';
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
for (const name of process.argv.slice(2)) {
  const c = CARS[name], parts = await readCar(io, Object.assign({}, c, { cut: null }));
  console.log('##', name, 'tri', parts.reduce((s, q) => s + q.idx.length / 3, 0));
  const mats = new Map(); for (const q of parts) mats.set(q.mat.getName(), q.mat.getBaseColorFactor().map((v) => +v.toFixed(2)).join(' ') + ' m' + q.mat.getMetallicFactor().toFixed(1) + ' → ' + c.part(q.mat.getName(), q.wheel ? 'wheel' : 'body'));
  for (const [m, v] of mats) console.log('M', m, v);
  for (const q of parts) if (!q.wheel) for (const p of pieces(q)) {
    const s = p.hi.map((v, i) => v - p.lo[i]), x = (p.lo[0] + p.hi[0]) / 2, z = (p.lo[2] + p.hi[2]) / 2, y = (p.lo[1] + p.hi[1]) / 2;
    if (Math.abs(x) < +(process.env.W || 0.75) && s[0] < 0.65 && s[1] < 0.3 && s[2] < 0.3 && Math.abs(z) > c.length * 0.36) console.log('P', q.mat.getName().slice(0, 20), 'tri', p.tri.length, 'at', [x, y, z].map((v) => v.toFixed(2)).join(' '), 'size', s.map((v) => v.toFixed(2)).join(' '));
  }
}
