// Front-end audit of every role (docs/AUDIT_FRONT.md). Start audit/stand.mjs, fill it once with audit/seed.mjs, then:
//   npm run audit                         all roles, 4 variants + en
//   npm run audit -- --role=owner,guest   only these roles     --screen=leads  only screens with this text in the name
//   npm run audit -- --discover           look for dialogs and inner views first (writes audit/discovered.json)
// Writes <role>.json (candidates) and shots/<role>/<screen>-<variant>.webp to AUDIT_OUT (by default the temp folder).
// Nothing is changed on the stand: every POST/PUT/PATCH/DELETE except signing in is answered by the script itself.
import { chromium } from '@playwright/test';
import { createRequire } from 'node:module';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ROLES } from './screens.mjs';

const require = createRequire(import.meta.url);
const here = dirname(fileURLToPath(import.meta.url));
const checks = require('./checks.js');
const axeSource = readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const stand = JSON.parse(readFileSync(join(here, '.stand.json'), 'utf8'));
const arg = (k) => { const a = process.argv.find((x) => x.startsWith('--' + k)); return a ? a.split('=')[1] ?? true : null; };
const only = arg('role') ? String(arg('role')).split(',') : Object.keys(ROLES);
// Outside the repository (which may live in a synced folder): hundreds of pictures are written on every run.
const OUT = process.env.AUDIT_OUT || join(tmpdir(), 'binosoz-audit-out');
const DISC = join(here, 'discovered.json');
const discovered = existsSync(DISC) ? JSON.parse(readFileSync(DISC, 'utf8')) : {};

const VARIANTS = [
  { id: 'desktop-light-ru', w: 1440, h: 900, theme: 'light', lang: 'ru' },
  { id: 'desktop-dark-ru', w: 1440, h: 900, theme: 'dark', lang: 'ru' },
  { id: 'mobile-light-ru', w: 390, h: 844, theme: 'light', lang: 'ru', mobile: true },
  { id: 'mobile-light-tg', w: 390, h: 844, theme: 'light', lang: 'tg', mobile: true },
  { id: 'desktop-light-en', w: 1440, h: 900, theme: 'light', lang: 'en', sample: true },
];

const browser = await chromium.launch({ executablePath: process.env.PW_CHROMIUM_PATH || undefined, args: ['--ignore-gpu-blocklist'] });

