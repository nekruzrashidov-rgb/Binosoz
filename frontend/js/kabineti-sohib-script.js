/* The owner's cabinet in the «Премиум» design: four pages — Обзор, Деньги, Продажи, Объекты (owner's decision: not
   everything on one screen). One request per screen: GET /dashboard/owner with the page's filters; the filters are shared
   by the four pages (sitora.filters.owner and the URL), so the period stays the same when going from one page to another.
   Only numbers from the API; an empty period shows an empty state, never an invented value. */
(function () {
  const S = window.S;
  const { h, t } = S;
  const PAGES = ['ownOverview', 'ownDay', 'ownMoney', 'ownSales', 'ownObjects'];
  const DEFAULTS = { period: 'year', from: '', to: '', building: '', manager: '', kind: '', currency: 'TJS' };
  // Which filters each page needs (prompt: Обзор — period + building; Деньги — + currency; Продажи — + manager, kind).
  const FIELDS = { ownOverview: ['period', 'building'], ownMoney: ['period', 'building', 'currency'], ownSales: ['period', 'building', 'manager', 'kind'], ownObjects: ['building', 'kind'] };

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
  const pct = (v) => (v == null ? '—' : String(v).replace('.', ',') + ' %');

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
          S.ui.chart.gauge(mo.collectionPercent, t('pm.collection'), mo.dueToDate ? t('pm.collectionNote', { a: m(mo.paidToDate), b: m(mo.dueToDate) }) : t('pm.collectionNone'))),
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
          S.ui.card(t('pm.funnel'), first ? S.ui.chart.hbars(sa.funnel.map((s, i) => ({ label: t('pm.step.' + s.step), value: s.count, display: s.count + (i && first ? ' · ' + Math.round((s.count * 100) / first) + '%' : ''), tone: i === sa.funnel.length - 1 ? 'plus' : 'accent' })), { label: t('pm.funnel') }) : S.ui.empty(t('pm.noLeads'))),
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

  /* ---------- Объекты: «Сводка» и «Шахматка и 3D» (вкладка запоминается) ---------- */
  function objects(body) {
    const TAB_KEY = 'sitora.own.objTab';
    let tab = S.store.get(TAB_KEY) === 'chess' ? 'chess' : 'summary';
    let chess = null;
    const pane = h('div', { class: 'stack' });
    const seg = h('div', { class: 'pm-seg ch-tabs', role: 'tablist', 'aria-label': t('pm.nav.ownObjects') }, [['summary', t('chess.tab.summary')], ['chess', t('chess.tab.chess')]].map(([k, l]) =>
      h('button', { type: 'button', role: 'tab', class: tab === k ? 'on' : '', 'aria-selected': String(tab === k), 'data-tab': k, onclick: () => { tab = k; S.store.set(TAB_KEY, k); show(); } }, l)));
    const show = () => {
      S.$$('button', seg).forEach((x) => { x.classList.toggle('on', x.dataset.tab === tab); x.setAttribute('aria-selected', String(x.dataset.tab === tab)); });
      if (chess) { chess.destroy(); chess = null; }
      if (tab === 'chess') { chess = S.chess.view({ with3d: true }); pane.replaceChildren(chess.el); } else summary(pane);
    };
    body.classList.add('pm');
    body.replaceChildren(seg, pane);
    show();
  }
  function summary(body) {
    page('ownObjects', body, (d, m) => {
      const o = d.objects;
      if (!o.buildings.length) return [S.ui.empty(t('pm.noBuildings'))];
      const block = (b, total) => h('section', { class: 'pm-card pm-obj' + (total ? ' pm-obj-total' : '') },
        h('div', { class: 'pm-obj-head' }, h('h3', { class: 'pm-h' }, total ? t('pm.objTotal') : b.name), h('b', { class: 'num pm-obj-pct' }, pct(b.soldPercent)), h('span', { class: 'pm-sub' }, t('pm.soldShare'))),
        S.ui.chart.stack([{ label: t('pm.sold'), value: b.sold, tone: 'plus' }, { label: t('pm.booked'), value: b.booked, tone: 'accent' }, { label: t('pm.free'), value: b.free }].concat(b.onRequest ? [{ label: t('pm.onRequest'), value: b.onRequest }] : []), (v) => S.fmt.n(v), b.name || t('pm.objTotal')),
        h('dl', { class: 'pm-dl' },
          h('div', null, h('dt', null, t('pm.construction')), h('dd', { class: 'num' }, b.constructionPercent == null ? t('pm.noStages') : b.constructionPercent + '%')),
          h('div', null, h('dt', null, t('pm.contractsSum')), h('dd', { class: 'num' }, m(b.contractsSum))),
          h('div', null, h('dt', null, t('pm.materials')), h('dd', { class: 'num' }, b.materials ? m(b.materials) : '—'))));
      return [h('div', { class: 'pm-grid pm-grid-3' }, o.buildings.map((b) => block(b))), o.buildings.length > 1 ? block(o.total, true) : null];
    });
  }

  /* ---------- День: лента событий с автором, итоги дня, график за 30/90 дней ---------- */
  const ICON_OF = { booking: '◷', bookingCancelled: '✕', deal: '◆', contract: '✎', dealCancelled: '✕', payment: '+', reversal: '↺', price: '≈', cash: '¤' };
  function day(body) {
    body.classList.add('pm');
    let date = ''; let days = +(S.store.get('sitora.own.dayRange') || 30) === 90 ? 90 : 30;
    const today = () => { const d = new Date(Date.now() + (new Date().getTimezoneOffset() + 300) * 60000); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
    const dateInp = S.input('date', { type: 'date', max: today(), value: today(), class: 'inp pm-date', 'aria-label': t('day.date') });
    dateInp.addEventListener('change', () => { date = dateInp.value; loadDay(); });
    const rangeSeg = h('div', { class: 'pm-seg', role: 'group', 'aria-label': t('day.range') }, [30, 90].map((n) => h('button', { type: 'button', class: days === n ? 'on' : '', 'aria-pressed': String(days === n), 'data-days': n,
      onclick: () => { days = n; S.store.set('sitora.own.dayRange', String(n)); S.$$('button', rangeSeg).forEach((x) => { x.classList.toggle('on', +x.dataset.days === n); x.setAttribute('aria-pressed', String(+x.dataset.days === n)); }); loadSeries(); } }, t('day.lastN', { n }))));
    const live = h('span');
    const kpis = h('div', { class: 'pm-grid pm-grid-3 day-kpis' }, S.skeleton(1, 90));
    const feed = h('div', null, S.skeleton(4, 40));
    const chart = h('div', null, S.skeleton(1, 220));
    body.replaceChildren(h('div', { class: 'pm-top' }, live, h('div', { class: 'pm-filters' }, dateInp, h('span', { class: 'pm-spacer' }))),
      kpis, h('div', { class: 'pm-grid pm-grid-2 day-main' }, S.ui.card(t('day.feed'), feed), S.ui.card(t('day.chart'), rangeSeg, chart)));

    async function loadDay() {
      feed.replaceChildren(S.skeleton(4, 40));
      let d; try { d = await S.api.ownerDay(date || undefined); } catch (e) { feed.replaceChildren(S.errorCard(e)); kpis.replaceChildren(); return; }
      live.replaceChildren(S.ui.live(d.asOf));
      const s = d.summary;
      kpis.replaceChildren(
        S.ui.kpi({ label: t('day.sold'), value: S.fmt.n(s.soldCount), sub: s.soldArea ? S.fmt.n(s.soldArea) + ' ' + t('u.m2') : t('day.none0'), tone: s.soldCount ? 'plus' : 'muted' }),
        S.ui.kpi({ label: t('day.received'), value: S.fmt.money(s.receivedTjs, 'TJS'), valueTone: s.receivedTjs ? 'plus' : null, sub: s.receivedUsd ? '+ ' + S.fmt.money(s.receivedUsd, 'USD') : null, tone: 'plus' }),
        S.ui.kpi({ label: t('day.bookings'), value: S.fmt.n(s.newBookings), sub: t('day.cancels', { n: s.cancellations }), tone: s.cancellations ? 'minus' : 'muted' }),
        S.ui.kpi({ label: t('day.debt'), value: S.fmt.money(s.debtEndOfDay, 'TJS'), valueTone: s.debtEndOfDay ? 'minus' : null, sub: t('day.debtNote'), tone: 'muted', onClick: () => go('debts') }));
      if (!d.events.length) { feed.replaceChildren(S.ui.empty(t('day.noEvents'))); return; }
      feed.replaceChildren(h('ul', { class: 'day-feed' }, d.events.map((e) => {
        const minus = /Cancelled|reversal/.test(e.kind);
        const unit = e.apartmentNumber != null ? S.aptShort({ apartmentNumber: e.apartmentNumber, blockCode: e.blockCode }) : null;
        const what = [unit, e.subject].filter(Boolean).join(' · ');
        const sum = e.kind === 'price' ? S.fmt.money(e.before, e.currency) + ' → ' + S.fmt.money(e.after, e.currency) : e.amount != null ? S.ui.signed(e.amount, e.currency) : '';
        const item = h('li', { class: 'day-ev k-' + e.kind + (minus ? ' minus' : '') },
          h('span', { class: 'day-time num' }, new Date(e.at).toLocaleTimeString(S.lang === 'en' ? 'en-GB' : 'ru-RU', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Dushanbe' })),
          h('span', { class: 'day-ico', 'aria-hidden': 'true' }, ICON_OF[e.kind] || '•'),
          h('span', { class: 'day-t' }, h('b', null, t('day.k.' + e.kind)), what ? h('span', { class: 'day-what' }, what) : null,
            h('small', null, e.bySystem ? t('day.bySystem') : t('day.by', { n: e.actor || '—' }))),
          h('b', { class: 'num day-sum' + (e.kind === 'payment' ? ' plus' : minus ? ' minus' : '') }, sum));
        if (e.dealId && S.crmOpenDeal) { item.classList.add('pm-link'); item.tabIndex = 0; item.setAttribute('role', 'button'); item.addEventListener('click', () => S.crmOpenDeal(e.dealId)); item.addEventListener('keydown', (k) => { if (k.key === 'Enter') S.crmOpenDeal(e.dealId); }); }
        return item;
      })));
    }
    async function loadSeries() {
      chart.replaceChildren(S.skeleton(1, 220));
      let r; try { r = await S.api.ownerDaySeries(days); } catch (e) { chart.replaceChildren(S.errorCard(e)); return; }
      chart.replaceChildren(daily(r.days));
    }
    loadDay(); loadSeries();
  }

  // Продано (столбики), поступления (медная линия, своя шкала), отмены (красные точки внизу). SVG, без библиотек (CSP).
  function daily(list) {
    const any = list.some((d) => d.sold || d.received || d.cancelled);
    if (!any) return S.ui.empty(t('day.noSeries'));
    const SVG = 'http://www.w3.org/2000/svg';
    const sv = (tag, a, ...kids) => { const e = document.createElementNS(SVG, tag); Object.entries(a || {}).forEach(([k, v]) => v != null && e.setAttribute(k, v)); kids.flat().forEach((k) => k != null && e.append(k)); return e; };
    const narrow = window.innerWidth < 600; const W = narrow ? 400 : 720, H = narrow ? 260 : 240, pad = 10, top = 16, bottom = 28, n = list.length;
    const step = (W - pad * 2) / n, bw = Math.max(2, Math.min(14, step * 0.6));
    const x = (i) => pad + step * i + step / 2;
    const maxS = Math.max(1, ...list.map((d) => d.sold)), maxR = Math.max(1, ...list.map((d) => +d.received));
    const yS = (v) => H - bottom - (v / maxS) * (H - top - bottom) * 0.7;
    const yR = (v) => H - bottom - (v / maxR) * (H - top - bottom);
    const line = list.map((d, i) => (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + yR(+d.received).toFixed(1)).join(' ');
    const lbl = (d) => { const [y, m, dd] = d.date.split('-'); return dd + '.' + m; };
    const tip = h('div', { class: 'pm-tip', hidden: true });
    const svg = sv('svg', { class: 'pm-chart', viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': t('day.chart') + ': ' + list.filter((d) => d.sold || d.received || d.cancelled).map((d) => lbl(d) + ' ' + t('day.sold') + ' ' + d.sold + ', ' + S.fmt.money(d.received, 'TJS') + (d.cancelled ? ', ' + t('day.cancelsShort') + ' ' + d.cancelled : '')).join('; ') },
      sv('line', { class: 'pm-base', x1: pad, x2: W - pad, y1: H - bottom, y2: H - bottom }),
      list.map((d, i) => {
        const g = sv('g', { class: 'pm-bar-g', tabindex: '0', 'aria-label': lbl(d) + ': ' + d.sold + ', ' + S.fmt.money(d.received, 'TJS') },
          d.sold ? sv('rect', { class: 'pm-bar', x: x(i) - bw / 2, y: yS(d.sold), width: bw, height: H - bottom - yS(d.sold), rx: 2 }) : null,
          d.cancelled ? sv('circle', { class: 'day-cancel', cx: x(i), cy: H - bottom + 6, r: Math.min(4, 2 + d.cancelled) }) : null,
          (i % Math.ceil(n / (narrow ? 4 : 8)) === 0 && n - 1 - i >= Math.ceil(n / (narrow ? 8 : 16)) || i === n - 1) ? sv('text', { class: 'pm-axis', x: x(i), y: H - 6, 'text-anchor': 'middle' }, lbl(d)) : null,
          sv('rect', { class: 'pm-hit', x: pad + step * i, y: 0, width: step, height: H, fill: 'transparent' }));
        const show = () => { tip.hidden = false; tip.replaceChildren(h('b', null, S.fmt.date(d.date)), h('span', null, t('day.sold') + ': ' + d.sold), h('span', null, t('day.received') + ': ' + S.fmt.money(d.received, 'TJS')), d.cancelled ? h('span', null, t('day.cancelsShort') + ': ' + d.cancelled) : null); const bx = svg.getBoundingClientRect(); tip.style.left = Math.min(Math.max((x(i) / W) * bx.width, 70), bx.width - 70) + 'px'; tip.style.top = '0px'; };
        g.addEventListener('mouseenter', show); g.addEventListener('focus', show); g.addEventListener('click', show);
        g.addEventListener('mouseleave', () => { tip.hidden = true; }); g.addEventListener('blur', () => { tip.hidden = true; });
        return g;
      }),
      sv('path', { d: line, class: 'pm-line' }));
    return h('div', { class: 'pm-chart-wrap' }, tip, svg, h('div', { class: 'pm-legend' }, h('span', null, h('i', { class: 'lg-bar' }), t('day.sold')), h('span', null, h('i', { class: 'lg-line' }), t('day.received')), h('span', null, h('i', { class: 'lg-cancel' }), t('day.cancelsShort'))));
  }

  S.owner = { PAGES, views: { ownOverview: overview, ownDay: day, ownMoney: money, ownSales: sales, ownObjects: objects } };
})();
