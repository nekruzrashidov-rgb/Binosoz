/* The owner's cabinet in the «Премиум» design: four pages — Обзор, Деньги, Продажи, Объекты (owner's decision: not
   everything on one screen). One request per screen: GET /dashboard/owner with the page's filters; the filters are shared
   by the four pages (sitora.filters.owner and the URL), so the period stays the same when going from one page to another.
   Only numbers from the API; an empty period shows an empty state, never an invented value. */
(function () {
  const S = window.S;
  const { h, t } = S;
  const PAGES = ['ownOverview', 'ownMoney', 'ownSales', 'ownObjects'];
  // Stage 2: the overview of the building admin (ObjectAdmin) and of the accountant — the same request, their own layout.
  const ROLE_PAGES = ['adminOverview', 'accOverview'];
  const DEFAULTS = { period: 'year', from: '', to: '', building: '', manager: '', kind: '', currency: 'TJS' };
  // Which filters each page needs (prompt: Обзор — period + building; Деньги — + currency; Продажи — + manager, kind).
  const FIELDS = { ownOverview: ['period', 'building'], ownMoney: ['period', 'building', 'currency'], ownSales: ['period', 'building', 'manager', 'kind'], ownObjects: ['building', 'kind'],
    adminOverview: ['period', 'building'], accOverview: ['period', 'building', 'currency'] };

  let state = null;
  const go = (k) => (S.crmGo ? S.crmGo(k) : (location.hash = k));

  // The query of a page: only the filters this page shows (a manager chosen on «Продажи» does not change «Деньги»).
  function query(page) {
    const v = state.get(); const f = FIELDS[page]; const r = state.range(); const q = {};
    if (f.includes('period')) { q.from = r.from; q.to = r.to; }
    if (f.includes('building') && v.building) q.buildingId = v.building;
    if (f.includes('manager') && v.manager) q.managerId = v.manager;
    if (f.includes('kind') && v.kind) q.kind = v.kind;
    if (f.includes('currency') && v.currency && v.currency !== 'TJS') q.currency = v.currency;
    return q;
  }

  // The page frame: «● данные на …», the filters, the content. A filter change reloads the data and redraws everything.
  function page(key, body, draw) {
    state = state || S.ui.filterState('owner', DEFAULTS);
    body.classList.add('pm');
    const load = async () => {
      body.replaceChildren(S.skeleton(3, 90));
      let d;
      try { d = await S.api.ownerDashboard(query(key)); } catch (e) {
        // A building hidden since the link was made, a wrong period or no USD rate: reset that filter and say why.
        body.replaceChildren(head(null), S.errorCard(e)); return;
      }
      const cur = d.currency || 'TJS';
      const m = (v) => S.fmt.money(v, cur);
      body.replaceChildren(head(d), ...[].concat(draw(d, m, cur)).filter(Boolean));
    };
    const head = (d) => h('div', { class: 'pm-top' },
      d ? S.ui.live(d.asOf) : null,
      d && d.currency === 'USD' && d.usdRate ? h('span', { class: 'pm-note' }, t('pm.usdNote', { r: String(d.usdRate).replace('.', ','), d: S.fmt.date(d.usdRateDate) })) : null,
      S.ui.filters({ state, fields: FIELDS[key], buildings: d ? d.buildings : [], managers: d ? d.managers : [], onChange: load,
        onExcel: FIELDS[key].includes('period') ? () => { const q = query(key); return S.api.openDoc('/stats/export', { from: q.from, to: q.to, buildingId: q.buildingId }, 'Excel'); } : null }));
    load();
  }

  // «янв», «май» (not «мая»): Intl for ru/en; Tajik — the first letters of the month name.
  const monthShort = (ym) => {
    const [y, mo] = ym.split('-').map(Number);
    const s = S.lang === 'tg' ? t('cab.month.' + (mo - 1)).slice(0, 3) : new Date(y, mo - 1, 1).toLocaleString(S.lang === 'en' ? 'en-GB' : 'ru-RU', { month: 'short' }).replace('.', '');
    return s + (y !== new Date().getFullYear() ? ' ' + String(y).slice(2) : '');
  };
  const monthLong = (ym) => { const [y, mo] = ym.split('-').map(Number); return t('cab.month.' + (mo - 1)) + ' ' + y; };
  // Short numbers for chart labels: 1,2 млн / 350 тыс.
  const short = (v) => { const a = Math.abs(v); return a >= 1e6 ? (v / 1e6).toFixed(a >= 1e7 ? 0 : 1).replace('.', ',') + ' ' + t('pm.mln') : a >= 1e3 ? Math.round(v / 1e3) + ' ' + t('pm.thousand') : String(Math.round(v)); };
  const pct = (v) => S.fmt.pct(v);
  // «1–8 дек против 1–8 ноя»: the same number of days of the previous period (rule A4 of stage 2).
  // A year that is not this one is written out: «1 янв – 8 дек 2025».
  const span = (a, b) => {
    const x = new Date(a), y = new Date(b); const mo = (d) => t('cab.month.' + d.getMonth()).slice(0, 3);
    const yr = y.getFullYear() !== new Date().getFullYear() ? ' ' + y.getFullYear() : '';
    return (x.getMonth() === y.getMonth() && x.getFullYear() === y.getFullYear() ? x.getDate() + '–' + y.getDate() + ' ' + mo(y) : x.getDate() + ' ' + mo(x) + ' – ' + y.getDate() + ' ' + mo(y)) + yr;
  };
  const versus = (d) => (d.previous ? t('pm.versus', { a: span(d.from, d.to), b: span(d.previous.from, d.previous.to) }) : null);
  // The change against the same days of the previous period: «+12%» / «−8%»; nothing to compare with — none.
  // A change is not a share: it can pass 100 % (+1 472%), so no cap; below 1 % — one decimal (rule A3).
  const change = (cur, prev) => {
    if (!prev) return null;
    const p = Math.abs(((cur - prev) * 100) / prev);
    const txt = p > 0 && p < 1 ? (Math.round(p * 10) / 10).toFixed(1).replace('.', S.lang === 'en' ? '.' : ',') : S.fmt.n(Math.round(p));
    return (cur >= prev ? '+' : '−') + txt + '%';
  };

  /* ---------- Обзор: только главное ---------- */
  function overview(body) {
    page('ownOverview', body, (d, m) => {
      const mo = d.money, a = d.attention, sa = d.sales;
      const todo = [];
      if (a.overdueDeals) todo.push(S.ui.alert({ title: t('pm.att.overdue'), value: m(a.overdueAmount), text: t('pm.att.overdueDeals', { n: a.overdueDeals }), onClick: () => go('debts') }));
      if (a.expiringBookings) todo.push(S.ui.alert({ title: t('pm.att.expiring'), value: String(a.expiringBookings), text: t('pm.att.expiringText'), onClick: () => go('pipeline') }));
      if (a.unassignedLeads) todo.push(S.ui.alert({ title: t('pm.att.unassigned'), value: String(a.unassignedLeads), text: t('pm.att.unassignedText'), onClick: () => go('leads') }));
      return [
        h('div', { class: 'pm-grid pm-grid-hero' },
          S.ui.hero({ label: t('pm.balance'), value: S.ui.signed(mo.balance, d.currency), tone: mo.balance < 0 ? 'minus' : null, note: t('pm.periodNote', { a: S.fmt.date(d.from), b: S.fmt.date(d.to) }),
            parts: [{ label: t('pm.in'), value: S.ui.signed(mo.income, d.currency), tone: 'plus' }, { label: t('pm.out'), value: S.ui.signed(-mo.expense, d.currency), tone: mo.expense ? 'minus' : null }] }),
          S.ui.chart.gauge(mo.collectionPercent, t('pm.collection'), mo.dueToDate ? t('pm.collectionNote', { a: m(mo.paidToDate), b: m(mo.dueToDate) }) : t('pm.collectionNone'), mo.dueToDate ? t('pm.collectionBase') : null)),
        h('div', { class: 'pm-grid pm-grid-3' },
          S.ui.kpi({ label: t('pm.waiting'), value: m(mo.expected + mo.overdue), sub: mo.overdue ? t('pm.ofOverdue', { s: m(mo.overdue) }) : t('pm.noOverdue'), tone: mo.overdue ? 'minus' : 'plus', onClick: () => go('ownMoney') }),
          S.ui.kpi({ label: t('pm.deals'), value: S.fmt.n(sa.openDeals), sub: t('pm.dealsNew', { n: sa.dealsInPeriod }), tone: 'muted', onClick: () => go('ownSales') }),
          S.ui.kpi({ label: t('pm.leads7'), value: S.fmt.n(sa.leads7Days), sub: sa.unassignedLeads ? t('pm.unassigned', { n: sa.unassignedLeads }) : t('pm.allAssigned'), tone: sa.unassignedLeads ? 'minus' : 'muted', onClick: () => go('ownSales') })),
        S.ui.card(t('pm.todo'), todo.length ? h('div', { class: 'pm-grid pm-grid-3' }, todo) : S.ui.empty(t('pm.todoNone'))),
      ];
    });
  }

  /* ---------- Деньги ---------- */
  function money(body) {
    page('ownMoney', body, (d, m, cur) => {
      const mo = d.money;
      const any = mo.byMonth.some((x) => x.income || x.expense);
      const cat = (c) => t('cash.cat.' + c, null, c);
      return [
        S.ui.card(t('pm.receipts'), any || mo.contractsTotal ? S.ui.chart.months({ label: t('pm.receipts'), months: mo.byMonth.map((x) => ({ label: monthLong(x.month), short: monthShort(x.month), value: x.income })),
          fmt: m, short, cumulative: true, goal: mo.contractsTotal || null, goalLabel: t('pm.goalContracts'), barLabel: t('pm.perMonth') }) : S.ui.empty(t('pm.noMoney'))),
        h('div', { class: 'pm-grid pm-grid-2' },
          S.ui.card(t('pm.inOut'),
            h('div', { class: 'pm-sums' }, h('div', null, h('span', { class: 'pm-label' }, t('pm.in')), h('b', { class: 'num plus' }, S.ui.signed(mo.income, cur))),
              h('div', null, h('span', { class: 'pm-label' }, t('pm.out')), h('b', { class: 'num' + (mo.expense ? ' minus' : '') }, S.ui.signed(-mo.expense, cur)))),
            S.ui.chart.hbars(mo.incomeByCategory.map((c) => ({ label: cat(c.category), value: c.amount, display: S.ui.signed(c.amount, cur), tone: 'plus', valueTone: 'plus' })), { label: t('pm.in'), empty: t('pm.noIncome') }),
            S.ui.chart.hbars(mo.expenseByCategory.map((c) => ({ label: cat(c.category), value: c.amount, display: S.ui.signed(-c.amount, cur), tone: 'minus', valueTone: 'minus' })), { label: t('pm.out'), empty: t('pm.noExpense') })),
          S.ui.card(t('pm.structure'), h('p', { class: 'pm-sub' }, t('pm.contractsTotal', { s: m(mo.contractsTotal) })),
            S.ui.chart.stack([{ label: t('pm.received'), value: mo.received, tone: 'plus' }, { label: t('pm.expected'), value: mo.expected, tone: 'accent' }, { label: t('pm.overdueSum'), value: mo.overdue, tone: 'minus' }], m, t('pm.structure')))),
        h('div', { class: 'pm-grid pm-grid-2' },
          S.ui.card(t('pm.recent'), S.ui.feed(mo.recent, cur)),
          S.ui.card(t('pm.upcoming'), S.ui.feed(mo.upcoming, cur))),
      ];
    });
  }

  /* ---------- Продажи ---------- */
  function sales(body) {
    page('ownSales', body, (d, m) => {
      const sa = d.sales; const first = sa.funnel.length ? sa.funnel[0].count : 0;
      const deals = d.money.byMonth;
      return [
        sa.unassignedLeads ? S.ui.alert({ title: t('pm.att.unassigned'), value: String(sa.unassignedLeads), text: t('pm.att.unassignedText'), onClick: () => go('leads') }) : null,
        h('div', { class: 'pm-grid pm-grid-2' },
          S.ui.card(t('pm.funnel'), first ? S.ui.chart.hbars(sa.funnel.map((s, i) => ({ label: t('pm.step.' + s.step), value: s.count, display: s.count + (i && first ? ' · ' + S.fmt.pct((s.count * 100) / first) : ''), tone: i === sa.funnel.length - 1 ? 'plus' : 'accent' })), { label: t('pm.funnel') }) : S.ui.empty(t('pm.noLeads'))),
          S.ui.card(t('pm.sources'), S.ui.chart.hbars(sa.sources.map((s) => ({ label: t('lead.src.' + s.category, null, s.category), value: s.amount, tone: 'accent' })), { label: t('pm.sources'), empty: t('pm.noLeads') }))),
        h('div', { class: 'pm-grid pm-grid-3' },
          S.ui.kpi({ label: t('pm.leadsPeriod'), value: S.fmt.n(sa.leads) }),
          S.ui.kpi({ label: t('pm.dealsPeriod'), value: S.fmt.n(sa.dealsInPeriod), sub: m(sa.dealsSumInPeriod), tone: 'muted' }),
          S.ui.kpi({ label: t('pm.deals'), value: S.fmt.n(sa.openDeals), sub: t('pm.openDealsSub'), tone: 'muted' })),
        S.ui.card(t('pm.dealsByMonth'), deals.some((x) => x.deals) ? S.ui.chart.months({ label: t('pm.dealsByMonth'), months: deals.map((x) => ({ label: monthLong(x.month), short: monthShort(x.month), value: x.deals })),
          fmt: (v) => S.fmt.n(v), barLabel: t('pm.dealsCount') }) : S.ui.empty(t('pm.noDeals'))),
      ];
    });
  }

  /* ---------- Объекты ---------- */
  function objects(body) {
    page('ownObjects', body, (d, m) => {
      const o = d.objects;
      if (!o.buildings.length) return [S.ui.empty(t('pm.noBuildings'))];
      // the site plan of the complex (CRM «Генплан», no row of the menu): a button here
      const gp = S.genplan && S.genplan.canEdit() && !S.isDemo() && S.crmGo ? h('div', { class: 'row' }, h('button', { class: 'btn ghost', type: 'button', onclick: () => S.crmGo('genplan') }, t('gp.open'))) : null;
      const block = (b, total) => h('section', { class: 'pm-card pm-obj' + (total ? ' pm-obj-total' : '') },
        h('div', { class: 'pm-obj-head' }, h('h3', { class: 'pm-h' }, total ? t('pm.objTotal') : b.name), h('b', { class: 'num pm-obj-pct' }, pct(b.soldPercent)), h('span', { class: 'pm-sub' }, t('pm.soldShare'))),
        S.ui.chart.stack([{ label: t('pm.sold'), value: b.sold, tone: 'plus' }, { label: t('pm.booked'), value: b.booked, tone: 'accent' }, { label: t('pm.free'), value: b.free }].concat(b.onRequest ? [{ label: t('pm.onRequest'), value: b.onRequest }] : []), (v) => S.fmt.n(v), b.name || t('pm.objTotal')),
        h('dl', { class: 'pm-dl' },
          h('div', null, h('dt', null, t('pm.construction')), h('dd', { class: 'num' }, b.constructionPercent == null ? t('pm.noStages') : b.constructionPercent + '%')),
          h('div', null, h('dt', null, t('pm.contractsSum')), h('dd', { class: 'num' }, m(b.contractsSum))),
          h('div', null, h('dt', null, t('pm.materials')), h('dd', { class: 'num' }, b.materials ? m(b.materials) : '—'))));
      return [gp, h('div', { class: 'pm-grid pm-grid-3' }, o.buildings.map((b) => block(b))), o.buildings.length > 1 ? block(o.total, true) : null];
    });
  }

  /* ---------- Руководитель дома: «Обзор» ---------- */
  function adminOverview(body) {
    page('adminOverview', body, (d, m) => {
      const o = d.objects.total, sa = d.sales, mo = d.money, w = d.workforce || { workers: 0, presentToday: 0 };
      const share = (n) => (o.total ? t('pm.ofAll', { p: pct((n * 100) / o.total) }) : '');
      const conv = sa.conversionPercent;
      const prev = d.previous;
      return [
        // Four tiles of one height, no half-empty charts (B): apartments by status, the share by rule A3.
        h('div', { class: 'pm-grid pm-grid-4' },
          S.ui.kpi({ label: t('pm.units'), value: S.fmt.n(o.total), sub: t('pm.inYourBuildings'), tone: 'muted' }),
          S.ui.kpi({ label: t('pm.sold'), value: S.fmt.n(o.sold), sub: share(o.sold), tone: 'plus' }),
          S.ui.kpi({ label: t('pm.booked'), value: S.fmt.n(o.booked), sub: share(o.booked), tone: 'accent' }),
          S.ui.kpi({ label: t('pm.free'), value: S.fmt.n(o.free), sub: share(o.free), tone: 'muted' })),
        // Sales of the period: the same numbers in the tiles and in the conversion (deals of the period / leads of the period).
        h('div', { class: 'pm-grid pm-grid-4' },
          S.ui.kpi({ label: t('pm.leadsPeriod'), value: S.fmt.n(sa.leads), sub: prev ? t('pm.wasPrev', { n: S.fmt.n(prev.leads) }) : null, tone: 'muted' }),
          S.ui.kpi({ label: t('pm.dealsPeriod'), value: S.fmt.n(sa.dealsInPeriod), sub: m(sa.dealsSumInPeriod), tone: 'muted' }),
          h('div', { title: t('pm.convFormula', { d: sa.dealsInPeriod, l: sa.leads }) },
            S.ui.kpi({ label: t('pm.conversion'), value: conv == null ? '—' : pct(conv), sub: conv == null ? t('pm.noLeads') : t('pm.convShort', { d: sa.dealsInPeriod, l: sa.leads }), tone: 'muted' })),
          S.ui.kpi({ label: t('pm.overdueSum'), value: m(mo.overdue), valueTone: mo.overdue ? 'minus' : null, sub: mo.overdueDeals ? t('pm.att.overdueDeals', { n: mo.overdueDeals }) : t('pm.noOverdue'), tone: mo.overdueDeals ? 'minus' : 'plus' })),
        versus(d) ? h('p', { class: 'pm-sub pm-versus' }, versus(d)) : null,
        h('div', { class: 'pm-grid pm-grid-2' },
          S.ui.card(t('pm.construction'), d.objects.buildings.length ? S.ui.chart.hbars(d.objects.buildings.map((b) => ({ label: b.name + (b.currentStage ? ' · ' + b.currentStage : ''), value: b.constructionPercent || 0,
            display: b.constructionPercent == null ? t('pm.noStages') : b.constructionPercent + '%', tone: 'accent' })), { max: 100, label: t('pm.construction') }) : S.ui.empty(t('pm.noBuildings')),
            h('p', { class: 'pm-sub' }, t('pm.photos', { n: S.fmt.n(o.photos || 0) })),
            h('button', { type: 'button', class: 'pm-btn link', onclick: () => go('project') }, t('pm.toConstruction') + ' →')),
          S.ui.card(t('pm.workforce'), h('div', { class: 'pm-sums' },
              h('div', null, h('span', { class: 'pm-label' }, t('pm.workers')), h('b', { class: 'num' }, S.fmt.n(w.workers))),
              h('div', null, h('span', { class: 'pm-label' }, t('pm.presentToday')), h('b', { class: 'num' + (w.workers && w.presentToday < w.workers ? ' accent' : '') }, S.fmt.n(w.presentToday)))),
            w.workers ? null : S.ui.empty(t('pm.noWorkers')),
            h('button', { type: 'button', class: 'pm-btn link', onclick: () => go('workers') }, t('pm.toWorkers') + ' →'))),
        h('div', { class: 'pm-grid pm-grid-2' },
          S.ui.card(t('pm.expiring48'), (d.expiringBookings || []).length
            ? h('ul', { class: 'pm-feed' }, d.expiringBookings.map((b) => h('li', null, h('span', { class: 'pm-feed-date num' }, S.fmt.dt(b.expiresAt)), h('span', { class: 'pm-feed-t' }, b.unit + (b.client ? ' · ' + b.client : '')), h('b', { class: 'num accent' }, S.cd ? S.cd(b.expiresAt) : ''))))
            : S.ui.empty(t('pm.noExpiring'))),
          S.ui.card(t('pm.materials'), h('div', { class: 'pm-sums' }, h('div', null, h('span', { class: 'pm-label' }, t('pm.materialsSum')), h('b', { class: 'num' }, o.materials ? m(o.materials) : '—'))),
            h('button', { type: 'button', class: 'pm-btn link', onclick: () => go('materials') }, t('pm.toMaterials') + ' →'))),
        S.ui.card(t('pm.dealsByMonth'), d.money.byMonth.some((x) => x.deals) ? S.ui.chart.months({ label: t('pm.dealsByMonth'), months: d.money.byMonth.map((x) => ({ label: monthLong(x.month), short: monthShort(x.month), value: x.deals })),
          fmt: (v) => S.fmt.n(v), barLabel: t('pm.dealsCount'), zeroLabel: true }) : S.ui.empty(t('pm.noDeals'))),
      ];
    });
  }

  /* ---------- Бухгалтер: «Обзор» ---------- */
  function accOverview(body) {
    page('accOverview', body, (d, m, cur) => {
      const mo = d.money, prev = d.previous;
      const cashBalance = mo.cashIncome - mo.cashExpense;
      const remind = (x) => h('button', { type: 'button', class: 'pm-btn ghost sm', onclick: (e) => S.busy(e.currentTarget, async () => {
        try { const r = await S.api.remindNow(x.dealId, x.oldestDue); S.toast(t('rem.sent', { n: r.queued || 0 }), 'ok'); } catch (er) { S.err(er); }
      }) }, t('pm.remind'));
      return [
        h('div', { class: 'pm-grid pm-grid-4' },
          S.ui.kpi({ label: t('pm.receiptsPeriod'), value: S.ui.signed(mo.incomePayments, cur), valueTone: mo.incomePayments ? 'plus' : null,
            sub: prev ? t('pm.vsPrev', { c: change(mo.incomePayments, prev.income) || '—', b: span(prev.from, prev.to) }) : null, tone: 'muted' }),
          S.ui.kpi({ label: t('pm.expected'), value: m(mo.expected), sub: t('pm.onSchedule'), tone: 'muted' }),
          S.ui.kpi({ label: t('pm.overdueSum'), value: m(mo.overdue), valueTone: mo.overdue ? 'minus' : null, sub: mo.overdueDeals ? t('pm.att.overdueDeals', { n: mo.overdueDeals }) : t('pm.noOverdue'), tone: mo.overdueDeals ? 'minus' : 'plus' }),
          S.ui.kpi({ label: t('pm.cashBalance'), value: S.ui.signed(cashBalance, cur), valueTone: cashBalance < 0 ? 'minus' : null, sub: t('pm.cashInOut', { a: S.ui.signed(mo.cashIncome, cur), b: S.ui.signed(-mo.cashExpense, cur) }), tone: 'muted', onClick: () => go('cash') })),
        versus(d) ? h('p', { class: 'pm-sub pm-versus' }, versus(d)) : null,
        // The chart and the contracts' structure side by side, of one height (D).
        h('div', { class: 'pm-grid pm-grid-wide' },
          S.ui.card(t('pm.receipts'), S.ui.chart.months({ label: t('pm.receipts'), months: mo.byMonth.map((x) => ({ label: monthLong(x.month), short: monthShort(x.month), value: x.income })),
            fmt: m, short, barLabel: t('pm.perMonth'), zeroLabel: true })),
          S.ui.card(t('pm.contractsToday'), h('p', { class: 'pm-sub' }, t('pm.contractsTodayNote')), h('b', { class: 'pm-value num' }, m(mo.contractsTotal)),
            S.ui.chart.stack([{ label: t('pm.received'), value: mo.received, tone: 'plus' }, { label: t('pm.expected'), value: mo.expected, tone: 'accent' }, { label: t('pm.overdueSum'), value: mo.overdue, tone: 'minus' }], m, t('pm.structure')),
            h('p', { class: 'pm-sub' }, t('pm.collection') + ': ' + pct(mo.collectionPercent)), h('p', { class: 'pm-sub' }, t('pm.collectionBase')))),
        h('div', { class: 'pm-grid pm-grid-2' },
          S.ui.card(t('pm.debts'), (mo.debts || []).length ? h('ul', { class: 'pm-feed pm-debts' }, mo.debts.map((x) => h('li', { class: 'late' },
              h('span', { class: 'pm-feed-date num' }, S.fmt.date(x.oldestDue)), h('span', { class: 'pm-feed-t' }, x.customer + ', ' + x.unit, h('small', null, ' · ' + t('pm.items', { n: x.items }))),
              h('b', { class: 'num minus' }, m(x.amount)), remind(x))))
            : S.ui.empty(t('pm.noDebts'))),
          S.ui.card(t('pm.upcoming'), S.ui.feed(mo.upcoming, cur),
            d.usdRate ? h('p', { class: 'pm-sub' }, t('pm.rateLine', { r: String(d.usdRate).replace('.', ','), d: S.fmt.date(d.usdRateDate) })) : h('p', { class: 'pm-sub minus' }, t('dash.noRate')),
            h('button', { type: 'button', class: 'pm-btn link', onclick: () => go('rate') }, t('pm.toRate') + ' →'))),
      ];
    });
  }

  S.owner = { PAGES, ROLE_PAGES, views: { ownOverview: overview, ownMoney: money, ownSales: sales, ownObjects: objects, adminOverview, accOverview } };
})();
