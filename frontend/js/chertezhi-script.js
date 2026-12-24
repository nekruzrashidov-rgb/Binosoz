/* Drawings and colour plans of the apartments and the complex (made by frontend/tools/blender from the same data as the
   site; PROMPT_3D_BLENDER_FULL, stage 1). img/plans/manifest.json says which plan an apartment has: by block, floor and
   position, and only when its area and rooms are the drawing's — a layout changed in the CRM keeps the live 2D plan.
   S.sheets.view(a, o) — the tabs «План / Чертёж / 3D» of an apartment and «Скачать план (PDF)» (the server makes the PDF);
   S.sheets.drawing(url) — an SVG sheet put into the page (its stamp gets the apartment's number, floor and today's date). */
(function () {
  const S = (window.S = window.S || {});
  const h = (...a) => S.h(...a);
  const t = (...a) => S.t(...a);
  let manifest = null;

  function load() {
    if (!manifest) manifest = fetch('/img/plans/manifest.json').then((r) => (r.ok ? r.json() : null)).catch(() => null);
    return manifest;
  }
  // The plan's key for an apartment, or null.
  function keyOf(m, a) {
    if (!m || !a || !a.block || a.planSlot == null) return null;
    const g = (m.blocks[a.block] || []).find((x) => x.floors.indexOf(a.floor) >= 0);
    // the apartment's layout variant (PROMPT_PLANHO_GUNOGUN): its own LayoutCode v1…v3 or by the group of floors; a developer's
    // own layout has no drawing
    if (!g || (a.layoutCode && !/^v[1-3]$/.test(a.layoutCode))) return null;
    const list = g.variants && g.variants[a.planSlot] && g.variants[a.planSlot].length ? g.variants[a.planSlot] : [g.slots[a.planSlot]];
    const key = S.plans && S.plans.layoutOf ? list[S.plans.layoutOf(a.layoutCode, a.floor, a.planSlot, list.length) - 1] : list[0];
    const p = key && m.plans[key];
    if (!p || p.rooms !== a.rooms || Math.abs(p.area - Number(a.area)) >= 0.05) return null;
    return key;
  }
  const lang = () => (['ru', 'tg', 'en'].indexOf(S.lang) >= 0 ? S.lang : 'ru');
  const today = () => { const d = new Date(); const p = (n) => String(n).padStart(2, '0'); return p(d.getDate()) + '.' + p(d.getMonth() + 1) + '.' + d.getFullYear(); };

  // An SVG sheet in the page: fetched, the stamp's {{apt}}, {{floor}}, {{date}} filled, scaled to the box's width.
  function drawing(url, fill, label) {
    const box = h('div', { class: 'nr-sheet', role: 'img', 'aria-label': label || t('draw.sheetFlat') });
    fetch(url).then((r) => (r.ok ? r.text() : Promise.reject(r))).then((txt) => {
      const f = Object.assign({ apt: '—', floor: '—', date: today() }, fill || {});
      const s = txt.replace(/\{\{(apt|floor|date)\}\}/g, (_, k) => String(f[k]).replace(/[<&]/g, ''));
      const doc = new DOMParser().parseFromString(s, 'image/svg+xml');
      const svg = doc.documentElement;
      if (!svg || svg.nodeName !== 'svg') return;
      svg.removeAttribute('width'); svg.removeAttribute('height');
      svg.setAttribute('aria-hidden', 'true'); svg.setAttribute('focusable', 'false');
      box.replaceChildren(document.importNode(svg, true));
    }).catch(() => { box.replaceChildren(h('p', { class: 'nr-plan-note' }, t('draw.missing'))); });
    return box;
  }
  // A colour render in three widths (img/plans or img/estate).
  function picture(base, sizes, alt, w, hgt) {
    const src = (x) => base + '-' + x + '.webp';
    return h('img', { src: src(1600), srcset: [800, 1600, 2400].map((x) => src(x) + ' ' + x + 'w').join(', '), sizes, width: w || 2400, height: hgt || 1350, alt, loading: 'lazy', decoding: 'async' });
  }

  // The plan of an apartment in three tabs. old — the live 2D plan (canvas and its note) for the case without a drawing;
  // on3d — shows the apartment on the 3D model of the house.
  function view(a, o) {
    o = o || {};
    const wrap = h('div', { class: 'nr-planview' }, o.old || null);
    load().then((m) => {
      const key = keyOf(m, a);
      if (!key) return;
      const p = m.plans[key];
      const tabs = [['plan', t('plan.tab.plan')], ['draw', t('plan.tab.drawing')], ['3d', t('plan.tab.3d')]];
      let cur = 'plan';
      const panel = h('div', { class: 'nr-planview-panel', role: 'tabpanel' });
      const bar = h('div', { class: 'nr-pills nr-planview-tabs', role: 'tablist', 'aria-label': t('plan.tabs') });
      const draw = () => {
        bar.querySelectorAll('button').forEach((b) => { const on = b.dataset.tab === cur; b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1; });
        panel.setAttribute('aria-labelledby', 'pv-' + a.id + '-' + cur);
        if (cur === 'plan') panel.replaceChildren(picture('/img/plans/' + key, '(max-width: 760px) 100vw, 520px', t('draw.vizFlat') + ' — ' + S.unitName(a), 2400, Math.round(2400 * p.h / p.w)), h('p', { class: 'nr-plan-note' }, t('draw.vizFlat')));
        else if (cur === 'draw') {
          const sheet = drawing('/img/plans/' + key + '.' + lang() + '.svg', { apt: a.number, floor: a.floor }, t('draw.sheetFlat') + ' — ' + S.unitName(a));
          const zoom = h('button', { type: 'button', class: 'nr-sheet-zoom', 'aria-label': t('galpg.zoom') + ': ' + t('draw.sheetFlat'), onclick: () => S.sheets.lightbox(drawing('/img/plans/' + key + '.' + lang() + '.svg', { apt: a.number, floor: a.floor }), t('draw.sheetFlat') + ' · ' + S.unitName(a)) }, sheet);
          panel.replaceChildren(zoom, h('p', { class: 'nr-plan-note' }, t('draw.concept')));
        } else panel.replaceChildren(h('div', { class: 'nr-planview-3d' }, h('p', null, t('plan.3dText')), h('button', { type: 'button', class: 'btn nr-btn nr-btn--ghost', onclick: () => o.on3d && o.on3d() }, t('plan.3dOpen'))));
      };
      tabs.forEach(([k, label]) => bar.appendChild(h('button', { type: 'button', role: 'tab', id: 'pv-' + a.id + '-' + k, class: 'nr-pill', 'data-tab': k, onclick: () => { cur = k; draw(); } }, label)));
      bar.addEventListener('keydown', (e) => {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        const i = tabs.findIndex(([k]) => k === cur), n = (i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length;
        cur = tabs[n][0]; draw(); bar.querySelector('[data-tab="' + cur + '"]').focus(); e.preventDefault();
      });
      const pdf = h('a', { class: 'nr-link nr-planview-pdf', href: (S.apiBase() || '/api/v1') + '/apartments/' + encodeURIComponent(a.id) + '/plan.pdf?lang=' + lang(), target: '_blank', rel: 'noopener', download: '' }, t('plan.pdf'), S.site && S.site.arrow ? S.site.arrow() : null);
      draw();
      wrap.replaceChildren(bar, panel, S.apiBase() ? pdf : null);
    });
    return wrap;
  }

  // A simple lightbox for a sheet (the gallery has its own; the card uses this one).
  function lightbox(content, title) {
    const opener = document.activeElement;
    let release = null;
    const close = () => { box.remove(); document.body.classList.remove('menu-open'); if (release) release(); if (opener && opener.isConnected) opener.focus(); };
    const x = h('button', { type: 'button', class: 'lb-close', 'aria-label': t('common.close'), onclick: close }, '×');
    const box = h('div', { class: 'lightbox', role: 'dialog', 'aria-modal': 'true', 'aria-label': title, onclick: (e) => { if (e.target === box) close(); } },
      h('div', { class: 'lb-box lb-box--sheet' }, x, h('div', { class: 'lb-stage' }, h('div', { class: 'lb-pic' }, content)), h('div', { class: 'lb-foot' }, h('p', { class: 'lb-cap' }, title))));
    box.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
    document.body.appendChild(box);
    document.body.classList.add('menu-open');
    release = S.trapFocus ? S.trapFocus(box) : null;
    x.focus();
  }

  // Sheets of the complex (img/estate/sheets.json), for the gallery and /about.
  let estate = null;
  function sheets() {
    if (!estate) estate = fetch('/img/estate/sheets.json').then((r) => (r.ok ? r.json() : [])).catch(() => []);
    return estate;
  }

  S.sheets = { load, keyOf, view, drawing, picture, lightbox, sheets, lang };
})();
