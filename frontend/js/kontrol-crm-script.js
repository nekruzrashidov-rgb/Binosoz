/* Контроль владельца в CRM (PROMPT_NAZORATI_OWNER, п. 5): страница «Контроль» — запросы сотрудников на критичные действия
   (одобрить / отклонить; до «Да» ничего не меняется) и настройки (пороги скидки и кассы, какие действия ждут одобрения,
   сводка дня в Telegram); «Журнал действий» — фильтры по сотруднику, типу, дому и датам, было → стало, IP и устройство.
   Журнал только читается: сервер не даёт его изменить или удалить. Стиль «Премиум», без анимаций (раздел CRM). */
(function () {
  const S = (window.S = window.S || {});
  const h = (...a) => S.h(...a);
  const t = (...a) => S.t(...a);
  const KINDS = ['PriceChange', 'Discount', 'DealCancel', 'BookingCancel', 'PaymentReversal', 'CashOperation', 'Requisites', 'RoleChange'];
  const GROUPS = ['sales', 'money', 'catalog', 'staff', 'control', 'docs', 'settings'];

  // «Chrome · Windows» из User-Agent; нет — «—».
  function device(ua) {
    if (!ua) return null;
    const br = /Edg\//.test(ua) ? 'Edge' : /OPR\//.test(ua) ? 'Opera' : /YaBrowser/.test(ua) ? 'Yandex' : /Firefox\//.test(ua) ? 'Firefox' : /Chrome\//.test(ua) ? 'Chrome' : /Safari\//.test(ua) ? 'Safari' : null;
    const os = /Android/.test(ua) ? 'Android' : /iPhone|iPad|iOS/.test(ua) ? 'iOS' : /Windows/.test(ua) ? 'Windows' : /Mac OS X|Macintosh/.test(ua) ? 'macOS' : /Linux/.test(ua) ? 'Linux' : null;
    return [br, os].filter(Boolean).join(' · ') || ua.slice(0, 40);
  }

  /* ---------- Журнал действий ---------- */
  function journal(body) {
    body.classList.add('pm');
    const q = { userId: '', kind: '', buildingId: '', from: '', to: '' };
    const holder = h('div', { class: 'stack' });
    const sel = (name, opts) => { const s = S.select(name, opts, '', { class: 'inp pm-select', 'aria-label': t('jr.f.' + name) }); s.addEventListener('change', () => { q[name] = s.value; load(); }); return s; };
    const date = (name) => { const i = S.input(name, { type: 'date', class: 'inp pm-date', 'aria-label': t('jr.f.' + name) }); i.addEventListener('change', () => { q[name] = i.value; load(); }); return i; };
    const users = sel('userId', [['', t('jr.f.allStaff')]]);
    const blds = sel('buildingId', [['', t('pm.f.allBuildings')]]);
    S.api.users().then((l) => l.forEach((u) => users.appendChild(h('option', { value: u.id }, u.name || u.email)))).catch(() => {});
    S.api.buildings().then((l) => l.forEach((b) => blds.appendChild(h('option', { value: b.id }, b.name)))).catch(() => {});
    const bar = h('div', { class: 'pm-filters', role: 'toolbar', 'aria-label': t('jr.f.title') }, users,
      sel('kind', [['', t('jr.f.allKinds')]].concat(GROUPS.map((g) => [g, t('jr.kind.' + g)]))), blds, date('from'), h('span', { class: 'pm-dash', 'aria-hidden': 'true' }, '—'), date('to'));
    body.replaceChildren(h('p', { class: 'pm-sub jr-note' }, t('jr.readonly')), bar, holder);
    async function load() {
      holder.replaceChildren(S.skeleton(6, 34));
      const query = { userId: q.userId || undefined, kind: q.kind || undefined, buildingId: q.buildingId || undefined,
        from: q.from ? q.from + 'T00:00:00' : undefined, to: q.to ? new Date(new Date(q.to + 'T00:00:00').getTime() + 864e5).toISOString().slice(0, 10) + 'T00:00:00' : undefined };
      let l; try { l = await S.api.audit('', query); } catch (e) { holder.replaceChildren(S.errorCard(e)); return; }
      holder.replaceChildren(S.tbl([
        { label: t('audit.when'), render: (a) => h('span', { class: 'num' }, S.fmt.dt(a.at)) },
        { label: t('audit.who'), render: (a) => (a.viaPlatform ? h('span', null, S.audit.who(a), ' ', S.chip('warn', t('audit.viaPlatform'))) : S.audit.who(a)) },
        { label: t('audit.action'), render: (a) => h('b', null, S.audit.action(a.action)) },
        { label: t('audit.entity'), render: (a) => S.audit.entity(a) },
        { label: t('jr.change'), render: (a) => S.audit.change(a) },
        { label: t('jr.where'), render: (a) => h('span', { class: 'jr-dev' }, a.ip || '—', h('small', null, device(a.userAgent) || '')) },
      ], l, { empty: t('audit.none') }));
    }
    load();
  }

  /* ---------- Контроль: запросы и настройки ---------- */
  function control(body) {
    body.classList.add('pm');
    let tab = 'requests';
    const pane = h('div', { class: 'stack' });
    const seg = h('div', { class: 'pm-seg ch-tabs', role: 'tablist', 'aria-label': t('ctl.title') }, [['requests', t('ctl.tab.requests')], ['settings', t('ctl.tab.settings')]].map(([k, l]) =>
      h('button', { type: 'button', role: 'tab', 'data-tab': k, class: tab === k ? 'on' : '', 'aria-selected': String(tab === k), onclick: () => { tab = k; S.$$('button', seg).forEach((x) => { x.classList.toggle('on', x.dataset.tab === k); x.setAttribute('aria-selected', String(x.dataset.tab === k)); }); show(); } }, l)));
    const show = () => (tab === 'requests' ? requests(pane) : settings(pane));
    body.replaceChildren(seg, pane);
    show();
  }

  async function requests(pane) {
    pane.replaceChildren(S.skeleton(3, 70));
    let list; try { list = await S.api.approvals(); } catch (e) { pane.replaceChildren(S.errorCard(e)); return; }
    const pending = list.filter((a) => a.status === 'Pending'), done = list.filter((a) => a.status !== 'Pending');
    const card = (a) => {
      const decide = (approve) => async (e) => {
        const btn = e.currentTarget; // after the reason dialog the event is over and currentTarget is null
        let note = null;
        if (!approve) { note = await S.askReason(t('ctl.rejectTitle'), t('ctl.rejectNote'), false); if (note === null) return; }
        await S.busy(btn, async () => {
          try {
            const r = approve ? await S.api.approve(a.id) : await S.api.reject(a.id, note);
            S.toast(t('ctl.done.' + r.status, { s: r.decisionNote || '' }), r.status === 'Failed' ? 'bad' : 'ok');
            S.bus.emit('notifications');
            requests(pane);
          } catch (err) { S.err(err); requests(pane); }
        });
      };
      return h('section', { class: 'pm-card ctl-req' + (a.status === 'Pending' ? ' pending' : ''), 'data-id': a.id },
        h('div', { class: 'ctl-head' }, h('span', { class: 'pm-label' }, t('ctl.kind.' + a.kind)), h('span', { class: 'pm-sub num' }, S.fmt.dt(a.createdAt))),
        h('b', { class: 'ctl-sum' }, a.summary),
        h('span', { class: 'pm-sub' }, t('ctl.by', { n: a.requestedBy || '—' })),
        a.status === 'Pending'
          ? h('div', { class: 'row ctl-actions' }, h('button', { type: 'button', class: 'pm-btn primary', onclick: decide(true) }, t('ctl.approve')), h('button', { type: 'button', class: 'pm-btn', onclick: decide(false) }, t('ctl.reject')))
          : h('span', { class: 'ctl-status st-' + a.status.toLowerCase() }, t('ctl.status.' + a.status) + (a.decidedBy ? ' · ' + a.decidedBy : '') + (a.decidedAt ? ' · ' + S.fmt.dt(a.decidedAt) : '') + (a.decisionNote ? ' — ' + a.decisionNote : '')));
    };
    pane.replaceChildren(
      S.ui.card(t('ctl.pending', { n: pending.length }), pending.length ? h('div', { class: 'stack' }, pending.map(card)) : S.ui.empty(t('ctl.noPending'))),
      done.length ? S.ui.card(t('ctl.history'), h('div', { class: 'stack' }, done.slice(0, 30).map(card))) : null);
  }

  async function settings(pane) {
    pane.replaceChildren(S.skeleton(2, 90));
    let s; try { s = await S.api.controlSettings(); } catch (e) { pane.replaceChildren(S.errorCard(e)); return; }
    const disc = S.input('discountPercent', { type: 'number', min: 0, max: 100, step: 0.5, inputmode: 'decimal', value: s.discountPercent });
    const cash = S.input('cashAmountTjs', { type: 'number', min: 0, step: 1000, inputmode: 'numeric', value: s.cashAmountTjs });
    const hour = S.select('dailySummaryHour', Array.from({ length: 24 }, (_, i) => [String(i), String(i).padStart(2, '0') + ':00']), String(s.dailySummaryHour));
    const daily = h('input', { type: 'checkbox', id: 'ctl-daily', checked: s.dailySummary });
    const boxes = KINDS.map((k) => ({ k, el: h('input', { type: 'checkbox', id: 'ctl-k-' + k, checked: (s.requireApproval || []).includes(k) }) }));
    const form = h('form', { class: 'stack', onsubmit: (e) => { e.preventDefault(); save(e.submitter || form.querySelector('[type=submit]')); } },
      S.ui.card(t('ctl.thresholds'),
        h('div', { class: 'grid g2' }, S.field(t('ctl.discount'), disc, t('ctl.discountHint')), S.field(t('ctl.cash'), cash, t('ctl.cashHint')))),
      S.ui.card(t('ctl.approval'), h('p', { class: 'pm-sub' }, t('ctl.approvalHint')),
        h('ul', { class: 'ctl-kinds' }, boxes.map((b) => h('li', null, h('label', { class: 'ch-check', for: b.el.id }, b.el, t('ctl.kind.' + b.k)))))),
      S.ui.card(t('ctl.summary'), h('label', { class: 'ch-check', for: 'ctl-daily' }, daily, t('ctl.summaryOn')), S.field(t('ctl.summaryHour'), hour, t('ctl.summaryHint'))),
      h('div', { class: 'row' }, h('button', { type: 'submit', class: 'pm-btn primary' }, t('common.save'))));
    async function save(btn) {
      await S.busy(btn, async () => {
        try {
          await S.api.saveControlSettings({ discountPercent: +disc.value || 0, cashAmountTjs: +cash.value || 0, requireApproval: boxes.filter((b) => b.el.checked).map((b) => b.k),
            dailySummary: daily.checked, dailySummaryHour: +hour.value });
          S.toast(t('common.saved'), 'ok');
        } catch (e) { S.err(e); }
      });
    }
    pane.replaceChildren(form);
  }

  S.control = { views: { ownControl: control }, journal, device };
})();
