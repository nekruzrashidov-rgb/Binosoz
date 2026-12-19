// node people.mjs: out/people/*.glb → out/models/<id>.glb (desktop), <id>-low.glb (phone) and people.json.
import { NodeIO } from '@gltf-transform/core'; import { ALL_EXTENSIONS, EXTTextureWebP } from '@gltf-transform/extensions';
import { weld, simplify, meshopt, dedup, prune, resample, textureCompress } from '@gltf-transform/functions'; import { MeshoptEncoder, MeshoptSimplifier, MeshoptDecoder } from 'meshoptimizer'; import sharp from 'sharp'; import fs from 'fs';
await MeshoptEncoder.ready; await MeshoptSimplifier.ready; const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });
const PHONE = ['man1', 'woman1', 'man3', 'boy1', 'girl1'], cfg = JSON.parse(fs.readFileSync('people-cfg.json')), meta = []; fs.mkdirSync('../out/models', { recursive: true });
let sum = { '': 0, '-low': 0 };
await Promise.all(Object.keys(cfg).map(async (id) => {
  const j = JSON.parse(fs.readFileSync(`../out/people/${id}.json`));
  for (const low of ['', '-low']) {
    if (low && !PHONE.includes(id)) continue; const d = await io.read(`../out/people/${id}.glb`);
    for (const m of d.getRoot().listMaterials()) m.setAlphaMode('MASK').setAlphaCutoff(0.4).setDoubleSided(true).setRoughnessFactor(0.85).setMetallicFactor(0);
    for (const n of d.getRoot().listNodes()) if (n.getMesh() && !n.getSkin()) n.dispose();
    await d.transform(dedup(), weld(), resample({ tolerance: 0.0006 }), ...(low ? [simplify({ simplifier: MeshoptSimplifier, ratio: 0.42, error: 0.02 })] : []), prune(), textureCompress({ encoder: sharp, targetFormat: 'webp', resize: low ? [512, 512] : [1024, 1024], quality: low ? 72 : 78 }), meshopt({ encoder: MeshoptEncoder, level: 'medium' }));
    const f = `../out/models/${id}${low}.glb`; await io.write(f, d); const s = fs.statSync(f).size; sum[low] += s; console.log(id + low, (s / 1024).toFixed(0) + ' KB', d.getRoot().listMeshes().reduce((a, m) => a + m.listPrimitives().reduce((x, p) => x + p.getIndices().getCount() / 3, 0), 0), 'tri', d.getRoot().listAnimations().map((a) => a.getName()).join(','));
  }
  const c = j.clips; meta.push({ id, child: cfg[id].macro.age < 0.3, phone: PHONE.includes(id), height: j.height, speed: { walk: c.Walk_Loop.speed, run: Math.min(c.Jog_Fwd_Loop.speed, 5), hip: c.Idle_Loop.pel }, seat: c.Sitting_Idle_Loop.pel });
}));
meta.sort((a, b) => Object.keys(cfg).indexOf(a.id) - Object.keys(cfg).indexOf(b.id)); fs.writeFileSync('../out/models/people.json', JSON.stringify(meta)); console.log(sum, JSON.stringify(meta));
