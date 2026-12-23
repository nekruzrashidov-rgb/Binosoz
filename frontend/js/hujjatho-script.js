/* Documents the system forms (CRM, cabinet, /verify): «Данные покупателя для документа», «Создать документ» on a deal,
   the organization's document terms, the buyer's own passport data in the cabinet and the public check of a document
   by its QR code. Every figure and name comes from the API; a missing requisite or buyer field stops the document
   (422 requisites_missing / buyer_data_missing) and the window says what to fill. Texts: odoc.* in js/i18n/*.js. */
(function () {
  const S = (window.S = window.S || {});
  const h = (...a) => S.h(...a);
  const t = (...a) => S.t(...a);
  S.views = S.views || {};
  const docs = (S.docs = S.docs || {});

  // Documents where the buyer is a party: the buyer data window opens first.
  const PARTY = ['PaymentCertificate', 'AcceptanceAct', 'Termination', 'Annex'];
  const IDENTITY = ['fullName', 'passportSeries', 'passportNumber', 'passportIssuedBy', 'passportIssuedOn', 'birthDate', 'registrationAddress', 'phone'];
  docs.TYPES = ['Invoice', 'BookingConfirmation', 'DebtNotice', 'PaymentCertificate', 'Annex', 'AcceptanceAct', 'Termination'];
  docs.typeName = (type) => t('doc.type.' + type, null, type);

  const langSelect = (name) => S.select(name || 'lang', [['', t('odoc.lang.default')], ['ru', t('ctr.lang.ru')], ['tg', t('ctr.lang.tg')]], '');

  // The fields of the identity form; values come from the card, all are required.
  function identityFields(v) {
    v = v || {};
    const inp = {
      fullName: S.input('fullName', { value: v.fullName || '', maxlength: 200, autocomplete: 'name', required: true }),
      passportSeries: S.input('passportSeries', { value: v.passportSeries || '', maxlength: 10, required: true, spellcheck: 'false' }),
      passportNumber: S.input('passportNumber', { value: v.passportNumber || '', maxlength: 20, inputmode: 'numeric', required: true, spellcheck: 'false' }),
      passportIssuedBy: S.input('passportIssuedBy', { value: v.passportIssuedBy || '', maxlength: 200, required: true }),
      passportIssuedOn: S.input('passportIssuedOn', { type: 'date', value: v.passportIssuedOn || '', max: S.today(), required: true }),
      birthDate: S.input('birthDate', { type: 'date', value: v.birthDate || '', max: S.today(), required: true }),
      registrationAddress: S.input('registrationAddress', { value: v.registrationAddress || '', maxlength: 300, autocomplete: 'street-address', required: true }),
      phone: S.input('phone', { value: v.phone || '', type: 'tel', maxlength: 20, autocomplete: 'tel', required: true }),
    };
    const box = h('div', { class: 'stack' },
      S.field(t('odoc.id.fullName'), inp.fullName, t('odoc.id.fullNameHint')),
      h('div', { class: 'grid g2' }, S.field(t('odoc.id.passportSeries'), inp.passportSeries), S.field(t('odoc.id.passportNumber'), inp.passportNumber)),
      h('div', { class: 'grid g2' }, S.field(t('odoc.id.passportIssuedBy'), inp.passportIssuedBy), S.field(t('odoc.id.passportIssuedOn'), inp.passportIssuedOn)),
      h('div', { class: 'grid g2' }, S.field(t('odoc.id.birthDate'), inp.birthDate), S.field(t('odoc.id.phone'), inp.phone)),
      S.field(t('odoc.id.registrationAddress'), inp.registrationAddress));
    const value = () => Object.fromEntries(IDENTITY.map((k) => [k, inp[k].value.trim() || null]));
    // Missing fields from the server (422 buyer_data_missing) are marked under their own inputs.
    const mark = (missing) => IDENTITY.forEach((k) => { const f = inp[k].closest('.field'); const e = f && f.querySelector('.ferr'); const bad = (missing || []).includes(k); inp[k].setAttribute('aria-invalid', bad ? 'true' : 'false'); if (e) e.textContent = bad ? t('odoc.id.required') : ''; });
    return { box, value, mark };
  }

  // «Данные покупателя для документа» (staff): prefilled from the card, saved into the card; resolves true when saved.
  docs.buyerModal = (dealId, opts) => new Promise((resolve) => {
    opts = opts || {};
    let done = false;
    const fin = (v) => { if (!done) { done = true; resolve(v); } };
    const holder = h('div', { class: 'stack' }, S.skeleton(4, 40));
    const err = h('div', { class: 'form-err', hidden: true, role: 'alert' });
    const ask = h('input', { type: 'checkbox', id: 'odoc-ask-' + Math.random().toString(36).slice(2, 6) });
    // opts.customerId — данные карточки клиента (новый покупатель при переуступке), без просьбы в кабинет.
    const byCard = !!opts.customerId;
    const load = () => (byCard ? S.api.customerIdentity(opts.customerId) : S.api.buyerIdentity(dealId));
    const store = (b) => (byCard ? S.api.saveCustomerIdentity(opts.customerId, b) : S.api.saveBuyerIdentity(dealId, b));
    const save = h('button', { class: 'btn', type: 'button', disabled: true }, t('odoc.id.save'));
    let form = null;
    const md = S.modal({ title: t('odoc.id.title'), wide: true, onClose: () => fin(false),
      body: h('div', { class: 'stack' }, h('p', { class: 'hint', style: { margin: 0 } }, t('odoc.id.hint')), holder,
        byCard ? null : h('label', { class: 'row', style: { gap: '6px' }, for: ask.id }, ask, t('odoc.id.askBuyer')), err),
      actions: [h('button', { class: 'btn ghost', type: 'button', onclick: () => md.close() }, t('common.cancel')), save] });
    load().then((r) => {
      form = identityFields(r.identity || {});
      holder.replaceChildren(form.box);
      form.mark(opts.missing || r.missing || []);
      save.disabled = false;
    }, (e) => { holder.replaceChildren(h('div', { class: 'form-err' }, e.message)); });
    save.addEventListener('click', (e) => S.busy(e.currentTarget, async () => {
      err.hidden = true;
      try {
        await store(form.value());
        if (!byCard && ask.checked) { try { await S.api.requestBuyerIdentity(dealId); } catch (er) { S.toast(er.message, 'warn'); } }
        S.toast(t('common.saved'), 'ok'); fin(true); md.close();
      } catch (ex) {
        form.mark(ex.data && Array.isArray(ex.data.missing) ? ex.data.missing : []);
        err.textContent = ex.message; err.hidden = false;
      }
    }));
  });

  // What a refused document needs: the organization's requisites or terms (owner — a link to them), or the buyer's data.
  docs.problem = (ex, dealId, retry) => {
    const code = ex && ex.code;
    const box = h('div', { class: 'form-err', role: 'alert' }, h('p', { style: { margin: 0 } }, ex.message));
    if (code === 'requisites_missing' || code === 'document_settings_missing') {
      box.appendChild(S.api.isOwner()
        ? h('p', null, h('button', { class: 'btn ghost sm', type: 'button', onclick: () => { document.querySelectorAll('.overlay').forEach((o) => o.remove()); S.crmGo('contracts'); } }, t('odoc.toSettings')))
        : h('p', null, t(S.api.has && S.api.has('Customer') ? 'odoc.notReady' : 'ctr.gen.askOwner')));
    } else if (code === 'buyer_data_missing' && dealId) {
      box.appendChild(h('p', null, h('button', { class: 'btn ghost sm', type: 'button', onclick: async () => { if (await docs.buyerModal(dealId, { missing: ex.data && ex.data.missing })) retry && retry(); } }, t('odoc.id.fill'))));
    }
    return box;
  };

  // «Создать документ» on a deal (staff): the kind, the language, the act's fields; the buyer data window first when the
  // buyer is a party. deal — { id, bookingId, stage }.
  docs.createModal = (deal, done) => {
    const kinds = docs.TYPES.filter((k) => k !== 'BookingConfirmation' || deal.bookingId);
    const type = S.select('type', kinds.map((k) => [k, docs.typeName(k)]), deal.stage === 'Cancelled' ? 'Termination' : 'DebtNotice');
    const lang = langSelect();
    const act = {
      area: S.input('actualArea', { type: 'number', min: 1, step: '0.01', inputmode: 'decimal', required: true }),
      el: S.input('electricityMeter', { maxlength: 40 }), cold: S.input('coldWaterMeter', { maxlength: 40 }),
      hot: S.input('hotWaterMeter', { maxlength: 40 }), gas: S.input('gasMeter', { maxlength: 40 }),
      keys: S.input('keysCount', { type: 'number', min: 0, max: 50, step: 1, value: '2', inputmode: 'numeric' }),
      remarks: h('textarea', { class: 'inp', name: 'remarks', rows: 3, maxlength: 2000 }),
    };
    if (deal.area) act.area.value = String(deal.area);
    const actBox = h('div', { class: 'stack', hidden: true },
      h('div', { class: 'grid g2' }, S.field(t('odoc.act.area'), act.area, deal.area ? t('odoc.act.areaContract', { a: deal.area }) : null), S.field(t('odoc.act.keys'), act.keys)),
      h('div', { class: 'grid g2' }, S.field(t('odoc.act.electricity'), act.el), S.field(t('odoc.act.gas'), act.gas)),
      h('div', { class: 'grid g2' }, S.field(t('odoc.act.cold'), act.cold), S.field(t('odoc.act.hot'), act.hot)),
      S.field(t('odoc.act.remarks'), act.remarks));
    // Счёт: платёж графика (по умолчанию — ближайший неоплаченный); доп. соглашение: основание.
    const item = S.select('scheduleItemId', [['', t('odoc.inv.next')]], '');
    const itemBox = h('div', { hidden: true }, S.field(t('odoc.inv.item'), item));
    let itemsLoaded = false;
    const loadItems = async () => {
      if (itemsLoaded) return; itemsLoaded = true;
      try {
        const sc = await S.api.schedule(deal.id);
        sc.items.filter((i) => i.amountDue > i.amountPaid).forEach((i, n) => item.appendChild(h('option', { value: i.id },
          (i.kind === 'Down' ? t('odoc.inv.down') : t('odoc.inv.monthly', { n: i.number })) + ' · ' + S.fmt.date(i.dueDate) + ' · ' + S.fmt.money(i.amountDue - i.amountPaid, sc.currency))));
      } catch (e) { /* no schedule yet: the server says so on create */ }
    };
    const reason = h('textarea', { class: 'inp', name: 'reason', rows: 2, maxlength: 500 });
    const reasonBox = h('div', { hidden: true }, S.field(t('odoc.annex.reason'), reason));
    // Расторжение: отказ дольщика или односторонний отказ застройщика из-за неоплаты (просрочка больше N месяцев).
    const nonPay = S.select('terminationBasis', [['refusal', t('odoc.term.refusal')], ['nonPayment', t('odoc.term.nonPayment')]], 'refusal');
    const basisBox = h('div', { hidden: true }, S.field(t('odoc.term.basis'), nonPay));
    const note = h('p', { class: 'hint', style: { margin: 0 } });
    const result = h('div', { 'aria-live': 'polite' });
    const sync = () => {
      actBox.hidden = type.value !== 'AcceptanceAct'; itemBox.hidden = type.value !== 'Invoice'; reasonBox.hidden = type.value !== 'Annex'; basisBox.hidden = type.value !== 'Termination';
      if (type.value === 'Invoice') loadItems();
      note.textContent = t('odoc.about.' + type.value); result.replaceChildren();
    };
    type.addEventListener('change', sync); sync();
    const go = h('button', { class: 'btn', type: 'button' }, t('odoc.create'));
    const run = async () => {
      result.replaceChildren();
      const body = { type: type.value, lang: lang.value || null };
      if (type.value === 'Invoice' && item.value) body.scheduleItemId = item.value;
      if (type.value === 'Annex' && reason.value.trim()) body.reason = reason.value.trim();
      if (type.value === 'Termination') body.nonPayment = nonPay.value === 'nonPayment';
      if (type.value === 'AcceptanceAct') body.acceptance = { actualArea: +act.area.value || 0, electricityMeter: act.el.value.trim() || null, coldWaterMeter: act.cold.value.trim() || null, hotWaterMeter: act.hot.value.trim() || null, gasMeter: act.gas.value.trim() || null, keysCount: +act.keys.value || 0, remarks: act.remarks.value.trim() || null };
      try {
        const r = body.type === 'BookingConfirmation' ? { document: await S.api.bookingConfirmation(deal.bookingId, body.lang) } : await S.api.generateDocument(deal.id, body);
        const d = r.document || {};
        S.toast(t('odoc.created', { n: d.contractNumber || '', v: d.version || 1 }), 'ok');
        if (r.hint) { result.replaceChildren(h('div', { class: 'chip warn', role: 'status' }, r.hint)); }
        else md.close();
        done && done();
        if (d.id) S.api.openSigned(d.id, d.fileName).catch(S.err);
      } catch (ex) { result.replaceChildren(docs.problem(ex, deal.id, run)); }
    };
    go.addEventListener('click', (e) => S.busy(e.currentTarget, async () => {
      if (PARTY.includes(type.value)) {
        // The buyer's data must be checked before every document where the buyer signs.
        if (!(await docs.buyerModal(deal.id))) return;
      }
      await run();
    }));
    const md = S.modal({ title: t('odoc.title'), wide: true, body: h('div', { class: 'stack' },
      h('div', { class: 'grid g2' }, S.field(t('odoc.kind'), type), S.field(t('odoc.lang'), lang)), note, itemBox, reasonBox, basisBox, actBox, result), actions: [go] });
  };

  // The organization's document terms (owner, CRM «Договоры»): the numbers the contract and the documents take.
  docs.settingsCard = () => {
    const card = h('div', { class: 'card stack odoc-terms' }, S.skeleton(3, 40));
    (async () => {
      let r;
      try { r = await S.api.documentSettings(); } catch (e) { card.replaceChildren(h('div', { class: 'form-err' }, e.message)); return; }
      const num = (name, v, o) => S.input(name, Object.assign({ type: 'number', value: v == null ? '' : String(v), inputmode: 'decimal' }, o));
      const inp = {
        terminationRetentionPct: num('terminationRetentionPct', r.terminationRetentionPct, { min: 0, max: 100, step: '0.01', placeholder: '14' }),
        penaltyDailyPct: num('penaltyDailyPct', r.penaltyDailyPct, { min: 0, max: 5, step: '0.001' }),
        penaltyCapPct: num('penaltyCapPct', r.penaltyCapPct, { min: 0, max: 100, step: '0.01' }),
        bookingHours: num('bookingHours', r.bookingHours, { min: 1, max: 720, step: 1, placeholder: '48' }),
        refundMonthsAfterResale: num('refundMonthsAfterResale', r.refundMonthsAfterResale, { min: 1, max: 24, step: 1, placeholder: '2' }),
        unilateralOverdueMonths: num('unilateralOverdueMonths', r.unilateralOverdueMonths, { min: 1, max: 24, step: 1, placeholder: '4' }),
        acceptanceDays: num('acceptanceDays', r.acceptanceDays, { min: 1, max: 365, step: 1 }),
      };
      const lang = S.select('defaultLang', [['ru', t('ctr.lang.ru')], ['tg', t('ctr.lang.tg')]], r.defaultLang || 'ru');
      const btn = h('button', { class: 'btn', type: 'submit' }, t('common.save'));
      const form = h('form', { class: 'stack', novalidate: true },
        h('div', { class: 'grid g3' }, S.field(t('odoc.terms.retention'), inp.terminationRetentionPct, t('odoc.terms.defaultN', { n: '14%' })), S.field(t('odoc.terms.penaltyDaily'), inp.penaltyDailyPct), S.field(t('odoc.terms.penaltyCap'), inp.penaltyCapPct)),
        h('div', { class: 'grid g3' }, S.field(t('odoc.terms.refundMonths'), inp.refundMonthsAfterResale, t('odoc.terms.defaultN', { n: 2 })), S.field(t('odoc.terms.overdueMonths'), inp.unilateralOverdueMonths, t('odoc.terms.defaultN', { n: 4 })), S.field(t('odoc.terms.acceptanceDays'), inp.acceptanceDays)),
        h('div', { class: 'grid g3' }, S.field(t('odoc.terms.bookingHours'), inp.bookingHours, t('odoc.terms.bookingHint')), S.field(t('odoc.terms.lang'), lang)), h('div', null, btn));
      form.addEventListener('submit', async (e) => { e.preventDefault(); S.showErrors(form, null); await S.busy(btn, async () => { try {
        const v = (k, int) => { const x = inp[k].value.trim(); return x === '' ? null : int ? parseInt(x, 10) : +x; };
        await S.api.saveDocumentSettings({ terminationRetentionPct: v('terminationRetentionPct'), penaltyDailyPct: v('penaltyDailyPct'), penaltyCapPct: v('penaltyCapPct'),
          bookingHours: v('bookingHours', true), refundMonthsAfterResale: v('refundMonthsAfterResale', true), unilateralOverdueMonths: v('unilateralOverdueMonths', true),
          acceptanceDays: v('acceptanceDays', true), defaultLang: lang.value || null });
        S.toast(t('common.saved'), 'ok');
      } catch (er) { S.showErrors(form, er); } }); });
      card.replaceChildren(h('h3', null, t('odoc.terms.title')), h('p', { class: 'hint', style: { margin: 0 } }, t('odoc.terms.hint')), form);
    })();
    return card;
  };

  // Cabinet «Настройки → Паспортные данные»: the buyer fills or checks them; staff see the same in the document window.
  docs.myIdentityCard = () => {
    const card = h('div', { class: 'card stack odoc-identity', id: 'passport' }, h('h3', null, t('odoc.my.title')), S.skeleton(3, 40));
    (async () => {
      let r;
      try { r = await S.api.myIdentity(); } catch (e) { card.replaceChildren(h('h3', null, t('odoc.my.title')), h('div', { class: 'form-err' }, e.message)); return; }
      const form = identityFields(r.identity || {});
      form.mark(r.updatedAt ? r.missing : []);
      const err = h('div', { class: 'form-err', hidden: true, role: 'alert' });
      const btn = h('button', { class: 'btn', type: 'submit' }, t('common.save'));
      const f = h('form', { class: 'stack', novalidate: true }, form.box, err, h('div', null, btn));
      f.addEventListener('submit', async (e) => { e.preventDefault(); err.hidden = true; await S.busy(btn, async () => { try {
        const saved = await S.api.saveMyIdentity(form.value()); form.mark(saved.missing); S.toast(t('common.saved'), 'ok');
      } catch (ex) { form.mark(ex.data && Array.isArray(ex.data.missing) ? ex.data.missing : []); err.textContent = ex.message; err.hidden = false; } }); });
      card.replaceChildren(h('h3', null, t('odoc.my.title')), h('p', { class: 'hint', style: { margin: 0 } }, t(r.missing && r.missing.length ? 'odoc.my.fill' : 'odoc.my.ok')), f);
    })();
    return card;
  };

  // «Переуступка» (владелец): новый покупатель — из карточек клиентов, его данные — окно «Данные покупателя»,
  // затем договор уступки; сделка переходит к новому покупателю, история остаётся.
  docs.assignModal = (deal, done) => {
    const search = S.input('search', { type: 'search', placeholder: t('odoc.assign.searchPh'), autocomplete: 'off' });
    const pick = S.select('newCustomerId', [['', t('odoc.assign.pick')]], '');
    const lang = langSelect();
    const result = h('div', { 'aria-live': 'polite' });
    let timer = 0;
    const find = async () => {
      const q = search.value.trim();
      if (q.length < 2) return;
      try {
        const list = (await S.api.customers(q)).filter((c) => String(c.id) !== String(deal.customerId)).slice(0, 30);
        pick.replaceChildren(h('option', { value: '' }, list.length ? t('odoc.assign.pick') : t('odoc.assign.none')), ...list.map((c) => h('option', { value: c.id }, c.fullName + ' · ' + c.phone)));
      } catch (e) { result.replaceChildren(h('div', { class: 'form-err' }, e.message)); }
    };
    search.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(find, 300); });
    const go = h('button', { class: 'btn', type: 'button' }, t('odoc.assign.do'));
    go.addEventListener('click', (e) => S.busy(e.currentTarget, async () => {
      result.replaceChildren();
      if (!pick.value) { result.replaceChildren(h('div', { class: 'form-err', role: 'alert' }, t('odoc.assign.pickFirst'))); return; }
      if (!(await docs.buyerModal(deal.id, { customerId: pick.value }))) return;
      try {
        const d = await S.api.assignDeal(deal.id, pick.value, lang.value || null);
        S.toast(t('odoc.created', { n: d.contractNumber || '', v: d.version || 1 }), 'ok'); md.close(); done && done();
        S.api.openSigned(d.id, d.fileName).catch(S.err);
      } catch (ex) { result.replaceChildren(docs.problem(ex, deal.id)); }
    }));
    const md = S.modal({ title: t('odoc.assign.title'), wide: true, body: h('div', { class: 'stack' },
      h('p', { class: 'hint', style: { margin: 0 } }, t('odoc.assign.hint')),
      h('div', { class: 'grid g2' }, S.field(t('odoc.assign.search'), search), S.field(t('odoc.assign.newBuyer'), pick)), S.field(t('odoc.lang'), lang), result), actions: [go] });
  };

  // Документы дома (CRM «Стройка»): отчёты о стройке, табели, акты материалов — с номером и версией.
  docs.buildingDocs = async (box, buildingId) => {
    box.replaceChildren(S.skeleton(2, 38));
    try {
      const list = await S.api.buildingDocuments(buildingId);
      box.replaceChildren(h('section', { class: 'card stack odoc-building' }, h('h3', null, t('odoc.building.title')),
        S.tbl([{ label: t('doc.name'), render: (d) => h('span', { class: 'row', style: { gap: '8px' } }, h('b', null, docs.typeName(d.type)), d.contractNumber, docs.statusChip(d)) },
          { label: t('doc.date'), render: (d) => S.fmt.date(d.createdAt) },
          { label: '', r: true, render: (d) => h('button', { class: 'btn soft sm', type: 'button', onclick: (e) => S.busy(e.currentTarget, async () => { try { await S.api.openSigned(d.id, d.name); } catch (er) { S.err(er); } }) }, t('doc.open')) }],
        list, { empty: t('odoc.building.none') })));
    } catch (e) { box.replaceChildren(h('div', { class: 'form-err' }, e.message)); }
  };

  // Кабинет: дом введён в эксплуатацию — покупатель выбирает время приёмки (пн–сб, 9:00–18:00 по Душанбе).
  docs.acceptanceCard = (deal, done) => {
    if (!deal.commissionedOn || deal.stage === 'Cancelled') return null;
    const chosen = deal.acceptanceAt ? new Date(deal.acceptanceAt) : null;
    const input = S.input('acceptanceAt', { type: 'datetime-local', step: 1800 });
    const err = h('div', { class: 'form-err', hidden: true, role: 'alert' });
    const btn = h('button', { class: 'btn sm', type: 'button' }, t('odoc.acc.save'));
    btn.addEventListener('click', (e) => S.busy(e.currentTarget, async () => {
      err.hidden = true;
      if (!input.value) { err.textContent = t('odoc.acc.pick'); err.hidden = false; return; }
      try { await S.api.setAcceptanceTime(deal.dealId, input.value + (input.value.length === 16 ? ':00' : '')); S.toast(t('common.saved'), 'ok'); done && done(); }
      catch (ex) { err.textContent = ex.message; err.hidden = false; }
    }));
    return h('section', { class: 'card stack cab-accept' },
      h('h3', null, t('odoc.acc.title')),
      h('p', { class: 'hint', style: { margin: 0 } }, t('odoc.acc.hint', { d: S.fmt.date(deal.commissionedOn) })),
      chosen ? h('p', { class: 'chip Active ok' }, t('odoc.acc.chosen', { d: S.fmt.dt(chosen.toISOString()) })) : null,
      h('div', { class: 'row', style: { gap: '8px', alignItems: 'flex-end' } }, S.field(t('odoc.acc.when'), input), btn), err);
  };

  // «Данные для договора» у дома (руководители): разрешение на строительство (без него договор не создаётся), описание
  // объекта, состояние квартиры при передаче — галочки.
  const HANDOVER = ['entranceDoor', 'windows', 'electricity', 'water', 'heating', 'noPlaster', 'noScreed', 'noInnerDoors', 'noPlumbing', 'plaster', 'screed'];
  docs.contractInfoModal = (building, done) => {
    const ci = building.contractInfo || {};
    const number = S.input('permitNumber', { value: ci.permitNumber || '', maxlength: 64 });
    const date = S.input('permitDate', { type: 'date', value: ci.permitDate || '', max: S.today() });
    const issuer = S.input('permitIssuer', { value: ci.permitIssuer || '', maxlength: 300 });
    const ru = h('textarea', { class: 'inp', name: 'objectDescriptionRu', rows: 3, maxlength: 2000 }, ci.objectDescriptionRu || '');
    const tg = h('textarea', { class: 'inp', name: 'objectDescriptionTg', rows: 3, maxlength: 2000 }, ci.objectDescriptionTg || '');
    const chosen = new Set(ci.handover || []);
    const boxes = HANDOVER.map((k) => { const i = h('input', { type: 'checkbox', name: 'handover', value: k, id: 'ho-' + k, checked: chosen.has(k) }); return h('label', { class: 'row', style: { gap: '6px' }, for: i.id }, i, t('odoc.ho.' + k)); });
    const err = h('div', { class: 'form-err', hidden: true, role: 'alert' });
    const save = h('button', { class: 'btn', type: 'button', onclick: (e) => S.busy(e.currentTarget, async () => {
      err.hidden = true;
      try {
        await S.api.saveContractInfo(building.id, { permitNumber: number.value.trim() || null, permitDate: date.value || null, permitIssuer: issuer.value.trim() || null,
          objectDescriptionRu: ru.value.trim() || null, objectDescriptionTg: tg.value.trim() || null, handover: boxes.map((l) => l.querySelector('input')).filter((i) => i.checked).map((i) => i.value) });
        S.toast(t('common.saved'), 'ok'); md.close(); done && done();
      } catch (ex) { err.textContent = ex.message; err.hidden = false; }
    }) }, t('common.save'));
    const md = S.modal({ title: t('odoc.ci.title'), wide: true, body: h('div', { class: 'stack' },
      h('p', { class: 'hint', style: { margin: 0 } }, t('odoc.ci.hint')),
      h('div', { class: 'grid g3' }, S.field(t('odoc.ci.number'), number), S.field(t('odoc.ci.date'), date), S.field(t('odoc.ci.issuer'), issuer)),
      S.field(t('odoc.ci.descRu'), ru, t('odoc.ci.descHint')), S.field(t('odoc.ci.descTg'), tg),
      h('fieldset', { class: 'stack', style: { border: 0, padding: 0, margin: 0 } }, h('legend', { style: { fontWeight: 600 } }, t('odoc.ci.handover')), h('div', { class: 'grid g2' }, boxes)), err),
      actions: [h('button', { class: 'btn ghost', type: 'button', onclick: () => md.close() }, t('common.cancel')), save] });
  };

  // Status chip of a document in the lists: «действует» or «заменён» / «аннулирован».
  docs.statusChip = (d) => (d.status && d.status !== 'Valid' ? S.chip('warn', t('odoc.status.' + d.status)) : null);

  const aptStatus = (s) => { const v = String(s || '').toLowerCase(); return ['free', 'booked', 'sold', 'onrequest'].includes(v) ? v : 'free'; };
  // The form «Проверить квартиру»: the number as on the door («A-61»; a house without blocks — just «61»). No personal data, no sums.
  function aptCheck() {
    const inp = h('input', { class: 'inp', id: 'verify-unit', name: 'unit', placeholder: t('verify.aptPh'), autocomplete: 'off', spellcheck: 'false', autocapitalize: 'characters', inputmode: 'text', maxlength: 12, required: true });
    const out = h('div', { class: 'verify-result', 'aria-live': 'polite' });
    const btn = h('button', { class: 'btn nr-btn', type: 'submit' }, t('verify.aptCheck'));
    const form = h('form', { class: 'card verify-card stack', novalidate: true }, h('h2', null, t('verify.aptTitle')), h('p', { class: 'muted' }, t('verify.aptHint')),
      S.field(t('verify.aptNumber'), inp), btn);
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const unit = inp.value.trim().replace(/А/g, 'A').replace(/В/g, 'B').replace(/С/g, 'C').replace(/а/g, 'a').replace(/в/g, 'b').replace(/с/g, 'c');
      // the number as on the door (A-61) or the permanent code (RT-A-12-05)
      if (!/^([A-Za-z]{1,3}\s*[-–\s]\s*)?\d{1,5}$/.test(unit) && !/^[A-Za-z]{2,4}(-[A-Za-z0-9]{1,3})?-P?\d{1,2}-\d{2,3}(-\d{1,3})?$/.test(unit)) { out.replaceChildren(h('div', { class: 'card verify-card bad' }, h('p', null, t('verify.aptBad')))); return; }
      await S.busy(btn, async () => {
        try {
          const r = await S.api.checkApartment(unit);
          const st = aptStatus(r.status);
          const row = (k, v) => [h('dt', null, k), h('dd', null, v)];
          out.replaceChildren(h('article', { class: 'card verify-card ' + (st === 'free' ? 'ok' : 'warn') },
            h('h2', null, t('verify.aptLine', { unit: r.unit, status: t('status.' + st) })),
            h('dl', { class: 'verify-list' },
              ...(r.code ? row(t('code.col'), h('span', { class: 'code-cell', translate: 'no' }, r.code)) : []),
              ...row(t('verify.contract'), r.contractValid ? t('verify.contractValid') : t('verify.contractNone')),
              ...(r.contractDate ? row(t('verify.date'), S.fmt.date(r.contractDate)) : []),
              ...row(t('verify.org'), r.organization)),
            h('p', { class: 'hint' }, t(st === 'sold' || st === 'booked' ? 'verify.aptTaken' : 'verify.aptFreeHint'))));
        } catch (er) {
          out.replaceChildren(h('div', { class: 'card verify-card bad' }, h('h2', null, er.status === 404 ? t('verify.aptNotFound') : t('verify.error')), h('p', null, er.status === 404 ? t('verify.aptNotFoundHint') : er.message)));
        }
      });
    });
    return h('div', { class: 'stack' }, form, out);
  }

  /* ---------- /verify/{code}: the public check of a document by its QR ---------- */
  S.views.verify = function (root) {
    const code = decodeURIComponent((location.pathname.split('/verify/')[1] || '').split('/')[0] || '').trim();
    const result = h('div', { class: 'verify-result', 'aria-live': 'polite' }, S.skeleton(3, 40));
    root.appendChild(h('div', { class: 'page-in lux' },
      h('section', { class: 'lux-pagehead' }, h('div', { class: 'wrap' },
        h('nav', { class: 'crumbs', 'aria-label': t('cat.crumbs') }, h('a', { href: '/' }, t('nav.home')), h('span', { 'aria-hidden': 'true' }, '/'), h('span', { 'aria-current': 'page' }, t('verify.title'))),
        h('p', { class: 'nr-kicker' }, t(code ? 'verify.kicker' : 'verify.aptKicker')),
        h('h1', null, t(code ? 'verify.title' : 'verify.aptPage')))),
      h('section', { class: 'verify-section' }, h('div', { class: 'wrap' }, result)),
      S.site && S.site.footer ? S.site.footer() : null));
    // /verify without a code — the check of an apartment by its number (XONAI_MAN PR 1): «Квартира A-61: продана · договор действителен».
    if (!code) { result.replaceChildren(aptCheck()); return; }
    if (!/^[A-Za-z0-9]{8,24}$/.test(code)) { result.replaceChildren(h('div', { class: 'card verify-card bad' }, h('h2', null, t('verify.bad')), h('p', null, t('verify.badHint')))); return; }
    S.api.checkDocument(code).then((r) => {
      const ok = r.status === 'Valid';
      const row = (k, v) => [h('dt', null, k), h('dd', null, v)];
      result.replaceChildren(h('article', { class: 'card verify-card ' + (ok ? 'ok' : 'warn') },
        h('p', { class: 'verify-status' }, S.chip(ok ? 'Active ok' : 'warn', t('odoc.status.' + r.status))),
        h('h2', null, docs.typeName(r.type)),
        h('dl', { class: 'verify-list' },
          ...row(t('verify.number'), (r.number || '—') + (r.version > 1 ? ' · ' + t('doc.version', { n: r.version }) : '')),
          ...row(t('verify.date'), r.date ? S.fmt.date(r.date) : '—'),
          ...row(t('verify.org'), r.organization),
          ...row(t('verify.lang'), r.lang ? t('ctr.lang.' + r.lang) : '—'),
          ...(r.unit ? row(t('verify.apt'), t('verify.aptLine', { unit: r.unit, status: t('status.' + aptStatus(r.apartmentStatus)) })) : []),
          ...(r.apartmentCode ? row(t('code.col'), h('span', { class: 'code-cell', translate: 'no' }, r.apartmentCode)) : [])),
        h('p', { class: 'hint' }, t(ok ? 'verify.okHint' : 'verify.replacedHint'))));
    }, (e) => {
      result.replaceChildren(h('div', { class: 'card verify-card bad' }, h('h2', null, e.status === 404 ? t('verify.notFound') : t('verify.error')), h('p', null, e.status === 404 ? t('verify.notFoundHint') : e.message)));
    });
  };
})();
