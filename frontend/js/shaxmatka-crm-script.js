/* Шахматка в CRM (владелец, руководитель дома, менеджер, бухгалтер; контент-менеджер — без денег покупателей): блок × этаж ×
   квартира одним запросом GET /dashboard/chessboard, итоги блока и этажей, фильтры, карточка квартиры, выгрузка Excel и PDF
   (A3), стороны квартир по позиции на этаже. «3D» — та же модель, что на сайте (S.House3D), с окраской по статусу, оплате или
   просрочке; переключение без перезагрузки. Только данные API: нет квартир — пустое состояние, ничего не придумывается. */
(function () {
  const S = (window.S = window.S || {});
  const h = (...a) => S.h(...a);
  const t = (...a) => S.t(...a);

  const STATUS = { Free: 'free', Booked: 'booked', Sold: 'sold', OnRequest: 'onrequest' };
  const SIDES = ['North', 'South', 'East', 'West'];
  const OUTLOOKS = ['Courtyard', 'Street'];
  // Окраска 3D (WebGL — свои цвета, не CSS): по оплате — 0–25–50–75–100 %, по просрочке — просрочено / в срок.
  const PAY = [[25, 0xd9534f], [50, 0xef8a3c], [75, 0xe6c24a], [100, 0x8fd16a]];
  const PAID_FULL = 0x2fb36d, NO_DEAL = 0x3a4152, LATE = 0xe5484d, ON_TIME = 0x2fb36d, BOOKED = 0xffb030;
  const hex = (n) => '#' + n.toString(16).padStart(6, '0');

  const canEditSides = () => !!(S.api && (S.api.isLeader() || S.api.has('Content')));
  const st = (u) => STATUS[u.status] || String(u.status || '').toLowerCase();
  const kindOf = (u) => String(u.kind || 'Residential').toLowerCase();
  const sideText = (u) => [u.side ? t('chess.side.' + u.side) : null, u.outlook ? t('chess.out.' + u.outlook) : null].filter(Boolean).join(', ');
  const unitLabel = (b, u) => S.unitName({ block: b.blockCode, kind: kindOf(u), number: u.number });
  const statusText = (u) => (st(u) === 'sold' && u.overdue ? t('chess.st.overdue') : t('chess.st.' + st(u)));
  const m2 = (v) => S.fmt.n(v) + ' ' + t('u.m2');

  // Three.js r128 (cdnjs, allowed by the CSP) and the catalog's 3D engine — only when «3D» is chosen.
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

  // The card of an apartment: the same in the grid (hover, tap) and in 3D (click).
  function cardBody(b, f, u, money) {
    const d = u.deal, bk = u.booking;
    const row = (k, v, cls) => (v == null || v === '' ? null : h('div', null, h('dt', null, k), h('dd', { class: cls || null }, v)));
    return h('dl', { class: 'ch-card-dl' },
      row(t('chess.c.block'), b.blockCode ? t('chess.blockN', { b: b.blockCode }) : b.name),
      row(t('chess.c.floor'), S.floorNo(f.number)),
      row(t('chess.c.rooms'), S.isHome({ kind: kindOf(u) }) ? S.fmt.rooms(u.rooms) : S.unitType({ kind: kindOf(u), rooms: u.rooms })),
      row(t('chess.c.area'), S.fmt.area(u.area), 'num'),
      row(t('chess.c.side'), sideText(u) || null),
      row(t('chess.c.price'), S.fmt.money(u.price, u.currency), 'num'),
      row(t('chess.c.ppm'), S.fmt.money(u.pricePerM2, u.currency) + ' / ' + t('u.m2'), 'num'),
      row(t('chess.c.status'), statusText(u), u.overdue ? 'minus' : null),
      money && d ? row(t('chess.c.buyer'), d.customer) : null,
      money && !d && bk ? row(t('chess.c.bookedFor'), (bk.customer || '—') + ' · ' + t('chess.c.until', { d: S.fmt.dt(bk.expiresAt) })) : null,
      money && d ? row(t('chess.c.manager'), d.manager) : null,
      money && d ? row(t('chess.c.paid'), d.paidPercent + ' % · ' + S.fmt.money(d.paid, d.currency) + ' ' + t('chess.c.of') + ' ' + S.fmt.money(d.total, d.currency), 'num plus') : null,
      money && d ? row(t('chess.c.debt'), S.fmt.money(d.debt, d.currency), 'num') : null,
      money && d && d.overdue ? row(t('chess.c.late'), S.fmt.money(d.overdue, d.currency) + ' · ' + t('chess.c.days', { n: d.overdueDays }), 'num minus') : null);
  }
  function openCard(b, f, u, money) {
    const d = u.deal;
    const go = money && d && S.crmOpenDeal ? h('button', { type: 'button', class: 'btn', onclick: () => { md.close(); S.crmOpenDeal(d.id); } }, t('chess.c.openDeal')) : null;
    const md = S.modal({ title: unitLabel(b, u), body: cardBody(b, f, u, money), actions: go ? [go] : null });
    return md;
  }

  // Filters: rooms, status, side, price up to, «с долгом». Empty — all.
  const passes = (u, fl) => {
    if (fl.rooms !== '' && (fl.rooms === '4' ? u.rooms < 4 : String(u.rooms) !== fl.rooms)) return false;
    if (fl.status) { if (fl.status === 'overdue' ? !u.overdue : st(u) !== fl.status) return false; }
    if (fl.side && u.side !== fl.side) return false;
    if (fl.price && +u.price > +fl.price) return false;
    if (fl.debt && !(u.deal && u.deal.debt > 0)) return false;
    return true;
  };

  // opts: { buildingId — one block (CRM «Объекты» of a building), with3d (owner), title }
  function view(opts) {
    const o = opts || {};
    const el = h('div', { class: 'ch stack pm' });
    let data = null, block = o.buildingId || new URLSearchParams(location.search).get('building') || '', mode = 'grid', paint = 'status', house = null, alive = true;
    const fl = { rooms: '', status: '', side: '', price: '', debt: false };
    const watch = setInterval(() => { if (!el.isConnected && alive && data) destroy(); }, 2000);

    async function load() {
      el.replaceChildren(S.skeleton(3, 80));
      try { data = await S.api.chessboard(o.buildingId || (block && block !== 'all' ? block : '')); } catch (e) { el.replaceChildren(S.errorCard ? S.errorCard(e) : h('div', { class: 'form-err' }, e.message)); return; }
      if (!o.buildingId && !block && data.blocks.length > 1) block = 'all';
      if (!o.buildingId && !block && data.blocks.length === 1) block = data.blocks[0].id;
      draw();
    }
    // «Все» shows every block; a chosen block — only it (the API was asked for all, so no new request is needed).
    const shown = () => (block === 'all' || !block ? data.blocks : data.blocks.filter((b) => b.id === block));
    const totalsOf = () => (block === 'all' || !block ? data.total : (shown()[0] || {}).totals);

    function draw() {
      if (!alive) return;
      if (house) { house.destroy(); house = null; }
      if (!data.blocks.length || !data.blocks.some((b) => b.floors.length)) { el.replaceChildren(S.ui.empty(t('chess.none'))); return; }
      const top = h('div', { class: 'pm-top ch-top' }, S.ui.live(data.asOf));
      if (!o.buildingId && data.blocks.length > 1) {
        top.appendChild(h('div', { class: 'pm-seg', role: 'group', 'aria-label': t('chess.blocks') },
          data.blocks.map((b) => [b.id, b.blockCode ? t('chess.blockN', { b: b.blockCode }) : b.name]).concat([['all', t('chess.allBlocks')]]).map(([k, l]) =>
            h('button', { type: 'button', class: block === k ? 'on' : '', 'aria-pressed': String(block === k), 'data-block': k, onclick: () => { block = k; draw(); } }, l))));
      }
      if (o.with3d) {
        top.appendChild(h('div', { class: 'pm-seg', role: 'group', 'aria-label': t('chess.view') },
          [['grid', t('chess.grid')], ['3d', '3D']].map(([k, l]) => h('button', { type: 'button', class: mode === k ? 'on' : '', 'aria-pressed': String(mode === k), 'data-mode': k, onclick: () => { mode = k; draw(); } }, l))));
      }
      top.appendChild(h('span', { class: 'pm-spacer' }));
      const one = block && block !== 'all' ? block : '';
      if (canEditSides() && one) top.appendChild(h('button', { type: 'button', class: 'pm-btn ghost', onclick: () => sidesModal(shown()[0]) }, t('chess.sides')));
      top.appendChild(h('button', { type: 'button', class: 'pm-btn ghost', onclick: (e) => S.busy(e.currentTarget, () => S.api.chessboardExport(o.buildingId || one, 'xlsx').catch(S.err)) }, '⬇ Excel'));
      top.appendChild(h('button', { type: 'button', class: 'pm-btn ghost', onclick: (e) => S.busy(e.currentTarget, () => S.api.chessboardExport(o.buildingId || one, 'pdf').catch(S.err)) }, '⬇ PDF'));
      el.replaceChildren(top, totals(totalsOf()), mode === '3d' ? stage3d() : grid());
    }

    function totals(tt) {
      if (!tt) return null;
      const tile = (label, value, sub, tone) => h('div', { class: 'pm-card ch-tile' }, h('span', { class: 'pm-label' }, label), h('b', { class: 'pm-value num' + (tone ? ' ' + tone : '') }, value), sub ? h('span', { class: 'pm-sub' }, sub) : null);
      const m = (v) => S.fmt.money(v, 'TJS');
      return h('div', { class: 'ch-totals', role: 'group', 'aria-label': t('chess.totals') }, h('div', { class: 'ch-counts' },
        tile(t('chess.t.total'), S.fmt.n(tt.total), m2(tt.area)),
        tile(t('chess.t.free'), S.fmt.n(tt.free), m2(tt.freeArea)),
        tile(t('chess.t.booked'), S.fmt.n(tt.booked), m2(tt.bookedArea)),
        tile(t('chess.t.sold'), S.fmt.n(tt.sold), m2(tt.soldArea))),
        data.money ? h('div', { class: 'ch-money' }, tile(t('chess.t.contracts'), m(tt.contractsSum)),
        tile(t('chess.t.received'), m(tt.received), null, 'plus'),
        tile(t('chess.t.remaining'), m(tt.remaining), tt.overdue ? t('chess.t.ofLate', { s: m(tt.overdue) }) : null, tt.overdue ? 'minus' : null)) : null);
    }

    function filters(onChange) {
      const anySide = data.blocks.some((b) => b.floors.some((f) => f.units.some((u) => u.side)));
      const sel = (name, opts, val) => { const s = S.select(name, opts, val, { class: 'inp pm-select', 'aria-label': t('chess.f.' + name) }); s.addEventListener('change', () => { fl[name] = s.value; onChange(); }); return s; };
      const price = S.input('price', { type: 'number', min: 0, step: 10000, inputmode: 'numeric', value: fl.price, placeholder: t('chess.f.priceTo'), 'aria-label': t('chess.f.priceTo'), class: 'inp pm-select ch-price' });
      price.addEventListener('input', () => { fl.price = price.value; onChange(); });
      const debt = h('input', { type: 'checkbox', checked: fl.debt, onchange: (e) => { fl.debt = e.target.checked; onChange(); } });
      return h('div', { class: 'pm-filters', role: 'toolbar', 'aria-label': t('chess.f.title') },
        sel('rooms', [['', t('chess.f.allRooms')], ['0', t('apt.studio')], ['1', '1' + t('apt.roomsShort')], ['2', '2' + t('apt.roomsShort')], ['3', '3' + t('apt.roomsShort')], ['4', '4+' + t('apt.roomsShort')]], fl.rooms),
        sel('status', [['', t('chess.f.allStatus')]].concat(['free', 'booked', 'sold', 'overdue', 'onrequest'].map((k) => [k, t('chess.st.' + k)])), fl.status),
        anySide ? sel('side', [['', t('chess.f.allSides')]].concat(SIDES.map((k) => [k, t('chess.side.' + k)])), fl.side) : null,
        price,
        data.money ? h('label', { class: 'ch-check' }, debt, t('chess.f.debt')) : null,
        h('span', { class: 'pm-spacer' }),
        legend());
    }
    const legend = () => h('ul', { class: 'ch-legend', 'aria-label': t('chess.legend') }, ['free', 'booked', 'sold', 'overdue', 'onrequest'].map((k) => h('li', null, h('i', { class: 'ch-sw st-' + k }), t('chess.st.' + k))));

    function grid() {
      const wrap = h('div', { class: 'stack ch-grids' });
      const tip = h('div', { class: 'ch-tip', role: 'tooltip', hidden: true });
      const fine = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
      const redraw = () => {
        wrap.replaceChildren(...shown().map((b) => blockGrid(b)));
      };
      function blockGrid(b) {
        const homes = b.floors.filter((f) => f.number > 0), below = b.floors.filter((f) => f.number <= 0);
        const width = Math.max(1, ...b.floors.map((f) => f.units.length));
        const rows = (floors) => floors.map((f) => h('div', { class: 'ch-row', role: 'row' },
          h('span', { class: 'ch-floor num', role: 'rowheader' }, S.floorNo(f.number)),
          h('div', { class: 'ch-cells', style: { '--n': width } }, f.units.map((u) => cell(b, f, u))),
          h('span', { class: 'ch-fsum num', title: t('chess.floorSold', { a: f.sold, b: f.total }) }, f.sold + '/' + f.total)));
        return h('section', { class: 'pm-card ch-block' },
          shown().length > 1 || o.title ? h('h3', { class: 'pm-h' }, b.blockCode ? t('chess.blockN', { b: b.blockCode }) : b.name, h('span', { class: 'pm-sub' }, ' · ' + t('chess.soldOf', { a: b.totals.sold, b: b.totals.total }))) : null,
          h('div', { class: 'ch-scroll' }, h('div', { class: 'ch-table', role: 'table', 'aria-label': (b.blockCode ? t('chess.blockN', { b: b.blockCode }) : b.name) + ': ' + t('chess.grid') }, rows(homes))),
          below.length ? h('div', { class: 'ch-below' }, h('h4', { class: 'pm-label' }, t('chess.below')), h('div', { class: 'ch-scroll' }, h('div', { class: 'ch-table', role: 'table', 'aria-label': t('chess.below') }, rows(below)))) : null);
      }
      function cell(b, f, u) {
        const on = passes(u, fl);
        const k = st(u);
        const label = unitLabel(b, u) + ', ' + t('chess.c.floor').toLowerCase() + ' ' + S.floorNo(f.number) + ', ' + statusText(u) + (u.deal && data.money ? ', ' + u.deal.paidPercent + ' %' : '');
        const c = h('button', { type: 'button', class: 'ch-cell st-' + k + (u.overdue ? ' late' : '') + (on ? '' : ' off'), 'aria-label': label, 'data-id': u.id,
          onclick: () => { tip.hidden = true; openCard(b, f, u, data.money); } },
          h('b', { class: 'num' }, S.unitCode(kindOf(u), u.number)),
          h('small', { class: 'num' }, (S.isHome({ kind: kindOf(u) }) ? S.fmt.rooms(u.rooms) + ' · ' : '') + String(Math.round(u.area * 10) / 10).replace('.', ',')),
          u.deal && data.money ? h('i', { class: 'ch-pay', style: { '--p': u.deal.paidPercent + '%' }, 'aria-hidden': 'true' }) : null);
        if (fine) {
          c.addEventListener('mouseenter', () => showTip(c, b, f, u));
          c.addEventListener('mouseleave', () => { tip.hidden = true; });
        }
        return c;
      }
      function showTip(c, b, f, u) {
        tip.replaceChildren(h('b', null, unitLabel(b, u)), cardBody(b, f, u, data.money));
        tip.hidden = false;
        const r = c.getBoundingClientRect(), box = el.getBoundingClientRect();
        const w = 300; let x = r.right - box.left + 8; if (x + w > box.width) x = Math.max(0, r.left - box.left - w - 8);
        tip.style.left = x + 'px'; tip.style.top = Math.max(0, r.top - box.top - 10) + 'px';
      }
      redraw();
      return h('div', { class: 'stack ch-gridwrap' }, filters(redraw), wrap, tip);
    }

    // ---------- 3D ----------
    function stage3d() {
      const stage = h('div', { class: 'ch-stage', role: 'region', 'aria-label': t('chess.3dTitle') });
      const paintSeg = h('div', { class: 'pm-seg', role: 'group', 'aria-label': t('chess.paint') }, ['status', 'pay', 'late'].map((k) =>
        h('button', { type: 'button', class: paint === k ? 'on' : '', 'aria-pressed': String(paint === k), 'data-paint': k, onclick: () => { paint = k; S.$$('button', paintSeg).forEach((x) => { x.classList.toggle('on', x.dataset.paint === k); x.setAttribute('aria-pressed', String(x.dataset.paint === k)); }); legendBox.replaceChildren(legend3d()); applyPaint(); } }, t('chess.paint.' + k))));
      const legendBox = h('div', { class: 'ch-legend3d' }, legend3d());
      const note = h('p', { class: 'pm-sub' }, t('chess.3dNote'));
      (async () => {
        stage.replaceChildren(S.skeleton(1, 320));
        try {
          const bs = await S.api.buildings();
          const sel = shown().map((b) => b.id);
          const blocks = bs.filter((b) => sel.includes(b.id));
          const withShape = blocks.filter((b) => b.blockCode && b.footprint);
          let site = null; try { site = await S.api.sitePlan(); } catch (e) { site = null; }
          const complex = withShape.length === blocks.length && blocks.length ? { site: block === 'all' ? site : null, blocks: blocks.map((b) => ({ id: b.id, code: b.blockCode, name: b.name, footprint: b.footprint,
            position: b.sitePosition || { x: 0, y: 0, rotationDeg: 0 }, setbacks: b.setbacks || [], floors: b.floorsCount, elevators: b.elevators || null, amenities: [] })) } : null;
          const list = [];
          shown().forEach((b) => b.floors.forEach((f) => f.units.forEach((u) => list.push({ id: u.id, block: complex ? b.blockCode : null, floor: f.number, planSlot: u.planSlot, number: u.number,
            status: st(u), rooms: u.rooms, area: u.area, price: u.price, kind: kindOf(u), _b: b, _f: f, _u: u }))));
          await load3d();
          if (!alive || !stage.isConnected) return;
          stage.replaceChildren();
          const floors = Math.max(1, ...shown().map((b) => b.floorsCount || 0), ...list.map((a) => a.floor));
          house = S.House3D.create(stage, { floors, onSelectApartment: (a) => { if (a && a._u) openCard(a._b, a._f, a._u, data.money); } });
          house.setData(list, complex);
          applyPaint();
          house.setAutoRotate && house.setAutoRotate(false);
        } catch (e) {
          S.logError && S.logError(e);
          stage.replaceChildren(h('div', { class: 'empty' }, t('house.no3d')));
        }
      })();
      return h('div', { class: 'stack' }, h('div', { class: 'pm-filters' }, paintSeg, h('span', { class: 'pm-spacer' }), legendBox), stage, note);
    }
    function palette(a) {
      const u = a && a._u; if (!u) return null;
      if (paint === 'pay') {
        if (!u.deal) return st(u) === 'booked' ? BOOKED : NO_DEAL;
        const p = u.deal.paidPercent; if (p >= 100) return PAID_FULL;
        return (PAY.find(([lim]) => p < lim) || PAY[PAY.length - 1])[1];
      }
      if (paint === 'late') return u.overdue ? LATE : st(u) === 'sold' ? ON_TIME : st(u) === 'booked' ? BOOKED : NO_DEAL;
      return null;
    }
    function applyPaint() { if (house && house.setPalette) house.setPalette(paint === 'status' ? null : palette); }
    function legend3d() {
      const sw = (c, l) => h('li', null, h('i', { class: 'ch-sw', style: { background: hex(c) } }), l);
      const S3 = S.House3D ? S.House3D.STATUS_COLOR : { free: 0x2fd6a3, booked: 0xffb030, sold: 0x252c3b, onrequest: 0x6f8bff };
      const items = paint === 'pay'
        ? [sw(PAY[0][1], '0–25 %'), sw(PAY[1][1], '25–50 %'), sw(PAY[2][1], '50–75 %'), sw(PAY[3][1], '75–99 %'), sw(PAID_FULL, '100 %'), sw(BOOKED, t('chess.st.booked')), sw(NO_DEAL, t('chess.noDeal'))]
        : paint === 'late' ? [sw(LATE, t('chess.st.overdue')), sw(ON_TIME, t('chess.onTime')), sw(BOOKED, t('chess.st.booked')), sw(NO_DEAL, t('chess.noDeal'))]
          : ['free', 'booked', 'sold', 'onrequest'].map((k) => sw(S3[k], t('chess.st.' + k)));
      return h('ul', { class: 'ch-legend', 'aria-label': t('chess.legend') }, items);
    }

    // ---------- стороны ----------
    function sidesModal(b) {
      if (!b) return;
      const slots = new Map();
      b.floors.filter((f) => f.number > 0).forEach((f) => f.units.forEach((u) => { if (!slots.has(u.planSlot)) slots.set(u.planSlot, u); }));
      const rows = [...slots.keys()].sort((x, y) => x - y).map((slot) => {
        const u = slots.get(slot);
        const side = S.select('side', [['', '—']].concat(SIDES.map((k) => [k, t('chess.side.' + k)])), u.side || '', { 'aria-label': t('chess.c.side') + ' ' + (slot + 1) });
        const out = S.select('outlook', [['', '—']].concat(OUTLOOKS.map((k) => [k, t('chess.out.' + k)])), u.outlook || '', { 'aria-label': t('chess.outlook') + ' ' + (slot + 1) });
        return { slot, side, out, el: h('tr', null, h('td', null, t('chess.slot', { n: slot + 1 }), h('div', { class: 'pm-sub' }, S.fmt.rooms(u.rooms) + ' · ' + S.fmt.area(u.area))), h('td', null, side), h('td', null, out)) };
      });
      const from = S.input('from', { type: 'number', inputmode: 'numeric', min: 1, placeholder: '1' }), to = S.input('to', { type: 'number', inputmode: 'numeric', min: 1, placeholder: String(b.floorsCount || '') });
      const body = h('div', { class: 'stack' }, h('p', { class: 'hint' }, t('chess.sidesHint')),
        h('div', { class: 'tbl-wrap' }, h('table', { class: 'tbl' }, h('thead', null, h('tr', null, h('th', null, t('chess.slotCol')), h('th', null, t('chess.c.side')), h('th', null, t('chess.outlook')))), h('tbody', null, rows.map((r) => r.el)))),
        h('div', { class: 'grid g2' }, S.field(t('chess.fromFloor'), from), S.field(t('chess.toFloor'), to)));
      const md = S.modal({ title: t('chess.sides') + ' — ' + (b.blockCode ? t('chess.blockN', { b: b.blockCode }) : b.name), body, wide: true, actions: [
        h('button', { type: 'button', class: 'btn ghost', onclick: () => md.close() }, t('common.cancel')),
        h('button', { type: 'button', class: 'btn', onclick: (e) => S.busy(e.currentTarget, async () => {
          try {
            const r = await S.api.saveSides(b.id, { items: rows.map((x) => ({ planSlot: x.slot, side: x.side.value || null, outlook: x.out.value || null })), fromFloor: from.value ? +from.value : null, toFloor: to.value ? +to.value : null });
            md.close(); S.toast(t('chess.sidesSaved', { n: r.updated })); load();
          } catch (err) { S.err(err); }
        }) }, t('common.save'))] });
    }

    function destroy() { alive = false; clearInterval(watch); if (house) { house.destroy(); house = null; } }
    load();
    return { el, destroy, reload: load };
  }

  S.chess = { view };
})();
