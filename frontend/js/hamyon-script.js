/* «Кошелёк» (ҳамён): a demo wallet of the buyer — a generated card behind a separate 4-digit code — and the CRM list
   «Кошельки» (mask and balance only). No real bank, no bank logos; the server checks the code and the rights. */
(function () {
  const S = (window.S = window.S || {});
  const h = (...a) => S.h(...a);
  const t = (...a) => S.t(...a);
  const REVEAL_SECONDS = 15;

  // The same money format as the rest of the site (audit 03.12, item 25).
  const money = (v, cur) => S.fmt.money(v, cur);
  const expiry = (w) => String(w.expiryMonth).padStart(2, '0') + '/' + String(w.expiryYear % 100).padStart(2, '0');
  const groups = (n) => n.replace(/(\d{4})(?=\d)/g, '$1 ');
  const demoNote = () => h('p', { class: 'wal-note', role: 'note' }, 'ℹ️ ' + t('wal.demo'));
  const pinCells = (name, label, o) => S.pinCells(name, label, Object.assign({ length: 4, secret: true }, o || {}));
  const errorText = (er) => {
    const d = er.data || {};
    if (er.code === 'wallet_pin_invalid') return t('wal.wrong', { n: d.attemptsLeft !== undefined ? d.attemptsLeft : '…' });
    if (er.code === 'wallet_pin_locked') return t('wal.locked', { m: Math.max(1, Math.ceil((d.retryAfterSeconds || 900) / 60)) });
    return er.message || t('err.unknown');
  };

  // A dialog that asks for the 4-digit code; run(code) does the work, its error is shown here and the code can be tried again.
  function askPin(title, text, okLabel, run) {
    const pin = pinCells('pin', t('wal.code'), { onComplete: () => form.requestSubmit() });
    const problem = h('div', { class: 'pin-problem', role: 'alert', hidden: true });
    const btn = h('button', { class: 'btn', type: 'submit' }, okLabel);
    let busy = false;
    const form = h('form', { class: 'stack', novalidate: true, onsubmit: (e) => {
      e.preventDefault();
      if (busy) return;
      if (!/^\d{4}$/.test(pin.value())) { pin.focus(); return; }
      busy = true;
      S.busy(btn, async () => {
        try { await run(pin.value()); md.close(); }
        catch (er) { problem.textContent = errorText(er); problem.hidden = false; pin.clear(); pin.focus(); }
        finally { busy = false; }
      });
    } }, text ? h('p', { class: 'muted' }, text) : null, problem, pin.field, btn);
    const md = S.modal({ title, body: form });
  }

  // The card: mask and expiry; after the code — the full number and CVV for a short time.
  function cardView(w) {
    const number = h('div', { class: 'wal-number' }); const cvv = h('b'); const left = h('p', { class: 'muted cab-small', 'aria-live': 'polite' });
    let timer = null;
    const hide = () => {
      clearInterval(timer); timer = null;
      document.removeEventListener('visibilitychange', onHidden); window.removeEventListener('pagehide', hide);
      number.textContent = w.cardMask; cvv.textContent = '•••'; left.textContent = '';
    };
    const onHidden = () => { if (document.hidden) hide(); };
    const reveal = (c) => {
      hide();
      let n = REVEAL_SECONDS;
      const tick = () => { left.textContent = t('wal.hideIn', { n }); };
      number.textContent = groups(c.cardNumber); cvv.textContent = c.cvv; tick();
      document.addEventListener('visibilitychange', onHidden); window.addEventListener('pagehide', hide);
      // Another tab of the cabinet takes the card off the page: the timer ends then too.
      timer = setInterval(() => { n--; if (n <= 0 || !number.isConnected) hide(); else tick(); }, 1000);
    };
    hide();
    const el = h('div', { class: 'stack' },
      h('div', { class: 'wal-card' }, h('span', { class: 'ptrack-ornament', 'aria-hidden': 'true' }),
        h('div', { class: 'wal-top' }, h('span', null, t('wal.cardName')), h('span', { class: 'wal-chip', 'aria-hidden': 'true' })),
        number,
        h('div', { class: 'wal-bottom' }, h('div', null, h('small', null, t('wal.holder')), h('b', null, w.holderName)),
          h('div', null, h('small', null, t('wal.expiry')), h('b', null, expiry(w))), h('div', null, h('small', null, 'CVV'), cvv))),
      left);
    return { el, reveal };
  }

  // Cabinet tab.
  async function tab() {
    const box = h('div', { class: 'stack' });
    const draw = (w) => {
      const card = cardView(w);
      box.replaceChildren(demoNote(), card.el,
        h('div', { class: 'card row between' }, h('div', null, h('small', { class: 'muted' }, t('wal.balance')), h('div', { class: 'wal-balance num' }, money(w.balance, w.currency))),
          w.hasPin ? h('button', { class: 'btn', type: 'button', onclick: () => askPin(t('wal.show'), t('wal.showText', { n: REVEAL_SECONDS }), t('wal.showBtn'), async (code) => card.reveal(await S.api.walletReveal(code))) }, t('wal.show')) : null),
        ...(w.hasPin ? [] : [pinForm(draw)]), history);
    };
    // Audit 03.12, item 24: the wallet's operations — debits for payments and returns, the balance after each.
    const history = h('div', { class: 'card stack wal-history' }, h('h3', null, t('wal.history')), S.skeleton(2, 30));
    S.api.walletOperations().then((ops) => {
      history.replaceChildren(history.firstChild, ops.length ? S.tbl([
        { label: t('wal.opWhen'), render: (o) => S.fmt.dt(o.at) },
        { label: t('wal.opKind'), render: (o) => (o.kind === 'Debit' ? t('wal.opDebit') : t('wal.opReturn')) },
        { label: t('pay.amount'), r: true, num: true, render: (o) => h('b', { class: o.amount < 0 ? 'wal-minus' : 'wal-plus' }, (o.amount < 0 ? '− ' : '+ ') + money(Math.abs(o.amount), o.currency)) },
        { label: t('wal.balance'), r: true, num: true, render: (o) => money(o.balanceAfter, o.currency) }], ops) : h('p', { class: 'muted' }, t('wal.noOps')));
    }).catch((e) => history.replaceChildren(history.firstChild, h('div', { class: 'form-err' }, e.message)));
    draw(await S.api.wallet());
    return box;
  }

  // No code yet: set it (twice).
  function pinForm(done) {
    const a = pinCells('pin', t('wal.newCode')); const b = pinCells('pin2', t('wal.repeat'));
    const btn = h('button', { class: 'btn', type: 'submit' }, t('wal.setBtn'));
    const form = h('form', { class: 'card stack', novalidate: true, onsubmit: (e) => {
      e.preventDefault();
      S.busy(btn, async () => {
        S.showErrors(form, null);
        const fail = (field, text) => S.showErrors(form, { message: text, errors: { [field]: [text] } });
        if (!/^\d{4}$/.test(a.value())) { fail('pin', t('wal.need4')); a.focus(); return; }
        if (a.value() !== b.value()) { fail('pin2', t('pin.mismatch')); b.clear(); b.focus(); return; }
        try { const w = await S.api.walletSetPin(a.value()); S.toast(t('wal.codeSet'), 'ok'); done(w); }
        catch (er) { fail('pin', errorText(er)); }
      });
    } }, h('h3', null, '🔐 ' + t('wal.setTitle')), h('p', { class: 'muted' }, t('wal.setText')), a.field, b.field, btn);
    return form;
  }

  // «Оплатить с кошелька» next to the card payment: only with the test bank on and a deal in somoni. onPaid — refresh the schedule.
  async function payButton(deal, amount, currency, onPaid, openTab) {
    if (currency !== 'TJS') return null;
    let on = false;
    try { on = (await S.api.mockBankStatus()).enabled; } catch (e) { on = false; }
    if (!on) return null;
    return h('button', { class: 'btn ghost', type: 'button', onclick: (e) => S.busy(e.currentTarget, async () => {
      let w;
      try { w = await S.api.wallet(); } catch (er) { S.err(er); return; }
      if (!w.hasPin) { S.toast(t('wal.setFirst'), 'warn'); openTab(); return; }
      askPin(t('wal.pay'), t('wal.payText', { sum: money(amount, currency), balance: money(w.balance, w.currency) }), t('wal.payBtn'), async (code) => {
        await S.api.walletPay(deal.dealId, code, amount);
        S.toast(t('cab.payDone'), 'ok'); onPaid();
      });
    }) }, '👛 ' + t('wal.pay'));
  }

  // CRM «Кошельки»: the server sends no number, CVV or code.
  function crm(body) {
    const holder = h('div');
    // From a client card (audit 03.12, item 34): the list opens found by the client's name.
    const search = S.input('q', { type: 'search', placeholder: t('wal.search'), 'aria-label': t('wal.search'), value: S.walletSearch || '' });
    S.walletSearch = '';
    const load = async () => {
      holder.replaceChildren(S.skeleton(5, 38));
      try {
        const list = await S.api.wallets(search.value.trim());
        holder.replaceChildren(S.tbl([
          { label: t('deal.customer'), render: (w) => h('b', null, w.customerName) },
          { label: t('deal.apt'), render: (w) => (w.deals.length ? w.deals.map((d) => d.buildingName + ' · ' + S.aptShort(d)).join(', ') : '—') },
          { label: t('wal.card'), render: (w) => h('span', { class: 'num', style: { whiteSpace: 'nowrap' } }, w.cardMask) },
          { label: t('wal.balance'), r: true, num: true, render: (w) => money(w.balance, w.currency) },
          { label: t('wal.lastOp'), render: (w) => (w.lastOperationAt ? S.fmt.dt(w.lastOperationAt) : '—') },
        ], list, { empty: t('wal.none') }));
      } catch (e) { holder.replaceChildren(S.errorCard(e)); }
    };
    search.addEventListener('input', S.debounce(load, 250));
    body.replaceChildren(demoNote(), h('div', { class: 'toolbar' }, search), holder);
    load();
  }
  const canSee = () => !S.isDemo() && ((S.api.user && S.api.user.roles) || []).some((r) => ['Owner', 'ObjectAdmin', 'Accountant'].includes(r));

  S.wallet = { tab, payButton, crm, canSee };
})();
