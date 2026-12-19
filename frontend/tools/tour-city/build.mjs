// node build.mjs → frontend/js/rich-city.js (IIFE, no eval, no WebAssembly: CSP script-src 'self').
// The tour's bundle (rich-tour.js) has its own copy of three r180, so objects made here are drawn by that renderer. Both
// copies number their objects from 0 and the renderer keys vertex state by geometry.id: the counters here start at 1e6.
import { build } from 'esbuild';
import fs from 'fs';
const ids = { name: 'ids', setup(b) {
  b.onLoad({ filter: /three[\\/]build[\\/]three\.core\.js$/ }, (a) => {
    let n = 0;
    const contents = fs.readFileSync(a.path, 'utf8').replace(/^let (_\w*[iI]d(?:\$\d+)?) = 0;/gm, (m, v) => { n++; return `let ${v} = 1000000;`; });
    if (n < 6) throw new Error('three.core.js: id counters not found (' + n + ')');
    return { contents, loader: 'js' };
  });
} };
const r = await build({ entryPoints: ['src/main.js'], bundle: true, minify: true, format: 'iife', target: 'es2020', outfile: '../../js/rich-city.js', plugins: [ids], legalComments: 'none', metafile: true,
  banner: { js: '/* Living city of the 3D tour. Built from frontend/tools/tour-city (npm ci && npm run build) — do not edit. Three.js r180 (MIT), meshoptimizer decoder (MIT). */' } });
console.log((Object.values(r.metafile.outputs)[0].bytes / 1024).toFixed(0) + ' KB');
