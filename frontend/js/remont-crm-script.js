/* CRM «Ремонт» и «О компании» (KLASS_REMONT_RAQAM PR В).
   «Ремонт» — заказы на ремонт после согласования варианта покупателя: этапы (замер → закупка → черновые → чистовые → приёмка),
   срок, рабочие дома, фото с датой по этапам, лист закупки → «Материалы». «Принят» ставит только подпись покупателя (акт РҚ-).
   «О компании» — только владелец: описание (ru/tg/en), год основания, объекты, галочки цифр; превью того, что увидит сайт.
   Без анимаций (CRM), цвета — токены. */
(function () {
  'use strict';
  const S = window.S, h = S.h, t = (k, p) => S.t(k, p);
  const STAGES = ['Measure', 'Purchase', 'Rough', 'Finishing', 'Acceptance'];
  const today = () => new Date(Date.now() + 5 * 3600e3).toISOString().slice(0, 10);

  async function img(url, alt) {
    const el = h('img', { alt, loading: 'lazy', width: 160, height: 120 });
    S.api.photoUrl(url).then((u) => { el.src = u; }, () => el.remove());
    return el;
  }

  function orderModal(id, done) {
    const body = h('div', { class: 'stack' }, S.skeleton(5, 30));
    const md = S.modal({ title: t('rro.orderTitle'), body, wide: true });
    const reload = async () => {
      let o;
      try { o = await S.api.renovationOrder(id); } catch (e) { body.replaceChildren(h('div', { class: 'form-err' }, e.message)); return; }
      const closed = o.stage === 'Done' || o.stage === 'Cancelled';
      const head = h('p', { class: 'muted' }, [o.unit + (o.apartmentCode ? ' (' + o.apartmentCode + ')' : ''), o.customerName, o.variantName, S.fmt.money(o.total, o.currency)].filter(Boolean).join(' · '));
      // stage: buttons, the current one pressed; «Принят» / «Отменён» — only a chip
      const stages = closed ? h('p', null, S.chip(o.stage === 'Done' ? 'good' : 'muted', t('rro.stage.' + o.stage)))
        : h('div', { class: 'pill-group', role: 'group', 'aria-label': t('rro.stageLabel') }, STAGES.map((st) => h('button', {
          class: 'pill' + (o.stage === st ? ' on' : ''), type: 'button', 'aria-pressed': String(o.stage === st),
          onclick: (e) => S.busy(e.currentTarget, async () => { try { await S.api.renovationOrderStage(o.id, st); S.toast(t('rro.stageSaved'), 'ok'); reload(); if (done) done(); } catch (er) { S.err(er); } })
        }, t('rro.stage.' + st))));
      // due date and workers
      const due = S.input('dueDate', { type: 'date', value: o.dueDate || '', disabled: closed });
      const workersBox = h('div', { class: 'stack', style: { gap: '4px' } });
      const picked = new Set(o.workers.map((w) => w.id));
      if (!closed) {
        S.api.renovationOrderWorkers(o.id).then((ws) => {
          if (!ws.length) { workersBox.append(h('p', { class: 'muted' }, t('rro.noWorkers'))); return; }
          ws.forEach((w) => workersBox.append(h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: picked.has(w.id), onchange: (e) => { if (e.target.checked) picked.add(w.id); else picked.delete(w.id); } }), w.fullName + (w.specialty ? ' — ' + w.specialty : ''))));
        }).catch(() => {});
      } else workersBox.append(h('p', null, o.workers.map((w) => w.fullName).join(', ') || '—'));
      const saveMeta = closed ? null : h('button', { class: 'btn soft', type: 'button', onclick: (e) => S.busy(e.currentTarget, async () => {
        try { await S.api.updateRenovationOrder(o.id, { dueDate: due.value || null, workerIds: [...picked] }); S.toast(t('common.saved'), 'ok'); reload(); } catch (er) { S.err(er); }
      }) }, t('common.save'));
      // photos by stage
      const photos = h('div', { class: 'rr-photos' });
      for (const p of o.photos) {
        const alt = t('rro.photoOf', { stage: t('rro.stage.' + p.stage), date: S.fmt.date(p.takenOn) });
        photos.append(h('figure', null, await img(p.url, alt), h('figcaption', null, t('rro.stage.' + p.stage) + ' · ' + S.fmt.date(p.takenOn) + (p.caption ? ' · ' + p.caption : ''),
          closed ? null : h('button', { class: 'btn ghost sm', type: 'button', 'aria-label': t('rro.photoDelete') + ': ' + alt, onclick: async () => {
            if (!(await S.confirm(t('rro.photoDeleteConfirm'), t('rro.photoDelete'), true))) return;
            try { await S.api.deleteRenovationPhoto(o.id, p.id); reload(); } catch (er) { S.err(er); }
          } }, '✕'))));
      }
      const pStage = S.select('stage', STAGES.map((st) => [st, t('rro.stage.' + st)]), STAGES.includes(o.stage) ? o.stage : 'Measure');
      const pDate = S.input('takenOn', { type: 'date', value: today(), max: today() });
      const pCap = S.input('caption', { maxlength: 200, placeholder: t('rro.captionPh') });
      const pFile = S.input('file', { type: 'file', accept: 'image/png,image/jpeg,image/webp' });
      const upload = closed ? null : h('div', { class: 'rr-upload' }, S.field(t('rro.photoStage'), pStage), S.field(t('rro.photoDate'), pDate), S.field(t('rro.caption'), pCap), S.field(t('rro.photoFile'), pFile, t('rro.photoHint')),
        h('button', { class: 'btn', type: 'button', onclick: (e) => S.busy(e.currentTarget, async () => {
          const f = pFile.files && pFile.files[0];
          if (!f) { S.toast(t('rro.photoFile'), 'bad'); return; }
          try { await S.api.uploadRenovationPhoto(o.id, f, pStage.value, pDate.value, pCap.value.trim()); S.toast(t('rro.photoAdded'), 'ok'); reload(); } catch (er) { S.err(er); }
        }) }, t('rro.photoAdd')));
      // lines of the approved estimate and the purchase list
      const lines = S.tbl([{ label: t('rr.rooms'), render: (l) => (S.renovation && S.renovation.roomName ? S.renovation.roomName(l.room) : t('rr.room.' + String(l.room).replace(/\d+$/, ''))) },
        { label: t('rr.categories'), render: (l) => t('rr.cat.' + l.category) }, { label: t('rr.editMaterial'), render: (l) => l.material },
        { label: t('rr.quantity'), r: true, num: true, render: (l) => (l.unit === 'M2' ? S.fmt.area(l.quantity) : S.fmt.n(l.quantity) + ' ' + t('rr.piece')) },
        { label: t('rr.total'), r: true, num: true, render: (l) => (l.sum == null ? t('rr.onRequest') : S.fmt.money(l.sum, l.currency)) }], o.lines, { empty: '—' });
      const purchase = h('button', { class: 'btn ghost', type: 'button', onclick: () => purchaseModal(o) }, t('rro.purchase'));
      body.replaceChildren(head, h('h3', null, t('rro.stageLabel')), stages,
        h('div', { class: 'rr-grid2' }, S.field(t('rro.dueDate'), due), h('div', null, h('div', { class: 'label' }, t('rro.workers')), workersBox)),
        saveMeta ? h('div', { class: 'row' }, saveMeta) : null,
        h('h3', null, t('rro.photos')), o.photos.length ? photos : h('p', { class: 'muted' }, t('rro.noPhotos')), upload,
        h('h3', null, t('rro.lines')), lines, h('div', { class: 'row' }, purchase));
    };
    reload();
    return md;
  }

  async function purchaseModal(o) {
    const body = h('div', { class: 'stack' }, S.skeleton(4, 30));
    S.modal({ title: t('rro.purchase'), body });
    const draw = (p) => {
      const added = p.lines.some((l) => l.addedToMaterials);
      body.replaceChildren(h('p', { class: 'muted' }, p.unit + ' · ' + t('rro.purchaseHint')),
        S.tbl([{ label: t('rr.editMaterial'), render: (l) => l.material }, { label: t('rr.categories'), render: (l) => t('rr.cat.' + l.category) },
          { label: t('rr.quantity'), r: true, num: true, render: (l) => (l.unit === 'M2' ? S.fmt.area(l.quantity) : S.fmt.n(l.quantity) + ' ' + t('rr.piece')) },
          { label: t('rr.total'), r: true, num: true, render: (l) => (l.sum == null ? t('rr.onRequest') : S.fmt.money(l.sum, l.currency)) }], p.lines, { empty: '—' }),
        h('p', null, h('b', null, t('rr.total') + ': ' + (p.totals.map((x) => S.fmt.money(x.sum, x.currency)).join(' + ') || '—'))),
        added ? h('p', null, S.chip('good', t('rro.inMaterials')))
          : (o.stage === 'Done' || o.stage === 'Cancelled') ? null
            : h('button', { class: 'btn', type: 'button', onclick: (e) => S.busy(e.currentTarget, async () => { try { draw(await S.api.renovationToMaterials(o.id)); S.toast(t('rro.inMaterials'), 'ok'); } catch (er) { S.err(er); } }) }, t('rro.toMaterials')));
    };
    try { draw(await S.api.renovationPurchaseList(o.id)); } catch (e) { body.replaceChildren(h('div', { class: 'form-err' }, e.message)); }
  }

  async function repairs(body) {
    let active = true;
    const pane = h('div', { class: 'stack' });
    const seg = h('div', { class: 'seg', role: 'tablist' }, [[true, 'rro.active'], [false, 'rro.all']].map(([k, key]) =>
      h('button', { class: active === k ? 'on' : '', role: 'tab', 'aria-selected': String(active === k), onclick: (e) => { active = k; S.$$('button', seg).forEach((x) => { x.classList.remove('on'); x.setAttribute('aria-selected', 'false'); }); e.currentTarget.classList.add('on'); e.currentTarget.setAttribute('aria-selected', 'true'); load(); } }, t(key))));
    async function load() {
      pane.replaceChildren(S.skeleton(4, 38));
      try {
        const list = await S.api.renovationOrders(active);
        pane.replaceChildren(S.tbl([
          { label: t('rro.apartment'), render: (o) => h('span', null, h('b', null, o.unit), o.apartmentCode ? h('span', { class: 'muted' }, ' ' + o.apartmentCode) : null) },
          { label: t('rro.buyer'), render: (o) => o.customerName },
          { label: t('rro.stageLabel'), render: (o) => S.chip(o.stage === 'Done' ? 'good' : o.stage === 'Cancelled' ? 'muted' : o.stage === 'Acceptance' ? 'warn' : 'info', t('rro.stage.' + o.stage)) },
          { label: t('rro.dueDate'), render: (o) => (o.dueDate ? S.fmt.date(o.dueDate) : '—') },
          { label: t('rr.total'), r: true, num: true, render: (o) => S.fmt.money(o.total, o.currency) },
          { label: t('rro.photos'), r: true, num: true, render: (o) => String(o.photos.length) },
          { label: '', r: true, render: (o) => h('button', { class: 'btn ghost sm', type: 'button', onclick: () => orderModal(o.id, load) }, t('rro.open')) }
        ], list, { empty: t('rro.none') }));
      } catch (e) { pane.replaceChildren(h('div', { class: 'form-err' }, e.message)); }
    }
    body.replaceChildren(h('div', { class: 'toolbar' }, seg), pane);
    load();
  }

  async function company(body) {
    body.replaceChildren(S.skeleton(5, 40));
    let data;
    try { data = await S.api.companyAdmin(); } catch (e) { body.replaceChildren(h('div', { class: 'form-err' }, e.message)); return; }
    const p = data.profile;
    const ta = (name, v) => h('textarea', { class: 'inp', name, rows: 5, maxlength: 4000, id: 'f-' + name }, v || '');
    const aboutRu = ta('aboutRu', p.aboutRu), aboutTg = ta('aboutTg', p.aboutTg), aboutEn = ta('aboutEn', p.aboutEn);
    const year = S.input('foundedYear', { type: 'number', inputmode: 'numeric', min: '1900', max: String(new Date().getFullYear()), value: p.foundedYear || '' });
    const flag = (name, v) => { const i = h('input', { type: 'checkbox', name, checked: !!v }); return [i, h('label', { class: 'check' }, i, t('co.show.' + name))]; };
    const [fB, lB] = flag('showCompletedBuildings', p.showCompletedBuildings), [fA, lA] = flag('showCompletedApartments', p.showCompletedApartments),
      [fU, lU] = flag('showUnderConstruction', p.showUnderConstruction), [fP, lP] = flag('showPlatformBuildings', p.showPlatformBuildings);
    const save = h('button', { class: 'btn', type: 'button', onclick: (e) => S.busy(e.currentTarget, async () => {
      try {
        await S.api.saveCompanyProfile({ aboutRu: aboutRu.value, aboutTg: aboutTg.value, aboutEn: aboutEn.value, foundedYear: year.value === '' ? null : +year.value,
          showCompletedBuildings: fB.checked, showCompletedApartments: fA.checked, showUnderConstruction: fU.checked, showPlatformBuildings: fP.checked });
        S.toast(t('common.saved'), 'ok'); company(body);
      } catch (er) { S.err(er); }
    }) }, t('common.save'));
    const projects = S.tbl([
      { label: t('co.project'), render: (x) => h('b', null, x.nameRu) },
      { label: t('co.status'), render: (x) => S.chip(x.status === 'Completed' ? 'good' : 'info', t('co.status.' + x.status)) },
      { label: t('co.year'), r: true, num: true, render: (x) => (x.year ? String(x.year) : '—') },
      { label: t('co.apartments'), r: true, num: true, render: (x) => (x.apartmentsCount != null ? S.fmt.n(x.apartmentsCount) : '—') },
      { label: t('co.photo'), render: (x) => (x.photoUrl ? S.chip('good', '✓') : '—') },
      { label: '', r: true, render: (x) => h('span', { class: 'row', style: { justifyContent: 'flex-end', gap: '6px', flexWrap: 'nowrap' } },
        h('button', { class: 'btn ghost sm', type: 'button', onclick: () => projectForm(x) }, t('common.edit')),
        h('button', { class: 'btn ghost sm', type: 'button', onclick: async () => { if (!(await S.confirm(t('co.deleteConfirm', { name: x.nameRu }), t('common.delete'), true))) return; try { await S.api.deleteCompanyProject(x.id); company(body); } catch (er) { S.err(er); } } }, t('common.delete'))) }
    ], data.projects, { empty: t('co.noProjects') });
    const pv = data.preview, st = pv.stats;
    const preview = h('div', { class: 'card stack' }, h('h3', null, t('co.preview')),
      st ? h('p', null, [st.completedBuildings != null ? t('co.stat.buildings', { n: st.completedBuildings }) : null, st.completedApartments != null ? t('co.stat.apartments', { n: S.fmt.n(st.completedApartments) }) : null,
        st.underConstruction != null ? t('co.stat.building', { n: st.underConstruction }) : null].filter(Boolean).join(' · ')) : h('p', { class: 'muted' }, t('co.noStats')),
      h('p', { class: 'muted' }, t('co.previewHint')),
      h('a', { class: 'nr-link', href: '/company', target: '_blank', rel: 'noopener' }, t('co.openSite')));
    function projectForm(x) {
      const n = S.input('nameRu', { value: x ? x.nameRu : '', maxlength: 150, required: true });
      const nTg = S.input('nameTg', { value: x ? x.nameTg || '' : '', maxlength: 150 }), nEn = S.input('nameEn', { value: x ? x.nameEn || '' : '', maxlength: 150 });
      const addr = S.input('address', { value: x ? x.address || '' : '', maxlength: 300 });
      const y = S.input('year', { type: 'number', inputmode: 'numeric', min: '1900', value: x && x.year ? x.year : '' });
      const cnt = S.input('apartmentsCount', { type: 'number', inputmode: 'numeric', min: '0', value: x && x.apartmentsCount != null ? x.apartmentsCount : '' });
      const stSel = S.select('status', [['Completed', t('co.status.Completed')], ['UnderConstruction', t('co.status.UnderConstruction')]], x ? x.status : 'Completed');
      const order = S.input('sortOrder', { type: 'number', inputmode: 'numeric', value: x ? x.sortOrder : data.projects.length });
      const file = S.input('photo', { type: 'file', accept: 'image/png,image/jpeg,image/webp' });
      const err = h('div', { class: 'form-err', hidden: true });
      const md = S.modal({ title: x ? t('co.editProject') : t('co.addProject'), body: h('div', { class: 'stack' },
        S.field(t('co.nameRu'), n), S.field(t('co.nameTg'), nTg), S.field(t('co.nameEn'), nEn), S.field(t('co.address'), addr),
        h('div', { class: 'rr-grid2' }, S.field(t('co.status'), stSel), S.field(t('co.year'), y)), h('div', { class: 'rr-grid2' }, S.field(t('co.apartments'), cnt), S.field(t('co.order'), order)),
        S.field(t('co.photo'), file, t('co.photoHint')), err,
        h('button', { class: 'btn', type: 'button', onclick: (e) => S.busy(e.currentTarget, async () => {
          err.hidden = true;
          try {
            const r = await S.api.saveCompanyProject(x && x.id, { nameRu: n.value.trim(), nameTg: nTg.value.trim() || null, nameEn: nEn.value.trim() || null, address: addr.value.trim() || null,
              year: y.value === '' ? null : +y.value, apartmentsCount: cnt.value === '' ? null : +cnt.value, status: stSel.value, sortOrder: +order.value || 0 });
            const id = x ? x.id : (r.projects.find((q) => q.nameRu === n.value.trim() && !data.projects.some((o) => o.id === q.id)) || {}).id;
            if (file.files && file.files[0] && id) await S.api.uploadCompanyPhoto(id, file.files[0]);
            md.close(); S.toast(t('common.saved'), 'ok'); company(body);
          } catch (er) { err.textContent = er.message; err.hidden = false; }
        }) }, t('common.save'))) });
    }
    body.replaceChildren(
      h('div', { class: 'card stack' }, h('h3', null, t('co.about')), S.field(t('co.aboutRu'), aboutRu), S.field(t('co.aboutTg'), aboutTg), S.field(t('co.aboutEn'), aboutEn),
        S.field(t('co.founded'), year), h('fieldset', { class: 'stack', style: { gap: '6px' } }, h('legend', null, t('co.showLegend')), lB, lA, lU, lP), h('div', { class: 'row' }, save)),
      h('div', { class: 'card stack' }, h('div', { class: 'toolbar' }, h('h3', null, t('co.projects')), h('span', { class: 'spacer' }), h('button', { class: 'btn', type: 'button', onclick: () => projectForm(null) }, t('co.addProject'))), projects),
      preview);
  }

  S.renovationCrm = {
    canSeeCompany: () => S.api.isOwner(),
    views: { repairs, company },
    orderModal
  };
})();
