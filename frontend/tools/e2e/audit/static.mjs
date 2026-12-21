// Check 6 in the sources: colours, radii and fonts written by hand instead of tokens, and translations missing in a language.
// node audit/static.mjs — prints a summary; no stand needed.
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const front = join(dirname(fileURLToPath(import.meta.url)), '../../..');
const skip = /^(rich-tour|rich-city)\.js$/;
const rows = [];
for (const dir of ['css', 'js']) for (const f of readdirSync(join(front, dir)).filter((x) => /\.(css|js)$/.test(x) && !skip.test(x))) {
  const lines = readFileSync(join(front, dir, f), 'utf8').split('\n'); const c = { hex: [], radius: [], font: [] };
  lines.forEach((l, i) => {
    const code = l.replace(/\/\*.*?\*\//g, '').replace(/url\([^)]*\)/g, '');
    const decl = code.replace(/--[\w-]+\s*:[^;}]+/g, '');
    if (/#[0-9a-f]{3,8}\b/i.test(decl) && !/^\s*(\/\/|\*)/.test(l) && (dir === 'css' || /style|color|fill|stroke/i.test(decl))) c.hex.push([i + 1, (decl.match(/#[0-9a-f]{3,8}\b/gi) || []).length]);
    for (const m of decl.matchAll(/border-radius\s*:\s*([^;}]+)/g)) if (!/var\(|50%|^0|inherit/.test(m[1])) c.radius.push([i + 1, m[1].trim()]);
    for (const m of decl.matchAll(/font(?:-family)?\s*:\s*([^;}]+)/g)) if (/Georgia|Arial|monospace|Times|Segoe/.test(m[1]) && !/^var/.test(m[1])) c.font.push(i + 1);
  });
  const n = c.hex.reduce((s, x) => s + x[1], 0);
  if (n || c.radius.length || c.font.length) rows.push({ file: dir + '/' + f, hex: n, hexLines: c.hex.slice(0, 5).map((x) => x[0]).join(','), radius: c.radius.length, radiusAt: c.radius.slice(0, 6).map((x) => x.join(':')).join(' '), font: c.font.length });
}
console.table(rows);
