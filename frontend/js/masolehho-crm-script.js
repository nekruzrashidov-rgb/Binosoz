/* CRM «Материалы» (масолеҳ): building materials per apartment — photo, name, quantity, price, sum.
   Owner, building admin and accountant: the whole building by floors with totals and a filter by apartment.
   Content: one apartment at a time (adds and edits). The server checks the rights again. */
(function () {
  const S = (window.S = window.S || {});
  const h = (...a) => S.h(...a);
  const t = (...a) => S.t(...a);
  const UNITS = ['Piece', 'SquareMeter', 'CubicMeter', 'Kilogram'];
  const roles = () => (S.api && S.api.user && S.api.user.roles) || [];
  const is = (...r) => !S.isDemo() && roles().some((x) => r.includes(x));
  const canReport = () => is('Owner', 'ObjectAdmin', 'Accountant');
  const canEdit = () => is('Content', 'Owner', 'ObjectAdmin') && !S.api.isReadOnly();
  const canSee = () => canReport() || is('Content');

  const unit = (u) => t('mat.unit.' + u);
  const qty = (m) => S.fmt.dec(m.quantity, 3) + ' ' + unit(m.unit);
  const money = (v, cur) => (cur === 'USD' ? '$' + S.fmt.dec(v, 2) : S.fmt.dec(v, 2) + ' TJS');
  // Currencies are never added together: «1 200 TJS + $50».
  const cost = (c) => (c.length ? c.map((x) => money(x.amount, x.currency)).join(' + ') : '—');
  const costOf = (rows) => {
    const by = {}; rows.forEach((m) => { by[m.currency] = (by[m.currency] || 0) + m.amount; });
    return Object.keys(by).sort().map((currency) => ({ currency, amount: by[currency] }));
  };
  const photo = (m) => (m.photoUrl ? h('a', { href: S.fileSrc(m.photoUrl), target: '_blank', rel: 'noopener', class: 'mat-photo' }, h('img', { src: S.fileSrc(m.photoUrl), alt: m.name, loading: 'lazy' })) : null);
  const withTotal = (table, label, span, sum, tail) => {
    S.$('table', table).appendChild(h('tfoot', null, h('tr', { class: 'mat-total' }, h('th', { scope: 'row', colspan: span }, label), h('td', { class: 'r num' }, sum), tail ? h('td') : null)));
    return table;
  };

  function pane(bid) {
    const el = h('div', { class: 'stack' }, S.skeleton(4, 48));
    let floors = [], apts = [], floorId = '', aptId = '';
    const report = canReport(), edit = canEdit();
    const holder = h('div', { class: 'stack' });
    const floorName = (f) => (f.commercial ? t('floor.commercialN', { n: f.number }) : S.floorName(f));
    const aptsOf = (fid) => apts.filter((a) => !fid || a.floorId === fid).sort((a, b) => a.floor - b.floor || a.number - b.number);
    // Selects «floor → apartment». all — with «Все» (the report); without it the first apartment is taken.
    function picker(all, fid, aid, onChange) {
      const fs = S.select('floor', (all ? [['', t('mat.allFloors')]] : []).concat(floors.map((f) => [f.id, floorName(f)])), fid || (all ? '' : floors[0].id));
      const as = S.select('apartment', []);
      const fill = (keep) => {
        as.replaceChildren(...(all ? [['', t('filter.all')]] : []).concat(aptsOf(fs.value).map((a) => [a.id, S.unitName(a)])).map(([v, l]) => h('option', { value: v }, l)));
        if (keep) as.value = keep;
      };
      fill(aid);
      fs.addEventListener('change', () => { fill(); onChange && onChange(fs.value, as.value); });
      as.addEventListener('change', () => onChange && onChange(fs.value, as.value));
      return { fs, as };
    }

    (async () => {
      try { floors = await S.api.floors(bid); apts = await S.api.allApartments(floors); } catch (e) { el.replaceChildren(S.errorCard(e)); return; }
      floors = floors.filter((f) => apts.some((a) => a.floorId === f.id));
      if (!floors.length) { el.replaceChildren(S.empty(t('mat.noApts'), 'home')); return; }
      const p = picker(report, '', '', (f, a) => { floorId = f; aptId = a; draw(); });
      floorId = p.fs.value; aptId = p.as.value;
      el.replaceChildren(h('div', { class: 'toolbar' }, S.field(t('cat.floor'), p.fs), S.field(t('deal.apt'), p.as), h('span', { class: 'spacer' }),
        edit ? h('button', { class: 'btn', type: 'button', style: { alignSelf: 'flex-end' }, onclick: () => form(null) }, t('mat.add')) : null), holder);
      draw();
    })();

    let seq = 0;
    async function draw() {
      const my = ++seq;
      holder.replaceChildren(S.skeleton(4, 48));
      try {
        let body;
        if (!report) {
          const list = await S.api.apartmentMaterials(aptId);
          body = list.length ? [aptTable(list)] : null;
        } else {
          const r = floorId ? await S.api.floorMaterials(floorId, aptId) : await S.api.buildingMaterials(bid, aptId);
          const fl = r.floors || (r.apartments.length ? [r] : []);
          if (!fl.length) body = null;
          else if (aptId) body = fl.map((f) => aptTable(f.apartments[0].materials));
          else body = [totals(r, floorId ? t('mat.totalFloor') : t('mat.totalBuilding'))].concat(fl.map((f) => floorBlock(f, !!floorId)));
        }
        if (my === seq) holder.replaceChildren(...(body || [S.empty(t('mat.none'), 'hammer')]));
      } catch (e) { if (my === seq) holder.replaceChildren(S.errorCard(e)); }
    }

    function totals(r, title) {
      return h('div', { class: 'card' }, h('h3', null, title),
        withTotal(S.tbl([{ label: t('mat.name'), render: (m) => h('b', null, m.name) }, { label: t('mat.qty'), r: true, num: true, render: qty },
          { label: t('mat.sum'), r: true, num: true, render: (m) => money(m.amount, m.currency) }], r.totals), title, 2, cost(r.cost)));
    }

    function floorBlock(f, open) {
      const info = floors.find((x) => x.id === f.floorId);
      return h('details', { class: 'card mat-floor', open },
        h('summary', null, h('b', null, info ? floorName(info) : t('floor.n', { n: f.number })), h('span', { class: 'num' }, cost(f.cost))),
        // What went into this floor, then each apartment.
        open ? null : h('p', { class: 'muted' }, f.totals.map((m) => m.name + ' — ' + qty(m)).join(' · ')),
        h('div', { class: 'stack' }, f.apartments.map((a) => h('details', { class: 'mat-apt' },
          h('summary', null, h('span', null, S.unitName(a)), h('span', { class: 'num' }, cost(a.cost))), aptTable(a.materials)))));
    }

    function aptTable(list) {
      const cols = [{ label: t('mat.photo'), render: photo }, { label: t('mat.name'), render: (m) => h('b', null, m.name) }, { label: t('mat.qty'), r: true, num: true, render: qty },
        { label: t('mat.price'), r: true, num: true, render: (m) => money(m.pricePerUnit, m.currency) }, { label: t('mat.sum'), r: true, num: true, render: (m) => money(m.amount, m.currency) }];
      if (edit) cols.push({ label: '', r: true, render: (m) => h('span', { class: 'row', style: { justifyContent: 'flex-end', gap: '6px', flexWrap: 'nowrap' } },
        // Акт приёма материалов по записи (PDF с номером и QR).
        h('button', { class: 'btn soft sm', type: 'button', onclick: (e) => S.busy(e.currentTarget, async () => { try { const d = await S.api.materialsAct(m.id); S.toast(t('odoc.created', { n: d.contractNumber, v: d.version || 1 }), 'ok'); await S.api.openSigned(d.id, d.fileName); } catch (er) { S.modal({ title: t('doc.type.MaterialsAct'), body: S.docs.problem(er, null) }); } }) }, t('odoc.mat.act')),
        h('button', { class: 'btn ghost sm', type: 'button', onclick: () => form(m) }, t('common.edit')),
        h('button', { class: 'btn ghost sm', type: 'button', onclick: () => remove(m) }, t('common.delete'))) });
      return withTotal(S.tbl(cols, list), t('mat.totalApt'), 4, cost(costOf(list)), edit);
    }

    async function remove(m) {
      if (!(await S.confirm(t('mat.deleteConfirm', { name: m.name }), t('common.delete'), true))) return;
      try { await S.api.deleteMaterial(m.apartmentId, m.id); S.toast(t('mat.deleted'), 'ok'); draw(); } catch (e) { S.err(e); }
    }

    function form(m) {
      const p = m ? null : picker(false, floorId, aptId);
      const name = S.input('name', { value: m ? m.name : '', maxlength: 200, required: true, placeholder: t('mat.namePh') });
      const un = S.select('unit', UNITS.map((u) => [u, unit(u)]), m ? m.unit : 'Piece');
      const q = S.input('quantity', { type: 'number', inputmode: 'decimal', min: '0.001', step: '0.001', value: m ? m.quantity : '' });
      const price = S.input('pricePerUnit', { type: 'number', inputmode: 'decimal', min: '0', step: '0.01', value: m ? m.pricePerUnit : '' });
      const cur = S.select('currency', [['TJS', 'TJS'], ['USD', 'USD']], m ? m.currency : 'TJS');
      const supplier = S.input('supplier', { value: m && m.supplier ? m.supplier : '', maxlength: 200, autocomplete: 'organization' });
      const file = h('input', { type: 'file', id: 'mat-photo', accept: 'image/png,image/jpeg' });
      const btn = h('button', { class: 'btn', type: 'submit', form: 'matform' }, t('common.save'));
      const f = h('form', { class: 'stack', id: 'matform', novalidate: true },
        p ? h('div', { class: 'grid g2' }, S.field(t('cat.floor'), p.fs), S.field(t('deal.apt'), p.as)) : null,
        S.field(t('mat.name'), name),
        h('div', { class: 'grid g2' }, S.field(t('mat.qty'), q), S.field(t('mat.unit'), un)),
        h('div', { class: 'grid g2' }, S.field(t('mat.price'), price), S.field(t('mat.currency'), cur)),
        S.field(t('odoc.mat.supplier'), supplier),
        S.field(t('mat.photo'), file, t(m && m.photoUrl ? 'mat.photoReplace' : 'con.photoHint')));
      const md = S.modal({ title: t(m ? 'mat.edit' : 'mat.new'), body: f, actions: [h('button', { class: 'btn ghost', type: 'button', onclick: () => md.close() }, t('common.cancel')), btn] });
      // Saved, but the photo did not upload: the next «Сохранить» continues with the same material, not a duplicate.
      let saved = m;
      f.addEventListener('submit', async (e) => {
        e.preventDefault(); S.showErrors(f, null);
        const problem = !name.value.trim() ? 'mat.nameRequired' : !(+q.value > 0) ? 'mat.qtyRequired' : price.value === '' || +price.value < 0 ? 'mat.priceRequired' : null;
        if (problem) { S.showErrors(f, { message: t(problem) }); return; }
        await S.busy(btn, async () => {
          try {
            const body = { name: name.value.trim(), unit: un.value, quantity: +q.value, pricePerUnit: +price.value, currency: cur.value, supplier: supplier.value.trim() || null };
            saved = await S.api.saveMaterial(saved ? saved.apartmentId : p.as.value, saved && saved.id, body);
            if (p) { p.fs.disabled = true; p.as.disabled = true; }
            if (file.files[0]) await S.api.uploadMaterialPhoto(saved.apartmentId, saved.id, file.files[0]);
            S.toast(t('common.saved'), 'ok'); md.close();
          } catch (er) { S.showErrors(f, er); if (!saved) return; }
          draw();
        });
      });
    }

    return el;
  }

  // tab: what the «Стройка» section shows — 'stages' or 'materials' (kept while the page is open).
  S.materials = { canSee, pane, tab: 'stages', unit };
})();
