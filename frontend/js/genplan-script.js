// The site plan with its territory (PROMPT_GENPLAN_PODYEZD, PR А): the kinds of zones, the distance from the playground to the
// cars (the same as the server's SiteMath.Distances — tests/Sitora.Tests/Catalog/genplan-golden.json), the SVG of the plan, the
// legend for the site, and the CRM editor «Генплан» (Owner, ObjectAdmin: draw, sign, delete zones; the server checks again
// and writes AuditLog). Plain coordinates of the site in metres, x to the right, y down the plan (north is −y).
(function () {
  const S = window.S;
  const t = (k, p) => (S.t ? S.t(k, p) : k);

  const KINDS = ['road', 'driveway', 'sidewalk', 'entrance', 'path', 'lawn', 'playground', 'football_field', 'parking_ramp', 'parking_surface', 'construction', 'fence'];
  const CARS = ['road', 'driveway', 'parking_ramp', 'parking_surface'];
  // the drawing order: the ground first, the fence over everything
  const ORDER = ['lawn', 'road', 'driveway', 'parking_surface', 'construction', 'path', 'sidewalk', 'football_field', 'playground', 'parking_ramp', 'entrance', 'fence'];
  // may leave the site (the road is the city's, the driveway joins it); may touch a house (the entrance; the fence is a line)
  const OUTSIDE_OK = { road: 1, driveway: 1 }, HOUSE_OK = { road: 1, entrance: 1, fence: 1 };

  // ---------- geometry (as PlanGeometry.cs) ----------
  const P = (p) => ({ x: +p[0], y: +p[1] });
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  function contains(ring, p) {
    let inside = false;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const a = ring[i], b = ring[j];
      if ((a.y > p.y) !== (b.y > p.y) && p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x) inside = !inside;
    }
    return inside;
  }
  function pointSeg(p, a, b) {
    const dx = b.x - a.x, dy = b.y - a.y, l2 = dx * dx + dy * dy;
    const k = l2 < 1e-12 ? 0 : Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / l2));
    return dist(p, { x: a.x + dx * k, y: a.y + dy * k });
  }
  const cross = (o, a, b) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
  const onSeg = (p, a, b) => Math.min(a.x, b.x) - 1e-9 <= p.x && p.x <= Math.max(a.x, b.x) + 1e-9 && Math.min(a.y, b.y) - 1e-9 <= p.y && p.y <= Math.max(a.y, b.y) + 1e-9;
  function segsIntersect(a, b, c, d) {
    const d1 = cross(c, d, a), d2 = cross(c, d, b), d3 = cross(a, b, c), d4 = cross(a, b, d);
    if (((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) && ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0))) return true;
    return (Math.abs(d1) < 1e-12 && onSeg(a, c, d)) || (Math.abs(d2) < 1e-12 && onSeg(b, c, d)) || (Math.abs(d3) < 1e-12 && onSeg(c, a, b)) || (Math.abs(d4) < 1e-12 && onSeg(d, a, b));
  }
  const proper = (a, b, c, d) => { const d1 = cross(c, d, a), d2 = cross(c, d, b), d3 = cross(a, b, c), d4 = cross(a, b, d); return ((d1 > 1e-9 && d2 < -1e-9) || (d1 < -1e-9 && d2 > 1e-9)) && ((d3 > 1e-9 && d4 < -1e-9) || (d3 < -1e-9 && d4 > 1e-9)); };
  const ringDist = (ring, p) => Math.min(...ring.map((a, i) => pointSeg(p, a, ring[(i + 1) % ring.length])));
  // the least distance between two outlines; 0 — they cross or one is inside the other
  function polyDist(a, b) {
    if (contains(a, b[0]) || contains(b, a[0])) return 0;
    let best = Infinity;
    for (let i = 0; i < a.length; i++) {
      const a1 = a[i], a2 = a[(i + 1) % a.length];
      for (let j = 0; j < b.length; j++) {
        const b1 = b[j], b2 = b[(j + 1) % b.length];
        if (segsIntersect(a1, a2, b1, b2)) return 0;
        best = Math.min(best, pointSeg(a1, b1, b2), pointSeg(a2, b1, b2), pointSeg(b1, a1, a2), pointSeg(b2, a1, a2));
      }
    }
    return best;
  }
  const inside = (outer, inner, tol) => inner.every((p) => contains(outer, p) || ringDist(outer, p) <= tol)
    && !inner.some((p, i) => outer.some((o, j) => proper(p, inner[(i + 1) % inner.length], o, outer[(j + 1) % outer.length])));
  function overlaps(a, b) {
    const deep = (ring, p) => contains(ring, p) && ringDist(ring, p) > 0.05;
    if (a.some((p) => deep(b, p)) || b.some((p) => deep(a, p))) return true;
    for (let i = 0; i < a.length; i++) for (let j = 0; j < b.length; j++) if (proper(a[i], a[(i + 1) % a.length], b[j], b[(j + 1) % b.length])) return true;
    const c = { x: a.reduce((s, p) => s + p.x, 0) / a.length, y: a.reduce((s, p) => s + p.y, 0) / a.length };
    return deep(b, c);
  }
  const ringOf = (z) => (z.polygon || []).map(P);
  const round2 = (v) => Math.round(v * 100) / 100;

  // From the playgrounds to the roads (toRoad) and to any zone of cars (toCars), m; no playground or no such zone — null.
  function distances(plan) {
    const zones = (plan && plan.zones) || [];
    const play = zones.filter((z) => z.kind === 'playground' && (z.polygon || []).length >= 3).map(ringOf);
    const min = (which) => {
      const others = zones.filter((z) => which(z) && (z.polygon || []).length >= 3).map(ringOf);
      if (!play.length || !others.length) return null;
      return round2(Math.min(...play.flatMap((p) => others.map((o) => polyDist(p, o)))));
    };
    return { toRoad: min((z) => z.kind === 'road'), toCars: min((z) => CARS.includes(z.kind)) };
  }
  // The rules of the server (SiteMath.Violations): [{ code: 'outside' | 'building', zone }].
  function violations(plan, houses) {
    const out = [];
    if (!plan || !plan.boundary || plan.boundary.length < 3) return out;
    const boundary = plan.boundary.map(P);
    (plan.zones || []).forEach((z, i) => {
      if ((z.polygon || []).length < 3) return;
      const ring = ringOf(z);
      if (!OUTSIDE_OK[z.kind] && !inside(boundary, ring, 0.05)) out.push({ code: 'outside', zone: i });
      if (!HOUSE_OK[z.kind] && houses.some((h) => overlaps(h.ring, ring))) out.push({ code: 'building', zone: i });
    });
    return out;
  }
  // The houses on the site: the outline of the first floor where the block stands (as rich-site.js and the server).
  function housesOf(buildings) {
    if (!S.geom) return [];
    return (buildings || []).filter((b) => b.footprint && b.footprint.length >= 3 && b.sitePosition)
      .map((b) => ({ code: b.blockCode || '', ring: S.geom.place(S.geom.expand(b.footprint), b.sitePosition) }));
  }
  // «Сдвинуть»: the playground moved (not turned) inside the site to the place the farthest from the cars, not into a house,
  // the pitch or another zone of the yard (the lawn and the paths may stay under it); null — no better place.
  function movePlayground(plan, houses) {
    const zones = plan.zones || [], i = zones.findIndex((z) => z.kind === 'playground');
    if (i < 0 || !plan.boundary || plan.boundary.length < 3) return null;
    const ring = ringOf(zones[i]), cars = zones.filter((z) => CARS.includes(z.kind)).map(ringOf);
    if (!cars.length) return null;
    const boundary = plan.boundary.map(P), blockers = zones.filter((z, k) => k !== i && !/^(lawn|path|fence|road|driveway)$/.test(z.kind)).map(ringOf);
    const xs = boundary.map((p) => p.x), ys = boundary.map((p) => p.y), bx = ring.map((p) => p.x), by = ring.map((p) => p.y);
    const score = (r) => Math.min(...cars.map((c) => polyDist(r, c)));
    let best = { r: ring, s: score(ring) };
    for (let x = Math.min(...xs); x <= Math.max(...xs); x += 1) for (let y = Math.min(...ys); y <= Math.max(...ys); y += 1) {
      const dx = x - Math.min(...bx), dy = y - Math.min(...by), r = ring.map((p) => ({ x: p.x + dx, y: p.y + dy }));
      if (!inside(boundary, r, 0.05) || houses.some((h) => polyDist(h.ring, r) < 3) || blockers.some((b) => overlaps(b, r))) continue;
      const s = score(r);
      if (s > best.s + 0.01) best = { r, s };
    }
    return best.r === ring ? null : best.r.map((p) => [round2(p.x), round2(p.y)]);
  }

  // ---------- the SVG ----------
  const NS = 'http://www.w3.org/2000/svg';
  const el = (tag, attrs, kids) => { const e = document.createElementNS(NS, tag); Object.entries(attrs || {}).forEach(([k, v]) => v != null && e.setAttribute(k, v)); (kids || []).forEach((c) => c && e.appendChild(c)); return e; };
  const pts = (ring) => ring.map((p) => p.x.toFixed(2) + ',' + p.y.toFixed(2)).join(' ');
  const nameOf = (z) => { const l = (S.lang || 'ru'); return (l === 'tg' && z.nameTg) || (l === 'en' && z.nameEn) || z.nameRu || z.nameTg || z.nameEn || ''; };
  const centroid = (ring) => ({ x: ring.reduce((s, p) => s + p.x, 0) / ring.length, y: ring.reduce((s, p) => s + p.y, 0) / ring.length });
  // The plan: the site, its zones, the houses; opts.selected — the zone index to outline; opts.draft — points being drawn.
  function svg(plan, houses, opts) {
    opts = opts || {};
    const all = [].concat((plan && plan.boundary || []).map(P), ...((plan && plan.zones) || []).map(ringOf), ...houses.map((h) => h.ring));
    const xs = all.map((p) => p.x), ys = all.map((p) => p.y), pad = 6;
    const x0 = (xs.length ? Math.min(...xs) : 0) - pad, y0 = (ys.length ? Math.min(...ys) : 0) - pad, w = (xs.length ? Math.max(...xs) : 100) - x0 + pad, hgt = (ys.length ? Math.max(...ys) : 60) - y0 + pad;
    const root = el('svg', { class: 'gp-svg', viewBox: `${x0} ${y0} ${w} ${hgt}`, role: 'img', 'aria-label': t('gp.aria') });
    if (plan && plan.boundary && plan.boundary.length >= 3) root.appendChild(el('polygon', { class: 'gp-site', points: pts(plan.boundary.map(P)) }));
    const zones = ((plan && plan.zones) || []).map((z, i) => ({ z, i })).sort((a, b) => ORDER.indexOf(a.z.kind) - ORDER.indexOf(b.z.kind));
    for (const { z, i } of zones) {
      const ring = ringOf(z); if (ring.length < 3) continue;
      const g = el('polygon', { class: 'gp-z gp-z-' + z.kind + (opts.selected === i ? ' is-on' : ''), points: pts(ring), 'data-zone': i });
      g.appendChild(el('title', {}, [document.createTextNode(t('gp.kind.' + z.kind) + (nameOf(z) ? ' — ' + nameOf(z) : ''))]));
      root.appendChild(g);
    }
    houses.forEach((hs) => {
      root.appendChild(el('polygon', { class: 'gp-house', points: pts(hs.ring) }));
      if (hs.code) { const c = centroid(hs.ring); const tx = el('text', { class: 'gp-label gp-label-house', x: c.x, y: c.y }); tx.textContent = hs.code; root.appendChild(tx); }
    });
    // the street names along their roads
    for (const { z } of zones) {
      if (z.kind !== 'road' || !nameOf(z)) continue;
      const ring = ringOf(z), c = centroid(ring), bx = ring.map((p) => p.x), by = ring.map((p) => p.y), vert = Math.max(...by) - Math.min(...by) > Math.max(...bx) - Math.min(...bx);
      const tx = el('text', { class: 'gp-label gp-label-road', x: c.x, y: c.y, transform: vert ? `rotate(-90 ${c.x} ${c.y})` : null }); tx.textContent = nameOf(z); root.appendChild(tx);
    }
    // north (−y) and the scale bar of 20 m
    const nx = x0 + w - 8, ny = y0 + 10;
    root.appendChild(el('g', { class: 'gp-north', 'aria-hidden': 'true' }, [el('path', { d: `M${nx} ${ny - 6} L${nx + 3} ${ny + 3} L${nx} ${ny + 1.5} L${nx - 3} ${ny + 3} Z` }), (() => { const s = el('text', { class: 'gp-label', x: nx, y: ny - 8 }); s.textContent = t('gp.north'); return s; })()]));
    const sx = x0 + 6, sy = y0 + hgt - 6;
    root.appendChild(el('g', { class: 'gp-scale', 'aria-hidden': 'true' }, [el('path', { d: `M${sx} ${sy} h20 M${sx} ${sy - 1.2} v2.4 M${sx + 20} ${sy - 1.2} v2.4` }), (() => { const s = el('text', { class: 'gp-label', x: sx + 10, y: sy - 2 }); s.textContent = '20 ' + t('gp.m'); return s; })()]));
    if (opts.draft && opts.draft.length) root.appendChild(el('polyline', { class: 'gp-draft', points: pts(opts.draft) }));
    return root;
  }
  // The legend of the kinds present (the site's genplan section): [{ kind, label }].
  function legend(plan) {
    const zones = (plan && plan.zones) || [];
    return KINDS.filter((k) => zones.some((z) => z.kind === k)).map((k) => {
      const road = k === 'road' ? zones.find((z) => z.kind === 'road' && z.main && nameOf(z)) : null;
      return { kind: k, label: t('gp.kind.' + k) + (road ? ' — ' + nameOf(road) : '') };
    });
  }
  function legendEl(plan) {
    const h = S.h;
    return h('ul', { class: 'gp-legend' }, legend(plan).map((x) => h('li', { 'data-kind': x.kind }, h('span', { class: 'gp-swatch gp-z-' + x.kind, 'aria-hidden': 'true' }), x.label)));
  }

  // ---------- the CRM editor «Генплан» ----------
  const canEdit = () => !!(S.api && S.api.user && (S.api.user.roles || []).some((r) => r === 'Owner' || r === 'ObjectAdmin'));
  async function editor(body) {
    const h = S.h;
    const [plan0, bs] = await Promise.all([S.api.sitePlan().catch(() => null), S.api.buildings().catch(() => [])]);
    const houses = housesOf(bs);
    const plan = plan0 && plan0.boundary ? JSON.parse(JSON.stringify(plan0)) : { boundary: [], zones: [] };
    plan.zones = plan.zones || [];
    const st = { sel: -1, draw: null, kind: 'playground', dirty: false };
    const ro = S.api.isReadOnly && S.api.isReadOnly();
    const canvas = h('div', { class: 'gp-canvas card' });
    const side = h('div', { class: 'gp-side' });
    const warn = h('div', { class: 'gp-warn', role: 'status', 'aria-live': 'polite' });
    const hint = h('p', { class: 'muted gp-hint' });
    body.replaceChildren(h('div', { class: 'gp-editor' }, canvas, side));
    if (!plan.boundary.length) { canvas.replaceChildren(S.empty(t('gp.noSite'), 'pin')); return; }

    const toSite = (svgEl, ev) => { const p = svgEl.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY; const q = p.matrixTransform(svgEl.getScreenCTM().inverse()); return { x: Math.round(q.x * 2) / 2, y: Math.round(q.y * 2) / 2 }; };
    function draw() {
      const s = svg(plan, houses, { selected: st.sel, draft: st.draw });
      s.addEventListener('click', (ev) => {
        if (st.draw) { st.draw.push(toSite(s, ev)); draw(); return; }
        const z = ev.target.closest && ev.target.closest('[data-zone]'); st.sel = z ? +z.getAttribute('data-zone') : -1; draw();
      });
      canvas.replaceChildren(s, hint);
      hint.textContent = st.draw ? t('gp.drawHint', { n: st.draw.length }) : t('gp.pickHint');
      panel(); check();
    }
    function check() {
      const v = violations(plan, houses), d = distances(plan), min = plan.playgroundMinDistanceM;
      const lines = v.map((x) => t(x.code === 'outside' ? 'gp.err.outside' : 'gp.err.building', { n: x.zone + 1, k: t('gp.kind.' + plan.zones[x.zone].kind) }));
      const near = min != null && d.toCars != null && d.toCars < min;
      warn.replaceChildren(...lines.map((l) => h('p', { class: 'gp-bad' }, l)),
        d.toCars != null ? h('p', { class: near ? 'gp-bad' : 'muted' }, t('gp.dist', { n: S.fmt.dec(d.toCars, 1) }) + (min != null ? ' · ' + t('gp.min', { n: min }) : '')) : null,
        near && !ro ? h('button', { class: 'btn soft sm', type: 'button', onclick: () => {
          const r = movePlayground(plan, houses);
          if (!r) { S.toast(t('gp.noPlace'), 'warn'); return; }
          plan.zones.find((z) => z.kind === 'playground').polygon = r; st.dirty = true; draw();
        } }, t('gp.move')) : null);
    }
    function panel() {
      const z = plan.zones[st.sel];
      const kindSel = h('select', { class: 'inp', 'aria-label': t('gp.kind'), onchange: (e) => { st.kind = e.target.value; } }, KINDS.map((k) => h('option', { value: k, selected: k === st.kind ? '' : null }, t('gp.kind.' + k))));
      const drawBtns = st.draw
        ? [h('button', { class: 'btn sm', type: 'button', disabled: st.draw.length < 3 ? '' : null, onclick: () => { plan.zones.push({ kind: st.kind, polygon: st.draw.map((p) => [p.x, p.y]) }); st.sel = plan.zones.length - 1; st.draw = null; st.dirty = true; draw(); } }, t('gp.finish')),
          h('button', { class: 'btn ghost sm', type: 'button', onclick: () => { st.draw = null; draw(); } }, t('common.cancel'))]
        : [h('button', { class: 'btn soft sm', type: 'button', disabled: ro ? '' : null, onclick: () => { st.draw = []; st.sel = -1; draw(); } }, t('gp.draw'))];
      const fields = [];
      if (z) {
        const set = (k, v) => { z[k] = v; st.dirty = true; };
        fields.push(h('h3', null, (st.sel + 1) + '. ' + t('gp.kind.' + z.kind)));
        if (z.kind === 'road') {
          for (const l of ['Ru', 'Tg', 'En']) fields.push(h('label', { class: 'gp-field' }, h('span', null, t('gp.street') + ' (' + l.toLowerCase() + ')'), h('input', { class: 'inp', value: z['name' + l] || '', maxlength: 120, disabled: ro ? '' : null, oninput: (e) => set('name' + l, e.target.value.trim() || null) })));
          fields.push(h('label', { class: 'gp-check' }, h('input', { type: 'checkbox', checked: z.main ? '' : null, disabled: ro ? '' : null, onchange: (e) => set('main', e.target.checked) }), t('gp.main')));
        }
        if (z.kind === 'construction') fields.push(h('label', { class: 'gp-field' }, h('span', null, t('gp.until')), h('input', { class: 'inp', type: 'date', value: z.until || '', disabled: ro ? '' : null, onchange: (e) => set('until', e.target.value || null) })));
        if (!ro) fields.push(h('button', { class: 'btn ghost sm gp-del', type: 'button', onclick: () => { plan.zones.splice(st.sel, 1); st.sel = -1; st.dirty = true; draw(); } }, t('gp.delete')));
      }
      const minInput = h('input', { class: 'inp', type: 'number', min: 0, max: 500, step: 0.5, value: plan.playgroundMinDistanceM ?? '', disabled: ro ? '' : null, placeholder: t('gp.minEmpty'),
        onchange: (e) => { const v = e.target.value === '' ? null : +e.target.value; if (v === (plan.playgroundMinDistanceM ?? null)) return; plan.playgroundMinDistanceM = v; st.dirty = true; check(); } });
      const save = h('button', { class: 'btn', type: 'button', disabled: ro ? '' : null, onclick: async () => {
        save.disabled = true;
        try {
          const r = await S.api.saveSitePlan({ boundary: plan.boundary, zones: plan.zones, playgroundMinDistanceM: plan.playgroundMinDistanceM ?? null });
          if (r) Object.assign(plan, r); st.dirty = false; S.toast(t('gp.saved'), 'ok');
        } catch (e) { S.err(e); } finally { save.disabled = false; }
      } }, t('common.save'));
      side.replaceChildren(
        h('div', { class: 'card gp-tools' }, h('label', { class: 'gp-field' }, h('span', null, t('gp.kind')), kindSel), h('div', { class: 'gp-row' }, ...drawBtns)),
        h('div', { class: 'card gp-zone' }, ...(fields.length ? fields : [h('p', { class: 'muted' }, t('gp.noZone'))])),
        h('div', { class: 'card gp-play' }, h('label', { class: 'gp-field' }, h('span', null, t('gp.minLabel')), minInput), warn),
        h('div', { class: 'gp-row' }, save));
    }
    draw();
  }

  S.genplan = { KINDS, CARS, distances, violations, housesOf, movePlayground, svg, legend, legendEl, editor, canEdit, polyDist };
})();
