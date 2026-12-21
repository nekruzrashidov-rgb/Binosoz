// Checks that run inside the page (page.evaluate). Returns a list of { check, text, where, n } — candidates, not verdicts:
// every red and orange one is confirmed by eye on the screenshot before it goes to docs/AUDIT_FRONT.md.
module.exports = function checks(opt) {
  const out = [];
  const vw = document.documentElement.clientWidth;
  const add = (check, el, text, extra) => out.push(Object.assign({ check, where: path(el), text: String(text || '').replace(/\s+/g, ' ').trim().slice(0, 110) }, extra));
  const path = (el) => {
    if (!el || el.nodeType !== 1) return '';
    const one = (e) => e.tagName.toLowerCase() + (typeof e.className === 'string' && e.className.trim() ? '.' + e.className.trim().split(/\s+/).slice(0, 3).join('.') : '');
    const p = el.parentElement && el.parentElement !== document.body ? one(el.parentElement) + ' > ' : '';
    return p + one(el);
  };
  const shown = (el) => {
    if (el.checkVisibility && !el.checkVisibility()) return false; // also the text of a closed <details>
    for (let e = el; e && e.nodeType === 1; e = e.parentElement) { const c = getComputedStyle(e); if (c.display === 'none' || c.visibility === 'hidden' || +c.opacity < 0.05) return false; }
    return true;
  };
  const srOnly = (el) => !!el.closest('.sr-only,.visually-hidden,.vh,.skip-link,[aria-hidden="true"] canvas');
  // With a dialog open only the dialog is checked: the page behind it has its own screen.
  const tops = [...document.body.children].filter((e) => e.matches('.overlay,.lightbox,.ai-panel,.mob-overlay.open') && getComputedStyle(e).display !== 'none');
  const root = tops.length ? tops[tops.length - 1] : document.body;
  const all = [...root.querySelectorAll('*')].filter((e) => !e.closest('script,style,noscript,template'));

  // 1. horizontal scroll and elements outside the screen
  const doc = document.scrollingElement;
  if (doc.scrollWidth > vw + 1) add('hscroll', document.body, `страница шире экрана на ${doc.scrollWidth - vw}px`);
  const clipParent = (el) => { for (let e = el.parentElement; e && e !== document.documentElement; e = e.parentElement) { const c = getComputedStyle(e); if (c.overflowX !== 'visible') return e; } return null; };
  for (const el of all) {
    if (el.closest('svg') && el.tagName !== 'svg') continue;
    const r = el.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) continue;
    if (r.right > vw + 2 && r.left < vw && !clipParent(el) && getComputedStyle(el).position !== 'fixed' && shown(el) && !srOnly(el)) { if (![...el.children].some((c) => c.getBoundingClientRect().right > vw + 2)) add('offscreen', el, el.textContent, { px: Math.round(r.right - vw) }); }
  }

  // 2. broken pictures
  for (const im of root.querySelectorAll('img')) if (im.complete && !im.naturalWidth && im.getAttribute('src') && shown(im)) add('img-broken', im, im.getAttribute('src'));

  // text nodes
  const texts = [];
  const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  while (tw.nextNode()) {
    const n = tw.currentNode; const s = n.textContent.trim(); const el = n.parentElement;
    if (!s || !el || el.closest('script,style,noscript,template,option') || srOnly(el) || !shown(el)) continue;
    const range = document.createRange(); range.selectNodeContents(n);
    const b = range.getBoundingClientRect(); if (b.width < 1 || b.height < 1) continue;
    texts.push({ n, s, el, range, b });
  }

  for (const { n, s, el, b } of texts) {
    // 3. translation keys and raw values
    if (/^[a-z][a-zA-Z0-9]*(\.[a-zA-Z0-9_-]+)+$/.test(s) && !/\.(tj|com|ru|org|app|pdf|xlsx|csv|local|json|png|jpg|test|io)$/i.test(s)) add('i18n-key', el, s);
    if (/\b(undefined|null|NaN|Invalid Date)\b|\[object /.test(s)) add('raw-value', el, s);
    // 4a. text cut by a container without an ellipsis
    if (!el.closest('svg')) {
      let ell = false;
      for (let e = el; e && e !== document.documentElement; e = e.parentElement) {
        const c = getComputedStyle(e); if (c.textOverflow === 'ellipsis' || (c.webkitLineClamp && c.webkitLineClamp !== 'none')) ell = true;
        if (c.position === 'fixed' && e !== el) break;
        if (c.overflowX === 'visible' && c.overflowY === 'visible') continue;
        const r = e.getBoundingClientRect();
        const hid = (v) => v === 'hidden' || v === 'clip';
        if (hid(c.overflowX) && (b.right > r.right + 2 || b.left < r.left - 2) && b.left < r.right && b.right > r.left && !ell) { add('text-cut', el, s, { px: Math.round(Math.max(b.right - r.right, r.left - b.left)) }); break; }
        if (hid(c.overflowY) && b.bottom > r.bottom + 4 && b.top < r.bottom - 2 && !ell) { add('text-cut', el, s, { px: Math.round(b.bottom - r.bottom), axis: 'y' }); break; }
        if (c.overflowX === 'auto' || c.overflowX === 'scroll') break;
      }
      if (b.left < -2 && b.right > 0) add('text-cut', el, s, { px: Math.round(-b.left), side: 'left' });
    }
    // 4b. words broken over two lines
    const re = /[\p{L}\p{N}][\p{L}\p{N}-]*/gu; let m; const raw = n.textContent;
    if (raw.length < 3000) while ((m = re.exec(raw))) {
      if (m[0].length < 3) continue;
      const rg = document.createRange(); rg.setStart(n, m.index); rg.setEnd(n, m.index + m[0].length);
      const tp = [...rg.getClientRects()].filter((r) => r.width > 1).map((r) => Math.round(r.top));
      if (tp.length > 1 && Math.max(...tp) - Math.min(...tp) > 6) add(/^\d+-/.test(m[0]) ? 'hyphen-break' : m[0].includes('-') ? 'hyphen-break2' : 'word-break', el, m[0], { px: Math.round(parseFloat(getComputedStyle(el).fontSize)) });
    }
    // 12. numbers, dates
    if (!/[\d]/.test(s)) continue;
    if (/(?<![\d#№/+-])\d{5,}(?![\d\w-])/.test(s) && /TJS|\$|USD|сом|м²/.test(s + (el.parentElement ? el.parentElement.textContent.slice(0, 80) : ''))) add('number-format', el, s);
    if (/\b20\d\d-\d\d-\d\d\b/.test(s)) add('date-format', el, s);
    if (/\d{1,3},\d{3}(?!\d)/.test(s) && opt.lang !== 'en') add('number-format', el, s);
    if (/\d\.\d{1,2}\s*(м²|%|TJS|\$|m²)/.test(s) && opt.lang !== 'en') add('number-format', el, s);
    if (/(^|\s)-\d/.test(s) && /TJS|\$|USD|%/.test(s)) add('minus-sign', el, s);
  }
  // Untranslated: ы щ ь do not exist in Tajik; any Cyrillic in English.
  for (const { s, el } of texts) {
    if (el.closest('[lang],.notranslate')) continue;
    if (opt.lang === 'tg' && /[ыщьэЭЫЩЬ]/.test(s.replace(/э/gi, ''))) add('untranslated', el, s);
    if (opt.lang === 'en' && /[а-яё]{3}/i.test(s)) add('untranslated', el, s);
  }
  // 4c. texts over texts
  const flat = texts.filter(({ el }) => {
    if (el.closest('.ptrack-back, .pc-back')) return false; // the back of a card that turns over
    for (let e = el; e && e !== root; e = e.parentElement) { const p = getComputedStyle(e).position; if (p === 'fixed' || p === 'sticky') return false; } return true; });
  const pieces = flat.flatMap((t) => [...t.range.getClientRects()].filter((r) => r.width > 3 && r.height > 5).map((r) => ({ t, r }))).sort((a, b) => a.r.top - b.r.top);
  // A closed accordion keeps its text in the layout, cut to zero height: not on the screen.
  const inView = ({ t, r }) => { for (let e = t.el; e && e !== root; e = e.parentElement) { const c = getComputedStyle(e); if (c.overflowY === 'visible' && c.overflowX === 'visible') continue; const b = e.getBoundingClientRect(); if (r.top + r.height / 2 > b.bottom || r.top + r.height / 2 < b.top || r.left > b.right || r.right < b.left) return false; } return true; };
  const seen = new Set();
  for (let i = 0; i < pieces.length; i++) for (let j = i + 1; j < pieces.length && pieces[j].r.top < pieces[i].r.bottom; j++) {
    const a = pieces[i], c = pieces[j]; if (a.t === c.t) continue;
    const w = Math.min(a.r.right, c.r.right) - Math.max(a.r.left, c.r.left), hh = Math.min(a.r.bottom, c.r.bottom) - Math.max(a.r.top, c.r.top);
    if (!inView(a) || !inView(c)) continue;
    if (w > 4 && hh > Math.min(a.r.height, c.r.height) * 0.45) { const k = a.t.s + '|' + c.t.s; if (!seen.has(k)) { seen.add(k); add('overlap', a.t.el, a.t.s + ' × ' + c.t.s, { px: Math.round(w), y: Math.round(a.r.top + scrollY) }); } }
  }

  // 6. radius and fonts outside the tokens
  const okR = new Set([0, 8, 12, 18]);
  for (const el of all) {
    if (el.closest('svg,canvas,iframe')) continue;
    const r = el.getBoundingClientRect(); if (r.width < 12 || r.height < 12) continue;
    const c = getComputedStyle(el); const px = parseFloat(c.borderTopLeftRadius) || 0;
    const visible = c.backgroundColor !== 'rgba(0, 0, 0, 0)' || c.backgroundImage !== 'none' || parseFloat(c.borderTopWidth) > 0 || el.tagName === 'IMG';
    if (visible && px && !c.borderTopLeftRadius.includes('%') && !okR.has(px) && px < Math.min(r.width, r.height) / 2 - 1 && shown(el)) add('radius', el, px + 'px', { px });
  }
  const fonts = new Set();
  for (const { el } of texts) { const f = getComputedStyle(el).fontFamily.split(',')[0].replace(/["']/g, ''); if (!/^(Nr Hard Sign|Onest|Cormorant Garamond)$/.test(f) && !el.closest('svg') && !fonts.has(f + path(el))) { fonts.add(f + path(el)); add('font', el, f); } }

  // 7. touch targets
  if (opt.mobile) for (const el of root.querySelectorAll('a[href],button,input:not([type=hidden]),select,textarea,summary,[role=button],[role=tab]')) {
    if (!shown(el) || srOnly(el)) continue; const r = el.getBoundingClientRect(); if (r.width < 2) continue;
    const lab = (el.type === 'checkbox' || el.type === 'radio') && el.closest('label'); const q = lab ? lab.getBoundingClientRect() : r;
    const c = getComputedStyle(el); if (el.tagName === 'A' && c.display === 'inline') continue; // a link inside a sentence
    if (q.height < 43.5 || q.width < 43.5) add('tap', el, (el.getAttribute('aria-label') || el.textContent || el.name || '').slice(0, 40), { w: Math.round(q.width), h: Math.round(q.height) });
  }

  // 10. empty cards and leftovers: skeletons still there after the wait
  const sk = [...root.querySelectorAll('.skeleton,.sk,[class*=skel]')].filter(shown); if (sk.length && !opt.loading) add('skeleton-left', sk[0], `${sk.length} заглушек не сменились данными`);

  // 11. the AI button over controls at the very bottom, where they cannot be scrolled away
  const fab = document.querySelector('.ai-fab');
  if (fab && shown(fab) && !tops.length) {
    const f = fab.getBoundingClientRect(); const y = scrollY;
    const hit = (final) => { for (const el of document.querySelectorAll('a[href],button,input,select,textarea,summary')) { if (el === fab || fab.contains(el) || !shown(el)) continue; const r = el.getBoundingClientRect(); const w = Math.min(r.right, f.right) - Math.max(r.left, f.left), hh = Math.min(r.bottom, f.bottom) - Math.max(r.top, f.top); if (w > 6 && hh > 6) add(final ? 'fab-bottom' : 'fab', el, el.getAttribute('aria-label') || el.textContent, { w: Math.round(w), h: Math.round(hh) }); } };
    hit(false); scrollTo(0, 1e7); hit(true); scrollTo(0, y);
  }
  return out;
};
