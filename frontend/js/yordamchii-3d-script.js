/* «3D-помощник» нового дома (CRM: контент, владелец, админ объекта). Материалы (фото фасада, поэтажный план, описание)
   читает Claude на сервере; здесь — предложение в редактируемой таблице с пометками «проверьте вручную», 3D-превью на том же
   движке, что каталог (S.House3D), и «Сохранить» только после явного подтверждения человеком. Цена за м² — только от человека.
   Фасад и экстерьер не генерируются: превью — параметрический блок по этажности и квартирам. */
(function () {
  const S = (window.S = window.S || {});
  const h = (...a) => S.h(...a);
  const t = (...a) => S.t(...a);
  const MAX_FILES = 5, MAX_DESC = 2000, DEPTH = 6;
  const ROLES = ['Content', 'Owner', 'ObjectAdmin'];

  // Who sees the helper: the server checks the same roles again.
  const allowed = () => !!(S.api && S.api.user && !S.isDemo() && (S.api.user.roles || []).some((r) => ROLES.includes(r)));

  // Three.js r128 (cdnjs, allowed by the CSP) and the catalog's 3D engine — only when the preview is asked for.
  let loading = null;
  function load3d() {
    if (S.House3D) return Promise.resolve();
    if (loading) return loading;
    const add = (src) => new Promise((ok, fail) => { const el = document.createElement('script'); el.src = src; el.onload = ok; el.onerror = fail; document.head.appendChild(el); });
    loading = (window.THREE ? Promise.resolve() : add('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js'))
      .then(() => add('/js/modeli-3d-bino-script.js'))
      .catch((e) => { loading = null; throw e; });
    return loading;
  }

  // The same estimate as the server (Building3dMapper.RectFootprint): a rectangle whose band of apartments (depth D, corridor
  // inside) has the floor's total area. Only for the preview of a building without its own outline.
  function rectFootprint(total, depth) {
    let d = depth, w = 2 * d + 2, l = (total + 4 * d * d) / (2 * d) - w;
    if (l < w) { if (total <= 4 * d * d * 1.05) d = Math.round(0.45 * Math.sqrt(total) * 100) / 100; w = l = (total + 4 * d * d) / (4 * d); }
    l = Math.round(l * 100) / 100; w = Math.round(w * 100) / 100;
    return { ring: [[0, 0], [l, 0], [l, w], [0, w]], depth: d };
  }

  // A field of the proposal: the value, and «проверьте вручную» with the reason when the model was not sure.
  function reviewMark(p) {
    return p && p.needsReview ? h('div', { class: 'a3d-review', role: 'note' }, S.chip('warn', t('a3d.check')), p.note ? h('span', { class: 'muted' }, ' ' + p.note) : null) : null;
  }
  const num = (v) => (v === '' || v == null || isNaN(+v) ? null : +v);

  // building: { id, name, footprint? }; done() — after a successful save.
  function open(building, done) {
    if (!allowed()) return;
    let house = null;
    const body = h('div', { class: 'stack a3d' });
    const md = S.modal({ title: t('a3d.title') + ' · ' + (building.name || ''), body, wide: true, onClose: () => { if (house) { try { house.destroy(); } catch (e) { /* already gone */ } house = null; } } });
    upload();

    /* ---------- step 1: materials ---------- */
    function upload() {
      const files = h('input', { type: 'file', class: 'inp', multiple: true, accept: 'image/jpeg,image/png,image/gif,image/webp,application/pdf', 'aria-label': t('a3d.files') });
      const desc = h('textarea', { class: 'inp', rows: 4, maxlength: MAX_DESC, placeholder: t('a3d.descPh'), 'aria-label': t('a3d.desc') });
      const err = h('div', { class: 'form-err', role: 'alert' });
      const go = h('button', { class: 'btn', type: 'button', onclick: () => S.busy(go, async () => {
        err.textContent = '';
        const list = Array.from(files.files || []);
        if (!list.length && !desc.value.trim()) { err.textContent = t('a3d.needInput'); return; }
        if (list.length > MAX_FILES) { err.textContent = t('a3d.tooMany', { n: MAX_FILES }); return; }
        try { review(await S.api.assistant3dAnalyze(building.id, list, desc.value.trim())); } catch (e) { err.textContent = e.message; }
      }) }, t('a3d.analyze'));
      body.replaceChildren(
        h('p', { class: 'sub' }, t('a3d.intro')),
        S.field(t('a3d.files'), files, t('a3d.filesHint', { n: MAX_FILES })),
        S.field(t('a3d.desc'), desc),
        h('p', { class: 'hint' }, t('a3d.privacy')),
        err,
        h('div', { class: 'row' }, go, h('button', { class: 'btn ghost', type: 'button', onclick: () => review(null) }, t('a3d.manual'))));
    }

    /* ---------- step 2: check, edit, preview, save ---------- */
    function review(p) {
      p = p || { floorsCount: {}, firstResidentialFloor: { value: 1 }, apartmentsPerFloor: {}, floorHeight: {}, apartments: [], warnings: [], plan: null };
      const floors = S.input('floorsCount', { type: 'number', min: 1, max: 60, value: p.floorsCount.value != null ? p.floorsCount.value : '' });
      const first = S.input('firstResidentialFloor', { type: 'number', min: 1, max: 5, value: p.firstResidentialFloor.value != null ? p.firstResidentialFloor.value : '' });
      const height = S.input('floorHeight', { type: 'number', min: 2.5, max: 4.5, step: 0.05, value: p.floorHeight.value != null ? p.floorHeight.value : '' });
      const price = S.input('pricePerM2', { type: 'number', min: 1, step: 1, value: '' });
      const currency = S.select('currency', [['TJS', 'TJS'], ['USD', 'USD']], 'TJS');
      const rows = (p.apartments || []).map((a) => ({ rooms: a.rooms.value, area: a.area.value, rp: a.rooms, ap: a.area }));
      const tbody = h('tbody');
      const total = h('b', { class: 'num' });
      const drawRows = () => {
        tbody.replaceChildren(...rows.map((r, i) => {
          const rooms = S.input('rooms' + i, { type: 'number', min: 0, max: 6, value: r.rooms != null ? r.rooms : '', 'aria-label': t('a3d.rooms') + ' ' + (i + 1), oninput: (e) => { r.rooms = num(e.target.value); r.rp = null; sum(); } });
          const area = S.input('area' + i, { type: 'number', min: 15, max: 400, step: 0.1, value: r.area != null ? r.area : '', 'aria-label': t('a3d.area') + ' ' + (i + 1), oninput: (e) => { r.area = num(e.target.value); r.ap = null; sum(); } });
          return h('tr', { class: (r.rp && r.rp.needsReview) || (r.ap && r.ap.needsReview) ? 'a3d-flag' : '' },
            h('td', { class: 'num' }, i + 1),
            h('td', null, rooms, reviewMark(r.rp)),
            h('td', null, area, reviewMark(r.ap)),
            h('td', { class: 'r' }, h('button', { class: 'btn ghost sm', type: 'button', onclick: () => { rows.splice(i, 1); drawRows(); } }, t('a3d.remove'))));
        }));
        sum();
      };
      const sum = () => { const s = rows.reduce((x, r) => x + (r.area || 0), 0); total.textContent = rows.length + ' · ' + S.fmt.area(Math.round(s * 10) / 10); };
      const confirm = h('input', { type: 'checkbox', id: 'a3d-confirm' });
      const err = h('div', { class: 'form-err', role: 'alert' });
      const stage = h('div', { class: 'a3d-stage', 'aria-label': t('a3d.preview') });
      const stageNote = h('p', { class: 'hint' });

      const read = () => ({
        floorsCount: num(floors.value), firstResidentialFloor: num(first.value), floorHeight: num(height.value),
        pricePerM2: num(price.value), currency: currency.value,
        apartments: rows.map((r, slot) => ({ slot, rooms: r.rooms, area: r.area })),
      });
      // Everything a person must fill before saving; the model never fills the price.
      const missing = (d) => {
        const m = [];
        if (!d.floorsCount) m.push(t('a3d.floors'));
        if (!d.firstResidentialFloor) m.push(t('a3d.first'));
        if (!d.pricePerM2) m.push(t('a3d.price'));
        if (!d.apartments.length) m.push(t('a3d.apartments'));
        if (d.apartments.some((a) => a.rooms == null || a.area == null)) m.push(t('a3d.aptFields'));
        return m;
      };

      async function preview() {
        const d = read();
        if (!d.floorsCount || !d.apartments.length || d.apartments.some((a) => a.rooms == null || !a.area)) { stageNote.textContent = t('a3d.previewNeed'); return; }
        const own = Array.isArray(building.footprint) && building.footprint.length >= 3;
        const est = own ? null : rectFootprint(d.apartments.reduce((s, a) => s + a.area, 0), DEPTH);
        const ring = own ? building.footprint : est.ring;
        const xs = ring.map((q) => q[0]), ys = ring.map((q) => q[1]);
        const block = { id: 'preview', code: 'P', name: building.name || '', footprint: ring, floors: d.floorsCount, setbacks: est && est.depth !== DEPTH ? [{ fromFloor: 1, planDepth: est.depth }] : [],
          position: { x: -(Math.min(...xs) + Math.max(...xs)) / 2, y: -(Math.min(...ys) + Math.max(...ys)) / 2, rotationDeg: 0 }, elevators: null, amenities: [] };
        const list = [];
        for (let n = d.firstResidentialFloor || 1; n <= d.floorsCount; n++) d.apartments.forEach((a, slot) => list.push({ id: 'p' + n + '-' + slot, block: 'P', floor: n, planSlot: slot, number: list.length + 1, status: 'free', rooms: a.rooms, area: a.area }));
        stageNote.textContent = t('a3d.previewNote') + (own ? '' : ' ' + t('a3d.footprintEstimated'));
        try {
          await load3d();
          if (!house) { stage.replaceChildren(); house = S.House3D.create(stage, { floors: d.floorsCount }); }
          house.setData(list, { site: null, blocks: [block] });
        } catch (e) { S.logError && S.logError(e); stage.replaceChildren(h('div', { class: 'empty' }, t('house.no3d'))); }
      }

      const save = h('button', { class: 'btn', type: 'button', onclick: () => S.busy(save, async () => {
        err.textContent = '';
        const d = read(); const m = missing(d);
        if (m.length) { err.textContent = t('a3d.fill') + ': ' + m.join(', '); return; }
        if (!confirm.checked) { err.textContent = t('a3d.confirmFirst'); return; }
        try {
          const r = await S.api.assistant3dApply(building.id, Object.assign({}, d, { confirmed: true }));
          S.toast(t('a3d.saved', { n: r.apartmentsCreated }), 'ok');
          md.close(); done && done(r);
        } catch (e) { err.textContent = e.message; }
      }) }, t('a3d.save'));

      drawRows();
      body.replaceChildren(
        p.warnings && p.warnings.length ? h('div', { class: 'card a3d-warn', role: 'status' }, h('b', null, t('a3d.warnings')), h('ul', null, p.warnings.map((w) => h('li', null, w)))) : null,
        h('p', { class: 'sub' }, t('a3d.reviewIntro')),
        h('div', { class: 'grid g2' },
          h('div', null, S.field(t('a3d.floors'), floors), reviewMark(p.floorsCount)),
          h('div', null, S.field(t('a3d.first'), first), reviewMark(p.firstResidentialFloor)),
          h('div', null, S.field(t('a3d.height'), height, t('a3d.heightHint')), reviewMark(p.floorHeight)),
          h('div', null, S.field(t('a3d.price'), price, t('a3d.priceHint')), S.field(t('a3d.currency'), currency))),
        h('h3', null, t('a3d.apartments'), ' ', total), reviewMark(p.apartmentsPerFloor),
        h('div', { class: 'tbl-wrap' }, h('table', { class: 'tbl' }, h('thead', null, h('tr', null, h('th', null, '№'), h('th', null, t('a3d.rooms')), h('th', null, t('a3d.area')), h('th'))), tbody)),
        h('div', { class: 'row' }, h('button', { class: 'btn ghost sm', type: 'button', onclick: () => { rows.push({ rooms: null, area: null }); drawRows(); } }, t('a3d.addApt')),
          h('button', { class: 'btn soft sm', type: 'button', onclick: preview }, t('a3d.showPreview'))),
        stage, stageNote,
        p.remainingToday != null ? h('p', { class: 'hint' }, t('a3d.left', { n: p.remainingToday })) : null,
        h('label', { class: 'check', for: 'a3d-confirm' }, confirm, ' ', t('a3d.confirm')),
        h('p', { class: 'hint' }, t('a3d.unpublished')),
        err,
        h('div', { class: 'row' }, save, h('button', { class: 'btn ghost', type: 'button', onclick: upload }, t('a3d.back'))));
      if (p.plan) preview();
    }
  }

  S.assistant3d = { open, allowed };
})();
