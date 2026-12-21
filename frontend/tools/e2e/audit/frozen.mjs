// Check 10: what a person sees when the entrance animation never starts (a background tab, an old or busy phone).
// Animations are paused on their first frame; everything with text that is still transparent after 8 seconds is listed. node audit/frozen.mjs
import { chromium } from '@playwright/test';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const stand = JSON.parse(readFileSync(join(dirname(fileURLToPath(import.meta.url)), '.stand.json'), 'utf8'));
const OUT = process.env.AUDIT_OUT || join(tmpdir(), 'binosoz-audit-out'); mkdirSync(join(OUT, 'frozen'), { recursive: true });
const b = await chromium.launch({ executablePath: process.env.PW_CHROMIUM_PATH || undefined, args: ['--disable-blink-features=AutomationControlled'] });
const PAGES = [['/', 0], ['/apartments', 0], ['/about', 0], ['/gallery', 0], ['/contact', 0], ['/privacy', 0], ['/login', 0], ['/register', 0], ['/accept-invite', 0], ['/verify/' + stand.verifyCode, 0], ['/net-takoy-stranicy', 0], ['/cabinet', 'buyer'], ['/crm', 'manager'], ['/platform', 'superadmin']];
const res = [];
const one = async ([path, who]) => {
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, locale: 'ru-RU', serviceWorkers: 'block' }); const p = await ctx.newPage();
  if (who) { await p.goto(stand.base + '/404'); await p.evaluate((u) => window.S.api.passwordLogin(u.email, u.password), stand.users[who]); }
  await p.route('**/tour.html*', (r) => r.abort()); // the 3D scene is heavy and is not what is checked here
  await p.addInitScript(() => {
    document.addEventListener('DOMContentLoaded', () => { const s = document.createElement('style'); s.textContent = '*,*::before,*::after{animation-play-state:paused!important}'; document.head.append(s); });
  });
  await p.goto(stand.base + path, { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(8000);
  const r = await p.evaluate(() => { const out = {}; let total = 0, hid = 0; const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (w.nextNode()) { const e = w.currentNode.parentElement; const n = w.currentNode.textContent.trim().length; if (!n || e.closest('script,style,.mob-overlay,[hidden],.sr-only')) continue; const q = e.getBoundingClientRect(); if (!q.width) continue; total += n; let o = 1, who = null; for (let x = e; x; x = x.parentElement) { const c = +getComputedStyle(x).opacity; if (c < 0.1) who = x; o *= c; } if (o < 0.1) { hid += n; const k = who.tagName.toLowerCase() + '.' + String(who.className).trim().split(/\s+/).join('.'); out[k] = (out[k] || 0) + n; } }
    return { total, hid, out }; });
  res.push({ path: path.replace(stand.verifyCode, '{код}'), hiddenPct: Math.round((r.hid / r.total) * 100), who: r.out });
  const cdp = await ctx.newCDPSession(p); const pic = await cdp.send('Page.captureScreenshot', { format: 'webp', quality: 62 });
  writeFileSync(join(OUT, 'frozen', (path.split('/')[1] || 'home') + '.webp'), Buffer.from(pic.data, 'base64'));
  await ctx.close();
};
while (PAGES.length) await Promise.all(PAGES.splice(0, 3).map((x) => one(x).catch((e) => console.log(x[0], 'не проверено:', e.message.split('\n')[0]))));
res.forEach((r) => console.log(r.path, r.hiddenPct + '% текста невидимо', JSON.stringify(r.who)));
writeFileSync(join(OUT, 'frozen.json'), JSON.stringify(res, null, 1));
process.exit(0);
