/* Design «Премиум» (owner's decision of 05.12): shared components S.ui — filters bar, KPI tile, hero card, light SVG charts
   (bars + cumulative line + goal, gauge, horizontal bars), alert card, feed, «● данные на …». No libraries (CSP): plain SVG.
   Colours only from tokens of the .pm scope (css/styles.css): --plus (money in), --minus (out, overdue), --accent (selected,
   the total line). Every chart is role="img" with an aria-label that carries the values; numbers come only from the API. */
(function () {
  const S = window.S;
  const { h, t } = S;
  const SVG = 'http://www.w3.org/2000/svg';
  const sv = (tag, attrs, ...kids) => { const el = document.createElementNS(SVG, tag); Object.entries(attrs || {}).forEach(([k, v]) => { if (v !== null && v !== undefined) el.setAttribute(k, v); }); kids.flat().forEach((k) => k != null && el.append(k)); return el; };
  let uid = 0;

  /* ---------- filters: state in the URL (?period=…&building=…) and in localStorage sitora.filters.<section> ---------- */
  const KEYS = ['period', 'from', 'to', 'building', 'manager', 'kind', 'currency'];
  const iso = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  function filterState(section, defaults) {
    const storeKey = 'sitora.filters.' + section;
    const fromUrl = {}; const q = new URLSearchParams(location.search);
    KEYS.forEach((k) => { if (q.has(k)) fromUrl[k] = q.get(k); });
    let saved = {}; try { saved = JSON.parse(S.store.get(storeKey) || '{}') || {}; } catch (e) { saved = {}; }
    let v = Object.assign({}, defaults, Object.keys(fromUrl).length ? fromUrl : saved);
    const write = () => {
      S.store.set(storeKey, JSON.stringify(v));
      const p = new URLSearchParams(location.search);
      KEYS.forEach((k) => { if (v[k] && v[k] !== defaults[k]) p.set(k, v[k]); else p.delete(k); });
      const s = p.toString();
      history.replaceState(history.state, '', location.pathname + (s ? '?' + s : '') + location.hash);
    };
    write();
    return {
      get: () => Object.assign({}, v),
      set(patch) { v = Object.assign({}, v, patch); write(); },
      reset() { v = Object.assign({}, defaults); write(); },
      // from/to for the API: year/quarter/month — from the first day to today; custom — as chosen.
      range() {
        const now = new Date();
        if (v.period === 'custom' && v.from && v.to) return { from: v.from, to: v.to };
        const start = v.period === 'month' ? new Date(now.getFullYear(), now.getMonth(), 1)
          : v.period === 'quarter' ? new Date(now.getFullYear(), Math.floor(now.getMonth() / 3) * 3, 1)
            : new Date(now.getFullYear(), 0, 1);
        return { from: iso(start), to: iso(now) };
      },
    };
  }

  // One row: period segments (+ dates for «Свой»), selects, currency, «Сбросить», «Excel». cfg.fields — what this page needs.
  function filters(cfg) {
    const st = cfg.state; const v = st.get(); const has = (k) => cfg.fields.includes(k);
    const changed = (patch) => { st.set(patch); cfg.onChange(); };
    const seg = (name, opts, val, onPick) => h('div', { class: 'pm-seg', role: 'group', 'aria-label': t('pm.f.' + name) }, opts.map(([k, l]) => h('button', { type: 'button', class: val === k ? 'on' : '', 'aria-pressed': String(val === k), ['data-' + name]: k, onclick: () => onPick(k) }, l)));
    const sel = (name, opts, val) => { const s = S.select(name, opts, val || '', { class: 'inp pm-select', 'aria-label': t('pm.f.' + name) }); s.addEventListener('change', () => changed({ [name]: s.value })); return s; };
    const parts = [];
    if (has('period')) {
      parts.push(seg('period', [['year', t('pm.p.year')], ['quarter', t('pm.p.quarter')], ['month', t('pm.p.month')], ['custom', t('pm.p.custom')]], v.period,
        (k) => { if (k === 'custom') { const r = st.range(); changed({ period: k, from: v.from || r.from, to: v.to || r.to }); } else changed({ period: k, from: '', to: '' }); }));
      if (v.period === 'custom') {
        const d = (name) => { const i = S.input(name, { type: 'date', value: v[name] || '', 'aria-label': t('pm.f.' + name), class: 'inp pm-date' }); i.addEventListener('change', () => { if (i.value) changed({ [name]: i.value }); }); return i; };
        parts.push(h('span', { class: 'pm-dates' }, d('from'), '—', d('to')));
      }
    }
    if (has('building')) parts.push(sel('building', [['', t('pm.f.allBuildings')]].concat((cfg.buildings || []).map((b) => [b.id, b.name])), v.building));
    if (has('manager')) parts.push(sel('manager', [['', t('pm.f.allManagers')]].concat((cfg.managers || []).map((m) => [m.id, m.name])), v.manager));
    if (has('kind')) parts.push(sel('kind', [['', t('pm.f.allKinds')]].concat(['Residential', 'Penthouse', 'Commercial', 'Parking'].map((k) => [k, t('pm.kind.' + k)])), v.kind));
    if (has('currency')) parts.push(seg('currency', [['TJS', 'TJS'], ['USD', 'USD']], v.currency || 'TJS', (k) => changed({ currency: k })));
    parts.push(h('span', { class: 'pm-spacer' }));
    parts.push(h('button', { type: 'button', class: 'pm-btn ghost', onclick: () => { st.reset(); cfg.onChange(); } }, t('pm.f.reset')));
    if (cfg.onExcel) parts.push(h('button', { type: 'button', class: 'pm-btn ghost', onclick: (e) => S.busy(e.currentTarget, () => cfg.onExcel().catch(S.err)) }, '⬇ Excel'));
    return h('div', { class: 'pm-filters', role: 'toolbar', 'aria-label': t('pm.f.title') }, parts);
  }

  /* ---------- tiles and cards ---------- */
  const tone = (x) => (x === 'plus' ? ' plus' : x === 'minus' ? ' minus' : x === 'accent' ? ' accent' : '');
  // Money with a sign: «+ 1 200 TJS» / «− 300 TJS»; zero — without a sign.
  const signed = (v, cur) => (v > 0 ? '+ ' : v < 0 ? '− ' : '') + S.fmt.money(Math.abs(v), cur);
  function kpi(o) {
    const tag = o.onClick ? 'button' : 'div';
    return h(tag, Object.assign({ class: 'pm-card pm-kpi' + (o.onClick ? ' pm-link' : '') }, o.onClick ? { type: 'button', onclick: o.onClick } : {}),
      h('span', { class: 'pm-label' }, o.label), h('b', { class: 'pm-value num' + tone(o.valueTone) }, o.value),
      o.sub ? h('span', { class: 'pm-sub' + tone(o.tone) }, o.sub) : null,
      o.onClick ? h('span', { class: 'pm-go', 'aria-hidden': 'true' }, '→') : null);
  }
  function hero(o) {
    return h('section', { class: 'pm-card pm-hero' }, h('span', { class: 'pm-label' }, o.label),
      h('b', { class: 'pm-hero-value num' + tone(o.tone) }, o.value), o.note ? h('span', { class: 'pm-sub' }, o.note) : null,
      o.parts && o.parts.length ? h('div', { class: 'pm-hero-parts' }, o.parts.map((p) => h('div', null, h('span', { class: 'pm-label' }, p.label), h('b', { class: 'num' + tone(p.tone) }, p.value)))) : null);
  }
  function card(title, ...kids) { return h('section', { class: 'pm-card' }, title ? h('h3', { class: 'pm-h' }, title) : null, ...kids); }
  function alert(o) {
    return h('section', { class: 'pm-card pm-alert', role: 'status' }, h('span', { class: 'pm-label' }, o.title), h('b', { class: 'pm-value num' }, o.value),
      o.text ? h('span', { class: 'pm-sub' }, o.text) : null,
      o.onClick ? h('button', { type: 'button', class: 'pm-btn link', onclick: o.onClick }, (o.action || t('pm.open')) + ' →') : null);
  }
  function feed(items, cur) {
    if (!items.length) return h('p', { class: 'pm-empty' }, t('pm.feed.none'));
    return h('ul', { class: 'pm-feed' }, items.map((x) => h('li', { class: x.overdue ? 'late' : null },
      h('span', { class: 'pm-feed-date num' }, S.fmt.date(x.date)), h('span', { class: 'pm-feed-t' }, x.title, x.overdue ? h('small', null, ' · ' + t('pm.overdue')) : null),
      h('b', { class: 'num' + tone(x.amount > 0 ? 'plus' : x.amount < 0 ? 'minus' : '') }, signed(x.amount, cur)))));
  }
  function live(asOf) {
    const d = new Date(asOf);
    return h('span', { class: 'pm-live' }, h('i', { 'aria-hidden': 'true' }), t('pm.asOf', { d: d.toLocaleString(S.lang === 'en' ? 'en-GB' : 'ru-RU', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) }));
  }
  function empty(text) { return h('p', { class: 'pm-empty' }, text); }

  /* ---------- charts ---------- */
  // Bars per month + the cumulative line (soft glow, gradient fill) + a dashed goal; values above the bars; a tooltip
  // on hover, focus or tap. o: { months: [{ label, value }], fmt, cumulative, goal, goalLabel, label }
  function months(o) {
    // A phone gets a narrower drawing (bigger letters at the same width); values above the bars only when they fit.
    const narrow = window.innerWidth < 600;
    const W = narrow ? 400 : 760, H = narrow ? 240 : 260, padL = 8, padR = 8, top = 28, bottom = 30;
    const n = o.months.length; const vals = o.months.map((m) => +m.value || 0);
    const cum = []; vals.reduce((s, x, i) => (cum[i] = s + x), 0);
    const maxBar = Math.max(1, ...vals.map(Math.abs));
    const maxLine = Math.max(1, o.cumulative ? cum[n - 1] || 0 : 0, o.goal || 0);
    const step = (W - padL - padR) / Math.max(1, n); const bw = Math.min(44, step * 0.56);
    const x = (i) => padL + step * i + step / 2;
    const yBar = (v) => H - bottom - (Math.max(0, v) / maxBar) * (H - top - bottom) * (o.cumulative ? 0.62 : 0.92);
    const yLine = (v) => H - bottom - (v / maxLine) * (H - top - bottom);
    const id = 'pmg' + (++uid);
    const tip = h('div', { class: 'pm-tip', hidden: true, role: 'presentation' });
    const show = (i, ev) => {
      tip.hidden = false;
      tip.replaceChildren(h('b', null, o.months[i].label), h('span', null, (o.barLabel || '') + ' ' + o.fmt(vals[i])), o.cumulative ? h('span', null, t('pm.total') + ': ' + o.fmt(cum[i])) : null);
      const box = svg.getBoundingClientRect(); const px = (x(i) / W) * box.width;
      tip.style.left = Math.min(Math.max(px, 70), box.width - 70) + 'px';
      if (ev && ev.type === 'focus') tip.style.top = '0px'; else tip.style.top = '0px';
    };
    const hide = () => { tip.hidden = true; };
    // o.line — the values as a line with dots and labels (no bars), on its own scale: for a sum next to a bar chart of counts.
    const lineOnly = !!o.line;
    const yPt = (v) => H - bottom - (Math.max(0, v) / maxBar) * (H - top - bottom) * 0.86;
    const label = (i) => (o.short ? o.short(vals[i]) : o.fmt(vals[i]));
    const bars = o.months.map((m, i) => sv('g', { class: 'pm-bar-g', tabindex: '0', role: 'listitem', 'aria-label': m.label + ': ' + o.fmt(vals[i]) },
      lineOnly ? null : sv('rect', { class: 'pm-bar' + (vals[i] < 0 ? ' minus' : ''), x: x(i) - bw / 2, y: yBar(vals[i]), width: bw, height: Math.max(vals[i] || o.zeroLabel ? 2 : 0, H - bottom - yBar(vals[i])), rx: 5 }),
      // Empty months keep a stub and «0» when asked (the accountant's chart: every month of the period is there, D).
      !lineOnly && (vals[i] || o.zeroLabel) && step >= 30 ? sv('text', { class: 'pm-bar-v' + (vals[i] ? '' : ' zero'), x: x(i), y: yBar(vals[i]) - 6, 'text-anchor': 'middle' }, vals[i] ? label(i) : '0') : null,
      lineOnly ? sv('circle', { class: 'pm-dot', cx: x(i), cy: yPt(vals[i]), r: 4 }) : null,
      lineOnly && step >= 40 ? sv('text', { class: 'pm-bar-v', x: x(i), y: yPt(vals[i]) - 10, 'text-anchor': 'middle' }, vals[i] ? label(i) : '0') : null,
      sv('text', { class: 'pm-axis', x: x(i), y: H - 9, 'text-anchor': 'middle' }, m.short || m.label),
      sv('rect', { class: 'pm-hit', x: padL + step * i, y: 0, width: step, height: H, fill: 'transparent' })));
    bars.forEach((g, i) => { g.addEventListener('mouseenter', (e) => show(i, e)); g.addEventListener('focus', (e) => show(i, e)); g.addEventListener('click', (e) => show(i, e)); g.addEventListener('mouseleave', hide); g.addEventListener('blur', hide); });
    const line = o.cumulative && n ? cum.map((v, i) => (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + yLine(v).toFixed(1)).join(' ') : null;
    const area = line ? line + ' L' + x(n - 1).toFixed(1) + ' ' + (H - bottom) + ' L' + x(0).toFixed(1) + ' ' + (H - bottom) + ' Z' : null;
    const svg = sv('svg', { class: 'pm-chart', viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': o.label + ': ' + o.months.map((m, i) => m.label + ' ' + o.fmt(vals[i])).join('; ') + (o.cumulative ? '; ' + t('pm.total') + ' ' + o.fmt(cum[n - 1] || 0) : '') + (o.goal ? '; ' + (o.goalLabel || t('pm.goal')) + ' ' + o.fmt(o.goal) : '') },
      sv('defs', null,
        sv('linearGradient', { id: id + 'f', x1: 0, y1: 0, x2: 0, y2: 1 }, sv('stop', { offset: '0%', class: 'pm-fill-top' }), sv('stop', { offset: '100%', class: 'pm-fill-bottom' })),
        sv('filter', { id: id + 'b', x: '-10%', y: '-30%', width: '120%', height: '160%' }, sv('feGaussianBlur', { stdDeviation: 4 }))),
      sv('line', { class: 'pm-base', x1: padL, x2: W - padR, y1: H - bottom, y2: H - bottom }),
      lineOnly ? sv('path', { class: 'pm-line', d: vals.map((v, i) => (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + yPt(v).toFixed(1)).join(' ') }) : null,
      sv('g', { role: 'list' }, bars),
      area ? sv('path', { d: area, fill: 'url(#' + id + 'f)', class: 'pm-area' }) : null,
      line ? sv('path', { d: line, class: 'pm-line-glow', filter: 'url(#' + id + 'b)' }) : null,
      line ? sv('path', { d: line, class: 'pm-line' }) : null,
      line ? sv('circle', { class: 'pm-dot', cx: x(n - 1), cy: yLine(cum[n - 1]), r: 4.5 }) : null,
      o.goal ? sv('line', { class: 'pm-goal', x1: padL, x2: W - padR, y1: yLine(o.goal), y2: yLine(o.goal) }) : null,
      o.goal ? sv('text', { class: 'pm-goal-t', x: W - padR, y: yLine(o.goal) - 6, 'text-anchor': 'end' }, (o.goalLabel || t('pm.goal')) + ' · ' + (o.short ? o.short(o.goal) : o.fmt(o.goal))) : null);
    const legend = h('div', { class: 'pm-legend' }, h('span', null, h('i', { class: lineOnly ? 'lg-line' : 'lg-bar' }), o.barLabel || ''),
      o.cumulative ? h('span', null, h('i', { class: 'lg-line' }), t('pm.total')) : null, o.goal ? h('span', null, h('i', { class: 'lg-goal' }), o.goalLabel || t('pm.goal')) : null);
    return h('div', { class: 'pm-chart-wrap' }, tip, svg, legend);
  }

  // Half-circle gauge: 0–100 %, the number in the middle (S.fmt.pct: 99,7% is never «100%»). pct null — «нет данных».
  // hint — a second small line (what the number is based on).
  function gauge(pct, label, note, hint) {
    const R = 80, C = Math.PI * R; const v = pct == null ? 0 : Math.max(0, Math.min(100, pct));
    const arc = 'M 20 100 A 80 80 0 0 1 180 100';
    const svg = sv('svg', { class: 'pm-gauge', viewBox: '0 0 200 112', role: 'img', 'aria-label': label + ': ' + (pct == null ? t('pm.noData') : S.fmt.pct(pct)) },
      sv('path', { d: arc, class: 'pm-gauge-track' }),
      sv('path', { d: arc, class: 'pm-gauge-val', 'stroke-dasharray': C, 'stroke-dashoffset': C * (1 - v / 100) }),
      sv('text', { x: 100, y: 92, 'text-anchor': 'middle', class: 'pm-gauge-t num' }, pct == null ? '—' : S.fmt.pct(pct)));
    return h('section', { class: 'pm-card pm-gauge-card' }, h('span', { class: 'pm-label' }, label), svg, note ? h('span', { class: 'pm-sub' }, note) : null,
      hint ? h('span', { class: 'pm-hint' }, hint) : null);
  }

  // Horizontal bars: rows [{ label, value, display, tone }]; the value on the right; max — the largest value or o.max.
  function hbars(rows, o) {
    o = o || {};
    if (!rows.length) return empty(o.empty || t('pm.noData'));
    const max = Math.max(1, o.max || 0, ...rows.map((r) => Math.abs(+r.value || 0)));
    return h('ul', { class: 'pm-hbars', role: 'img', 'aria-label': (o.label ? o.label + ': ' : '') + rows.map((r) => r.label + ' ' + (r.display != null ? r.display : r.value)).join('; ') },
      rows.map((r) => h('li', null, h('span', { class: 'pm-hb-l' }, r.label),
        h('span', { class: 'pm-hb-track' }, h('i', { class: 'pm-hb-fill' + tone(r.tone), style: { width: Math.max(r.value ? 1.5 : 0, (Math.abs(+r.value || 0) / max) * 100) + '%' } })),
        h('b', { class: 'pm-hb-v num' + tone(r.valueTone) }, r.display != null ? r.display : S.fmt.n(r.value)))));
  }

  // One stacked bar (parts [{ label, value, tone }]) with a legend of values.
  function stack(parts, fmt, label) {
    const total = parts.reduce((s, p) => s + Math.max(0, +p.value || 0), 0);
    if (!total) return empty(t('pm.noData'));
    return h('div', { class: 'pm-stack-wrap' },
      h('div', { class: 'pm-stack', role: 'img', 'aria-label': label + ': ' + parts.map((p) => p.label + ' ' + fmt(p.value)).join('; ') },
        parts.map((p) => h('i', { class: 'pm-stack-p' + tone(p.tone), style: { width: (Math.max(0, p.value) / total) * 100 + '%' } }))),
      h('ul', { class: 'pm-stack-legend' }, parts.map((p) => h('li', null, h('i', { class: 'pm-stack-dot' + tone(p.tone) }), h('span', null, p.label), h('b', { class: 'num' }, fmt(p.value))))));
  }

  S.ui = { filterState, filters, kpi, hero, card, alert, feed, live, empty, signed, chart: { months, gauge, hbars, stack } };
})();