async function open(role, v, opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: v.w, height: v.h }, locale: 'ru-RU', timezoneId: 'Asia/Dushanbe', serviceWorkers: 'block',
    isMobile: !!v.mobile, hasTouch: !!v.mobile, deviceScaleFactor: 1, colorScheme: v.theme });
  await ctx.addInitScript(([theme, lang]) => { try { localStorage.setItem('sitora.theme', theme); localStorage.setItem('sitora.lang', lang); } catch (e) { /* about:blank */ } }, [v.theme, v.lang]);
  const page = await ctx.newPage();
  const log = { items: [], mode: '' };
  page.on('pageerror', (e) => log.items.push({ check: 'js-error', text: String(e.message).slice(0, 200) }));
  page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) log.items.push({ check: 'console', text: m.text().slice(0, 220) }); });
  const pending = new Set(); page.__idle = () => pending.size === 0; page.__forget = () => pending.clear();
  page.on('request', (r) => { if (/\/api\/v1\//.test(r.url())) pending.add(r); });
  page.on('requestfinished', (r) => pending.delete(r)); page.on('requestfailed', (r) => pending.delete(r));
  page.on('response', (r) => { if (r.status() >= 400 && !log.mode && r.headers()['x-audit'] !== '1') log.items.push({ check: 'http', text: `${r.status()} ${r.request().method()} ${r.url().replace(stand.base, '').replace(/[0-9a-f]{8}-[0-9a-f-]{27}/g, '{id}').slice(0, 160)}` }); });
  await page.route('**/api/v1/**', async (route) => {
    const r = route.request(); const p = new URL(r.url()).pathname;
    if (log.mode === 'down' && !/\/auth\//.test(p)) return route.abort('connectionrefused');
    if (log.mode === 'loading' && !/\/auth\//.test(p)) return; // never answered: the loading state stays
    if (r.method() !== 'GET' && !/\/auth\/(login|refresh|customer\/login)$|\/preview$/.test(p))
      return route.fulfill({ status: 409, headers: { 'x-audit': '1' }, contentType: 'application/problem+json', body: '{"title":"audit","status":409,"detail":"Аудит: изменения выключены"}' });
    return route.continue();
  });
  page.on('dialog', (d) => d.dismiss().catch(() => {}));
  ctx.on('page', (p) => { if (p !== page) p.close().catch(() => {}); });
  const def = ROLES[role];
  if (def.user) {
    const u = stand.users[def.user]; if (!u) throw new Error('no user ' + def.user + ' (audit/seed.mjs)');
    await page.goto(stand.base + '/404', { waitUntil: 'load' });
    await page.evaluate((x) => (x.pin ? window.S.api.customerLogin(x.email, x.pin) : window.S.api.passwordLogin(x.email, x.password)), u);
  }
  log.items.length = 0;
  return { ctx, page, log, v, role, stand };
}

export async function settle(page, ms = 300, max = 9000) {
  const t0 = Date.now(); let quiet = Date.now();
  while (Date.now() - t0 < max) {
    if (!page.__idle()) quiet = Date.now();
    else if (Date.now() - quiet > ms && !(await page.evaluate(() => !!document.querySelector('.skel')).catch(() => true))) break;
    await page.waitForTimeout(60);
  }
  await page.waitForTimeout(150);
}

async function shot(x, name) {
  const { page, v } = x; const dir = join(OUT, 'shots', x.role); mkdirSync(dir, { recursive: true });
  const cdp = await page.context().newCDPSession(page);
  // Entrance animations end first; a dialog or a page with fixed bars gets a window as high as its content, so that the bars stay at the edges.
  await page.evaluate(() => Promise.race([Promise.all(document.getAnimations().filter((a) => a.effect && a.effect.getComputedTiming().iterations !== Infinity).map((a) => a.finished.catch(() => {}))), new Promise((r) => setTimeout(r, 1500))]));
  const modal = await page.evaluate(() => { const o = [...document.querySelectorAll('.overlay')].pop(); if (!o) return 0; const m = o.querySelector('.modal') || o; const grow = Math.max(0, ...[o, m, ...m.querySelectorAll('div,section')].filter((e) => /auto|scroll/.test(getComputedStyle(e).overflowY)).map((e) => e.scrollHeight - e.clientHeight)); return innerHeight + (grow > 8 ? Math.round(grow * 1.15) + 40 : 0); });
  // No secrets on the pictures: the authenticator's QR and key, generated staff codes, wallet card details.
  await page.addStyleTag({ content: 'img[src^="data:image"],code.paper,.staff-code,.staff-code-val,[name=twoFactorKey]{filter:blur(9px)!important}' }).catch(() => {});
  const fit = modal || !!ROLES[x.role].user; let h;
  if (modal) h = Math.min(modal, 3200);
  else { h = Math.min(await page.evaluate(() => { scrollTo(0, 0); return Math.max(document.scrollingElement.scrollHeight, innerHeight); }), v.mobile ? 9000 : 7000); }
  if (fit && h > v.h) { await page.setViewportSize({ width: v.w, height: h }); await page.waitForTimeout(250); }
  const y = modal ? await page.evaluate(() => scrollY) : 0;
  const r = await cdp.send('Page.captureScreenshot', { format: 'webp', quality: 62, captureBeyondViewport: !fit, clip: { x: 0, y, width: v.w, height: h, scale: 1 } });
  writeFileSync(join(dir, `${name}-${v.id}.webp`), Buffer.from(r.data, 'base64'));
  if (fit && h > v.h) await page.setViewportSize({ width: v.w, height: v.h });
  await cdp.detach();
}

// Check 9: Tajik letters must be drawn by the page's own web font, not by a fallback of the system.
async function tajikFonts(page) {
  const cdp = await page.context().newCDPSession(page); const bad = [];
  try {
    await cdp.send('DOM.enable'); await cdp.send('CSS.enable');
    const n = await page.evaluate(() => { document.querySelectorAll('[data-tj]').forEach((e) => e.removeAttribute('data-tj')); const seen = new Set(); let i = 0;
      const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      while (w.nextNode() && i < 14) { const e = w.currentNode.parentElement; if (!/[ӣӯҳқҷғӢӮҲҚҶҒ]/.test(w.currentNode.textContent) || !e.getClientRects().length) continue; const c = getComputedStyle(e); const k = c.fontFamily + c.fontWeight + c.fontStyle; if (seen.has(k)) continue; seen.add(k); e.setAttribute('data-tj', i++); } return i; });
    const { root } = await cdp.send('DOM.getDocument', { depth: 0 });
    for (let i = 0; i < n; i++) {
      const { nodeId } = await cdp.send('DOM.querySelector', { nodeId: root.nodeId, selector: `[data-tj="${i}"]` }); if (!nodeId) continue;
      const { fonts } = await cdp.send('CSS.getPlatformFontsForNode', { nodeId });
      const alien = fonts.filter((f) => !f.isCustomFont);
      if (alien.length) bad.push({ check: 'tajik-font', where: await page.evaluate((k) => { const e = document.querySelector(`[data-tj="${k}"]`); return e.tagName.toLowerCase() + '.' + String(e.className).split(' ')[0] + ' ' + getComputedStyle(e).fontFamily.slice(0, 40) + ' ' + getComputedStyle(e).fontWeight; }, i), text: alien.map((f) => f.familyName + '×' + f.glyphCount).join(', ') });
    }
  } catch (e) { bad.push({ check: 'tajik-font', text: 'не проверено: ' + e.message.slice(0, 80) }); }
  await cdp.detach().catch(() => {});
  return bad;
}

async function inspect(x, s) {
  const { page, v, log } = x;
  let f = [];
  try { f = await page.evaluate(`(${checks.toString()})(${JSON.stringify({ lang: v.lang, mobile: !!v.mobile, loading: s.mode === 'loading' })})`); } catch (e) { f.push({ check: 'audit-fail', text: e.message.slice(0, 200) }); }
  if (v.lang === 'tg') f.push(...await tajikFonts(page));
  if (!s.noAxe) try {
    if (!(await page.evaluate(() => !!window.axe))) await page.evaluate(axeSource);
    const rules = v.id === 'desktop-dark-ru' || v.id === 'mobile-light-tg' ? ['color-contrast'] : ['color-contrast', 'button-name', 'link-name', 'image-alt', 'label', 'select-name', 'aria-required-children', 'aria-required-parent', 'aria-valid-attr-value', 'duplicate-id-aria', 'nested-interactive', 'svg-img-alt'];
    const res = await page.evaluate((r) => { const o = document.querySelector('.overlay,.lightbox'); return window.axe.run(o || document, { runOnly: r, resultTypes: ['violations'], elementRef: false }).then((q) => q.violations.map((z) => ({ id: z.id, nodes: z.nodes.map((n) => ({ t: n.target.join(' '), h: n.html.slice(0, 120), m: (n.any[0] || n.all[0] || {}).data, s: n.failureSummary.slice(0, 220) })) }))); }, rules);
    for (const r of res) for (const n of r.nodes) f.push({ check: 'axe:' + r.id, where: n.t.slice(-110), text: r.id === 'color-contrast' && n.m ? `${n.m.contrastRatio} (${n.m.fgColor} на ${n.m.bgColor}, ${n.m.fontSize}) ${n.h.replace(/<[^>]+>/g, '').slice(0, 50)}` : n.h });
  } catch (e) { f.push({ check: 'audit-fail', text: 'axe: ' + e.message.slice(0, 160) }); }
  f.push(...log.items.splice(0));
  return f.map((q) => Object.assign({ screen: s.name, variant: v.id }, q));
}

// ---------- dialogs and inner views ----------
const CAND = '#ws-main button, #ws-main [role=button], #ws-main tbody tr.click, .cab-panel button, .cab-panel [role=button]';
const IN_MODAL = '.modal button:not(.x), .modal [role=button], .modal tbody tr.click';
async function replay(x, s, path) {
  await gotoScreen(x, s);
  for (const i of path) {
    await x.page.evaluate(([a, b, n]) => { const o = [...document.querySelectorAll('.overlay')].pop(); const l = [...(o ? o.querySelectorAll(b) : document.querySelectorAll(a))]; if (!l[n]) throw new Error('no element ' + n); l[n].scrollIntoView({ block: 'center' }); l[n].click(); }, [CAND, IN_MODAL, i]);
    await settle(x.page, 200, 6000);
  }
}
const SKIP = /выйти|войти как|логаут/i;
async function discover(x, s, seen, found, until) {
  const queue = [[]];
  while (queue.length) {
    const path = queue.shift(); if (Date.now() > until) { console.log('  time is up:', s.name, queue.length + 1, 'views not opened further'); return; } if (path.length > 2 || found.length > 150) continue;
    try { await replay(x, s, path); } catch (e) { continue; }
    const list = await x.page.evaluate(([a, b]) => { const o = [...document.querySelectorAll('.overlay')].pop(); const rows = new Set(); return [...(o ? o.querySelectorAll(b) : document.querySelectorAll(a))].map((e, i) => { const r = e.getBoundingClientRect(); let l = (e.getAttribute('aria-label') || e.textContent).replace(/\s+/g, ' ').trim().slice(0, 40); const cls = String(e.className).split(' ').slice(0, 2).join('.'); if (e.tagName === 'TR' || /card|cell|apt|row|unit|item/.test(cls)) { const t = e.closest('table,.kanban') || e.parentElement; const k = cls; if (rows.has(k)) return null; rows.add(k); l = 'row:' + cls + ':' + ((e.closest('.modal') || {}).textContent || '').slice(0, 10); } return r.width && !e.disabled && !e.hasAttribute('aria-pressed') ? { i, l, tab: e.matches('[role=tab],.pill,.seg button') } : null; }).filter(Boolean); }, [CAND, IN_MODAL]);
    const sig = () => x.page.evaluate(() => { const o = document.querySelectorAll('.overlay'); const m = o.length ? o[o.length - 1] : document.querySelector('#ws-main') || document.querySelector('.cab-panel'); const h2 = m && m.querySelector('h2,h3'); return { n: o.length, len: m ? m.textContent.length : 0, els: m ? m.querySelectorAll('*').length : 0, title: h2 ? h2.textContent.slice(0, 60) : '' }; });
    let before = await sig(); let dirty = false;
    for (const c of list) {
      const key = s.name.split('~')[0] + '|' + path.length + '|' + c.l; const key2 = path.length ? c.l : key;
      if (Date.now() > until) break;
      if (seen.has(key2) || SKIP.test(c.l)) continue; seen.add(key2);
      try {
        if (dirty) { await replay(x, s, path); before = await sig(); dirty = false; }
        await x.page.evaluate(([a, b, n]) => { const o = [...document.querySelectorAll('.overlay')].pop(); [...(o ? o.querySelectorAll(b) : document.querySelectorAll(a))][n].click(); }, [CAND, IN_MODAL, c.i]);
        await settle(x.page, 180, 4000);
        const a = await sig();
        const modal = a.n > before.n || (a.n === before.n && a.n > 0 && a.title !== before.title);
        const view = a.n === before.n && Math.abs(a.els - before.els) > Math.max(6, before.els * 0.12);
        if (!new URL(x.page.url()).pathname.startsWith(new URL(stand.base + s.path).pathname)) { dirty = true; continue; }
        if (modal || (view && a.n === 0) || (view && a.els > before.els + 15)) { const p = [...path, c.i]; found.push({ base: s.name, path: p, label: c.l, title: a.title, modal }); queue.push(p); dirty = true; } else if (a.els !== before.els || a.n !== before.n) dirty = true;
      } catch (e) { dirty = true; }
    }
  }
}

async function gotoScreen(x, s) {
  const { page, log } = x; log.mode = s.mode || '';
  const url = stand.base + (typeof s.path === 'function' ? s.path(stand) : s.path);
  // The same page with another hash would not reload.
  await page.goto('about:blank'); page.__forget(); await page.goto(url, { waitUntil: 'load' });
  if (s.mode) await page.waitForTimeout(s.mode === 'loading' ? 1500 : 2500); else await settle(page);
  if (s.act) { await s.act(page, x); if (!s.mode) await settle(page, 250, 6000); }
}

const LAT = { а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'e', ж: 'zh', з: 'z', и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'h', ц: 'c', ч: 'ch', ш: 'sh', щ: 'sch', ъ: '', ы: 'y', ь: '', э: 'e', ю: 'yu', я: 'ya', ғ: 'g', қ: 'k', ҳ: 'h', ҷ: 'j', ӣ: 'i', ӯ: 'u' };
const slug = (t) => t.toLowerCase().replace(/[а-яёғқҳҷӣӯ]/g, (c) => LAT[c] ?? '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 34);
async function runRole(role) {
  const def = ROLES[role]; const t0 = Date.now();
  if (arg('discover')) {
    if (!def.discover) return;
    const seen = new Set(), found = []; const todo = def.screens.filter((q) => !q.mode && !q.noDiscover && (!arg('screen') || q.name.includes(arg('screen'))));
    await Promise.all([0, 1, 2].map(async () => {
      const x = await open(role, VARIANTS[0]);
      while (todo.length) { const s = todo.shift(); const n = found.length; const t = Date.now(); await discover(x, s, seen, found, t + 75e3).catch((e) => console.log(role, s.name, e.message.slice(0, 100))); console.log(role, s.name, '+' + (found.length - n), Math.round((Date.now() - t) / 1000) + 's'); }
      await x.ctx.close();
    }));
    discovered[role] = found; writeFileSync(DISC, JSON.stringify(discovered, null, 1)); return;
  }
  const names = new Set();
  const extra = (discovered[role] || []).map((d) => { const b = def.screens.find((q) => q.name === d.base); if (!b) return null; let name = `${d.base}--${slug(d.label.startsWith('row:') ? d.title || 'kartochka' : d.label) || d.path.join('-')}`; while (names.has(name)) name += '_'; names.add(name); return Object.assign({}, b, { name, steps: d.path, en: false }); }).filter(Boolean);
  const list = [...def.screens, ...extra].filter((s) => !arg('screen') || s.name.includes(arg('screen')));
  const out = [];
  const vs = VARIANTS.filter((v) => !arg('variant') || v.id.includes(arg('variant')));
  await Promise.all(vs.map(async (v, n) => {
    if (n % 2) await new Promise((r) => setTimeout(r, 1500));
    const x = await open(role, v); let since = Date.now();
    for (const s of list) {
      if (v.sample && !s.en) continue; if (s.only && !v.id.includes(s.only)) continue;
      try {
        if (def.user && Date.now() - since > 6e5) { await x.page.goto(stand.base + '/404'); await x.page.evaluate((q) => (q.pin ? window.S.api.customerLogin(q.email, q.pin) : window.S.api.passwordLogin(q.email, q.password)), stand.users[def.user]); since = Date.now(); x.log.items.length = 0; }
        if (s.steps) await replay(x, s, s.steps); else await gotoScreen(x, s);
        await shot(x, s.name);
        out.push(...await inspect(x, s));
      } catch (e) { out.push({ screen: s.name, variant: v.id, check: 'audit-fail', text: e.message.split('\n')[0].slice(0, 200) }); }
    }
    await x.ctx.close();
  }));
  const file = join(OUT, role + '.json'); let old = [];
  if ((arg('screen') || arg('variant')) && existsSync(file)) { const did = new Set(list.map((s) => s.name)); const vv = new Set(vs.map((v) => v.id)); old = JSON.parse(readFileSync(file, 'utf8')).filter((q) => !(did.has(q.screen) && vv.has(q.variant))); }
  writeFileSync(file, JSON.stringify([...old, ...out], null, 1));
  const by = {}; out.forEach((q) => { by[q.check] = (by[q.check] || 0) + 1; });
  console.log(role, list.length + ' экранов', Math.round((Date.now() - t0) / 1000) + 's', JSON.stringify(by));
}

mkdirSync(OUT, { recursive: true });
for (const r of only) await runRole(r);
// Under memory pressure the browser may take minutes to close: everything is already written.
await Promise.race([browser.close(), new Promise((r) => setTimeout(r, 3000))]); process.exit(0);
