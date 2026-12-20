// After --discover: keeps one opener per dialog (the same form opens from many places) and drops filters, floor numbers
// and back links. ObjectAdmin and Owner see the dialogs of the other roles too: only their own ones stay. node audit/prune.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const file = join(dirname(fileURLToPath(import.meta.url)), 'discovered.json');
const d = JSON.parse(readFileSync(file, 'utf8'));
const common = new Set();
const title = (x) => x.title.replace(/№ \d+|\d\d\.\d\d\.\d{4}|^[^·—]+ — (?=\d)/g, '#').replace(/^.* — #$/, 'явка #');
for (const role of ['manager', 'accountant', 'content', 'customer', 'objectadmin', 'owner', 'superadmin']) {
  const seen = new Set(); const keep = [];
  for (const x of (d[role] || []).sort((a, b) => a.path.length - b.path.length)) {
    const row = x.label.startsWith('row:');
    if (!x.modal && (/^\d+$|^←|→$|^Все$|^Отмена$/.test(x.label) || !x.title)) { if (!/Материалы|Список рабочих|Новые/.test(x.label)) continue; }
    const k = x.modal ? title(x) : (row ? 'row' : x.label) + '|' + title(x);
    if (seen.has(k) || (['objectadmin', 'owner'].includes(role) && common.has(k))) continue;
    seen.add(k); keep.push(x);
  }
  keep.forEach((x) => common.add(x.modal ? title(x) : x.label + '|' + title(x)));
  if (d[role]) d[role] = keep; console.log(role, keep.map((x) => x.base + ':' + x.label.slice(0, 20) + '→' + x.title.slice(0, 22)).join(' ; '));
}
writeFileSync(file, JSON.stringify(d, null, 1) + '\n');
