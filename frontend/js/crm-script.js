/* Management workspace: owner, building admin and the positions inside an organization (manager, accountant, content). */
(function () {
  const S = (window.S = window.S || {});
  const h = (...a) => S.h(...a);
  const t = (...a) => S.t(...a);
  S.views = S.views || {};
  const STAGES = ['Lead', 'Showing', 'Booking', 'Contract', 'Payment', 'Completed', 'Cancelled'];
  const has = (...r) => S.api.has(...r);
  // R-11: demo access «только просмотр и чат» — buttons that change data are not shown at all (the server answers 403 anyway).
  const ro = () => S.api.isReadOnly();
  // Sales actions (create deals, move stages, build plans) and money actions; leaders can do both.
  const sales = () => has('Manager') && !ro();

  // «Сформировать договор»: a template, the check (the number the contract will get, the missing data), then the PDF.
  async function generateContract(dealId, done) {
    let list;
    try { list = await S.api.contractTemplates(); } catch (e) { S.err(e); return; }
    if (!list.length) { S.toast(t('ctr.gen.noTemplates'), 'warn'); return; }
    list.sort((a, b) => (b.isActive - a.isActive) || a.name.localeCompare(b.name));
    const sel = S.select('template', list.map((tp) => [tp.id, tp.name + ' · ' + t('ctr.kind.' + tp.kind) + ' · ' + tp.lang.toUpperCase() + (tp.isActive ? '' : ' · ' + t('ctr.gen.inactive'))]), list[0].id);
    const info = h('div', { class: 'stack ctr-check', 'aria-live': 'polite' });
    const go = h('button', { class: 'btn', type: 'button', disabled: true }, t('ctr.gen.do'));
    // Audit 03.12, item 20: the company's requisites (org.*) are filled in «Договоры → Реквизиты» — say where, with a link
    // for the owner (others ask the owner); no PDF with blank lines is formed (the server refuses it too).
    const orgMissing = (items) => items.some((m) => String(m.key || '').startsWith('org.'));
    const toRequisites = () => { md.close(); S.crmGo('contracts'); setTimeout(() => { const c = document.querySelector('.ctr-req'); if (c) c.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 500); };
    const missingBox = (items) => h('div', { class: 'form-err ctr-missing' }, h('b', null, t('ctr.gen.missing')), h('ul', null, items.map((m) => h('li', null, m.label))),
      orgMissing(items) ? (S.api.isOwner() ? h('p', null, h('button', { class: 'btn ghost sm', type: 'button', onclick: toRequisites }, t('ctr.gen.fillRequisites'))) : h('p', null, t('ctr.gen.askOwner'))) : null,
      // The buyer is a party of the contract: their passport data are filled in the «Данные покупателя» window.
      items.some((m) => m.key === 'buyer.identity') ? h('p', null, h('button', { class: 'btn ghost sm', type: 'button', onclick: async () => { if (await S.docs.buyerModal(dealId)) check(); } }, t('odoc.id.fill'))) : null);
    const check = async () => {
      go.disabled = true; info.replaceChildren(S.skeleton(2, 24));
      try {
        const p = await S.api.previewContract(dealId, sel.value);
        info.replaceChildren(
          h('p', null, h('b', null, t('ctr.gen.number') + ': '), p.numberPreview, ' ', h('span', { class: 'muted' }, p.numberIsNew ? t('ctr.gen.numberNew') : t('ctr.gen.numberSame'))),
          p.missing.length ? missingBox(p.missing) : h('p', { class: 'chip Active ok' }, t('ctr.gen.ready')));
        go.disabled = p.missing.length > 0;
      } catch (e) { info.replaceChildren(h('div', { class: 'form-err' }, e.message)); }
    };
    sel.addEventListener('change', check);
    go.addEventListener('click', (e) => S.busy(e.currentTarget, async () => {
      try { const r = await S.api.generateContract(dealId, sel.value); md.close(); S.toast(t('ctr.gen.done', { n: r.contractNumber, v: r.version }), 'ok'); done(); }
      catch (ex) {
        const missing = ex.data && Array.isArray(ex.data.missing) ? ex.data.missing : null;
        info.replaceChildren(missing ? missingBox(missing) : h('div', { class: 'form-err' }, ex.message));
      }
    }));
    const md = S.modal({ title: t('ctr.gen.title'), body: h('div', { class: 'stack' }, S.field(t('ctr.gen.template'), sel), info), actions: [go] });
    check();
  }
  const money = () => has('Accountant');
  const STAFF_POSITIONS = ['ObjectAdmin', 'Manager', 'Accountant', 'Content'];

  // Sign-in code of an invited employee: the owner or building admin sets it in the form and tells it to the person
  // themselves — mail is not needed for it. 8 digits or Latin letters (the server checks the same: not all the same, not in a row).
  // The field is visible and editable; a random 8-digit code is offered so the form can be sent at once.
  const staffCode = {
    generate() {
      for (;;) {
        const b = new Uint32Array(8); crypto.getRandomValues(b);
        const c = Array.from(b, (x) => String(x % 10)).join('');
        if (!/^(\d)\1+$/.test(c) && !'0123456789'.includes(c) && !'9876543210'.includes(c)) return c;
      }
    },
    field() {
      const input = S.input('password', { value: staffCode.generate(), maxlength: 8, minlength: 8, required: true, spellcheck: 'false', autocapitalize: 'off', class: 'inp num staff-code' });
      const again = h('button', { class: 'btn ghost sm', type: 'button', onclick: () => { input.value = staffCode.generate(); input.focus(); } }, t('inv.codeNew'));
      const fld = S.field(t('inv.code'), input, t('inv.codeHint'));
      fld.insertBefore(h('div', { class: 'row staff-code-row' }, input, again), fld.querySelector('.hint'));
      return { input, field: fld };
    },
    // The browser check repeats the server rules so the person sees the problem at once (the server checks again).
    error(v) {
      if (!v) return t('inv.codeRequired');
      if (!/^[A-Za-z0-9]{8}$/.test(v)) return t('inv.codeFormat');
      if (/^(.)\1+$/i.test(v)) return t('inv.codeSame');
      if (/^\d+$/.test(v) && ('0123456789'.includes(v) || '9876543210'.includes(v))) return t('inv.codeSeq');
      return null;
    },
    // After the employee is created: the login and the code the leader has just set, to pass on in person.
    // emailSent false — the mail is not set up or did not arrive; the code works anyway.
    show(email, code, emailSent) {
      const copy = h('button', { class: 'btn ghost', type: 'button', onclick: async () => {
        try { await navigator.clipboard.writeText(t('inv.copyText', { e: email, c: code })); S.toast(t('inv.copied'), 'ok'); } catch (e) { S.toast(t('inv.copyFail'), 'warn'); }
      } }, t('inv.copy'));
      const md = S.modal({ title: t('inv.created'), body: h('div', { class: 'stack' },
        h('p', null, t('inv.createdText')),
        h('dl', { class: 'kv staff-code-card' }, h('dt', null, t('login.email')), h('dd', null, h('b', null, email)), h('dt', null, t('inv.code')), h('dd', null, h('b', { class: 'num staff-code-value' }, code))),
        h('p', { class: emailSent ? 'hint' : 'staff-code-warn', role: 'status' }, emailSent ? t('inv.mailSent', { e: email }) : t('inv.mailNotSent'))),
        actions: [copy, h('button', { class: 'btn', type: 'button', onclick: () => md.close() }, t('common.ok'))] });
      return md;
    }
  };

  // Ids are GUIDs in the real API and numbers in the demo: show a short readable part.
  // The API issues UUIDv7 — they start with a timestamp, so the tail is what tells two ids apart.
  const shortId = (id) => (typeof id === 'string' && id.length > 12 ? id.replace(/-/g, '').slice(-8).toUpperCase() : id);
  function toObj(x) { if (!x) return {}; if (Array.isArray(x)) { const o = {}; x.forEach((i) => { o[S.pick(i, ['stage', 'status', 'name', 'key'], '')] = S.pick(i, ['count', 'value', 'total'], 0); }); return o; } const o = {}; Object.keys(x).forEach((k) => { o[k.charAt(0).toUpperCase() + k.slice(1)] = x[k]; }); return o; }

  S.views.crm = function (root) {
    if (!S.api.isAuthed) return S.views.login(root);
    if (!S.api.isStaff()) { root.appendChild(h('div', { class: 'wrap page-in' }, h('div', { class: 'card login-card login' }, h('h2', null, t('crm.notStaff')), h('div', { class: 'row', style: { marginTop: '14px' } }, h('button', { class: 'btn', onclick: () => S.go(S.homeFor(S.api.user)) }, S.api.isPlatform() ? '← ' + t('nav.platform') : t('cab.toCrm')))))); return () => {}; }
    // A new owner without buildings gets the setup wizard instead of an empty workspace — once per organization.
    const wizardKey = 'binosoz.wizard.done.' + S.api.user.organizationId;
    if (S.api.isOwner() && !S.store.get(wizardKey)) {
      const box = h('div', { class: 'wrap page-in' }, S.skeleton(3, 60)); root.appendChild(box);
      const finish = () => { S.store.set(wizardKey, '1'); S.clear(root); S.views.crm(root); };
      S.api.buildings().then((bs) => (bs.length ? finish() : wizard(box, finish)), finish);
      return () => {};
    }
    const page = h('div', { class: 'page-in' }); root.appendChild(page);
    // Which developer and which buildings this workspace is about.
    // The context line («Организация: … · Дом: …» and «Все разделы») heads the content column, not the page: the menu then
    // starts right under the top bar and its AI row stays on screen at any window height (stage 2, A1).
    const ctx = h('div', { class: 'ctx-line' });
    const roBanner = ro() ? h('p', { class: 'ro-banner', role: 'status' }, '👁 ', t('ro.banner')) : null;
    // Audit 03.12, item 42: the organization and the building(s) are labelled — «Организация: Rich Tower · Дом: Rich Towers».
    S.api.buildings().then((bs) => {
      S.crmBuildings = bs; const u = S.api.user;
      const mine = u.buildingIds.length ? bs.filter((b) => u.buildingIds.includes(b.id)).map((b) => b.name) : [];
      ctx.replaceChildren(h('span', { class: 'muted' }, t('crm.ctxOrg') + ' '), h('b', null, u.organizationName || ''),
        h('span', { class: 'muted' }, ' · ' + t('role.' + u.role, null, u.role) + ' · ' + (mine.length ? t(mine.length > 1 ? 'crm.ctxBuildings' : 'crm.ctxBuilding') + ' ' : '')),
        mine.length ? h('b', null, mine.join(', ')) : h('span', { class: 'muted' }, t('crm.allBuildings')), menuBtn || '');
    }).catch(() => {});
    const items = [];
    const add = (key, label, icon, group, ok) => { if (ok) items.push({ key, label, icon, group }); };
    // The owner's cabinet in the «Премиум» design: four pages instead of one long overview (owner's decision of 05.12).
    const ownerPages = (S.api.user.roles || []).includes('Owner') && !S.isDemo() && !!S.owner;
    const OWNER_ICONS = { ownOverview: 'gauge', ownMoney: 'coins', ownSales: 'trend', ownObjects: 'blocks' };
    S.owner && S.owner.PAGES.forEach((k) => add(k, t('pm.nav.' + k), OWNER_ICONS[k], t('crm.g.owner'), ownerPages));
    // Stage 2: the building admin and the accountant get their own «Обзор» in the «Премиум» design; the owner has his four
    // pages, so the sales overview is not a second «Обзор» in his menu (C). The sales overview stays for managers.
    const roles = S.api.user.roles || [];
    const adminPage = !ownerPages && roles.includes('ObjectAdmin') && !S.isDemo() && !!S.owner;
    const accPage = !ownerPages && !adminPage && roles.includes('Accountant') && !roles.includes('Manager') && !S.isDemo() && !!S.owner;
    add('adminOverview', t('crm.dashboard'), 'gauge', t('crm.g.main'), adminPage);
    add('accOverview', t('crm.dashboard'), 'gauge', t('crm.g.main'), accPage);
    add('dashboard', t('crm.dashboard'), 'chart', t('crm.g.sales'), has('Manager', 'Accountant') && !ownerPages && !adminPage && !accPage);
    add('pipeline', t('crm.pipeline'), 'kanban', t('crm.g.sales'), has('Manager'));
    add('leads', t('crm.leads'), 'inbox', t('crm.g.sales'), has('Manager'));
    // An accountant reads deals too (to post the first payment); creating deals and moving stages stays with sales.
    add('deals', t('crm.deals'), 'handshake', t('crm.g.sales'), has('Manager', 'Accountant'));
    add('customers', t('crm.customers'), 'user', t('crm.g.sales'), has('Manager'));
    add('templates', t('tpl.title'), 'template', t('crm.g.sales'), has('Manager') && !S.isDemo());
    // Buyers' reviews: publish on the site, hide, reply (audit 03.12, item 37).
    add('reviews', t('rev.crmTitle'), 'star', t('crm.g.sales'), has('Manager') && !S.isDemo());
    add('chats', t('chats.title'), 'chat', t('crm.g.sales'), has('Manager', 'Accountant'));
    add('payments', t('crm.payments'), 'card', t('crm.g.finance'), has('Accountant'));
    add('debts', t('crm.debts'), 'alarm', t('crm.g.finance'), has('Accountant'));
    add('cash', t('cash.title'), 'cash', t('crm.g.finance'), has('Accountant') && !S.isDemo());
    add('rate', t('crm.rate'), 'exchange', t('crm.g.finance'), has('Accountant'));
    // Buyers' demo wallets (mask and balance): the accountant, the owner and the building admin.
    add('wallets', t('wal.crmTitle'), 'wallet', t('crm.g.finance'), S.wallet.canSee());
    // The developer's view of a building: construction, sales and money on one card (owner and building admin).
    add('project', t('proj.title'), 'crane', t('crm.g.catalog'), S.api.isLeader() && !S.isDemo());
    // Leaders manage buildings; a manager uses the apartment lists to book and sell.
    add('objects', t(ownerPages ? 'obj.titleList' : 'obj.title'), 'home', t('crm.g.catalog'), S.api.isLeader() || has('Manager'));
    // Floor plans: leaders and managers book from the drawing (the demo backend has no plans).
    add('plan', t('fplan.title'), 'floorplan', t('crm.g.catalog'), (S.api.isLeader() || has('Manager')) && !S.isDemo());
    add('catalog', t('crm.catalog'), 'building', t('crm.g.catalog'), has('Content'));
    add('construction', t('crm.construction'), 'brick', t('crm.g.catalog'), has('Content'));
    // Materials live inside «Стройка»; an accountant has no such section, so a separate item (not in the owner's menu).
    add('materials', t('mat.title'), 'box', t('crm.g.finance'), S.materials.canSee() && !has('Content'));
    // Renovation orders after the buyer's approved variant (KLASS_REMONT_RAQAM PR В): stages, workers, photos, purchase list.
    // Owner and building admin find it as a tab of «Рабочие» (the crew comes from there); the content manager — here.
    add('repairs', t('rro.crmTitle'), 'roller', t('crm.g.catalog'), !!S.renovationCrm && has('Content') && !(S.api.user.roles || []).some((r) => r === 'Owner' || r === 'ObjectAdmin') && !S.isDemo());
    // Workers (усто) on site and their daily attendance: the owner and the building admin only (not people who sign in).
    add('workers', t('crm.workers'), 'helmet', t('crm.g.catalog'), (S.api.user.roles || []).some((r) => r === 'Owner' || r === 'ObjectAdmin') && !S.isDemo());
    add('users', t('crm.users'), 'users', t('crm.g.system'), S.api.isLeader());
    add('audit', t('crm.audit'), 'journal', t('crm.g.system'), S.api.isOwner());
    add('contracts', t('ctr.title'), 'scroll', t('crm.g.system'), S.api.isOwner() && !S.isDemo());
    add('settings', t('set.title'), 'gear', t('crm.g.system'), S.api.isOwner());
    // «Клиенты» live at #clients (and #clients/new — the tab «Новые»); #customers still opens them.
    items.filter((it) => it.key === 'customers').forEach((it) => { it.hash = 'clients'; });
    // The owner runs the business, not the daily work: a short menu by default (overview, project, buildings, workers, debts,
    // people, audit, contracts, settings). The rest stays reachable — «Все разделы» or «Войти как» a staff member;
    // server rights do not change. A link to a hidden section (/crm#leads) opens the full menu.
    const OWNER_CORE = ownerPages
      ? ['ownOverview', 'ownMoney', 'ownSales', 'ownObjects', 'workers', 'debts', 'reviews', 'users', 'audit', 'contracts', 'settings']
      : ['dashboard', 'project', 'objects', 'workers', 'debts', 'reviews', 'users', 'audit', 'contracts', 'settings'];
    const FULL_KEY = 'binosoz.crm.fullMenu';
    const shortable = S.api.isOwner() && !S.api.impersonating && items.some((i) => !OWNER_CORE.includes(i.key));
    const fromHash = S.wsHash(items).key;
    let full = !shortable || S.store.get(FULL_KEY) === '1' || (items.some((i) => i.key === fromHash) && !OWNER_CORE.includes(fromHash));
    const visible = () => (full ? items : items.filter((i) => OWNER_CORE.includes(i.key)));
    const menuBtn = shortable ? h('button', { class: 'btn ghost sm crm-menu-toggle', type: 'button', 'aria-pressed': String(full), onclick: () => {
      full = !full; S.store.set(FULL_KEY, full ? '1' : '0');
      menuBtn.textContent = t(full ? 'crm.menuShort' : 'crm.menuFull'); menuBtn.setAttribute('aria-pressed', String(full));
      const list = visible(); ws.setItems(list);
      if (!list.some((i) => i.key === ws.current)) ws.go(list[0].key);
    } }, t(full ? 'crm.menuShort' : 'crm.menuFull')) : null;
    if (menuBtn) ctx.appendChild(menuBtn);
    const user = S.api.user;
    const ws = S.workspace(visible(), visible()[0].key, (k, main) => { S.clear(main); main.append(ctx); if (roBanner) main.append(roBanner); main.append(h('h1', null, items.find((i) => i.key === k).label), h('p', { class: 'sub' }, t('crm.sub.' + k))); const body = h('div', { class: 'stack' }); main.appendChild(body); try { views[k](body); } catch (e) { body.appendChild(h('div', { class: 'form-err' }, e.message)); console.error(e); } }, { topTabs: true });
    page.appendChild(ws.el);
    // The section from the address (/crm#leads) or the first one.
    queueMicrotask(() => ws.go(ws.current));
    // A section hidden by the owner's short menu (a button inside another section leads there) opens the full menu first.
    const openTab = (k) => {
      if (!full && items.some((i) => i.key === k) && !OWNER_CORE.includes(k)) { full = true; if (menuBtn) { menuBtn.textContent = t('crm.menuShort'); menuBtn.setAttribute('aria-pressed', 'true'); } ws.setItems(items); }
      ws.go(k);
    };
    S.crmGo = openTab;
    // Unread messages from buyers across all conversations, on the section's label.
    const chatsItem = items.find((i) => i.key === 'chats');
    S.crmChatBadge = () => { if (chatsItem) S.api.chats().then((l) => { chatsItem.badge = l.reduce((s, c) => s + (c.unread || 0), 0) || null; ws.redraw(); }).catch(() => {}); };
    S.crmChatBadge();

    /* ---------- views ---------- */
    const views = {
      ...(S.owner ? S.owner.views : {}),
      ...(S.renovationCrm ? S.renovationCrm.views : {}),
      async dashboard(body) {
        body.replaceChildren(S.skeleton(4, 80));
        // Statistics for everyone who sees the overview; the sales funnel below only for sales. An accountant gets a financial
        // overview instead (audit 03.12, item 40): receipts, debts, cash, upcoming payments — no leads or conversion.
        const [st, salesRows] = await Promise.all([S.api.stats(), S.api.statsSales().catch(() => [])]);
        // An accountant without sales rights has the «Премиум» finance overview (stage 2).
        if (!has('Manager') && S.owner) { S.owner.views.accOverview(body); return; }
        const statsPart = statsBlock(st, salesRows);
        const [sumRaw, rate] = await Promise.all([S.api.summary(), S.api.rate().catch(() => null)]);
        const r = sumRaw || {};
        const stages = toObj(S.pick(r, ['dealsByStage', 'stages', 'deals'], {}));
        const k = (key, def) => S.pick(r, key, def);
        const kp = [[t('dash.leads'), k(['openLeads', 'leads', 'leadsCount', 'newLeads'], 0), 'var(--info)'], [t('dash.bookings'), k(['activeBookings', 'bookings'], 0), 'var(--warn)'], [t('dash.expiring'), k(['expiringBookings', 'expiring', 'expiringSoon'], 0), 'var(--bad)']];
        const total = Object.values(stages).reduce((s, x) => s + (+x || 0), 0) || 1;
        body.replaceChildren(...statsPart,
          h('h3', { class: 'dash-section' }, t('stats.funnel')),
          h('div', { class: 'kpis' }, kp.map(([l, v, c]) => h('div', { class: 'card kpi', style: { '--k': c } }, h('span', null, l), h('b', null, v), h('i')))),
          h('div', { class: 'grid g2' }, moneyCard(st),
            h('div', { class: 'card' }, h('h3', null, t('dash.byStage')), STAGES.map((s) => { const n = +stages[s] || 0; return h('div', { class: 'hbar' }, S.stageChip(s), S.bar((n / total) * 100), h('b', { class: 'num', style: { textAlign: 'right' } }, n)); }),
              rate && rate.rate ? h('p', { class: 'hint', style: { marginTop: '14px' } }, t('dash.rate', { r: rate.rate, d: S.fmt.date(rate.date) })) : h('p', { class: 'hint', style: { marginTop: '14px' } }, t('dash.noRate')),
              r.salesNote === 'usdWithoutRate' ? h('p', { class: 'hint' }, t('dash.usdNoRate')) : null)),
          S.isDemo() ? null : salesCharts(),
          // «Сэкономлено бумаги»: pages of the PDFs issued online and uploaded, by month (GET /stats/green).
          S.eco && !S.isDemo() ? S.eco.paperCard() : null);
      },

      async pipeline(body) {
        body.replaceChildren(S.skeleton(4, 120));
        const cols = await S.api.pipeline();
        const board = h('div', { class: 'kanban' }, cols.filter((c) => c.stage !== 'Cancelled').map((c) => h('div', { class: 'col' }, h('h4', null, h('span', null, t('stage.' + c.stage)), h('span', { class: 'badge' }, c.items.length)),
          c.items.length ? c.items.map((it) => card(it, c.stage)) : h('div', { class: 'hint', style: { padding: '10px 6px' } }, t('pipe.empty')))));
        body.replaceChildren(board);
        function card(it, stage) {
          const kind = it.kind || (stage === 'Lead' && !it.dealId && !it.apartmentNumber ? 'lead' : stage === 'Booking' && (it.expiresAt || it.expires) ? 'booking' : 'deal');
          const title = it.title || it.name || it.customerName || '#' + it.id;
          const sub = it.subtitle || it.phone || '';
          return h('div', { class: 'kcard', tabindex: 0, role: 'button', onclick: () => open(kind, it), onkeydown: (e) => { if (e.key === 'Enter') open(kind, it); } },
            h('b', null, title), sub ? h('small', null, sub) : null, it.comment ? h('small', null, it.comment) : null,
            it.price ? h('small', { class: 'num' }, S.fmt.money(it.price, it.currency)) : null, it.expiresAt ? h('div', { style: { marginTop: '6px' } }, S.cd(it.expiresAt)) : null);
        }
        function open(kind, it) {
          if (kind === 'lead') return leadModal(it.id, () => ws.go('pipeline'));
          if (kind === 'booking') return bookingModal(it, () => ws.go('pipeline'));
          return dealDrawer(it.dealId || it.id, () => ws.go('pipeline'));
        }
      },

      async leads(body) {
        let filter = 'all'; const holder = h('div');
        // «Без дома» — заявки, у которых дом ещё не известен (обращение нового покупателя): их видят все сотрудники продаж.
        const bar = h('div', { class: 'toolbar' }, h('div', { class: 'pill-group' }, ['all', 'New', 'InProgress', 'Closed', 'noBuilding'].map((s) => h('button', { class: 'pill' + (filter === s ? ' on' : ''), onclick: (e) => { filter = s; S.$$('.pill', bar).forEach((p) => p.classList.remove('on')); e.currentTarget.classList.add('on'); draw(); } }, s === 'all' ? t('filter.all') : s === 'noBuilding' ? t('cust.noBuilding') : t('lead.st.' + s)))));
        body.replaceChildren(bar, holder);
        // Call or write straight from the list; the click on the row itself still opens the lead.
        const digits = (p) => String(p || '').replace(/\D/g, '');
        const contact = (l) => (digits(l.phone) ? h('span', { class: 'row', style: { gap: '6px', flexWrap: 'nowrap', justifyContent: 'flex-end' } },
          h('a', { class: 'btn soft sm', href: 'tel:+' + digits(l.phone), onclick: (e) => e.stopPropagation() }, t('lead.call')),
          h('a', { class: 'btn ghost sm', href: 'https://t.me/+' + digits(l.phone), target: '_blank', rel: 'noopener', onclick: (e) => e.stopPropagation() }, t('lead.write'))) : '');
        let list = []; const draw = () => holder.replaceChildren(S.tbl([{ label: t('lead.name'), render: (l) => h('b', null, l.name) }, { label: t('f.phone'), render: (l) => l.phone }, { label: t('lead.message'), render: (l) => (l.comment ? h('span', { class: 'lead-msg', title: l.comment }, l.comment) : '') }, { label: t('lead.date'), render: (l) => S.fmt.dt(l.createdAt) }, { label: t('lead.source'), render: (l) => t('lead.src.' + l.source, null, l.source) }, { label: t('cust.building'), render: (l) => buildingCell(l.buildingId) }, { label: t('lead.assignee'), render: (l) => l.assignee }, { label: t('deal.stage'), render: (l) => S.chip(l.status, t('lead.st.' + l.status, null, l.status)) }, { label: '', r: true, render: contact }], list.filter((l) => filter === 'all' || (filter === 'noBuilding' ? !l.buildingId : l.status === filter)), { onRow: (l) => leadModal(l.id, load), empty: t('lead.none') }));
        const load = async () => { holder.replaceChildren(S.skeleton(5, 38)); list = await S.api.leads(); draw(); }; load();
      },

      async deals(body) {
        let stage = 'all', q = '', bfilter = ''; const holder = h('div'); let list = [];
        // Audit 03.12, item 33: which building — a column and a filter (several buildings only).
        const bsAll = orderBuildings(S.crmBuildings || (await S.api.buildings().catch(() => [])));
        const bpick = bsAll.length > 1 ? S.select('building', [['', t('crm.allBuildings')]].concat(bsAll.map((b) => [b.name, b.name])), '', { 'aria-label': t('cust.building') }) : null;
        if (bpick) bpick.addEventListener('change', () => { bfilter = bpick.value; draw(); });
        const search = S.input('q', { type: 'search', placeholder: t('common.search'), 'aria-label': t('common.search') }); search.addEventListener('input', S.debounce(() => { q = search.value.toLowerCase(); draw(); }, 150));
        const bar = h('div', { class: 'toolbar' }, search, h('div', { class: 'pill-group' }, ['all', ...STAGES].map((s) => h('button', { class: 'pill' + (stage === s ? ' on' : ''), onclick: (e) => { stage = s; S.$$('.pill', bar).forEach((p) => p.classList.remove('on')); e.currentTarget.classList.add('on'); draw(); } }, s === 'all' ? t('filter.all') : t('stage.' + s)))), h('span', { class: 'spacer' }), sales() ? h('button', { class: 'btn ghost', type: 'button', onclick: () => renovationRequestsModal(load) }, t('rr.requests')) : null, sales() ? h('button', { class: 'btn', onclick: () => newDealModal(load) }, S.icon('plus'), t('deal.new')) : null);
        S.$$('.btn svg', bar).forEach((s) => { s.style.cssText = 'width:16px;height:16px;stroke:currentColor;fill:none;stroke-width:2'; });
        if (bpick) bar.insertBefore(h('div', { style: { minWidth: '200px' } }, bpick), bar.children[1] || null);
        body.replaceChildren(bar, holder);
        const draw = () => holder.replaceChildren(S.tbl([
          { label: '#', render: (d) => shortId(d.id) }, bsAll.length > 1 || list.some((d) => d.buildingName) ? { label: t('cust.building'), render: (d) => d.buildingName || '' } : null,
          { label: t('deal.apt'), render: (d) => h('b', null, S.aptShort(d)) }, { label: t('deal.customer'), render: (d) => d.customerName }, { label: t('deal.stage'), render: (d) => S.stageChip(d.stage) },
          { label: t('deal.price'), r: true, num: true, render: (d) => S.fmt.money(d.price - d.discount, d.currency) },
          // The real API's list has no paid sum (it is in each deal's schedule): the column shows only when it is known.
          list.some((d) => d.paid !== null) ? { label: t('sch.paid'), r: true, num: true, render: (d) => S.fmt.money(d.paid, d.currency) } : null,
          { label: t('deal.manager'), render: (d) => d.managerName || managers[d.managerId] || '' }].filter(Boolean),
          list.filter((d) => (stage === 'all' || d.stage === stage) && (!bfilter || d.buildingName === bfilter) && (!q || (d.customerName + ' ' + d.apartmentNumber + ' ' + S.aptNum(d) + ' ' + (d.buildingName || '') + ' ' + (d.apartmentCode || '') + ' ' + d.id).toLowerCase().includes(q))), { onRow: (d) => dealDrawer(d.id, load), empty: t('deal.none') }));
        // The list carries the manager's id only: names come from the staff list (leaders may read it) and from the signed-in user.
        let managers = {};
        const loadManagers = async () => {
          const me = S.api.user || {}; const names = me.id ? { [me.id]: me.name } : {};
          if (S.api.isLeader()) (await S.api.users().catch(() => [])).forEach((u) => { names[u.id] = u.name; });
          return names;
        };
        async function load() { holder.replaceChildren(S.skeleton(5, 38)); [list, managers] = await Promise.all([S.api.deals(), loadManagers()]); draw(); } load();
        S.reloadDeals = load;
      },

      // Two tabs (owner's decision, 08.12): «Покупатели» — a booking, a deal or a lead exists (work with a building and the
      // developer), open by default; «Новые · N» — only signed up (or added) with none of them. The server counts it on the
      // fly (segment), so a buyer moves to «Покупатели» by itself as soon as a booking, a lead or a deal appears.
      // The tab is in the address (#clients/new); search and Excel work per tab. «Без дома» stays as a label and a filter.
      async customers(body) {
        let tab = ws.sub === 'new' ? 'new' : 'buyers', only = 'all', list = [], newCount = null;
        const holder = h('div'); const search = S.input('q', { type: 'search', placeholder: t('cust.search'), 'aria-label': t('cust.search') });
        const tabBtn = (k) => h('button', { class: tab === k ? 'on' : '', type: 'button', role: 'tab', 'aria-selected': String(tab === k), 'data-k': k,
          onclick: () => { if (tab === k) return; tab = k; ws.setSub(k === 'new' ? 'new' : ''); drawTabs(); hint.hidden = tab !== 'new'; load(); } },
          k === 'new' ? t('cust.tab.new') + (newCount === null ? '' : ' · ' + newCount) : t('cust.tab.buyers'));
        const tabs = h('div', { class: 'seg', role: 'tablist', 'aria-label': t('crm.customers'), style: { alignSelf: 'flex-start' } });
        const drawTabs = () => tabs.replaceChildren(tabBtn('buyers'), tabBtn('new'));
        const hint = h('p', { class: 'hint', hidden: tab !== 'new' }, t('cust.newHint'));
        const pills = h('div', { class: 'pill-group' }, ['all', 'noBuilding'].map((s) => h('button', { class: 'pill' + (only === s ? ' on' : ''), type: 'button', 'aria-pressed': String(only === s),
          onclick: (e) => { only = s; S.$$('.pill', pills).forEach((p) => { p.classList.remove('on'); p.setAttribute('aria-pressed', 'false'); }); e.currentTarget.classList.add('on'); e.currentTarget.setAttribute('aria-pressed', 'true'); draw(); } },
          s === 'all' ? t('filter.all') : t('cust.noBuilding'))));
        const digits = (p) => String(p || '').replace(/\D/g, '');
        const days = (c) => Math.max(0, Math.floor((Date.now() - Date.parse(c.createdAt)) / 864e5));
        const actions = (c) => h('span', { class: 'row', style: { gap: '6px', flexWrap: 'wrap', justifyContent: 'flex-end', minWidth: '200px' } },
          digits(c.phone) ? h('a', { class: 'btn soft sm', href: 'tel:+' + digits(c.phone), onclick: (e) => e.stopPropagation() }, t('cust.call')) : null,
          ro() ? null : h('button', { class: 'btn ghost sm', type: 'button', onclick: (e) => { e.stopPropagation(); customerLeadForm(c, load); } }, t('cust.createLead')),
          ro() ? null : h('button', { class: 'btn ghost sm', type: 'button', title: c.managerName ? t('cust.manager') + ': ' + c.managerName : null, onclick: (e) => { e.stopPropagation(); customerManagerForm(c, load); } },
            c.managerName ? '👤 ' + c.managerName : t('cust.assignManager')));
        const cols = () => (tab === 'new'
          // «Новые»: the building label goes under the name — the row keeps room for the three buttons.
          ? [{ label: t('f.fullName'), render: (c) => h('span', { class: 'stack', style: { gap: '4px' } }, h('b', null, c.fullName), c.homeBuildingId ? h('small', { class: 'muted' }, buildingName(c.homeBuildingId)) : h('span', null, buildingCell(null))) },
            { label: t('f.phone'), render: (c) => c.phone }, { label: t('f.email'), render: (c) => c.email }, { label: t('cust.regDate'), render: (c) => S.fmt.date(c.createdAt) },
            { label: t('cust.daysNoContact'), r: true, num: true, render: days }, { label: '', r: true, render: actions }]
          : [{ label: t('f.fullName'), render: (c) => h('b', null, c.fullName) }, { label: t('f.phone'), render: (c) => c.phone }, { label: t('f.email'), render: (c) => c.email },
            { label: t('cust.building'), render: (c) => buildingCell(c.homeBuildingId) }, { label: t('crm.deals'), r: true, render: (c) => c.dealsCount }, { label: t('lead.date'), render: (c) => S.fmt.date(c.createdAt) }]);
        const draw = () => holder.replaceChildren(S.tbl(cols(), list.filter((c) => only === 'all' || !c.homeBuildingId),
          { onRow: (c) => customerModal(c.id, load), empty: t(tab === 'new' ? 'cust.newNone' : 'cust.none') }));
        // The counter on «Новые» is the whole tab, not the search result.
        async function load() {
          holder.replaceChildren(S.skeleton(5, 38));
          const q = search.value.trim();
          const [l, fresh] = await Promise.all([S.api.customers(q, false, tab), tab === 'new' && !q ? null : S.api.customers('', false, 'new').catch(() => null)]);
          list = l; newCount = fresh ? fresh.length : tab === 'new' ? l.length : newCount;
          drawTabs(); draw();
        }
        search.addEventListener('input', S.debounce(load, 250));
        const excel = h('button', { class: 'btn ghost', type: 'button', onclick: (e) => S.busy(e.currentTarget, () => S.api.openDoc('/customers/export.xlsx', { segment: tab, search: search.value.trim() || undefined }, 'Excel').catch(S.err)) }, t('rep.excel'));
        drawTabs();
        body.replaceChildren(tabs, hint, h('div', { class: 'toolbar' }, search, pills, h('span', { class: 'spacer' }), excel,
          S.isDemo() || ro() ? null : h('button', { class: 'btn ghost', type: 'button', onclick: () => importClientsModal(load) }, '📥 ', t('cimp.btn')),
          ro() ? null : h('button', { class: 'btn', onclick: () => customerForm(null, load) }, t('cust.new'))), holder); load();
      },

      // Message templates (SMS / WhatsApp) with {name}, {apt}, {amount}: a list, then a form in a dialog.
      async templates(body) {
        const holder = h('div');
        const TYPES = ['payment', 'booking', 'welcome'];
        const load = async () => {
          holder.replaceChildren(S.skeleton(3, 60));
          const list = await S.api.templates();
          holder.replaceChildren(list.length ? h('div', { class: 'tpl-grid' }, list.map((tp) => h('article', { class: 'card tpl-card' },
            h('div', { class: 'row between' }, h('b', null, tp.name), S.chip(tp.type, t('tpl.type.' + tp.type))),
            h('p', { class: 'tpl-text' }, highlightVars(tp.text)),
            h('div', { class: 'row', style: { gap: '8px' } },
              // C-12: the platform does not send SMS or WhatsApp — the text is copied and pasted by hand.
              h('button', { class: 'btn soft sm', type: 'button', onclick: () => S.copy(tp.text) }, t('tpl.copy')),
              // R-12: the bot sends the filled text to a buyer who linked Telegram.
              ro() ? null : h('button', { class: 'btn soft sm', type: 'button', 'data-tg-send': '', onclick: () => tgSend(tp) }, S.icon('send'), t('tpl.tg.btn')),
              ro() ? null : h('button', { class: 'btn soft sm', type: 'button', onclick: () => form(tp) }, t('common.edit')),
              ro() ? null : h('button', { class: 'btn ghost sm', type: 'button', onclick: async (e) => { if (!(await S.confirm(t('tpl.delAsk', { n: tp.name }), t('common.delete'), true))) return; await S.busy(e.currentTarget, () => S.api.deleteTemplate(tp.id)); S.toast(t('tpl.deleted'), 'ok'); load(); } }, t('common.delete'))))))
            : h('div', { class: 'empty card' }, t('tpl.none')));
        };
        function highlightVars(text) { return String(text).split(/(\{(?:name|apt|amount)\})/).map((p) => (/^\{(name|apt|amount)\}$/.test(p) ? h('code', null, p) : p)); }
        function form(tp) {
          const name = S.input('name', { value: tp ? tp.name : '', maxlength: 120 });
          const text = h('textarea', { class: 'inp', rows: 5, maxlength: 1000 }, tp ? tp.text : '');
          const type = S.select('type', TYPES.map((k) => [k, t('tpl.type.' + k)]), tp ? tp.type : 'payment');
          const err = h('div', { class: 'form-err', hidden: true });
          const insert = (v) => { const at = text.selectionStart ?? text.value.length; text.value = text.value.slice(0, at) + v + text.value.slice(text.selectionEnd ?? at); text.focus(); };
          const save = h('button', { class: 'btn', type: 'button', onclick: (e) => S.busy(e.currentTarget, async () => {
            err.hidden = true;
            try { await S.api.saveTemplate(tp && tp.id, { name: name.value, text: text.value, type: type.value }); md.close(); S.toast(t('common.saved'), 'ok'); load(); } catch (ex) { err.textContent = ex.message; err.hidden = false; }
          }) }, t('common.save'));
          const md = S.modal({ title: tp ? t('tpl.edit') : t('tpl.new'), body: h('div', { class: 'stack' },
            S.field(t('tpl.name'), name), S.field(t('tpl.type'), type), S.field(t('tpl.text'), text, t('tpl.hint')),
            h('div', { class: 'row', style: { gap: '6px' } }, ['{name}', '{apt}', '{amount}'].map((v) => h('button', { class: 'btn soft sm', type: 'button', onclick: () => insert(v) }, v))), err), actions: [save] });
        }
        // «Отправить в Telegram»: a buyer (only with Telegram linked), a deal, the ready text from the server, then «Отправить».
        function tgSend(tp) {
          let customer = null;
          const search = S.input('q', { type: 'search', placeholder: t('cust.search'), 'aria-label': t('cust.search') });
          const found = h('div', { class: 'tg-found', role: 'listbox', 'aria-label': t('tpl.tg.customer') });
          const dealSel = S.select('deal', [['', t('tpl.tg.noDeal')]], '');
          const preview = h('div', { class: 'tg-preview', 'aria-live': 'polite' }, h('span', { class: 'muted' }, t('tpl.tg.pick')));
          const err = h('div', { class: 'form-err', hidden: true });
          const send = h('button', { class: 'btn', type: 'button', disabled: true, 'data-tg-do': '' }, S.icon('send'), t('tpl.tg.do'));
          const body = () => ({ templateId: tp.id, dealId: dealSel.value || null });
          const showPreview = async () => {
            send.disabled = true; err.hidden = true;
            if (!customer) return;
            preview.replaceChildren(S.skeleton(1, 40));
            try { const r = await S.api.templateTelegram(customer.id, Object.assign(body(), { dryRun: true })); preview.replaceChildren(h('p', { class: 'tg-text' }, r.text)); send.disabled = false; }
            catch (ex) { preview.replaceChildren(); err.textContent = ex.message; err.hidden = false; }
          };
          const pick = async (c) => {
            customer = c;
            found.replaceChildren(h('p', { class: 'tg-chosen' }, h('b', null, c.fullName), ' · ', c.phone));
            let deals = [];
            try { deals = (await S.api.customer(c.id)).deals.filter((d) => d.stage !== 'Cancelled'); } catch (ex) { deals = []; }
            dealSel.replaceChildren(...[['', t('tpl.tg.noDeal')], ...deals.map((d) => [d.id, S.aptShort(d) + ' · ' + t('stage.' + d.stage)])].map(([v, l]) => h('option', { value: v }, l)));
            if (deals.length) dealSel.value = deals[0].id;
            showPreview();
          };
          const find = async () => {
            let list = [];
            try { list = await S.api.customers(search.value.trim(), true); } catch (ex) { S.err(ex); return; }
            found.replaceChildren(...(list.length ? list.slice(0, 8).map((c) => h('button', { class: 'tg-row', type: 'button', role: 'option', onclick: () => pick(c) }, h('b', null, c.fullName), h('span', { class: 'muted' }, c.phone)))
              : [h('p', { class: 'muted' }, t('tpl.tg.none'))]));
          };
          search.addEventListener('input', S.debounce(find, 250));
          dealSel.addEventListener('change', showPreview);
          send.addEventListener('click', () => S.busy(send, async () => {
            try { await S.api.templateTelegram(customer.id, body()); md.close(); S.toast(t('tpl.tg.sent', { n: customer.fullName }), 'ok'); }
            catch (ex) { err.textContent = ex.message; err.hidden = false; }
          }));
          const md = S.modal({ title: t('tpl.tg.title', { n: tp.name }), body: h('div', { class: 'stack tg-send' },
            S.field(t('tpl.tg.customer'), search, t('tpl.tg.hint')), found, S.field(t('tpl.tg.deal'), dealSel),
            h('div', null, h('b', null, t('tpl.tg.preview')), preview), err), actions: [send] });
          find();
        }
        body.replaceChildren(h('div', { class: 'toolbar' }, h('p', { class: 'hint', style: { margin: 0 } }, t('tpl.sub')), h('span', { class: 'spacer' }), ro() ? null : h('button', { class: 'btn', type: 'button', onclick: () => form(null) }, t('tpl.new'))), holder);
        load();
      },

      // Contracts from templates (owner): the requisites of the company and the templates with {{fields}}; a manager forms
      // the PDF in the deal («Документы» → «Сформировать договор»).
      async contracts(body) {
        const KINDS = ['Equity', 'Sale', 'Installment', 'Booking', 'Annex', 'Acceptance'];
        const req = h('div', { class: 'card stack ctr-req' }, S.skeleton(3, 40));
        const holder = h('div');
        const fields = await S.api.contractFields(S.lang).catch(() => []);
        const loadReq = async () => {
          let r;
          try { r = await S.api.requisites(); } catch (e) { req.replaceChildren(h('div', { class: 'form-err' }, e.message)); return; }
          const keys = ['legalName', 'inn', 'rym', 'bankName', 'bankAccount', 'bik', 'director', 'directorPosition', 'legalAddress'];
          const inputs = Object.fromEntries(keys.map((k) => [k, S.input(k, { value: r[k] || '', maxlength: k === 'legalName' || k === 'legalAddress' ? 300 : 200 })]));
          const btn = h('button', { class: 'btn', type: 'submit' }, t('common.save'));
          const form = h('form', { class: 'stack', novalidate: true },
            S.field(t('ctr.req.legalName'), inputs.legalName),
            h('div', { class: 'grid g2' }, S.field(t('ctr.req.inn'), inputs.inn), S.field(t('ctr.req.rym'), inputs.rym)),
            h('div', { class: 'grid g2' }, S.field(t('ctr.req.bankName'), inputs.bankName), S.field(t('ctr.req.bankAccount'), inputs.bankAccount)),
            h('div', { class: 'grid g2' }, S.field(t('ctr.req.director'), inputs.director), S.field(t('ctr.req.directorPosition'), inputs.directorPosition)),
            S.field(t('ctr.req.bik'), inputs.bik),
            S.field(t('ctr.req.legalAddress'), inputs.legalAddress), h('div', null, btn));
          form.addEventListener('submit', async (e) => { e.preventDefault(); S.showErrors(form, null); await S.busy(btn, async () => { try {
            await S.api.saveRequisites(Object.fromEntries(keys.map((k) => [k, inputs[k].value.trim() || null]))); S.toast(t('common.saved'), 'ok');
          } catch (er) { S.showErrors(form, er); } }); });
          req.replaceChildren(h('h3', null, t('ctr.req.title')), h('p', { class: 'hint', style: { margin: 0 } }, t('ctr.req.hint')), form);
        };
        const load = async () => {
          holder.replaceChildren(S.skeleton(3, 60));
          let list;
          try { list = await S.api.contractTemplates(); } catch (e) { holder.replaceChildren(h('div', { class: 'form-err' }, e.message)); return; }
          holder.replaceChildren(list.length ? h('div', { class: 'tpl-grid' }, list.map((tp) => h('article', { class: 'card tpl-card ctr-card' },
            h('div', { class: 'row between' }, h('b', null, tp.name), tp.isActive ? S.chip('Active ok', t('ctr.tpl.active')) : null),
            h('div', { class: 'row', style: { gap: '6px' } }, S.chip('info', t('ctr.kind.' + tp.kind)), S.chip('', t('ctr.lang.' + tp.lang)), h('span', { class: 'muted' }, t('ctr.tpl.version', { n: tp.version }) + ' · ' + tp.numberMask)),
            h('div', { class: 'row', style: { gap: '8px' } }, h('button', { class: 'btn soft sm', type: 'button', onclick: () => form(tp) }, t('common.edit'))))))
            : h('div', { class: 'empty card' }, t('ctr.tpl.none')));
        };
        function form(tp) {
          const name = S.input('name', { value: tp ? tp.name : '', maxlength: 120 });
          const kind = S.select('kind', KINDS.map((k) => [k, t('ctr.kind.' + k)]), tp ? tp.kind : 'Sale');
          const lang = S.select('lang', [['ru', t('ctr.lang.ru')], ['tg', t('ctr.lang.tg')]], tp ? tp.lang : 'ru');
          const mask = S.input('numberMask', { value: tp ? tp.numberMask : '', maxlength: 64, placeholder: 'ДКП-{yyyy}-{0001}' });
          const active = h('input', { type: 'checkbox', id: 'ctr-active-' + Math.random().toString(36).slice(2, 6), checked: tp ? tp.isActive : true });
          const text = h('textarea', { class: 'inp ctr-body', name: 'body', rows: 16, maxlength: 50000, spellcheck: 'false' }, tp ? tp.body : '');
          const insert = (v) => { const at = text.selectionStart ?? text.value.length; text.value = text.value.slice(0, at) + v + text.value.slice(text.selectionEnd ?? at); text.focus(); };
          const err = h('div', { class: 'form-err', hidden: true });
          const save = h('button', { class: 'btn', type: 'button', onclick: (e) => S.busy(e.currentTarget, async () => {
            err.hidden = true;
            try { await S.api.saveContractTemplate(tp && tp.id, { kind: kind.value, lang: lang.value, name: name.value, body: text.value, numberMask: mask.value.trim(), isActive: active.checked }); md.close(); S.toast(t('common.saved'), 'ok'); load(); }
            catch (ex) { err.textContent = ex.message; err.hidden = false; }
          }) }, t('common.save'));
          const md = S.modal({ title: tp ? t('ctr.tpl.edit') : t('ctr.tpl.new'), wide: true, body: h('div', { class: 'stack' },
            h('div', { class: 'grid g2' }, S.field(t('ctr.tpl.name'), name), S.field(t('ctr.tpl.mask'), mask, t('ctr.tpl.maskHint'))),
            h('div', { class: 'grid g2' }, S.field(t('ctr.tpl.kind'), kind), S.field(t('ctr.tpl.lang'), lang)),
            h('label', { class: 'row', style: { gap: '6px', fontWeight: 600 }, for: active.id }, active, t('ctr.tpl.makeActive')),
            S.field(t('ctr.tpl.body'), text, t('ctr.tpl.bodyHint')),
            h('div', { class: 'stack', style: { gap: '6px' } }, h('b', null, t('ctr.tpl.fields')),
              h('div', { class: 'row ctr-fields', style: { gap: '6px' } }, fields.map((f) => h('button', { class: 'btn soft sm', type: 'button', title: '{{' + f.key + '}}', onclick: () => insert('{{' + f.key + '}}') }, f.label)))),
            err), actions: [save] });
        }
        const defaults = h('button', { class: 'btn ghost', type: 'button', onclick: (e) => S.busy(e.currentTarget, async () => {
          try { const added = await S.api.addDefaultTemplates(); S.toast(added.length ? t('odoc.tplAdded', { n: added.length }) : t('odoc.tplNone'), 'ok'); load(); } catch (er) { S.err(er); } }) }, t('odoc.tplDefaults'));
        body.replaceChildren(req, S.docs.settingsCard(), h('div', { class: 'toolbar' }, h('h3', { style: { margin: 0 } }, t('ctr.tpl.title')), h('span', { class: 'spacer' }), defaults, h('button', { class: 'btn', type: 'button', onclick: () => form(null) }, t('ctr.tpl.new'))), holder);
        loadReq(); load();
      },

      // Project card per building (developer's view) and three small tiles under it.
      async project(body) {
        body.replaceChildren(S.skeleton(2, 220));
        const cards = await S.api.projectCards();
        if (!cards.length) { body.replaceChildren(h('div', { class: 'empty card' }, t('proj.none'))); return; }
        body.replaceChildren(...cards.map((c) => {
          const soldPct = c.totalApartments ? Math.round((c.sold * 100) / c.totalApartments) : 0;
          const revPct = c.plan > 0 ? Math.min(100, Math.round((c.revenue * 100) / c.plan)) : 0;
          return h('section', { class: 'proj-wrap' },
            h('div', { class: 'proj-card' },
              h('span', { class: 'proj-corner', 'aria-hidden': 'true' }),
              h('div', { class: 'proj-brand' }, '🏗️ ', c.name),
              h('div', { class: 'proj-dev' }, t('proj.developer'), ': ', h('b', null, c.developer)),
              h('div', { class: 'proj-label' }, t('proj.construction'), h('b', null, c.constructionPercent + '%')),
              h('div', { class: 'pay-card-bar-track' }, h('div', { class: 'pay-card-bar-fill', style: { width: c.constructionPercent + '%' } })),
              h('dl', { class: 'proj-stats' },
                h('div', null, h('dt', null, t('proj.sold')), h('dd', null, c.sold + ' / ' + c.totalApartments + ' ', h('small', null, soldPct + '%'))),
                h('div', null, h('dt', null, t('proj.booked')), h('dd', null, String(c.booked))),
                h('div', null, h('dt', null, t('proj.free')), h('dd', null, String(c.free))),
                h('div', null, h('dt', null, t('proj.revenue')), h('dd', { class: 'gold' }, S.fmt.money(c.revenue, c.currency))),
                h('div', null, h('dt', null, t('proj.plan')), h('dd', null, S.fmt.money(c.plan, c.currency), ' ', h('small', null, revPct + '%'))))),
            h('div', { class: 'proj-tiles' },
              h('div', { class: 'card proj-tile' }, h('span', { 'aria-hidden': 'true' }, '📅'), h('small', null, t('proj.next')), h('b', null, c.nextStage || (c.completionYear ? t('proj.delivery', { y: c.completionYear }) : '—'))),
              // The building in 3D with the overall construction percent — to look from anywhere, without going to the site.
              S.progress3d && S.progress3d.allowed() ? h('button', { class: 'card proj-tile proj-tile-btn', type: 'button', onclick: () => S.progress3d.open({ id: c.buildingId, name: c.name }) }, h('span', { 'aria-hidden': 'true' }, '🧊'), h('small', null, t('p3d.title')), h('b', null, t('p3d.open'))) : null,
              // Materials of this building (the owner's short menu has no «Стройка»).
              S.materials.canSee() ? h('button', { class: 'card proj-tile proj-tile-btn', type: 'button', onclick: () => { S.store.set('sitora.crmBuilding', c.buildingId); S.materials.tab = 'materials'; S.crmGo('construction'); } }, h('span', { 'aria-hidden': 'true' }, '🧰'), h('small', null, t('mat.title')), h('b', null, t('mat.open'))) : null,
              // Crews and open tasks are not tracked: no tiles with made-up numbers (CLAUDE.md, «Честные данные»).
              ));
        }));
      },

      async payments(body) {
        const from = S.input('from', { type: 'date', value: S.today().slice(0, 8) + '01' }), to = S.input('to', { type: 'date', value: S.today() });
        const holder = h('div');
        const go = h('button', { class: 'btn', onclick: (e) => S.busy(e.currentTarget, load) }, t('rep.show'));
        const xl = h('button', { class: 'btn ghost', onclick: (e) => S.busy(e.currentTarget, () => S.api.openDoc('/reports/payments.xlsx', { from: from.value, to: to.value }, 'Excel').catch(S.err)) }, t('rep.excel'));
        body.replaceChildren(h('div', { class: 'toolbar' }, S.field(t('rep.from'), from), S.field(t('rep.to'), to), h('div', { style: { alignSelf: 'flex-end', display: 'flex', gap: '8px' } }, go, xl)), holder);
        async function load() {
          holder.replaceChildren(S.skeleton(5, 38));
          try {
            const r = await S.api.reportPayments(from.value, to.value);
            const totals = Object.keys(r.totals || {}).map((c) => h('div', { class: 'card kpi' }, h('span', null, t('rep.total') + ' ' + c), h('b', { style: { fontSize: '22px' } }, S.fmt.money(r.totals[c], c)), h('i')));
            holder.replaceChildren(h('div', { class: 'grid g4', style: { marginBottom: '14px' } }, totals, r.totalTjs !== null && r.totalTjs !== undefined ? h('div', { class: 'card kpi', style: { '--k': 'var(--good)' } }, h('span', null, t('rep.totalTjs')), h('b', { style: { fontSize: '22px' } }, S.fmt.money(r.totalTjs, 'TJS')), h('i')) : null),
              S.tbl([{ label: t('doc.date'), render: (p) => S.fmt.date(p.date) }, { label: t('deal.apt'), render: (p) => (p.apartmentNumber ? S.aptShort(p) : '#' + p.dealId) }, { label: t('deal.customer'), render: (p) => p.customerName }, { label: t('pay.amount'), r: true, num: true, render: (p) => (p.reversal ? '− ' : '') + S.fmt.money(p.amount, p.currency) }, { label: t('pay.tjs'), r: true, num: true, render: (p) => (p.reversal ? '− ' : '') + S.fmt.money(p.amountTjs, 'TJS') }, { label: t('pay.rate'), r: true, num: true, render: (p) => p.rate || '—' }, { label: t('pay.comment'), render: (p) => p.comment }], r.rows, { rowClass: (p) => (p.reversal ? 'rev' : ''), onRow: (p) => dealDrawer(p.dealId, null, p), empty: t('rep.none') }));
          } catch (e) { holder.replaceChildren(h('div', { class: 'form-err' }, e.message)); }
        }
        load();
      },

      async debts(body) {
        const asOf = S.input('asof', { type: 'date', value: S.today() }); const holder = h('div');
        const go = h('button', { class: 'btn', onclick: (e) => S.busy(e.currentTarget, load) }, t('rep.show'));
        const xl = h('button', { class: 'btn ghost', onclick: (e) => S.busy(e.currentTarget, () => S.api.openDoc('/reports/debts.xlsx', { asOf: asOf.value }, 'Excel').catch(S.err)) }, t('rep.excel'));
        body.replaceChildren(h('div', { class: 'toolbar' }, S.field(t('rep.asOf'), asOf), h('div', { style: { alignSelf: 'flex-end', display: 'flex', gap: '8px' } }, go, xl)), holder);
        async function load() {
          holder.replaceChildren(S.skeleton(4, 38));
          try { const r = await S.api.reportDebts(asOf.value); holder.replaceChildren(S.tbl([{ label: t('deal.customer'), render: (d) => h('b', null, d.customerName) }, { label: t('f.phone'), render: (d) => d.phone }, { label: t('deal.apt'), render: (d) => S.aptShort(d) }, { label: t('debt.amount'), r: true, num: true, render: (d) => S.chip('Overdue', S.fmt.money(d.overdue, d.currency)) }, { label: t('debt.since'), render: (d) => S.fmt.date(d.since) }, { label: t('debt.days'), r: true, num: true, render: (d) => d.days }, { label: t('sch.left'), r: true, num: true, render: (d) => S.fmt.money(d.remaining, d.currency) }], r.rows, { onRow: (d) => dealDrawer(d.dealId, null, d), empty: t('debt.none') })); } catch (e) { holder.replaceChildren(h('div', { class: 'form-err' }, e.message)); }
        }
        load();
      },

      wallets(body) { S.wallet.crm(body); },

      // Reviews of a building: the stars, the text, the buyer; publish / hide and the developer's reply.
      async reviews(body) {
        const bs = S.crmBuildings || (await S.api.buildings());
        if (!bs.length) { body.replaceChildren(S.empty(t('cat.noBuildings'), 'building')); return; }
        const bsel = buildingSelect(bs, () => load());
        const holder = h('div');
        const starsOf = (n) => { const v = Math.max(0, Math.min(5, Math.round(+n || 0))); return h('span', { class: 'rating-stars', title: v + '/5', 'aria-label': v + '/5' }, '★'.repeat(v), h('span', { class: 'rating-off' }, '☆'.repeat(5 - v))); };
        const reply = (v) => {
          const text = h('textarea', { class: 'inp', name: 'text', rows: 4, maxlength: 2000 }, v.ownerReply || v.aiReply || '');
          const btn = h('button', { class: 'btn', type: 'submit', form: 'revreply' }, t('common.save'));
          const form = h('form', { class: 'stack', id: 'revreply', novalidate: true }, h('p', { class: 'muted' }, v.text), S.field(t('rev.reply'), text));
          const md = S.modal({ title: t('rev.reply'), body: form, actions: [h('button', { class: 'btn ghost', type: 'button', onclick: () => md.close() }, t('common.cancel')), btn] });
          form.addEventListener('submit', async (e) => { e.preventDefault(); S.showErrors(form, null); await S.busy(btn, async () => { try { await S.api.reviewReply(bsel.value, v.id, text.value.trim()); S.toast(t('common.saved'), 'ok'); md.close(); load(); } catch (er) { S.showErrors(form, er); } }); });
        };
        async function load() {
          holder.replaceChildren(S.skeleton(4, 38));
          try {
            const list = await S.api.buildingReviews(bsel.value);
            holder.replaceChildren(S.tbl([
              { label: t('plat.rating'), render: (v) => starsOf(v.rating) },
              { label: t('plat.reviewText'), render: (v) => h('div', { class: 'review-cell' }, h('div', null, v.text), v.ownerReply ? h('div', { class: 'hint' }, '↳ ' + v.ownerReply) : null) },
              { label: t('plat.author'), render: (v) => v.customerFullName || v.authorName },
              { label: t('deal.stage'), render: (v) => S.chip(v.isPublished ? 'good' : 'warn', t(v.isPublished ? 'plat.published' : 'rev.onCheck')) },
              { label: t('plat.createdAt'), render: (v) => S.fmt.date(v.createdAt) },
              { label: '', r: true, render: (v) => ro() ? null : h('div', { class: 'row', style: { gap: '6px', justifyContent: 'flex-end', flexWrap: 'nowrap' } },
                h('button', { class: 'btn sm ' + (v.isPublished ? 'ghost' : 'gold'), type: 'button', onclick: (e) => S.busy(e.currentTarget, async () => { try { await S.api.reviewPublish(bsel.value, v.id, !v.isPublished); S.toast(t('common.saved'), 'ok'); load(); } catch (er) { S.err(er); } }) }, t(v.isPublished ? 'rev.hide' : 'rev.publish')),
                h('button', { class: 'btn ghost sm', type: 'button', onclick: () => reply(v) }, t('rev.reply'))) }], list, { empty: t('plat.noReviews') }));
          } catch (e) { holder.replaceChildren(h('div', { class: 'form-err' }, e.message)); }
        }
        body.replaceChildren(h('div', { class: 'toolbar' }, bs.length > 1 ? h('div', { style: { minWidth: '240px' } }, S.field(t('cust.building'), bsel)) : null, h('p', { class: 'hint', style: { margin: 0 } }, t('rev.crmHint'))), holder);
        load();
      },

      // Cash book: income and expenses of a building; entries are never edited, a mistake is reversed.
      async plan(body) {
        const bs = S.crmBuildings || (await S.api.buildings());
        if (!bs.length) { body.replaceChildren(h('p', { class: 'muted' }, t('cash.noBuildings'))); return; }
        const bsel = buildingSelect(bs);
        const floorsRow = h('div', { class: 'fp-floors', role: 'group', 'aria-label': t('fplan.floor') });
        const stage = h('div', { class: 'fp-stage card flat' });
        const tip = h('div', { class: 'fp-tip', hidden: true, role: 'tooltip' });
        const legend = h('div', { class: 'fp-legend' }, [['free', '🟢'], ['booked', '🟡'], ['sold', '🔴'], ['onrequest', '⚫']].map(([k, dot]) => h('span', null, dot + ' ' + t('fplan.st.' + k))));
        let floor = null, withPlan = [], floors = [], occ = {};
        const building = () => bs.find((b) => String(b.id) === String(bsel.value));
        // Audit 03.12, item 31: the floors as the public catalog has them — parking (−2, −1), commercial and residential,
        // from the API (not 1…floorsCount); a floor with an uploaded plan is marked.
        async function loadFloors() {
          [withPlan, floors] = await Promise.all([S.api.floorPlanFloors(bsel.value).catch(() => []), S.api.floors(bsel.value).catch(() => [])]);
          const nums = Array.from(new Set(floors.map((f) => f.number).concat(withPlan))).sort((a, b) => a - b);
          if (!nums.length) nums.push(...Array.from({ length: Math.max(building().floorsCount || 0, 1) }, (_, i) => i + 1));
          const of = (n) => floors.find((f) => f.number === n);
          floor = withPlan[0] || nums.find((n) => n > 0 && !(of(n) || {}).commercial) || nums[0];
          floorsRow.replaceChildren(...nums.map((n) => { const f = of(n) || { number: n };
            return h('button', { type: 'button', class: 'btn sm ghost' + (withPlan.includes(n) ? ' has-plan' : '') + (f.parking ? ' is-parking' : '') + (f.commercial ? ' is-commercial' : ''), 'data-floor': n, title: f.commercial ? t('floor.commercial') : S.floorName(f), onclick: () => { floor = n; draw(); } }, S.floorNo(n)); }));
          draw();
        }
        async function draw() {
          floorsRow.querySelectorAll('button').forEach((b) => b.classList.toggle('on', +b.dataset.floor === floor));
          tip.hidden = true;
          if (!withPlan.includes(floor)) { await drawScheme(); return; }
          stage.replaceChildren(S.skeleton(1, 120));
          try {
            // The server colours the drawing and strips scripts when the template is saved; parse it as SVG, not HTML.
            const doc = new DOMParser().parseFromString(await S.api.floorPlan(bsel.value, floor), 'image/svg+xml');
            if (doc.querySelector('parsererror')) throw new Error(t('fplan.bad'));
            const svg = document.importNode(doc.documentElement, true);
            svg.querySelectorAll('.fp-apt').forEach((r) => { r.setAttribute('tabindex', '0'); r.setAttribute('role', 'button'); r.setAttribute('aria-label', (r.querySelector('title') || {}).textContent || ''); });
            stage.replaceChildren(svg);
          } catch (e) { stage.replaceChildren(h('div', { class: 'form-err' }, e.message)); }
        }
        // C-10: no uploaded plan — a scheme of the floor from its apartments: each one is its typical layout
        // (planirovki-data.js, as on the site) scaled to its area, in the order of the plan slots, along both sides of
        // the corridor. Signed «схема, не чертёж»; the developer's own plan is uploaded as before.
        async function drawScheme() {
          stage.replaceChildren(S.skeleton(1, 120));
          let apts = [];
          try {
            const f = floors.find((x) => x.number === floor);
            const [list, busy] = await Promise.all([f ? S.api.floorApartments(f) : [], S.api.floorOccupancy(bsel.value, floor).catch(() => [])]);
            apts = list; occ = Object.fromEntries(busy.map((x) => [x.apartmentId, x]));
          } catch (e) { stage.replaceChildren(h('div', { class: 'form-err' }, e.message)); return; }
          if (!apts.length || !S.plans) { stage.replaceChildren(h('p', { class: 'muted' }, t('fplan.none'))); return; }
          apts.sort((a, b) => (a.planSlot ?? 1e6) - (b.planSlot ?? 1e6) || String(a.number).localeCompare(String(b.number), undefined, { numeric: true }));
          // A block of the complex: the floor drawn by the block's outline, as on the site (S.site.drawBlockFloor).
          const b = building();
          if (b && b.footprint && floor > 0 && S.site && S.site.drawBlockFloor) {
            const cv = h('canvas', { class: 'nr-block-floor fp-block', width: 360, height: 220, role: 'img', tabindex: 0, 'aria-label': t('plans.blockFloor', { b: b.name, n: floor }) });
            const list = h('div', { class: 'fp-units' }, apts.map((a) => h('button', { type: 'button', class: 'btn sm ghost fp-unit st-' + a.status, onclick: () => openApt(a) }, S.aptShort(a) + ' · ' + unitLabel(a))));
            stage.replaceChildren(h('p', { class: 'fp-scheme-note' }, t('plans.blockFloorNote')), cv, list);
            requestAnimationFrame(() => {
              const hit = S.site.drawBlockFloor(cv, b, floor, apts, null);
              if (hit) cv.addEventListener('click', (e) => { const r = cv.getBoundingClientRect(); const a = hit((e.clientX - r.left) * (360 / r.width), (e.clientY - r.top) * (220 / r.height)); if (a) openApt(a); });
            });
            return;
          }
          const NS = 'http://www.w3.org/2000/svg', SCALE = 14, GAP = 0.3, CORRIDOR = 2;
          const el = (tag, attrs, text) => { const n = document.createElementNS(NS, tag); Object.entries(attrs).forEach(([k, v]) => n.setAttribute(k, String(v))); if (text != null) n.textContent = text; return n; };
          const sized = apts.map((a) => ({ a, p: S.plans.layout(S.roomsKind.group(a.rooms), a.area) }));
          const half = Math.ceil(sized.length / 2), rows = [sized.slice(0, half), sized.slice(half)];
          const rowW = (row) => row.reduce((s, x) => s + x.p.w + GAP, GAP);
          const rowD = (row) => Math.max(0, ...row.map((x) => x.p.d));
          const W = Math.max(rowW(rows[0]), rowW(rows[1])), D0 = rowD(rows[0]), D1 = rowD(rows[1]);
          const H = D0 + CORRIDOR + D1 + GAP * 2;
          const svg = el('svg', { viewBox: `0 0 ${W * SCALE} ${H * SCALE}`, class: 'fp-scheme', role: 'img', 'aria-label': t('fplan.scheme') });
          svg.append(el('rect', { x: 0, y: (GAP + D0) * SCALE, width: W * SCALE, height: CORRIDOR * SCALE, class: 'fp-corridor' }));
          svg.append(el('text', { x: (W / 2) * SCALE, y: (GAP + D0 + CORRIDOR / 2) * SCALE + 4, 'text-anchor': 'middle', class: 'fp-label muted' }, t('fplan.corridor')));
          rows.forEach((row, ri) => {
            let x = GAP;
            row.forEach(({ a, p }) => {
              const y = ri === 0 ? GAP + D0 - p.d : GAP + D0 + CORRIDOR;
              const g = el('g', { class: 'fp-apt st-' + a.status, tabindex: 0, role: 'button', 'data-apartment-id': a.id, 'data-number': a.number, 'data-status': a.status, 'data-scheme': '1' });
              const label = t('fplan.unitTitle', { n: S.aptShort(a), r: unitLabel(a), s: a.area, st: t('fplan.st.' + a.status, null, a.status) });
              g.setAttribute('aria-label', label);
              g.append(el('title', {}, label), el('rect', { x: x * SCALE, y: y * SCALE, width: p.w * SCALE, height: p.d * SCALE, rx: 2 }),
                el('text', { x: (x + p.w / 2) * SCALE, y: (y + p.d / 2) * SCALE, 'text-anchor': 'middle', class: 'fp-num' }, S.aptNum(a)),
                el('text', { x: (x + p.w / 2) * SCALE, y: (y + p.d / 2) * SCALE + 16, 'text-anchor': 'middle', class: 'fp-label' }, t('fplan.aptShort', { r: unitLabel(a), s: a.area })));
              svg.append(g);
              x += p.w + GAP;
            });
          });
          stage.replaceChildren(h('p', { class: 'fp-scheme-note' }, t('fplan.schemeNote')), svg);
        }
        // A commercial unit or a parking space is named so, not «Студия» (item 31); homes — by rooms.
        function unitLabel(a) { return S.isHome && !S.isHome(a) ? S.unitType(a) : S.fmt.rooms(a.rooms); }
        // Item 32: a sold or booked apartment opens its deal (or its booking), not just a hint.
        function openApt(a) {
          const o = occ[a.id] || {};
          if (a.status === 'free') { if (sales()) bookForm({ id: a.id, number: a.number }, draw); else S.toast(t('ro.banner'), 'info'); }
          else if (o.dealId) dealDrawer(o.dealId, draw);
          else if (o.bookingId) bookingModal({ id: o.bookingId, title: S.aptShort(a) }, draw);
          else S.toast(a.status === 'booked' ? t('fplan.noDeal') : t('fplan.unavailable'), 'info');
        }
        function open(r) {
          const st = r.dataset.status, dealId = r.dataset.dealId || (occ[r.dataset.apartmentId] || {}).dealId, bookingId = (occ[r.dataset.apartmentId] || {}).bookingId;
          if (st === 'free' && !sales()) S.toast(t('ro.banner'), 'info');
          else if (st === 'free') bookForm({ id: r.dataset.apartmentId, number: r.dataset.number }, draw);
          else if (dealId) dealDrawer(dealId, draw);
          else if (bookingId) bookingModal({ id: bookingId, title: '№ ' + r.dataset.number }, draw);
          else if (r.dataset.scheme) S.toast(t('fplan.schemeBusy', { n: r.dataset.number, st: t('fplan.st.' + st, null, st) }), 'info');
          else S.toast(st === 'booked' ? t('fplan.noDeal') : t('fplan.unavailable'), 'info');
        }
        stage.addEventListener('click', (e) => { const r = e.target.closest('.fp-apt'); if (r) open(r); });
        stage.addEventListener('keydown', (e) => { const r = e.target.closest && e.target.closest('.fp-apt'); if (r && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); open(r); } });
        stage.addEventListener('mousemove', (e) => {
          const r = e.target.closest('.fp-apt');
          if (!r) { tip.hidden = true; return; }
          tip.textContent = (r.querySelector('title') || {}).textContent || '';
          const box = tip.parentNode.getBoundingClientRect();
          tip.style.left = (e.clientX - box.left + 12) + 'px'; tip.style.top = (e.clientY - box.top + 12) + 'px'; tip.hidden = false;
        });
        stage.addEventListener('mouseleave', () => { tip.hidden = true; });
        bsel.addEventListener('change', loadFloors);
        body.replaceChildren(h('div', { class: 'toolbar' }, bs.length > 1 ? S.field(t('cash.building'), bsel) : null), h('div', { class: 'fp-bar' }, h('b', null, t('fplan.floor')), floorsRow), legend, h('div', { class: 'fp-host' }, stage, tip));
        await loadFloors();
      },

      async cash(body) {
        const bs = S.crmBuildings || (await S.api.buildings());
        if (!bs.length) { body.replaceChildren(h('p', { class: 'muted' }, t('cash.noBuildings'))); return; }
        const bsel = buildingSelect(bs);
        const from = S.input('from', { type: 'date', value: S.today().slice(0, 8) + '01' }), to = S.input('to', { type: 'date', value: S.today() });
        const holder = h('div');
        const range = () => ({ from: from.value || undefined, to: to.value || undefined });
        const go = h('button', { class: 'btn', onclick: (e) => S.busy(e.currentTarget, load) }, t('rep.show'));
        const xl = h('button', { class: 'btn ghost', onclick: (e) => S.busy(e.currentTarget, () => S.api.openDoc('/buildings/' + bsel.value + '/cash/export.xlsx', range(), 'Excel').catch(S.err)) }, t('cash.excel'));
        const plus = h('button', { class: 'btn gold', onclick: () => addForm() }, '+ ' + t('cash.add'));
        bsel.addEventListener('change', load);
        body.replaceChildren(h('div', { class: 'toolbar' }, bs.length > 1 ? S.field(t('cash.building'), bsel) : null, S.field(t('rep.from'), from), S.field(t('rep.to'), to),
          h('div', { style: { alignSelf: 'flex-end', display: 'flex', gap: '8px', flexWrap: 'wrap' } }, go, xl, plus)), holder);

        async function load() {
          holder.replaceChildren(S.skeleton(5, 38));
          try {
            const r = await S.api.cashBook(bsel.value, range().from, range().to);
            const kpi = (label, v, color) => h('div', { class: 'card kpi', style: { '--k': color } }, h('span', null, label), h('b', { style: { fontSize: '22px' } }, S.fmt.money(v, 'TJS')), h('i'));
            const signed = (x) => (x.amount < 0 ? '− ' : '+ ') + S.fmt.money(Math.abs(x.amount), x.currency);
            holder.replaceChildren(
              h('div', { class: 'grid g3', style: { marginBottom: '14px' } }, kpi(t('cash.income'), r.totalIncomeTjs, 'var(--good)'), kpi(t('cash.expense'), r.totalExpenseTjs, 'var(--bad)'), kpi(t('cash.balance'), r.balanceTjs, 'var(--gold)')),
              S.tbl([
                { label: t('doc.date'), render: (x) => S.fmt.date(x.operationDate) },
                { label: t('cash.direction'), render: (x) => (x.direction === 'Income' ? '🟢 ' + t('cash.income') : '🔴 ' + t('cash.expense')) },
                // A buyer's payment in the cash book without a deal is not a payment of the deal (not in «Поступления»).
                { label: t('cash.category'), render: (x) => (x.category === 'ApartmentPayment' && !x.dealId ? h('span', null, t('cash.cat.' + x.category), ' ', S.chip('warn', t('cash.noDeal'))) : t('cash.cat.' + x.category)) },
                { label: t('cash.description'), render: (x) => h('span', null, x.isReversal ? h('b', null, t('cash.reverse') + ': ') : null, x.description) },
                { label: t('pay.amount'), r: true, num: true, render: (x) => h('span', { title: x.currency !== 'TJS' ? S.fmt.money(x.amountTjs, 'TJS') : null }, signed(x)) },
                { label: '', r: true, render: (x) => h('div', { class: 'row', style: { gap: '6px', justifyContent: 'flex-end', flexWrap: 'nowrap' } },
                  h('button', { class: 'btn ghost sm', onclick: (e) => S.busy(e.currentTarget, () => S.api.openDoc('/buildings/' + bsel.value + '/cash/' + x.id + '/receipt.pdf', null, 'PDF').catch(S.err)) }, '📄 ' + t('cash.receipt')),
                  !x.isReversal && !x.isReversed ? h('button', { class: 'btn danger sm', onclick: () => reverse(x) }, '↩ ' + t('cash.reverse')) : null) },
              ], r.transactions, { rowClass: (x) => (x.isReversal || x.isReversed ? 'rev cash-rev' : ''), empty: t('cash.none') }),
              h('p', { class: 'hint' }, t('fin.cashNote')));
          } catch (e) { holder.replaceChildren(h('div', { class: 'form-err' }, e.message)); }
        }

        async function reverse(x) {
          const reason = await S.askReason(t('cash.reverse'), t('cash.reverseConfirm'));
          if (reason === null) return;
          try { await S.api.reverseCash(bsel.value, x.id, reason); S.toast(t('cash.reversed'), 'ok'); load(); } catch (er) { S.err(er); }
        }

        function addForm() {
          const INCOME = ['ApartmentPayment', 'Rent', 'OtherIncome'], EXPENSE = ['Construction', 'Materials', 'Salaries', 'Marketing', 'Utilities', 'Tax', 'OtherExpense'];
          const dir = S.select('direction', [['Income', t('cash.income')], ['Expense', t('cash.expense')]], 'Income');
          const cat = S.select('category', [], undefined);
          const fillCats = () => cat.replaceChildren(...(dir.value === 'Income' ? INCOME : EXPENSE).map((c) => h('option', { value: c }, t('cash.cat.' + c))));
          dir.addEventListener('change', fillCats); fillCats();
          // «Оплата покупателя» needs its deal (the server answers cash_deal_required otherwise).
          const dealHint = () => { deal.required = cat.value === 'ApartmentPayment'; deal.placeholder = t(deal.required ? 'cash.dealRequired' : 'cash.dealHint'); };
          cat.addEventListener('change', () => dealHint()); dir.addEventListener('change', () => dealHint());
          const amount = S.input('amount', { type: 'number', step: '0.01', min: '0.01', inputmode: 'decimal' });
          const cur = S.select('currency', [['TJS', 'TJS'], ['USD', 'USD']], 'TJS');
          const date = S.input('operationDate', { type: 'date', value: S.today(), max: S.today() });
          const desc = h('textarea', { class: 'inp', name: 'description', maxlength: 500, rows: 3 });
          const deal = S.input('dealId', { placeholder: t('cash.dealHint') });
          dealHint();
          const btn = h('button', { class: 'btn', type: 'submit' }, t('common.save'));
          const form = h('form', { class: 'stack', novalidate: true },
            h('div', { class: 'grid g2' }, S.field(t('cash.direction'), dir), S.field(t('cash.category'), cat), S.field(t('pay.amount'), amount), S.field(t('cash.currency'), cur)),
            S.field(t('doc.date'), date), S.field(t('cash.description'), desc), S.field(t('cash.deal'), deal), btn);
          const md = S.modal({ title: t('cash.add'), body: form });
          form.addEventListener('submit', async (e) => {
            e.preventDefault(); S.showErrors(form, null);
            await S.busy(btn, async () => {
              try {
                await S.api.addCash(bsel.value, { amount: +amount.value, currency: cur.value, direction: dir.value, category: cat.value, description: desc.value.trim(), operationDate: date.value, dealId: deal.value.trim() || null });
                md.close(); S.toast(t('cash.added'), 'ok'); load();
              } catch (er) { S.showErrors(form, er); }
            });
          });
        }
        load();
      },

      async rate(body) {
        const holder = h('div', { class: 'stack' });
        const rate = S.input('rate', { type: 'number', step: '0.0001', min: '0' }), date = S.input('date', { type: 'date', value: S.today() });
        const btn = h('button', { class: 'btn', type: 'submit' }, t('rate.save'));
        const form = h('form', { class: 'card stack', novalidate: true, style: { maxWidth: '420px' } }, h('h3', null, t('rate.set')), S.field(t('rate.value'), rate, t('rate.hint')), S.field(t('rep.asOf'), date, t('rate.dateHint')), btn);
        form.addEventListener('submit', async (e) => { e.preventDefault(); S.showErrors(form, null); await S.busy(btn, async () => { try { await S.api.setRate(+rate.value, date.value); S.toast(t('rate.saved'), 'ok'); draw(); } catch (er) { S.showErrors(form, er); } }); });
        // C-09: when the NBT rate was loaded last and how it went (ok / the error), so a stale rate has a visible reason.
        const status = h('div', { class: 'card stack rate-status', style: { maxWidth: '420px' } });
        body.replaceChildren(holder, status, form);
        async function drawStatus() {
          let st;
          try { st = await S.api.rateStatus(); } catch (e) { status.remove(); return; }
          const res = st.ok == null ? h('span', { class: 'muted' }, t('rate.stNever')) : st.ok ? S.chip('good', t('rate.stOk')) : S.chip('bad', t('rate.stErr', { e: st.error || '—' }));
          status.replaceChildren(h('h3', null, t('rate.stTitle')),
            h('dl', { class: 'kv' },
              h('dt', null, t('rate.stAttempt')), h('dd', null, st.lastAttemptAt ? S.fmt.dt(st.lastAttemptAt) : '—'),
              h('dt', null, t('rate.stResult')), h('dd', null, res),
              h('dt', null, t('rate.stSuccess')), h('dd', null, st.lastSuccessAt ? S.fmt.dt(st.lastSuccessAt) : '—'),
              h('dt', null, t('rate.stNbtDate')), h('dd', null, st.lastNbtDate ? S.fmt.date(st.lastNbtDate) : '—')),
            h('p', { class: 'hint' }, t('rate.stHint')));
        }
        async function draw() { try { const r = await S.api.rate(); holder.replaceChildren(h('div', { class: 'card kpi', style: { maxWidth: '420px', '--k': 'var(--gold)' } }, h('span', null, t('rate.current')), h('b', null, r.rate + ' TJS'), h('div', { class: 'muted' }, t('rate.on', { d: S.fmt.date(r.date) })), h('i'))); } catch (e) { holder.replaceChildren(h('div', { class: 'card kpi' }, h('span', null, t('rate.current')), h('b', null, '—'), h('div', { class: 'muted' }, t('rate.none')))); } }
        draw(); drawStatus();
      },

      async catalog(body) {
        body.replaceChildren(S.skeleton(4, 60));
        const bs = await S.api.buildings();
        if (!bs.length) { body.replaceChildren(S.empty(t('cat.noBuildings'), 'building'), S.api.isOwner() ? h('div', { class: 'row' }, h('button', { class: 'btn', onclick: () => buildingForm(() => S.crmGo('catalog')) }, t('cat.newBuilding'))) : null); return; }
        const bid = pickBuilding(bs);
        const b = await S.api.building(bid).catch(() => bs.find((x) => x.id === bid)); const floors = await S.api.floors(b.id);
        if (!floors.length) { body.replaceChildren(buildingBar(bs, bid, 'catalog'), noFloors(b, () => S.crmGo('catalog'))); return; }
        let floorId = (floors.find((f) => !f.commercial) || floors[0]).id; const holder = h('div');
        const nameRu = S.input('nameRu', { value: b.nameRu || b.name }), nameTg = S.input('nameTg', { value: b.nameTg }), addr = S.input('address', { value: b.address });
        const dRu = h('textarea', { class: 'inp', name: 'descriptionRu', id: 'b-dru' }); dRu.value = b.descriptionRu || b.description || ''; const dTg = h('textarea', { class: 'inp', name: 'descriptionTg', id: 'b-dtg' }); dTg.value = b.descriptionTg || '';
        const nameEn = S.input('nameEn', { value: b.nameEn || '' }); const dEn = h('textarea', { class: 'inp', name: 'descriptionEn', id: 'b-den' }); dEn.value = b.descriptionEn || '';
        const bbtn = h('button', { class: 'btn', type: 'submit' }, t('common.save'));
        const bform = h('form', { class: 'card stack', novalidate: true }, h('h3', null, t('cat.building')), h('div', { class: 'grid g2' }, S.field(t('cat.nameRu'), nameRu), S.field(t('cat.nameTg'), nameTg)), S.field(t('f.address'), addr), h('div', { class: 'grid g2' }, S.field(t('cat.descRu'), dRu), S.field(t('cat.descTg'), dTg, t('cat.tgHint'))), h('div', { class: 'grid g2' }, S.field(t('cat.nameEn'), nameEn), S.field(t('cat.descEn'), dEn, t('cat.enHint'))), h('div', null, bbtn));
        bform.addEventListener('submit', async (e) => { e.preventDefault(); S.showErrors(bform, null); await S.busy(bbtn, async () => { try { await S.api.saveBuilding(b.id, { nameRu: nameRu.value, nameTg: nameTg.value, descriptionRu: dRu.value, descriptionTg: dTg.value, nameEn: nameEn.value, descriptionEn: dEn.value, address: addr.value }); S.toast(t('common.saved'), 'ok'); } catch (er) { S.showErrors(bform, er); } }); });
        const sel = S.select('floor', floors.map((f) => [f.id, f.commercial ? t('floor.commercial') : t('floor.n', { n: f.number })]), floorId); sel.addEventListener('change', () => { floorId = +sel.value || sel.value; drawApts(); });
        const imp = h('input', { type: 'file', id: 'imp-file', accept: '.xlsx', hidden: true });
        imp.addEventListener('change', async () => { const f = imp.files[0]; if (!f) return; try { const r = await S.api.importApartments(b.id, f); S.toast(r && r.message ? r.message : t('cat.imported'), 'ok'); drawApts(); } catch (er) { S.modal({ title: t('cat.importErr'), body: h('div', { class: 'stack' }, h('p', null, er.message), er.errors ? h('pre', { class: 'paper', style: { whiteSpace: 'pre-wrap' } }, JSON.stringify(er.errors, null, 1)) : null) }); } imp.value = ''; });
        const tools = h('div', { class: 'toolbar' }, h('div', { style: { minWidth: '200px' } }, S.field(t('cat.floor'), sel)), h('span', { class: 'spacer' }), S.isDemo() ? null : h('button', { class: 'btn ghost', type: 'button', title: t('cat.templateHint'), onclick: (e) => S.busy(e.currentTarget, () => S.api.openDoc('/apartments/import/template', null, t('cat.template')).catch(S.err)) }, t('cat.template')), imp, h('label', { class: 'btn ghost', for: 'imp-file' }, t('cat.import')), h('button', { class: 'btn', onclick: () => aptForm(null, floors.find((f) => String(f.id) === String(floorId)), drawApts) }, t('cat.addApt')));
        // Eco passport of the building: Content and leaders (the catalog section is theirs).
        const ecoForm = S.eco ? S.eco.form(b, (r) => { b.eco = r && r.eco; }) : null;
        // Amenities of the building: the site lists only these (Content and leaders).
        const amenForm = S.eco ? S.eco.amenitiesForm(b, (r) => { b.amenities = (r && r.amenities) || []; }) : null;
        // A block of the complex: the outline and the place on the site (blok-shakl-crm-script.js), Content and leaders.
        const shapeForm = S.blockForms ? S.blockForms.shape(b, bs) : null;
        // Prices by floor (the owner and the object's head): the rule and «Пересчитать цены» for the free apartments.
        const priceForm = S.blockForms && S.api.isLeader() ? S.blockForms.prices(b, () => drawApts()) : null;
        // On the public site or hidden from it (leaders): deals, schedules and payments of a hidden building do not change.
        const pubBox = h('input', { type: 'checkbox', checked: b.isPublished !== false, disabled: !S.api.isLeader() });
        pubBox.addEventListener('change', async () => {
          try { const r = await S.api.setPublished(b.id, pubBox.checked); b.isPublished = r.isPublished; S.toast(t(r.isPublished ? 'cat.published' : 'cat.hidden'), 'ok'); }
          catch (er) { pubBox.checked = !pubBox.checked; S.err(er); }
        });
        const pubCard = h('div', { class: 'card stack' }, h('label', { class: 'check' }, pubBox, t('cat.onSite')),
          b.isPublished === false ? S.chip('warn', t('cat.hidden')) : null, h('p', { class: 'hint' }, t('cat.onSiteHint')));
        // The developer's layouts (JSON with a preview): apartments with their code are drawn by them on the site.
        const layoutsForm = S.blockForms ? S.blockForms.layouts() : null;
        body.replaceChildren(buildingBar(bs, bid, 'catalog'), pubCard, bform, locationForm(b), tourForm(b), shapeForm, priceForm, layoutsForm, amenForm, ecoForm, h('h3', { style: { marginTop: '10px' } }, t('cat.apts')), tools, holder);
        async function drawApts() {
          const fl = floors.find((f) => String(f.id) === String(floorId)); holder.replaceChildren(S.skeleton(4, 38));
          const list = (await S.api.floorApartments(fl)).sort((a, c) => (a.planSlot || 0) - (c.planSlot || 0));
          holder.replaceChildren(S.tbl([{ label: '№', render: (a) => h('b', null, a.number) }, { label: t('cat.slot'), render: (a) => a.planSlot }, { label: t('f.rooms'), render: (a) => S.fmt.rooms(a.rooms) }, { label: t('f.area'), r: true, num: true, render: (a) => S.fmt.area(a.area) }, { label: t('cat.pps'), r: true, num: true, render: (a) => S.fmt.n(a.pricePerSqm) }, { label: t('deal.price'), r: true, num: true, render: (a) => S.fmt.money(a.price, a.currency) }, { label: t('deal.stage'), render: (a) => S.statusChip(a.status) }, { label: '', r: true, render: (a) => h('span', { class: 'row', style: { justifyContent: 'flex-end', gap: '6px', flexWrap: 'nowrap' } }, h('button', { class: 'btn ghost sm', onclick: () => aptForm(a, fl, drawApts) }, t('common.edit')), a.status === 'free' || a.status === 'onrequest' ? h('button', { class: 'btn soft sm', onclick: async (e) => { await S.busy(e.currentTarget, async () => { try { await S.api.onRequest(a.id, a.status === 'free'); drawApts(); } catch (er) { S.err(er); } }); } }, a.status === 'free' ? t('cat.toRequest') : t('cat.toFree')) : null) }], list, { empty: t('cat.noApts'), rowClass: (a) => 'apt-st st-' + a.status }));
        }
        drawApts();
      },

      // The point on the map and the floor height — for the 3D model of the site (surroundings, height label).
      async construction(body) {
        const holder = h('div', { class: 'stack' }); const bs = await S.api.buildings();
        if (!bs.length) { body.replaceChildren(S.empty(t('cat.noBuildings'), 'building')); return; }
        const bid = pickBuilding(bs);
        // «Этапы» and «Материалы» of the building: one section, so the menu does not grow.
        const seg = S.materials.canSee() ? h('div', { class: 'seg', role: 'tablist', style: { alignSelf: 'flex-start' } }, [['stages', 'con.stages'], ['materials', 'mat.title']].map(([k, key]) =>
          h('button', { class: S.materials.tab === k ? 'on' : '', type: 'button', role: 'tab', 'aria-selected': String(S.materials.tab === k), onclick: () => { S.materials.tab = k; S.crmGo('construction'); } }, t(key)))) : null;
        if (seg && S.materials.tab === 'materials') { body.replaceChildren(...[buildingBar(bs, bid, 'construction'), seg, S.materials.pane(bid)].filter(Boolean)); return; }
        const load = async () => {
          holder.replaceChildren(S.skeleton(4, 60)); const st = await S.api.stages(bid);
          holder.replaceChildren(S.tbl([{ label: t('con.stage'), render: (s) => h('b', null, s.title) }, { label: t('con.progress'), render: (s) => h('div', { style: { minWidth: '160px' } }, S.bar(s.percent)) }, { label: '%', r: true, num: true, render: (s) => s.percent + '%' }, { label: t('doc.date'), render: (s) => S.fmt.date(s.date) }, { label: t('con.photos'), r: true, num: true, render: (s) => s.photos.length }, { label: '', r: true, render: (s) => h('button', { class: 'btn ghost sm', onclick: () => stageForm(s, bid, load) }, t('common.edit')) }], st, { empty: t('con.none') }));
        };
        // The 3D model with the overall percent: loaded on request (Three.js is heavy on a phone).
        const p3dBox = h('div'); let p3d = null;
        const p3dBtn = S.progress3d && S.progress3d.allowed() ? h('button', { class: 'btn soft', type: 'button', 'aria-pressed': 'false', onclick: () => {
          if (p3d) { p3d.destroy(); p3d = null; p3dBox.replaceChildren(); p3dBtn.setAttribute('aria-pressed', 'false'); return; }
          p3d = S.progress3d.view(bid); p3dBox.replaceChildren(h('div', { class: 'card' }, p3d.el)); p3dBtn.setAttribute('aria-pressed', 'true');
        } }, '🧊 ', t('p3d.title')) : null;
        // «Отчёт о ходе строительства» (руководители; раз в квартал — сам) и документы дома: отчёты, табели, акты материалов.
        const docsBox = h('div');
        const loadDocs = () => { if (S.api.isLeader() || has('Accountant')) S.docs.buildingDocs(docsBox, bid); };
        const reportBtn = S.api.isLeader() && !ro() ? h('button', { class: 'btn soft', type: 'button', onclick: (e) => S.busy(e.currentTarget, async () => {
          try { const d = await S.api.progressReport(bid); S.toast(t('odoc.created', { n: d.contractNumber, v: d.version || 1 }), 'ok'); loadDocs(); await S.api.openSigned(d.id, d.fileName); }
          catch (er) { S.modal({ title: t('doc.type.ConstructionReport'), body: S.docs.problem(er, null) }); } }) }, t('odoc.report.btn')) : null;
        body.replaceChildren(...[buildingBar(bs, bid, 'construction'), seg].filter(Boolean), h('div', { class: 'toolbar' }, p3dBtn, reportBtn, h('span', { class: 'spacer' }), h('button', { class: 'btn', onclick: () => stageForm(null, bid, load) }, t('con.add'))), p3dBox, holder, docsBox); load(); loadDocs();
      },

      // Materials for an accountant (others open them in «Стройка»).
      async materials(body) {
        const bs = await S.api.buildings();
        if (!bs.length) { body.replaceChildren(S.empty(t('cat.noBuildings'), 'building')); return; }
        const bid = pickBuilding(bs);
        body.replaceChildren(...[buildingBar(bs, bid, 'materials'), S.materials.pane(bid)].filter(Boolean));
      },

      // Workers (усто) of a building: a plain list of people (no accounts) and the attendance table «worker × days».
      // Today's cell: a click marks the arrival, a second click the departure (the current Dushanbe time); any cell — the
      // ✎ opens the day to correct the times by hand. The server checks the rights again (owner, building admin).
      async workers(body) {
        const bs = await S.api.buildings();
        if (!bs.length) { body.replaceChildren(S.empty(t('cat.noBuildings'), 'building')); return; }
        const bid = pickBuilding(bs);
        // Days in Dushanbe (UTC+5): the server marks by its time, not by the browser's zone.
        const dushanbeDay = (shift) => new Date(Date.now() + 5 * 3600e3 + (shift || 0) * 864e5).toISOString().slice(0, 10);
        const today = dushanbeDay(0);
        const from = S.input('from', { type: 'date', value: dushanbeDay(-6), max: today }), to = S.input('to', { type: 'date', value: today, max: today });
        const hm = (v) => (v ? String(v).slice(0, 5) : '');
        const sec = (v) => (v ? v + ':00' : null);
        const pane = h('div', { class: 'stack' });
        let tab = 'att';
        const seg = h('div', { class: 'seg', role: 'tablist' }, [['att', 'wk.attendance'], ['list', 'wk.list']].concat(S.renovationCrm && !S.isDemo() ? [['rep', 'rro.crmTitle']] : []).map(([k, key]) =>
          h('button', { class: tab === k ? 'on' : '', role: 'tab', 'aria-selected': String(tab === k), 'data-k': k, onclick: () => { tab = k; S.$$('button', seg).forEach((x) => { x.classList.toggle('on', x.dataset.k === k); x.setAttribute('aria-selected', String(x.dataset.k === k)); }); show(); } }, t(key))));
        const show = () => (tab === 'att' ? attendance() : tab === 'rep' ? S.renovationCrm.views.repairs(pane) : list());

        function workerForm(w) {
          const name = S.input('fullName', { value: w ? w.fullName : '', maxlength: 200, required: true });
          const phone = S.input('phone', { value: w ? w.phone || '' : '', maxlength: 32, type: 'tel', inputmode: 'tel' });
          const spec = S.input('specialty', { value: w ? w.specialty || '' : '', maxlength: 100, placeholder: t('wk.specialtyPh') });
          const rate = S.input('dailyRate', { type: 'number', inputmode: 'decimal', min: '0', step: '0.01', value: w && w.dailyRate != null ? w.dailyRate : '' });
          const err = h('div', { class: 'form-err', hidden: true });
          const save = h('button', { class: 'btn', type: 'button', onclick: (e) => S.busy(e.currentTarget, async () => {
            err.hidden = true;
            if (!name.value.trim()) { err.textContent = t('wk.nameRequired'); err.hidden = false; return; }
            try { await S.api.saveWorker(bid, w && w.id, { fullName: name.value.trim(), phone: phone.value.trim() || null, specialty: spec.value.trim() || null, dailyRate: rate.value === '' ? null : +rate.value }); md.close(); S.toast(t('common.saved'), 'ok'); show(); }
            catch (ex) { err.textContent = ex.message; err.hidden = false; }
          }) }, t('common.save'));
          const md = S.modal({ title: w ? t('wk.edit') : t('wk.new'), body: h('div', { class: 'stack' }, S.field(t('wk.name'), name), S.field(t('wk.specialty'), spec), S.field(t('odoc.wk.rate'), rate, t('odoc.wk.rateHint')), S.field(t('wk.phone'), phone, t('wk.phoneHint')), err), actions: [save] });
        }

        async function remove(w) {
          if (!(await S.confirm(t('wk.removeConfirm', { name: w.fullName }), t('wk.remove'), true))) return;
          try { await S.api.deleteWorker(w.id); S.toast(t('wk.removed'), 'ok'); show(); } catch (e) { S.err(e); }
        }

        async function list() {
          pane.replaceChildren(S.skeleton(4, 38));
          try {
            const ws = await S.api.workers(bid, true);
            // Табель за месяц: PDF в документы дома (номер, QR) и Excel по дням.
            const prev = new Date(); prev.setDate(1); prev.setMonth(prev.getMonth() - 1);
            const month = S.input('month', { type: 'month', value: prev.getFullYear() + '-' + String(prev.getMonth() + 1).padStart(2, '0'), 'aria-label': t('odoc.ts.month'), style: { width: 'auto' } });
            const tsPdf = h('button', { class: 'btn soft', type: 'button', onclick: (e) => S.busy(e.currentTarget, async () => { try { const d = await S.api.timesheet(bid, month.value); S.toast(t('odoc.created', { n: d.contractNumber, v: d.version || 1 }), 'ok'); await S.api.openSigned(d.id, d.fileName); } catch (er) { S.modal({ title: t('doc.type.Timesheet'), body: S.docs.problem(er, null) }); } }) }, t('odoc.ts.pdf'));
            const tsXls = h('button', { class: 'btn ghost', type: 'button', onclick: (e) => S.busy(e.currentTarget, () => S.api.openDoc('/buildings/' + bid + '/timesheet.xlsx', { month: month.value }, 'tabel-' + month.value).catch(S.err)) }, t('odoc.ts.excel'));
            pane.replaceChildren(h('div', { class: 'toolbar' }, h('label', { class: 'row', style: { gap: '6px' } }, t('odoc.ts.month'), month), tsPdf, tsXls, h('span', { class: 'spacer' }), h('button', { class: 'btn', type: 'button', onclick: () => workerForm(null) }, t('wk.add'))),
              S.tbl([{ label: t('wk.name'), render: (w) => h('span', null, h('b', null, w.fullName), w.isActive ? null : h('span', null, ' ', S.chip('muted', t('wk.inactive')))) },
                { label: t('wk.specialty'), render: (w) => w.specialty }, { label: t('odoc.wk.rate'), r: true, num: true, render: (w) => (w.dailyRate != null ? S.fmt.money(w.dailyRate, 'TJS') : '—') }, { label: t('wk.phone'), render: (w) => w.phone },
                { label: '', r: true, render: (w) => h('span', { class: 'row', style: { justifyContent: 'flex-end', gap: '6px', flexWrap: 'nowrap' } },
                  h('button', { class: 'btn ghost sm', type: 'button', onclick: () => workerForm(w) }, t('common.edit')),
                  w.isActive ? h('button', { class: 'btn ghost sm', type: 'button', onclick: () => remove(w) }, t('wk.remove'))
                    : h('button', { class: 'btn soft sm', type: 'button', onclick: (e) => S.busy(e.currentTarget, async () => { try { await S.api.saveWorker(bid, w.id, { fullName: w.fullName, phone: w.phone, specialty: w.specialty, isActive: true, dailyRate: w.dailyRate == null ? null : w.dailyRate }); show(); } catch (er) { S.err(er); } }) }, t('wk.return'))) }],
              ws, { empty: t('wk.none'), rowClass: (w) => (w.isActive ? '' : 'wk-inactive') }));
          } catch (e) { pane.replaceChildren(h('div', { class: 'form-err' }, e.message)); }
        }

        // One day of one worker: the times by hand and a note.
        function dayForm(w, date, rec, done) {
          const cin = S.input('checkIn', { type: 'time', value: hm(rec && rec.checkInTime) });
          const cout = S.input('checkOut', { type: 'time', value: hm(rec && rec.checkOutTime) });
          const note = S.input('note', { value: rec && rec.note ? rec.note : '', maxlength: 500, placeholder: t('wk.notePh') });
          const err = h('div', { class: 'form-err', hidden: true });
          const save = h('button', { class: 'btn', type: 'button', onclick: (e) => S.busy(e.currentTarget, async () => {
            err.hidden = true;
            if (!cin.value) { err.textContent = t('wk.inRequired'); err.hidden = false; return; }
            try { await S.api.markAttendance(w.id, { date, checkIn: sec(cin.value), checkOut: sec(cout.value), note: note.value.trim() }); md.close(); done(); }
            catch (ex) { err.textContent = ex.message; err.hidden = false; }
          }) }, t('common.save'));
          const md = S.modal({ title: t('wk.day', { name: w.fullName, d: S.fmt.date(date) }), body: h('div', { class: 'stack' },
            h('div', { class: 'grid g2' }, S.field(t('wk.checkIn'), cin), S.field(t('wk.checkOut'), cout)), S.field(t('wk.note'), note), h('p', { class: 'muted' }, t('wk.timesLocal')), err), actions: [save] });
        }

        async function attendance() {
          const go = h('button', { class: 'btn ghost', type: 'button', onclick: (e) => S.busy(e.currentTarget, draw) }, t('rep.show'));
          const holder = h('div');
          pane.replaceChildren(h('div', { class: 'toolbar' }, S.field(t('rep.from'), from), S.field(t('rep.to'), to), h('div', { style: { alignSelf: 'flex-end', display: 'flex', gap: '8px' } }, go), h('span', { class: 'spacer' }),
            h('button', { class: 'btn', type: 'button', style: { alignSelf: 'flex-end' }, onclick: () => workerForm(null) }, t('wk.add'))), holder);
          async function draw() {
            holder.replaceChildren(S.skeleton(4, 38));
            let r;
            try { r = await S.api.buildingAttendance(bid, from.value, to.value); } catch (e) { holder.replaceChildren(h('div', { class: 'form-err' }, e.message)); return; }
            if (!r.workers.length) { holder.replaceChildren(S.empty(t('wk.none'), 'users')); return; }
            const days = [];
            for (let d = new Date(r.from + 'T00:00:00Z'); d <= new Date(r.to + 'T00:00:00Z'); d = new Date(+d + 864e5)) days.push(d.toISOString().slice(0, 10));
            const rec = {}; r.records.forEach((x) => { rec[x.workerId + '|' + x.date] = x; });
            const present = r.workers.filter((w) => rec[w.id + '|' + today]).length;
            const quick = (w, x, btn) => S.busy(btn, async () => {
              try {
                const res = await S.api.markAttendance(w.id, { mark: x ? 'out' : 'in' });
                S.toast(t(x ? 'wk.markedOut' : 'wk.markedIn', { name: w.fullName, time: hm(x ? res.checkOutTime : res.checkInTime) }), 'ok'); draw();
              } catch (e) { S.err(e); }
            });
            const cell = (w, d) => {
              const x = rec[w.id + '|' + d];
              const text = x ? hm(x.checkInTime) + '–' + (x.checkOutTime ? hm(x.checkOutTime) : '…') : '—';
              const edit = w.isActive || x ? h('button', { class: 'wk-edit', type: 'button', title: t('wk.fix'), 'aria-label': t('wk.fix') + ': ' + w.fullName + ', ' + S.fmt.date(d), onclick: () => dayForm(w, d, x, draw) }, '✎') : null;
              // Today: one click — the arrival, then the departure (the current time); a closed day is corrected with ✎.
              const tap = d === today && w.isActive && !(x && x.checkOutTime)
                ? h('button', { class: 'btn sm' + (x ? ' soft' : ''), type: 'button', 'aria-label': t(x ? 'wk.out' : 'wk.in') + ': ' + w.fullName, onclick: (e) => quick(w, x, e.currentTarget) }, x ? hm(x.checkInTime) + ' · ' + t('wk.out') : t('wk.in'))
                : h('span', { class: 'num', title: x && x.note ? x.note : null }, text, x && x.note ? ' 📝' : '');
              return h('td', { class: 'wk-cell' + (x ? ' on' : '') + (d === today ? ' today' : '') }, h('span', { class: 'wk-cell-in' }, tap, edit));
            };
            holder.replaceChildren(
              h('p', { class: 'muted' }, t('wk.present', { n: present, m: r.workers.filter((w) => w.isActive).length }), ' · ', t('wk.cellHint')),
              h('div', { class: 'tbl-wrap' }, h('table', { class: 'tbl wk-table' },
                h('thead', null, h('tr', null, h('th', { scope: 'col' }, t('wk.name')), days.map((d) => h('th', { scope: 'col', class: d === today ? 'today' : '' }, d === today ? t('wk.today') : S.fmt.date(d).slice(0, 5))))),
                h('tbody', null, r.workers.map((w) => h('tr', { class: w.isActive ? '' : 'wk-inactive' },
                  h('th', { scope: 'row' }, h('b', null, w.fullName), w.specialty ? h('small', { class: 'muted' }, ' · ' + w.specialty) : null, w.isActive ? null : h('small', { class: 'muted' }, ' · ' + t('wk.inactive'))),
                  days.map((d) => cell(w, d))))))));
          }
          draw();
        }

        body.replaceChildren(buildingBar(bs, bid, 'workers'), seg, pane); show();
      },

      async users(body) {
        const holder = h('div');
        const pending = h('div');
        const bname = (ids) => (ids.length ? ids.map((id) => ((S.crmBuildings || []).find((b) => b.id === id) || { name: '…' }).name).join(', ') : t('crm.allBuildings'));
        const load = async () => { holder.replaceChildren(S.skeleton(4, 38)); const [l, inv] = await Promise.all([S.api.users(), S.api.invitations().catch(() => [])]); S.crmBuildings = S.crmBuildings || (await S.api.buildings());
          pending.replaceChildren(...(inv.length ? [h('h3', { style: { margin: '18px 0 8px' } }, t('inv.pending')), S.tbl([{ label: t('login.email'), render: (i) => h('b', null, i.email) }, { label: t('f.fullName'), render: (i) => i.name }, { label: t('users.role'), render: (i) => t('role.' + i.role, null, i.role) }, { label: t('users.buildings'), render: (i) => bname(i.buildingIds) }, { label: t('inv.until'), render: (i) => S.fmt.date(i.expiresAt) }, { label: '', r: true, render: (i) => h('button', { class: 'btn ghost sm', onclick: (e) => S.busy(e.currentTarget, async () => { try { await S.api.revokeInvitation(i.id); S.toast(t('inv.revoked'), 'ok'); load(); } catch (er) { S.err(er); } }) }, t('inv.revoke')) }], inv)] : []));
          holder.replaceChildren(S.tbl([{ label: t('f.fullName'), render: (u) => h('b', null, u.name) }, { label: t('login.email'), render: (u) => u.email }, { label: t('users.role'), render: (u) => (u.roles.length ? u.roles.map((r) => t('role.' + r)).join(', ') : h('span', { class: 'row', style: { gap: '8px' } }, S.chip('warn', t('users.noRole')), u.id !== S.api.user.id ? h('button', { class: 'btn ghost sm', type: 'button', onclick: () => roleForm(u, load) }, t('users.assignRole')) : null)) }, { label: t('users.buildings'), render: (u) => (S.api.isOwner() && u.id !== S.api.user.id && !u.roles.includes('Owner') ? h('button', { class: 'btn ghost sm', title: t('users.setBuildings'), onclick: () => buildingsForm(u, load) }, bname(u.buildingIds)) : bname(u.buildingIds)) }, { label: t('deal.stage'), render: (u) => S.chip(u.blocked ? 'Blocked' : 'Active ok', t(u.blocked ? 'users.blocked' : 'users.active')) }, { label: '', r: true, render: (u) => (u.id === (S.api.user && S.api.user.id) ? '' : [canActAs(u) ? h('button', { class: 'btn soft sm', style: { marginRight: '6px' }, onclick: (e) => S.busy(e.currentTarget, async () => { try { await S.api.impersonateUser(u.id); S.toast(t('imp.startedAs', { n: u.name || u.email }), 'ok'); history.replaceState(null, '', '/crm'); location.reload(); } catch (er) { S.err(er); } }) }, t('users.impersonate')) : null, h('button', { class: 'btn ghost sm', onclick: async (e) => { await S.busy(e.currentTarget, async () => { try { await S.api.setUserBlocked(u.id, !u.blocked); S.toast(t('common.saved'), 'ok'); load(); } catch (er) { S.err(er); } }); } }, u.blocked ? t('users.unblock') : t('users.block'))]) }], l)); };
        // «Войти как»: only the owner (not already in that mode), only an active accountant or building admin; the server checks again.
        const canActAs = (u) => S.api.isOwner() && !S.api.impersonating && !S.isDemo() && !u.blocked && !u.roles.includes('Owner') && u.roles.some((r) => r === 'Accountant' || r === 'ObjectAdmin');
        body.replaceChildren(h('div', { class: 'toolbar' }, h('p', { class: 'hint' }, t('inv.hint')), h('span', { class: 'spacer' }), h('button', { class: 'btn', onclick: () => userForm(load) }, t('inv.new'))), holder, pending); load();
      },

      async audit(body) {
        // Entity names as the server writes them (class names); the demo calls users "User".
        const userEntity = S.isDemo() ? 'User' : 'AppUser';
        const ent = (e) => [e, t('audit.ent.' + e, null, e)];
        const holder = h('div'); const sel = S.select('entity', [['', t('filter.all')], ent('Deal'), ent('Payment'), ent('Apartment'), ent('Booking'), ent('Lead'), [userEntity, t('audit.ent.AppUser')], ['Impersonation', t('audit.viaPlatform')], ent('Invitation')], '');
        // C-06: readable action, object and author; the short summary, the raw JSON only under «Подробнее».
        const load = async () => { holder.replaceChildren(S.skeleton(6, 34)); const l = await S.api.audit(sel.value); holder.replaceChildren(S.tbl([{ label: t('audit.when'), render: (a) => S.fmt.dt(a.at) }, { label: t('audit.who'), render: (a) => (a.viaPlatform ? h('span', null, S.audit.who(a), ' ', S.chip('warn', t('audit.viaPlatform'))) : S.audit.who(a)) }, { label: t('audit.action'), render: (a) => h('b', null, S.audit.action(a.action)) }, { label: t('audit.entity'), render: (a) => S.audit.entity(a) }, { label: t('audit.change'), render: (a) => S.audit.change(a) }], l, { empty: t('audit.none') })); };
        sel.addEventListener('change', load); body.replaceChildren(h('div', { class: 'toolbar' }, h('div', { style: { minWidth: '200px' } }, S.field(t('audit.entity'), sel))), holder); load();
      },

      // Conversations with buyers: the freshest first, unread messages counted, search by name or phone.
      async chats(body) {
        const search = S.input('search', { type: 'search', placeholder: t('chats.search'), 'aria-label': t('chats.search') });
        const holder = h('div');
        let timer = null;
        const load = async () => {
          holder.replaceChildren(S.skeleton(5, 56));
          try {
            const list = await S.api.chats(search.value.trim());
            holder.replaceChildren(list.length ? h('div', { class: 'chat-list' }, list.map((c) => h('button', { class: 'chat-row' + (c.unread ? ' unread' : ''), type: 'button', onclick: () => dealDrawer(c.dealId, () => { load(); S.crmChatBadge(); }, null, 'chat') },
              h('span', { class: 'avatar' }, S.fmt.initials(c.customerName)),
              h('span', { class: 'chat-row-main' },
                h('span', { class: 'row between', style: { flexWrap: 'nowrap', gap: '8px' } }, h('b', null, c.customerName), h('small', { class: 'muted' }, S.fmt.dt(c.lastMessageAt))),
                h('small', { class: 'muted' }, [c.customerPhone, c.buildingName, (c.blockCode ? S.unitName(c) : t('apt.title', { n: c.apartmentNumber }))].filter(Boolean).join(' · ')),
                h('span', { class: 'chat-last' }, (c.lastFromCustomer ? '' : t('chats.you') + ' ') + c.lastMessage)),
              c.unread ? h('span', { class: 'badge', 'aria-label': t('chats.unread', { n: c.unread }) }, c.unread) : null)))
              : S.empty(t(search.value.trim() ? 'chats.noMatch' : 'chats.none'), 'send'));
          } catch (e) { holder.replaceChildren(h('div', { class: 'form-err' }, e.message)); }
        };
        search.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(load, 300); });
        body.replaceChildren(h('div', { class: 'toolbar' }, h('div', { style: { minWidth: '260px', flex: '1', maxWidth: '420px' } }, search)), holder);
        load(); S.crmChatBadge();
      },

      // The organization's buildings as cards; a card opens the building: apartments, its people and the numbers.
      async objects(body) {
        let tab = 'apts';
        const list = async () => {
          body.replaceChildren(S.skeleton(3, 80));
          const bs = await S.api.buildings(); S.crmBuildings = bs;
          const add = S.api.isOwner() ? h('button', { class: 'btn', onclick: () => buildingForm(() => S.crmGo('objects')) }, t('cat.newBuilding')) : null;
          const clsInfo = has('Content') && !ro() ? h('button', { class: 'btn ghost', type: 'button', onclick: () => classInfoModal() }, t('cls.describe')) : null;
          const renoMat = has('Content') && !ro() ? h('button', { class: 'btn ghost', type: 'button', onclick: () => materialsModal(bs[0]) }, t('rr.materials')) : null;
          if (!bs.length) { body.replaceChildren(S.empty(t('cat.noBuildings'), 'building'), add ? h('div', { class: 'row' }, add) : null); return; }
          body.replaceChildren(h('div', { class: 'toolbar' }, h('p', { class: 'hint' }, t('obj.hint')), h('span', { class: 'spacer' }), renoMat, clsInfo, add),
            h('div', { class: 'obj-grid' }, bs.map((b) => h('button', { class: 'card obj-card', type: 'button', onclick: () => detail(b) },
              h('b', { class: 'obj-name' }, b.name), h('span', { class: 'muted' }, b.address),
              h('span', { class: 'obj-meta' }, h('span', null, t('obj.apts', { n: b.total }) + (b.plannedApartments ? ' / ' + b.plannedApartments : '')), h('span', null, t('obj.free', { n: b.free })), b.completionYear ? h('span', null, t('obj.year', { y: b.completionYear })) : null),
              h('span', { class: 'obj-open' }, t('obj.open'))))));
        };
        const detail = (b) => {
          const pane = h('div', { class: 'stack' });
          const seg = h('div', { class: 'seg obj-tabs', role: 'tablist' }, [['apts', 'obj.tab.apts'], ['finish', 'fin.tab'], ['staff', 'obj.tab.staff'], ['stats', 'obj.tab.stats']].filter(([k]) => (k !== 'staff' || S.api.isLeader()) && (k !== 'finish' || has('Content') || has('Accountant'))).map(([k, key]) =>
            h('button', { class: tab === k ? 'on' : '', role: 'tab', 'aria-selected': String(tab === k), 'data-k': k, onclick: () => { tab = k; S.$$('button', seg).forEach((x) => { x.classList.toggle('on', x.dataset.k === k); x.setAttribute('aria-selected', String(x.dataset.k === k)); }); show(); } }, t(key))));
          const show = () => panes[tab](pane, b, () => detail(b)).catch((e) => pane.replaceChildren(h('div', { class: 'form-err' }, e.message)));
          body.replaceChildren(h('button', { class: 'btn ghost sm', style: { alignSelf: 'flex-start' }, onclick: () => list() }, '← ' + t('obj.all')),
            h('div', null, h('h2', { style: { margin: '0 0 4px' } }, b.name), h('p', { class: 'muted' }, [b.address, b.completionYear ? t('obj.year', { y: b.completionYear }) : '', t('obj.floors', { n: b.floorsCount })].filter(Boolean).join(' · '))),
            seg, pane);
          show();
        };
        const panes = {
          async apts(pane, b, again) {
            pane.replaceChildren(S.skeleton(5, 38));
            const floors = await S.api.floors(b.id);
            if (!floors.length) { pane.replaceChildren(noFloors(b, again)); return; }
            const apts = await S.api.allApartments(floors);
            const fsel = S.select('floor', [['', t('obj.allFloors')]].concat(floors.map((f) => [String(f.number), f.commercial ? t('floor.commercial') : t('floor.n', { n: f.number })])), '');
            const ssel = S.select('status', [['', t('filter.all')]].concat(['free', 'booked', 'sold', 'onrequest'].map((s) => [s, t('status.' + s)])), '');
            // Finish of the open deal on each apartment (XONAI_MAN PR 3): a filter and the colour of the row's edge.
            const finNames = [...new Set(apts.map((a) => a.finishName).filter(Boolean))].sort();
            const finsel = finNames.length ? S.select('finishFilter', [['', t('filter.all')], ['-', t('fin.noneChosen')]].concat(finNames.map((n) => [n, n])), '') : null;
            const finClass = (a) => (a.finishName ? ' fin-' + (finNames.indexOf(a.finishName) % 4) : '');
            // Class (KLASS_REMONT_RAQAM PR Б): a filter and a framed chip in the row.
            const clsHave = ['Economy', 'Comfort', 'Business', 'Vip'].filter((c) => apts.some((a) => a.cls === c));
            const clssel = clsHave.length ? S.select('classFilter', [['', t('filter.all')]].concat(clsHave.map((c) => [c, t('cls.' + c.toLowerCase())])), '') : null;
            const holder = h('div');
            const edit = has('Content');
            // Search by the permanent code (RT-A-12-05) or the number (KLASS_REMONT_RAQAM, PR А).
            const qsel = S.input('q', { type: 'search', placeholder: t('code.searchPh'), 'aria-label': t('code.search'), autocomplete: 'off', spellcheck: 'false' });
            const draw = () => {
              const q = qsel.value.trim().toUpperCase();
              const l = apts.filter((a) => (!fsel.value || String(a.floor) === fsel.value) && (!ssel.value || a.status === ssel.value)
                && (!q || String(a.code || '').toUpperCase().includes(q) || String(a.number) === q)
                && (!finsel || !finsel.value || (finsel.value === '-' ? !a.finishName : a.finishName === finsel.value))
                && (!clssel || !clssel.value || a.cls === clssel.value)).sort((x, y) => x.floor - y.floor || x.number - y.number);
              holder.replaceChildren(S.tbl([
                { label: t('cat.floor'), render: (a) => (a.floor === 0 ? t('floor.commercial') : a.floor) },
                { label: '№', render: (a) => h('b', null, a.number) },
                { label: t('code.col'), render: (a) => (a.code ? h('span', { class: 'code-cell', translate: 'no' }, a.code) : '—') },
                { label: t('f.rooms'), render: (a) => S.fmt.rooms(a.rooms) },
                { label: t('f.area'), r: true, num: true, render: (a) => S.fmt.area(a.area) },
                { label: t('deal.price'), r: true, num: true, render: (a) => S.fmt.money(a.price, a.currency) },
                { label: t('deal.stage'), render: (a) => S.statusChip(a.status) },
                finNames.length ? { label: t('fin.title'), render: (a) => a.finishName || '—' } : null,
                clsHave.length ? { label: t('cls.filter'), render: (a) => (a.cls ? h('span', { class: 'nr-class-badge cls-' + a.cls.toLowerCase() + (a.ownClass ? ' own' : '') }, t('cls.' + a.cls.toLowerCase())) : '—') } : null,
                edit ? { label: '', r: true, render: (a) => h('button', { class: 'btn ghost sm', onclick: (e) => { e.stopPropagation(); aptForm(a, floors.find((f) => f.number === a.floor), again); } }, t('common.edit')) } : null,
              ].filter(Boolean), l, { empty: t(apts.length ? 'obj.noMatch' : 'cat.noApts'), onRow: (a) => aptPanel(a, again), rowClass: (a) => 'apt-st st-' + a.status + finClass(a) }));
            };
            [fsel, ssel, finsel, clssel].filter(Boolean).forEach((s) => s.addEventListener('change', draw));
            qsel.addEventListener('input', S.debounce(draw, 150));
            // Live statuses: a booking on the site or by a colleague repaints the row while the list is open (S.live).
            if (S.live) {
              const stop = S.live.watch([b.id], (e) => {
                if (!holder.isConnected) { stop(); return; }
                const a = apts.find((x) => String(x.id) === String(e.apartmentId));
                if (a && a.status !== e.status) { a.status = e.status; draw(); }
              });
            }
            const imp = h('input', { type: 'file', id: 'obj-imp', accept: '.xlsx', hidden: true });
            imp.addEventListener('change', async () => { const f = imp.files[0]; imp.value = ''; if (!f) return; try { const r = await S.api.importApartments(b.id, f); S.toast(r && r.message ? r.message : t('cat.imported'), 'ok'); again(); } catch (er) { S.modal({ title: t('cat.importErr'), body: h('div', { class: 'stack' }, h('p', null, er.message), er.errors ? h('pre', { class: 'paper', style: { whiteSpace: 'pre-wrap' } }, JSON.stringify(er.errors, null, 1)) : null) }); } });
            const floorFor = () => floors.find((f) => String(f.number) === fsel.value) || floors.find((f) => !f.commercial) || floors[0];
            pane.replaceChildren(h('div', { class: 'toolbar' }, h('div', { style: { minWidth: '200px' } }, S.field(t('code.search'), qsel)), h('div', { style: { minWidth: '160px' } }, S.field(t('cat.floor'), fsel)), finsel ? h('div', { style: { minWidth: '160px' } }, S.field(t('fin.title'), finsel)) : null, clssel ? h('div', { style: { minWidth: '160px' } }, S.field(t('cls.filter'), clssel)) : null,
              edit && !ro() ? h('button', { class: 'btn ghost', type: 'button', onclick: () => classesModal(b, floors, again) }, t('cls.manage')) : null, h('div', { style: { minWidth: '160px' } }, S.field(t('deal.stage'), ssel)), h('span', { class: 'spacer' }),
              edit && !S.isDemo() ? h('button', { class: 'btn ghost', type: 'button', title: t('cat.templateHint'), onclick: (e) => S.busy(e.currentTarget, () => S.api.openDoc('/apartments/import/template', null, t('cat.template')).catch(S.err)) }, t('cat.template')) : null, edit ? imp : null, edit ? h('label', { class: 'btn ghost', for: 'obj-imp' }, t('cat.import')) : null, edit ? h('button', { class: 'btn', onclick: () => aptForm(null, floorFor(), again) }, t('cat.addApt')) : null), holder);
            draw();
          },

          // Everyone who works in this building: people with access to it (or to all buildings) and invitations not yet accepted.
          /* «Дом → Отделка» (XONAI_MAN PR 3): the developer's finish levels — name (ru/tg/en), what is included, the price per m²
             or fixed, the currency, the ready time, how it looks in 3D, a photo or render; sales by level below. */
          async finish(pane, b, again) {
            pane.replaceChildren(S.skeleton(3, 40));
            const [levels, sales] = await Promise.all([S.api.finishLevels(b.id), S.api.finishSales(b.id).catch(() => [])]);
            const edit = has('Content') && !ro();
            const add = edit ? h('button', { class: 'btn', type: 'button', onclick: () => finishForm(b, null, again) }, t('fin.add')) : null;
            const price = (l) => S.fmt.money(l.price, l.currency) + (l.pricing === 'PerM2' ? ' / ' + t('u.m2') : '');
            const table = levels.length ? S.tbl([
              { label: t('fin.col.name'), render: (l) => h('span', null, h('b', null, l.nameRu), l.isActive ? null : h('span', { class: 'muted' }, ' · ' + t('fin.inactive'))) },
              { label: t('fin.col.code'), render: (l) => h('span', { class: 'code-cell', translate: 'no' }, l.code) },
              { label: t('fin.col.price'), r: true, num: true, render: price },
              { label: t('fin.col.visual'), render: (l) => t('fin.visual.' + String(l.visual).toLowerCase()) },
              { label: t('fin.col.image'), render: (l) => (l.imageUrl ? t('fin.hasImage') : '—') },
              edit ? { label: '', r: true, render: (l) => h('button', { class: 'btn ghost sm', type: 'button', onclick: (e) => { e.stopPropagation(); finishForm(b, l, again); } }, t('common.edit')) } : null,
            ].filter(Boolean), levels) : S.empty(t('fin.none'), 'building');
            const report = sales.length ? h('div', { class: 'card flat stack' }, h('h3', null, t('fin.sales')),
              S.tbl([{ label: t('fin.col.name'), render: (r) => r.finishName || t('fin.noneChosen') }, { label: t('fin.col.deals'), r: true, num: true, render: (r) => r.deals },
                { label: t('fin.col.sum'), r: true, num: true, render: (r) => S.fmt.money(r.finishSum, r.currency) }], sales)) : null;
            pane.replaceChildren(h('div', { class: 'toolbar' }, h('p', { class: 'hint' }, t('fin.hint')), h('span', { class: 'spacer' }), add), table, report);
          },

          async staff(pane, b, again) {
            pane.replaceChildren(S.skeleton(4, 38));
            const [users, inv] = await Promise.all([S.api.users(), S.api.invitations().catch(() => [])]);
            const here = (ids) => !ids || !ids.length || ids.map(String).includes(String(b.id));
            const rows = users.filter((u) => here(u.buildingIds)).map((u) => ({ kind: 'user', id: u.id, name: u.name, email: u.email, role: u.roles.map((r) => t('role.' + r)).join(', '), status: u.blocked ? 'blocked' : 'active', u }))
              .concat(inv.filter((i) => here(i.buildingIds)).map((i) => ({ kind: 'inv', id: i.id, name: i.name, email: i.email, role: t('role.' + i.role, null, i.role), status: 'invited' })));
            const ST = { active: ['Active ok', 'obj.st.active'], invited: ['warn', 'obj.st.invited'], blocked: ['Blocked', 'obj.st.blocked'] };
            const run = (fn) => (e) => S.busy(e.currentTarget, async () => { try { await fn(); S.toast(t('common.saved'), 'ok'); again(); } catch (er) { S.err(er); } });
            const act = (r) => (r.kind === 'inv' ? h('button', { class: 'btn ghost sm', onclick: run(() => S.api.revokeInvitation(r.id)) }, t('inv.revoke'))
              : r.id === S.api.user.id || r.u.roles.includes('Owner') ? '' : h('button', { class: 'btn ghost sm', onclick: run(() => S.api.setUserBlocked(r.id, !r.u.blocked)) }, t(r.u.blocked ? 'obj.restore' : 'obj.revokeAccess')));
            S.crmBuildings = S.crmBuildings || (await S.api.buildings());
            pane.replaceChildren(h('div', { class: 'toolbar' }, h('p', { class: 'hint' }, t('obj.staffHint')), h('span', { class: 'spacer' }), h('button', { class: 'btn', onclick: () => userForm(again, b.id) }, t('inv.new'))),
              S.tbl([{ label: t('f.fullName'), render: (r) => h('b', null, r.name) }, { label: t('login.email'), render: (r) => r.email }, { label: t('users.role'), render: (r) => r.role }, { label: t('deal.stage'), render: (r) => S.chip(ST[r.status][0], t(ST[r.status][1])) }, { label: '', r: true, render: act }], rows, { empty: t('obj.noStaff') }));
          },

          // Leaders get the building's figures from /stats/buildings (with money); a manager — the apartments from the catalog.
          async stats(pane, b) {
            pane.replaceChildren(S.skeleton(3, 60));
            let row = null;
            if (S.api.isLeader()) { try { row = (await S.api.statsBuildings()).find((x) => String(x.buildingId) === String(b.id)) || null; } catch (e) { row = null; } }
            if (!row) {
              const floors = await S.api.floors(b.id);
              const apts = floors.length ? await S.api.allApartments(floors) : [];
              const n = (s) => apts.filter((a) => a.status === s).length;
              row = { totalApartments: apts.length, free: n('free'), booked: n('booked'), sold: n('sold'), onRequest: n('onrequest'), occupancyRate: apts.length ? (n('booked') + n('sold')) / apts.length : 0, revenue: null, collected: null };
            }
            const total = row.totalApartments;
            const pct = (v) => (total ? Math.round((v * 1000) / total) / 10 : 0) + '%';
            const kpi = (label, value, color, sub) => h('div', { class: 'card kpi', style: { '--k': color } }, h('span', null, label), h('b', null, value), sub ? h('div', { class: 'muted' }, sub) : null, h('i'));
            const parts = [['free', row.free, 'var(--good)'], ['booked', row.booked, 'var(--warn)'], ['sold', row.sold, 'var(--info)'], ['onrequest', row.onRequest, 'var(--muted)']];
            // Occupancy donut: arcs of a conic gradient, one per status, in proportion to the apartments.
            let at = 0;
            const stops = parts.filter(([, v]) => v > 0).map(([, v, col]) => { const from = at; at += (v * 100) / (total || 1); return col + ' ' + from + '% ' + at + '%'; });
            const donut = h('div', { class: 'occ-donut', style: { background: total ? 'conic-gradient(' + stops.join(', ') + ')' : 'var(--surface-3)' }, role: 'img', 'aria-label': parts.map(([k, v]) => t('status.' + k) + ': ' + v).join(', ') },
              h('div', null, h('b', null, Math.round((+row.occupancyRate || 0) * 100) + '%'), h('small', null, t('stats.occupancy'))));
            let money;
            if (row.revenue) {
              const sum = statTjs(row.revenue), got = statTjs(row.collected) || 0;
              const share = sum ? Math.min(100, Math.round((got * 100) / sum)) : 0;
              money = h('div', { class: 'card stack' }, h('h3', null, t('stats.money')),
                h('div', { class: 'row between' }, h('span', null, t('stats.collected') + ': ', h('b', null, statMoney(row.collected))), h('b', { class: 'num' }, share + '%')),
                S.bar(share, 'gold'), h('div', { class: 'muted' }, t('stats.contracts') + ': ' + statMoney(row.revenue)));
            } else money = h('div', { class: 'card flat hint' }, t('stats.moneyLeaders'));
            pane.replaceChildren(
              h('div', { class: 'grid g4' }, kpi(t('obj.total'), total, 'var(--accent)', b.plannedApartments ? t('obj.ofPlanned', { n: b.plannedApartments }) : null),
                kpi(t('status.free'), row.free, 'var(--good)', pct(row.free)), kpi(t('status.booked'), row.booked, 'var(--warn)', pct(row.booked)), kpi(t('status.sold'), row.sold, 'var(--info)', pct(row.sold))),
              h('div', { class: 'grid g2' },
                h('div', { class: 'card' }, h('h3', null, t('obj.split')), h('div', { class: 'occ-wrap' }, donut,
                  h('div', { class: 'obj-legend stack' }, parts.map(([k, v, col]) => h('span', null, h('i', { style: { background: col } }), t('status.' + k) + ' — ' + v))))),
                money));
          },
        };
        list();
      },

      // The owner's settings: the developer's brand on the public site (name, contacts, colour, logo) and the plan.
      async settings(body) {
        body.replaceChildren(S.skeleton(4, 50));
        let br;
        try { br = await S.api.ownerBrand(); } catch (e) { body.replaceChildren(h('div', { class: 'form-err' }, e.message)); return; }
        const bs = await S.api.buildings().catch(() => []);
        // C-07: the tariff the platform gave (the same as on the platform → «Застройщики»), no invented «Стандарт».
        const tariff = await S.api.ownTariff().catch(() => null);
        const inp = (n, v, o) => S.input(n, Object.assign({ value: v || '' }, o || {}));
        const name = inp('name', br.name), slug = inp('slug', br.slug), phone = inp('phone', br.phone, { type: 'tel', placeholder: '+992 …' }), tg = inp('telegram', br.telegram, { placeholder: '@company' }), addr = inp('address', br.address), email = inp('email', br.email, { type: 'email' });
        // The address in Tajik and English for the site in those languages (audit 03.12, item 11); empty — the site shows the
        // Russian one (in English, in Latin letters).
        const addrTg = inp('addressTg', br.addressTg, { placeholder: S.addressIn(br.address, 'tg') }), addrEn = inp('addressEn', br.addressEn, { placeholder: S.addressIn(br.address, 'en') });
        // The prefix of the apartments' permanent codes (RT → RT-A-12-05): 2–4 Latin letters; issued codes never change.
        const codePrefix = inp('unitCodePrefix', br.unitCodePrefix, { maxlength: 4, autocomplete: 'off', spellcheck: 'false', autocapitalize: 'characters', placeholder: 'RT' });
        const color = h('input', { type: 'color', class: 'color-inp', name: 'primaryColor', id: 'set-color', value: br.primaryColor || '#c9a227' });
        const noColor = h('input', { type: 'checkbox', id: 'set-nocolor', checked: !br.primaryColor });
        color.addEventListener('input', () => { noColor.checked = false; });
        const btn = h('button', { class: 'btn', type: 'submit' }, t('common.save'));
        const form = h('form', { class: 'card stack', novalidate: true }, h('h3', null, t('set.company')),
          h('div', { class: 'grid g2' }, S.field(t('set.name'), name), S.field(t('plat.slug'), slug, t('set.slugHint'))),
          h('div', { class: 'grid g2' }, S.field(t('f.phone'), phone), S.field('Telegram', tg)),
          h('div', { class: 'grid g2' }, S.field(t('set.address'), addr), S.field(t('set.email'), email)),
          h('div', { class: 'grid g2' }, S.field(t('set.addressTg'), addrTg, t('set.addressTrHint')), S.field(t('set.addressEn'), addrEn, t('set.addressTrHint'))),
          h('div', { class: 'grid g2' }, S.field(t('code.prefix'), codePrefix, t('code.prefixHint'))),
          h('div', { class: 'field', dataset: { name: 'primaryColor' } }, h('label', { for: 'set-color' }, t('set.color')), h('div', { class: 'row', style: { gap: '14px' } }, color, h('label', { class: 'row', style: { gap: '6px', fontWeight: 600 }, for: 'set-nocolor' }, noColor, t('set.noColor'))), h('div', { class: 'ferr' })),
          h('div', null, btn));
        form.addEventListener('submit', async (e) => { e.preventDefault(); S.showErrors(form, null); await S.busy(btn, async () => { try {
          br = await S.api.saveOwnerBrand({ name: name.value.trim(), slug: slug.value.trim(), primaryColor: noColor.checked ? null : color.value, phone: phone.value.trim() || null, telegram: tg.value.trim() || null, address: addr.value.trim() || null, addressTg: addrTg.value.trim() || null, addressEn: addrEn.value.trim() || null, email: email.value.trim() || null, unitCodePrefix: codePrefix.value.trim().toUpperCase() || null });
          S.toast(t('common.saved'), 'ok');
        } catch (er) { S.showErrors(form, er); } }); });

        // The logo is served by the API: a relative address needs the API's host when the site is elsewhere.
        const src = (u) => (u && u.charAt(0) === '/' ? S.apiBase().replace(/\/api\/v1\/?$/, '') + u : u);
        const logoBox = h('div', { class: 'logo-box' });
        const drawLogo = () => logoBox.replaceChildren(br.logoUrl ? h('img', { src: src(br.logoUrl), alt: t('set.logo') }) : h('span', { class: 'muted' }, t('set.noLogo')));
        const file = h('input', { type: 'file', id: 'set-logo', accept: 'image/png,image/jpeg', hidden: true });
        const upload = h('label', { class: 'btn soft', for: 'set-logo' }, t('set.logoUpload'));
        file.addEventListener('change', async () => {
          const f = file.files[0]; file.value = ''; if (!f) return;
          if (!/^image\/(png|jpeg)$/.test(f.type)) { S.err({ message: t('set.logoType') }); return; }
          if (f.size > 2 * 1024 * 1024) { S.err({ message: t('set.logoSize') }); return; }
          try { br = await S.api.uploadLogo(f); drawLogo(); S.toast(t('set.logoDone'), 'ok'); } catch (er) { S.err(er); }
        });
        const del = h('button', { class: 'btn ghost', type: 'button', onclick: (e) => S.busy(e.currentTarget, async () => { try { br = await S.api.deleteLogo(); drawLogo(); } catch (er) { S.err(er); } }) }, t('set.logoDelete'));
        drawLogo();

        const maxB = tariff && tariff.maxBuildings != null ? tariff.maxBuildings : null;
        const count = tariff ? tariff.buildings : bs.length;
        const planCard = h('div', { class: 'card stack' }, h('h3', null, t('set.plan')),
          h('dl', { class: 'kv' }, h('dt', null, t('set.tariff')), h('dd', null, tariff && tariff.name ? tariff.name : h('span', { class: 'muted' }, t('set.noTariff'))),
            h('dt', null, t('set.objects')), h('dd', null, maxB != null ? t('set.objectsN', { n: count, m: maxB }) : t('set.objectsNoLimit', { n: count })),
            tariff && tariff.maxUsers != null ? [h('dt', null, t('set.staff')), h('dd', null, t('set.objectsN', { n: tariff.users, m: tariff.maxUsers }))] : null,
            tariff && tariff.endsAt ? [h('dt', null, t('set.tariffEnds')), h('dd', null, S.fmt.date(tariff.endsAt))] : null),
          maxB != null ? S.bar((count * 100) / maxB, count >= maxB ? 'warn' : '') : null,
          h('p', { class: 'hint' }, t(tariff && tariff.name ? 'set.planHint' : 'set.noTariffHint')));
        body.replaceChildren(h('div', { class: 'set-grid' }, h('div', { class: 'stack' }, form, orgLocationForm(br, () => addr.value.trim())), h('div', { class: 'stack' },
          h('div', { class: 'card stack' }, h('h3', null, t('set.logo')), logoBox, h('p', { class: 'hint' }, t('set.logoHint')), h('div', { class: 'row' }, file, upload, del)),
          planCard)));
        // Tariffs and coefficients of the green features (owner): the utility calculator and the CO₂ figure use only these.
        if (S.eco) body.append(S.eco.settingsForm());
        // Installment terms for the site (owner): the landing and the calculator show only what is set here.
        if (S.eco) body.append(S.eco.installmentForm());
        // «О компании» for /company and the home page (KLASS_REMONT_RAQAM PR В): description, projects, which numbers.
        if (S.renovationCrm && S.renovationCrm.canSeeCompany() && !S.isDemo()) {
          const co = h('section', { class: 'stack', 'aria-label': t('co.crmTitle') });
          body.append(h('h2', { style: { margin: '24px 0 0' } }, t('co.crmTitle')), h('p', { class: 'sub' }, t('crm.sub.company')), co);
          S.renovationCrm.views.company(co);
        }
      },
    };
    S.views.crm._views = views;

    // Дом клиента или заявки: имя дома или метка «Без дома» (новый покупатель, дом ещё не выбран).
    function buildingName(id) { const b = (S.crmBuildings || []).find((x) => String(x.id) === String(id)); return b ? b.name : ''; }
    function buildingCell(id) { return id ? buildingName(id) : S.chip('warn', t('cust.noBuilding')); }

    /* ---------- modals & drawers ---------- */
    function leadModal(id, done) {
      const holder = h('div', null, S.skeleton(3));
      const md = S.modal({ title: t('lead.title2'), body: holder });
      (async () => {
        try {
          const l = (await S.api.leads()).find((x) => String(x.id) === String(id)); if (!l) { holder.replaceChildren(h('div', { class: 'form-err' }, t('lead.gone'))); return; }
          const status = S.select('status', ['New', 'InProgress', 'Closed'].map((s) => [s, t('lead.st.' + s)]), l.status); const cm = h('textarea', { class: 'inp', name: 'comment', id: 'lead-cm' }); cm.value = l.comment || '';
          const form = h('form', { class: 'stack', novalidate: true }, h('dl', { class: 'kv' }, h('dt', null, t('f.name')), h('dd', null, l.name), h('dt', null, t('f.phone')), h('dd', null, l.phone), h('dt', null, t('lead.date')), h('dd', null, S.fmt.dt(l.createdAt))), S.field(t('deal.stage'), status), S.field(t('f.comment'), cm));
          const save = h('button', { class: 'btn', type: 'submit' }, t('common.save'));
          form.addEventListener('submit', async (e) => { e.preventDefault(); await S.busy(save, async () => { try { await S.api.updateLead(l.id, { status: status.value, comment: cm.value, assignee: S.api.user.name }); S.toast(t('common.saved'), 'ok'); md.close(); done && done(); } catch (er) { S.showErrors(form, er); } }); });
          if (ro()) { holder.replaceChildren(h('dl', { class: 'kv' }, h('dt', null, t('f.name')), h('dd', null, l.name), h('dt', null, t('f.phone')), h('dd', null, l.phone), h('dt', null, t('lead.date')), h('dd', null, S.fmt.dt(l.createdAt)), h('dt', null, t('deal.stage')), h('dd', null, t('lead.st.' + l.status)), h('dt', null, t('f.comment')), h('dd', null, l.comment || '—'))); return; }
          holder.replaceChildren(form, h('div', { class: 'actions' }, h('button', { class: 'btn ghost', type: 'button', onclick: () => { md.close(); customerForm({ fullName: l.name, phone: l.phone, leadId: l.id }, () => done && done()); } }, t('lead.makeCustomer')), save));
        } catch (e) { holder.replaceChildren(h('div', { class: 'form-err' }, e.message)); }
      })();
    }

    // «Подтверждение брони» (PDF with a number and QR): every press forms a new version; the system formed the first one.
    function confirmationBtn(bookingId) {
      return h('button', { class: 'btn soft', type: 'button', onclick: (e) => S.busy(e.currentTarget, async () => {
        try { const d = await S.api.bookingConfirmation(bookingId); S.toast(t('odoc.created', { n: d.contractNumber || '', v: d.version || 1 }), 'ok'); await S.api.openSigned(d.id, d.fileName); }
        catch (er) { S.modal({ title: t('doc.type.BookingConfirmation'), body: S.docs.problem(er, null) }); } }) }, h('span', { 'aria-hidden': 'true' }, '📄 '), t('doc.type.BookingConfirmation'));
    }

    /* «Сменить квартиру» (XONAI_MAN PR 1): the buyer changed their mind. The building's leader (Owner, ObjectAdmin) moves the deal
       with its payments and schedule at once (the old apartment is free, a ДС- «было / стало» if there is a contract); a manager
       sends a request the leader approves or rejects. The card also shows this deal's pending request. */
    function aptChangeCard(d, reload) {
      const card = h('div', { class: 'card flat stack apt-change' }, h('h3', null, t('chg.title')));
      const leader = S.api.canReleaseHold();
      const open = h('button', { class: 'btn ghost', type: 'button', onclick: () => aptChangeModal(d, leader, reload) }, t(leader ? 'chg.do' : 'chg.request'));
      card.append(h('p', { class: 'hint' }, t(leader ? 'chg.hintLeader' : 'chg.hintManager')), h('div', { class: 'row' }, open));
      S.api.apartmentChangeRequests(true).then((list) => {
        const r = (list || []).find((x) => String(x.dealId) === String(d.id));
        if (!r) return;
        open.hidden = true;
        const info = h('div', { class: 'stack' }, h('p', null, h('b', null, t('chg.pending', { from: r.fromUnit, to: r.toUnit }))), h('p', { class: 'muted' }, r.reason + (r.requestedBy ? ' · ' + r.requestedBy : '')));
        const run = (label, cls, fn) => h('button', { class: 'btn ' + cls, type: 'button', onclick: (e) => S.busy(e.currentTarget, async () => { try { if ((await fn()) === false) return; S.toast(t('common.saved'), 'ok'); await reload(); } catch (er) { S.err(er); } }) }, label);
        card.append(info, leader ? h('div', { class: 'row' }, run(t('chg.approve'), '', () => S.api.approveApartmentChange(r.id)),
          run(t('chg.reject'), 'ghost', async () => { const why = await S.askReason(t('chg.reject'), t('chg.rejectReason'), true); if (why === null) return false; await S.api.rejectApartmentChange(r.id, why); return true; })) : h('p', { class: 'hint' }, t('chg.waiting')));
      }).catch(() => { /* the button stays */ });
      return card;
    }

    async function aptChangeModal(d, leader, reload) {
      const sel = S.select('apartment', [['', t('chg.loading')]], '');
      sel.disabled = true;
      const reason = S.input('reason', { placeholder: t('chg.reasonPh'), required: true, maxlength: 500 });
      const form = h('form', { class: 'stack', id: 'aptchange', novalidate: true }, S.field(t('chg.newApt'), sel, t('chg.freeOnly')), S.field(t('deal.reason'), reason),
        h('p', { class: 'hint' }, t(leader ? 'chg.effect' : 'chg.requestEffect')));
      const btn = h('button', { class: 'btn', type: 'submit', form: 'aptchange' }, t(leader ? 'chg.do' : 'chg.request'));
      const md = S.modal({ title: t('chg.title'), body: form, actions: [h('button', { class: 'btn ghost', type: 'button', onclick: () => md.close() }, t('common.cancel')), btn] });
      try {
        const bs = await S.api.buildings();
        const free = [];
        for (const b of bs) {
          const floors = await S.api.floors(b.id);
          (await S.api.allApartments(floors)).filter((a) => a.status === 'free' && S.isHome(a) && String(a.id) !== String(d.apartmentId))
            .forEach((a) => free.push(Object.assign(a, { block: a.block || b.blockCode || null, bname: b.name })));
        }
        free.sort((x, y) => String(x.block || '').localeCompare(String(y.block || '')) || x.floor - y.floor || x.number - y.number);
        sel.replaceChildren(...[h('option', { value: '' }, free.length ? t('chg.pick') : t('chg.none'))].concat(free.map((a) =>
          h('option', { value: a.id }, [S.unitName(a), t('floor.n', { n: a.floor }), S.fmt.rooms(a.rooms), S.fmt.area(a.area), S.fmt.money(a.price, a.currency)].join(' · ')))));
        sel.disabled = !free.length;
      } catch (e) { sel.replaceChildren(h('option', { value: '' }, t('chg.none'))); }
      form.addEventListener('submit', async (e) => {
        e.preventDefault(); S.showErrors(form, null);
        if (!sel.value) { S.showErrors(form, { message: t('chg.pickErr'), errors: { apartment: [t('chg.pickErr')] } }); return; }
        if (!reason.value.trim()) { S.showErrors(form, { message: t('val.reason'), errors: { reason: [t('val.reason')] } }); return; }
        await S.busy(btn, async () => {
          try {
            if (leader) await S.api.changeDealApartment(d.id, sel.value, reason.value.trim()); else await S.api.requestApartmentChange(d.id, sel.value, reason.value.trim());
            md.close(); S.toast(t(leader ? 'chg.done' : 'chg.sent'), 'ok'); await reload();
          } catch (er) { S.showErrors(form, er); }
        });
      });
    }

    /* Classes of a building (KLASS_REMONT_RAQAM PR Б): the default class, a class for the apartments of chosen floors
       («как у дома» clears their own), and «Продано по классам». Every change is in the audit log (server). */
    async function classesModal(b, floors, done) {
      const opts = (none) => [['', t(none)]].concat(['Economy', 'Comfort', 'Business', 'Vip'].map((c) => [c, t('cls.' + c.toLowerCase())]));
      const def = S.select('defaultClass', opts('cls.none'), b.defaultClass || '');
      const saveDef = h('button', { class: 'btn ghost', type: 'button' }, t('common.save'));
      const homeFloors = floors.filter((f) => !f.commercial && !f.parking && f.number > 0);
      const boxes = homeFloors.map((f) => h('label', { class: 'check cls-floor' }, h('input', { type: 'checkbox', value: f.id }), t('floor.n', { n: f.number })));
      const bulkCls = S.select('bulkClass', opts('cls.asBuilding'), 'Vip');
      const apply = h('button', { class: 'btn', type: 'button' }, t('cls.applyFloors'));
      const sales = h('div');
      const body = h('div', { class: 'stack' },
        h('div', { class: 'card flat stack' }, h('h3', null, t('cls.default')), h('div', { class: 'row', style: { gap: '10px', alignItems: 'flex-end' } }, S.field(t('cls.filter'), def), saveDef)),
        h('div', { class: 'card flat stack' }, h('h3', null, t('cls.floors')), h('p', { class: 'hint' }, t('cls.floorsHint')), h('div', { class: 'cls-floors' }, boxes),
          h('div', { class: 'row', style: { gap: '10px', alignItems: 'flex-end' } }, S.field(t('cls.filter'), bulkCls), apply)),
        h('div', { class: 'card flat stack' }, h('h3', null, t('cls.sales')), sales));
      const md = S.modal({ title: t('cls.manage'), body, wide: true, actions: [h('button', { class: 'btn ghost', type: 'button', onclick: () => { md.close(); done && done(); } }, t('common.close'))] });
      saveDef.addEventListener('click', () => S.busy(saveDef, async () => { try { const r = await S.api.setBuildingClass(b.id, def.value || null); b.defaultClass = r && r.defaultClass; S.toast(t('common.saved'), 'ok'); } catch (er) { S.err(er); } }));
      apply.addEventListener('click', () => S.busy(apply, async () => {
        const ids = boxes.map((x) => x.querySelector('input')).filter((i) => i.checked).map((i) => i.value);
        if (!ids.length) { S.toast(t('cls.pickFloors'), 'bad'); return; }
        try { const r = await S.api.assignFloorsClass(b.id, ids, bulkCls.value || null); S.toast(t('cls.applied', { n: r.apartments }), 'ok'); } catch (er) { S.err(er); }
      }));
      try {
        const rows = await S.api.classSales(b.id);
        sales.replaceChildren(rows.length ? S.tbl([{ label: t('cls.filter'), render: (r) => (r.class ? t('cls.' + String(r.class).toLowerCase()) : t('cls.none')) },
          { label: t('fin.col.deals'), r: true, num: true, render: (r) => r.deals }, { label: t('deal.price'), r: true, num: true, render: (r) => S.fmt.money(r.sum, r.currency) }], rows) : h('p', { class: 'hint' }, t('cls.noSales')));
      } catch (er) { sales.replaceChildren(h('p', { class: 'hint' }, er.message)); }
    }

    // The developer's descriptions of the classes in three languages: what a class includes is theirs to say.
    async function classInfoModal() {
      const list = await S.api.ownApartmentClasses().catch((er) => { S.err(er); return null; });
      if (!list) return;
      const area = (name, v) => { const x = h('textarea', { class: 'inp', name, id: 'ci-' + name, rows: 3, maxlength: 2000 }); x.value = v || ''; return x; };
      const rows = list.map((r) => ({ cls: r.class, ru: area(r.class + '-ru', r.descriptionRu), tg: area(r.class + '-tg', r.descriptionTg), en: area(r.class + '-en', r.descriptionEn) }));
      const form = h('form', { class: 'stack', id: 'clsinfo', novalidate: true }, h('p', { class: 'hint' }, t('cls.describeHint')),
        rows.map((r) => h('fieldset', { class: 'card flat stack' }, h('legend', null, t('cls.' + String(r.cls).toLowerCase())),
          S.field(t('cls.descRu'), r.ru), h('div', { class: 'grid g2' }, S.field(t('cls.descTg'), r.tg), S.field(t('cls.descEn'), r.en)))));
      const btn = h('button', { class: 'btn', type: 'submit', form: 'clsinfo' }, t('common.save'));
      const md = S.modal({ title: t('cls.describe'), body: form, wide: true, actions: [h('button', { class: 'btn ghost', type: 'button', onclick: () => md.close() }, t('common.cancel')), btn] });
      form.addEventListener('submit', async (e) => {
        e.preventDefault(); S.showErrors(form, null);
        await S.busy(btn, async () => { try { await S.api.saveApartmentClasses(rows.map((r) => ({ class: r.cls, descriptionRu: r.ru.value.trim() || null, descriptionTg: r.tg.value.trim() || null, descriptionEn: r.en.value.trim() || null }))); md.close(); S.toast(t('common.saved'), 'ok'); } catch (er) { S.showErrors(form, er); } });
      });
    }

    /* Renovation (XONAI_MAN PR 4). The developer's material catalogue: category, name (ru/tg/en), colour, texture (WebP
       ≤ 512 px), the pattern size for the 3D scale, price per m² or piece (empty — «цена по запросу»), in stock, style. */
    async function materialsModal(b) {
      if (!b) return;
      const body = h('div', { class: 'stack' }, S.skeleton(3, 40));
      const md = S.modal({ title: t('rr.materials'), body, wide: true, actions: [h('button', { class: 'btn ghost', type: 'button', onclick: () => md.close() }, t('common.close'))] });
      const draw = async () => {
        const list = await S.api.renovationMaterials(b.id).catch((er) => { S.err(er); return []; });
        body.replaceChildren(h('div', { class: 'toolbar' }, h('p', { class: 'hint' }, t('rr.materialsHint')), h('span', { class: 'spacer' }),
          h('button', { class: 'btn', type: 'button', onclick: () => materialForm(null, draw) }, t('rr.addMaterial'))),
          list.length ? S.tbl([
            { label: t('rr.col.category'), render: (m) => t('rr.cat.' + m.category) },
            { label: t('fin.col.name'), render: (m) => h('span', null, h('span', { class: 'rr-dot', style: { background: m.color }, 'aria-hidden': 'true' }), ' ', h('b', null, m.nameRu), m.isActive ? null : h('span', { class: 'muted' }, ' · ' + t('fin.inactive'))) },
            { label: t('fin.col.price'), r: true, num: true, render: (m) => (m.price == null ? t('rr.onRequest') : S.fmt.money(m.price, m.currency) + ' / ' + t(m.unit === 'M2' ? 'u.m2' : 'rr.piece')) },
            { label: t('rr.col.stock'), render: (m) => (m.inStock ? t('rr.inStock') : t('rr.outOfStock')) },
            { label: t('rr.col.style'), render: (m) => (m.style ? t('rr.style.' + m.style) : '—') },
            { label: '', r: true, render: (m) => h('button', { class: 'btn ghost sm', type: 'button', onclick: () => materialForm(m, draw) }, t('common.edit')) },
          ], list) : S.empty(t('rr.noMaterials'), 'building'));
      };
      draw();
    }

    function materialForm(m, done) {
      const v = m || { category: 'WallPaint', nameRu: '', color: '#d9d3c7', unit: 'M2', price: null, currency: 'TJS', inStock: true, style: null, tileSizeM: null, sortOrder: 0, isActive: true };
      const inp = (n, val, o) => S.input(n, Object.assign({ value: val == null ? '' : val }, o || {}));
      const cat = S.select('category', ['WallPaint', 'Wallpaper', 'Floor', 'Ceiling', 'Door', 'BathTile', 'KitchenSplash', 'Plumbing', 'Sockets'].map((c) => [c, t('rr.cat.' + c)]), v.category);
      const nameRu = inp('nameRu', v.nameRu, { maxlength: 100 }), nameTg = inp('nameTg', v.nameTg, { maxlength: 100 }), nameEn = inp('nameEn', v.nameEn, { maxlength: 100 });
      const color = h('input', { type: 'color', class: 'color-inp', name: 'color', id: 'rm-color', value: v.color || '#d9d3c7' });
      const unit = S.select('unit', [['M2', t('u.m2')], ['Piece', t('rr.piece')]], v.unit);
      const price = inp('price', v.price, { type: 'number', min: 0, step: '0.01', inputmode: 'decimal', placeholder: t('rr.onRequest') });
      const currency = S.select('currency', [['TJS', 'TJS'], ['USD', 'USD']], v.currency);
      const style = S.select('style', [['', '—'], ['Modern', t('rr.style.Modern')], ['Classic', t('rr.style.Classic')], ['Dark', t('rr.style.Dark')]], v.style || '');
      const tile = inp('tileSizeM', v.tileSizeM, { type: 'number', min: 0.01, max: 10, step: '0.01', inputmode: 'decimal' });
      const order = inp('sortOrder', v.sortOrder, { type: 'number', inputmode: 'numeric' });
      const stock = h('input', { type: 'checkbox', id: 'rm-stock', checked: v.inStock !== false });
      const active = h('input', { type: 'checkbox', id: 'rm-active', checked: v.isActive !== false });
      const file = h('input', { type: 'file', id: 'rm-tex', accept: 'image/webp,image/png,image/jpeg' });
      const form = h('form', { class: 'stack', id: 'rmform', novalidate: true },
        h('div', { class: 'grid g2' }, S.field(t('rr.col.category'), cat), S.field(t('fin.nameRu'), nameRu)),
        h('div', { class: 'grid g2' }, S.field(t('fin.nameTg'), nameTg), S.field(t('fin.nameEn'), nameEn)),
        h('div', { class: 'grid g2' }, h('div', { class: 'field', dataset: { name: 'color' } }, h('label', { for: 'rm-color' }, t('rr.color')), color, h('div', { class: 'ferr' })), S.field(t('rr.unit'), unit)),
        h('div', { class: 'grid g2' }, S.field(t('fin.col.price'), price, t('rr.priceHint')), S.field(t('fin.currency'), currency)),
        h('div', { class: 'grid g2' }, S.field(t('rr.col.style'), style, t('rr.styleHint')), S.field(t('rr.tile'), tile, t('rr.tileHint'))),
        S.field(t('fin.order'), order),
        h('label', { class: 'row', style: { gap: '8px', fontWeight: 600 }, for: 'rm-stock' }, stock, t('rr.inStock')),
        h('label', { class: 'row', style: { gap: '8px', fontWeight: 600 }, for: 'rm-active' }, active, t('fin.active')),
        S.field(t('rr.texture'), file, t('rr.textureHint')));
      const btn = h('button', { class: 'btn', type: 'submit', form: 'rmform' }, t('common.save'));
      const md = S.modal({ title: t(m ? 'rr.editMaterial' : 'rr.addMaterial'), body: form, actions: [h('button', { class: 'btn ghost', type: 'button', onclick: () => md.close() }, t('common.cancel')), btn] });
      form.addEventListener('submit', async (e) => {
        e.preventDefault(); S.showErrors(form, null);
        await S.busy(btn, async () => {
          try {
            const saved = await S.api.saveRenovationMaterial(m && m.id, { category: cat.value, nameRu: nameRu.value.trim(), nameTg: nameTg.value.trim() || null, nameEn: nameEn.value.trim() || null,
              color: color.value, unit: unit.value, price: price.value === '' ? null : Number(price.value), currency: currency.value, inStock: stock.checked, style: style.value || null,
              tileSizeM: tile.value === '' ? null : Number(tile.value), sortOrder: Number(order.value || 0), isActive: active.checked });
            if (file.files && file.files[0]) await S.api.uploadRenovationTexture(saved.id, file.files[0]);
            md.close(); S.toast(t('common.saved'), 'ok'); done && done();
          } catch (er) { S.showErrors(form, er); }
        });
      });
    }

    // Buyers' renovation requests: approve — the sum goes into the deal's price and a «Ремонт» line of the schedule
    // (after a contract — an addendum ДС-); reject — with a reason.
    async function renovationRequestsModal(done) {
      const body = h('div', { class: 'stack' }, S.skeleton(3, 40));
      const md = S.modal({ title: t('rr.requests'), body, wide: true, actions: [h('button', { class: 'btn ghost', type: 'button', onclick: () => { md.close(); done && done(); } }, t('common.close'))] });
      const draw = async () => {
        const list = await S.api.renovationRequests(false).catch((er) => { S.err(er); return []; });
        const act = (r) => (r.status !== 'Sent' ? h('span', { class: 'chip' }, t('rr.status.' + r.status)) : h('span', { class: 'row', style: { gap: '6px', justifyContent: 'flex-end' } },
          h('button', { class: 'btn sm', type: 'button', onclick: (e) => S.busy(e.currentTarget, async () => { try { await S.api.approveRenovation(r.id); S.toast(t('rr.approved'), 'ok'); draw(); } catch (er) { S.err(er); } }) }, t('rr.approve')),
          h('button', { class: 'btn ghost sm', type: 'button', onclick: async () => { const why = await S.askReason(t('rr.reject'), t('chg.rejectReason'), true); if (why === null) return; try { await S.api.rejectRenovation(r.id, why); draw(); } catch (er) { S.err(er); } } }, t('rr.reject'))));
        body.replaceChildren(list.length ? S.tbl([
          { label: t('deal.customer'), render: (r) => h('b', null, r.customerName) },
          { label: t('deal.apt'), render: (r) => r.unit },
          { label: t('rr.variantName'), render: (r) => r.name },
          { label: t('rr.total'), r: true, num: true, render: (r) => (r.totals.map((x) => S.fmt.money(x.sum, x.currency)).join(' + ') || '—') + (r.hasOnRequest ? ' + ' + t('rr.onRequest') : '') },
          { label: '', r: true, render: act },
        ], list) : S.empty(t('rr.noRequests'), 'inbox'), h('p', { class: 'hint' }, t('rr.approveHint')));
      };
      draw();
    }

    function finishForm(b, l, done) {
      const v = l || { code: '', nameRu: '', pricing: 'PerM2', price: 0, currency: (b.priceRule && b.priceRule.currency) || 'TJS', visual: 'Rough', sortOrder: 0, isActive: true };
      const inp = (n, val, o) => S.input(n, Object.assign({ value: val == null ? '' : val }, o || {}));
      const area = (n, val) => { const x = h('textarea', { class: 'inp', name: n, id: 'fin-' + n, rows: 3, maxlength: 2000 }); x.value = val || ''; return x; };
      const code = inp('code', v.code, { maxlength: 32, spellcheck: 'false', placeholder: 'rough' });
      const nameRu = inp('nameRu', v.nameRu, { maxlength: 100 }), nameTg = inp('nameTg', v.nameTg, { maxlength: 100 }), nameEn = inp('nameEn', v.nameEn, { maxlength: 100 });
      const incRu = area('includesRu', v.includesRu), incTg = area('includesTg', v.includesTg), incEn = area('includesEn', v.includesEn);
      const pricing = S.select('pricing', [['PerM2', t('fin.perM2')], ['Fixed', t('fin.fixed')]], v.pricing);
      const price = inp('price', v.price, { type: 'number', min: 0, step: '0.01', inputmode: 'decimal' });
      const currency = S.select('currency', [['TJS', 'TJS'], ['USD', 'USD']], v.currency);
      const ready = inp('readyMonths', v.readyMonths, { type: 'number', min: 0, max: 120, inputmode: 'numeric' });
      const visual = S.select('visual', ['Shell', 'Rough', 'WhiteBox', 'Turnkey'].map((x) => [x, t('fin.visual.' + x.toLowerCase())]), v.visual);
      const order = inp('sortOrder', v.sortOrder, { type: 'number', inputmode: 'numeric' });
      const active = h('input', { type: 'checkbox', id: 'fin-active', checked: v.isActive !== false });
      const file = h('input', { type: 'file', id: 'fin-img', accept: 'image/png,image/jpeg' });
      const form = h('form', { class: 'stack', id: 'finform', novalidate: true },
        h('div', { class: 'grid g2' }, S.field(t('fin.col.code'), code, t('fin.codeHint')), S.field(t('fin.order'), order)),
        h('div', { class: 'grid g2' }, S.field(t('fin.nameRu'), nameRu), S.field(t('fin.nameTg'), nameTg)), S.field(t('fin.nameEn'), nameEn),
        S.field(t('fin.includesRu'), incRu, t('fin.includesHint')), h('div', { class: 'grid g2' }, S.field(t('fin.includesTg'), incTg), S.field(t('fin.includesEn'), incEn)),
        h('div', { class: 'grid g2' }, S.field(t('fin.pricing'), pricing), S.field(t('fin.col.price'), price)),
        h('div', { class: 'grid g2' }, S.field(t('fin.currency'), currency), S.field(t('fin.readyMonths'), ready, t('fin.readyHint'))),
        S.field(t('fin.col.visual'), visual, t('fin.visualHint')),
        h('label', { class: 'row', style: { gap: '8px', fontWeight: 600 }, for: 'fin-active' }, active, t('fin.active')),
        l ? S.field(t('fin.col.image'), file, l.imageUrl ? t('fin.imageReplace') : t('fin.imageHint')) : h('p', { class: 'hint' }, t('fin.imageAfter')));
      const btn = h('button', { class: 'btn', type: 'submit', form: 'finform' }, t('common.save'));
      const del = l && l.imageUrl ? h('button', { class: 'btn ghost', type: 'button', onclick: (e) => S.busy(e.currentTarget, async () => { try { await S.api.deleteFinishImage(l.id); md.close(); done && done(); } catch (er) { S.err(er); } }) }, t('fin.imageDelete')) : null;
      const md = S.modal({ title: t(l ? 'fin.edit' : 'fin.add'), body: form, actions: [h('button', { class: 'btn ghost', type: 'button', onclick: () => md.close() }, t('common.cancel')), del, btn] });
      form.addEventListener('submit', async (e) => {
        e.preventDefault(); S.showErrors(form, null);
        await S.busy(btn, async () => {
          try {
            const saved = await S.api.saveFinishLevel(b.id, l && l.id, { code: code.value.trim(), nameRu: nameRu.value.trim(), nameTg: nameTg.value.trim() || null, nameEn: nameEn.value.trim() || null,
              includesRu: incRu.value.trim() || null, includesTg: incTg.value.trim() || null, includesEn: incEn.value.trim() || null, pricing: pricing.value, price: Number(price.value || 0),
              currency: currency.value, readyMonths: ready.value === '' ? null : Number(ready.value), visual: visual.value, sortOrder: Number(order.value || 0), isActive: active.checked });
            if (file.files && file.files[0]) await S.api.uploadFinishImage(saved.id, file.files[0]);
            md.close(); S.toast(t('common.saved'), 'ok'); done && done();
          } catch (er) { S.showErrors(form, er); }
        });
      });
    }

    // The finish level of a deal (XONAI_MAN PR 3): the developer's levels of the apartment's building; the price is the
    // apartment's + the finish, the schedule is recounted; after the contract the server forms an addendum ДС-.
    function finishCard(d, reload) {
      const card = h('div', { class: 'card flat stack deal-finish' }, h('h3', null, t('fin.title')));
      (async () => {
        try {
          const buildingId = d.buildingId || (await S.api.apartment(d.apartmentId)).buildingId;
          const levels = (await S.api.finishLevels(buildingId)).filter((l) => l.isActive || l.id === d.finishLevelId);
          if (!levels.length) { card.append(h('p', { class: 'hint' }, t('fin.noneForDeal'))); return; }
          const sel = S.select('finish', [['', t('fin.noneChosen')]].concat(levels.map((l) => [l.id, l.nameRu + ' · ' + S.fmt.money(l.price, l.currency) + (l.pricing === 'PerM2' ? ' / ' + t('u.m2') : '')])), d.finishLevelId || '');
          const reason = S.input('reason', { placeholder: t('fin.reasonPh'), maxlength: 500 });
          const btn = h('button', { class: 'btn ghost', type: 'submit' }, t('fin.apply'));
          const form = h('form', { class: 'stack', novalidate: true }, h('div', { class: 'grid g2' }, S.field(t('fin.level'), sel), S.field(t('deal.reason'), reason)),
            h('p', { class: 'hint' }, t('fin.dealHint')), h('div', { class: 'row' }, btn));
          form.addEventListener('submit', async (e) => {
            e.preventDefault(); S.showErrors(form, null);
            if ((sel.value || null) === (d.finishLevelId || null)) { S.toast(t('fin.same')); return; }
            await S.busy(btn, async () => { try { await S.api.setDealFinish(d.id, sel.value || null, reason.value.trim()); S.toast(t('common.saved'), 'ok'); await reload(); } catch (er) { S.showErrors(form, er); } });
          });
          card.append(form);
        } catch (er) { card.append(h('p', { class: 'hint' }, er.message)); }
      })();
      return card;
    }

    function bookingModal(it, done) {
      const reasonBtn = async () => { const r = await S.askReason(t('book.cancelTitle'), t('book.cancelReason')); if (r === null) return; try { await S.api.cancelBooking(it.id, r); S.toast(t('common.saved'), 'ok'); md.close(); done && done(); } catch (e) { S.err(e); } };
      const md = S.modal({ title: t('book.cardTitle'), body: h('div', { class: 'stack' }, h('dl', { class: 'kv' }, h('dt', null, t('deal.apt')), h('dd', null, it.title), h('dt', null, t('f.phone')), h('dd', null, it.subtitle || it.phone || '—'), h('dt', null, t('book.left')), h('dd', null, it.expiresAt ? S.cd(it.expiresAt) : '—'))),
        actions: ro() ? [] : [confirmationBtn(it.id), h('button', { class: 'btn danger', onclick: reasonBtn }, t('book.cancel')), h('button', { class: 'btn ghost', onclick: async (e) => { await S.busy(e.currentTarget, async () => { try { await S.api.extendBooking(it.id); S.toast(t('book.extended'), 'ok'); md.close(); done && done(); } catch (er) { S.err(er); } }); } }, t('book.extend')), h('button', { class: 'btn', onclick: () => { md.close(); newDealModal(done, it); } }, t('deal.fromBooking'))] });
    }

    // Clients from Excel (Имя | Телефон | Email | Комментарий): the file is checked first (nothing is saved),
    // the preview shows each row's status, then «Загрузить N клиентов» saves the new ones.
    function importClientsModal(done) {
      let file = null;
      const input = h('input', { type: 'file', class: 'inp', accept: '.xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'aria-label': t('cimp.file') });
      const out = h('div', { class: 'stack' });
      const confirmBtn = h('button', { class: 'btn', type: 'button', disabled: true }, t('cimp.load', { n: 0 }));
      const STATUS = { new: 'good', duplicate: 'warn', invalid: 'bad' };
      input.addEventListener('change', () => S.busy(confirmBtn, async () => {
        file = input.files && input.files[0];
        confirmBtn.disabled = true; out.replaceChildren();
        if (!file) return;
        try {
          const r = await S.api.importClients(file, true);
          out.replaceChildren(
            h('p', { class: 'hint' }, t('cimp.summary', { a: r.added, s: r.skipped, i: r.invalid })),
            S.tbl([{ label: '#', render: (x) => x.row }, { label: t('f.fullName'), render: (x) => x.name }, { label: t('f.phone'), render: (x) => x.phone },
              { label: t('f.email'), render: (x) => x.email || '' }, { label: t('cimp.status'), render: (x) => S.chip(STATUS[x.status], t('cimp.st.' + x.status) + (x.error ? ': ' + x.error : '')) }], r.rows, { empty: t('cimp.empty') }));
          confirmBtn.textContent = t('cimp.load', { n: r.added });
          confirmBtn.disabled = r.added === 0;
        } catch (e) { out.replaceChildren(h('div', { class: 'form-err' }, e.message)); }
      }));
      confirmBtn.addEventListener('click', () => S.busy(confirmBtn, async () => {
        try {
          const r = await S.api.importClients(file, false);
          md.close();
          S.toast(t('cimp.done', { a: r.added, s: r.skipped + r.invalid }), 'ok');
          done && done();
        } catch (e) { out.prepend(h('div', { class: 'form-err' }, e.message)); }
      }));
      const md = S.modal({ title: t('cimp.title'), wide: true, body: h('div', { class: 'stack' }, h('p', { class: 'hint' }, t('cimp.hint')), S.field(t('cimp.file'), input), out), actions: [confirmBtn] });
    }

    function customerForm(pre, done) {
      pre = pre || {};
      const name = S.input('fullName', { value: pre.fullName || '', autocomplete: 'off' }), phone = S.input('phone', { type: 'tel', value: pre.phone || '+992' }), email = S.input('email', { type: 'email' }), pass = S.input('passport');
      const bs = S.crmBuildings || [];
      const building = bs.length > 1 ? S.select('buildingId', [['', t('cust.pickBuilding')]].concat(bs.map((b) => [b.id, b.name])), pre.buildingId || '') : null;
      const form = h('form', { class: 'stack', id: 'custform', novalidate: true }, S.field(t('f.fullName'), name), S.field(t('f.phone'), phone, t('f.phoneHint')), S.field(t('f.email'), email, t('cust.emailHint')), S.field(t('f.passport'), pass, t('f.passportHint')), building ? S.field(t('cust.building'), building, t('cust.buildingHint')) : null);
      const btn = h('button', { class: 'btn', type: 'submit', form: 'custform' }, t('common.save'));
      const md = S.modal({ title: t('cust.new'), body: form, actions: [h('button', { class: 'btn ghost', type: 'button', onclick: () => md.close() }, t('common.cancel')), btn] });
      form.addEventListener('submit', async (e) => { e.preventDefault(); S.showErrors(form, null); await S.busy(btn, async () => { try { await S.api.createCustomer({ fullName: name.value.trim(), phone: phone.value.replace(/[\s()-]/g, ''), email: email.value.trim(), passport: pass.value.trim(), leadId: pre.leadId, buildingId: building ? building.value || null : null }); S.toast(t('common.saved'), 'ok'); md.close(); done && done(); } catch (er) { S.showErrors(form, er); } }); });
    }

    // Audit 03.12, item 34: the client card can be edited, a deal row opens the deal (the card closes first — it covered
    // the drawer), and each deal has a way to its chat; the wallet opens in «Кошельки» found by the name.
    async function customerModal(id, done) {
      const holder = h('div', null, S.skeleton(3));
      const md = S.modal({ title: t('cust.card'), body: holder, wide: false });
      const openDeal = (d, tab) => { md.close(); dealDrawer(d.id, null, null, tab); };
      try {
        const c = await S.api.customer(id);
        const edit = ro() ? null : h('button', { class: 'btn ghost sm', type: 'button', onclick: () => { md.close(); customerEdit(c, () => { done && done(); customerModal(id, done); }); } }, '✏️ ' + t('common.edit'));
        const wallet = S.wallet && S.wallet.canSee() ? h('button', { class: 'btn ghost sm', type: 'button', onclick: () => { md.close(); S.walletSearch = c.fullName; S.crmGo('wallets'); } }, '👛 ' + t('wal.crmTitle')) : null;
        S.crmBuildings = S.crmBuildings || (await S.api.buildings().catch(() => []));
        holder.replaceChildren(h('dl', { class: 'kv' }, h('dt', null, t('f.fullName')), h('dd', null, c.fullName), h('dt', null, t('f.phone')), h('dd', null, c.phone), h('dt', null, t('f.email')), h('dd', null, c.email || '—'), h('dt', null, t('f.passport')), h('dd', null, c.passport || '—'),
          h('dt', null, t('cust.building')), h('dd', null, buildingCell(c.homeBuildingId))),
          !c.homeBuildingId ? h('p', { class: 'hint' }, t('cust.noBuildingHint')) : null,
          buildingPicker(c, () => { done && done(); md.close(); customerModal(id, done); }),
          edit || wallet ? h('div', { class: 'row', style: { gap: '8px', marginTop: '10px' } }, edit, wallet) : null,
          h('h3', { style: { margin: '16px 0 8px' } }, t('crm.deals')), S.tbl([{ label: t('deal.apt'), render: (d) => [d.buildingName, S.aptShort(d)].filter(Boolean).join(' · ') }, { label: t('deal.stage'), render: (d) => S.stageChip(d.stage) }, { label: t('deal.price'), r: true, num: true, render: (d) => S.fmt.money(d.price - d.discount, d.currency) },
            { label: '', r: true, render: (d) => h('button', { class: 'btn ghost sm', type: 'button', onclick: (e) => { e.stopPropagation(); openDeal(d, 'chat'); } }, '💬 ' + t('deal.tab.chat')) }], c.deals, { onRow: (d) => openDeal(d), empty: t('deal.none') }));
      } catch (e) { holder.replaceChildren(h('div', { class: 'form-err' }, e.message)); }
    }
    // «Создать заявку» on a new client: a lead from the office with the client's name and phone (the building — the
    // client's or the one picked). The client then has a lead and moves to «Покупатели» by itself.
    function customerLeadForm(c, done) {
      const bs = S.crmBuildings || [];
      const cm = h('textarea', { class: 'inp', name: 'comment', id: 'cust-lead-cm', rows: 3 });
      const building = bs.length > 1 ? S.select('buildingId', [['', t('cust.pickBuilding')]].concat(bs.map((b) => [b.id, b.name])), c.homeBuildingId || '') : null;
      const form = h('form', { class: 'stack', id: 'custlead', novalidate: true }, h('dl', { class: 'kv' }, h('dt', null, t('f.fullName')), h('dd', null, c.fullName), h('dt', null, t('f.phone')), h('dd', null, c.phone)),
        building ? S.field(t('cust.building'), building) : null, S.field(t('f.comment'), cm));
      const btn = h('button', { class: 'btn', type: 'submit', form: 'custlead' }, t('cust.createLead'));
      const md = S.modal({ title: t('cust.createLead'), body: form, actions: [h('button', { class: 'btn ghost', type: 'button', onclick: () => md.close() }, t('common.cancel')), btn] });
      form.addEventListener('submit', async (e) => { e.preventDefault(); S.showErrors(form, null); await S.busy(btn, async () => {
        try {
          await S.api.createStaffLead({ name: c.fullName, phone: c.phone, comment: cm.value.trim(), buildingId: building ? building.value || null : (bs.length === 1 ? bs[0].id : c.homeBuildingId) });
          S.toast(t('cust.leadCreated'), 'ok'); md.close(); done && done();
        } catch (er) { S.showErrors(form, er); }
      }); });
    }

    // «Назначить менеджера»: a leader picks any sales employee; a manager takes the client («Взять себе»).
    async function customerManagerForm(c, done) {
      const me = S.api.user || {};
      const save = async (id, btn) => S.busy(btn, async () => { try { await S.api.setCustomerManager(c.id, id); S.toast(t('common.saved'), 'ok'); md.close(); done && done(); } catch (er) { S.err(er); } });
      const body = h('div', { class: 'stack' }, h('p', { class: 'hint' }, c.fullName + ' · ' + c.phone));
      const take = h('button', { class: 'btn', type: 'button', onclick: (e) => save(me.id, e.currentTarget) }, t('cust.takeMine'));
      const md = S.modal({ title: t('cust.assignManager'), body, actions: [h('button', { class: 'btn ghost', type: 'button', onclick: () => md.close() }, t('common.cancel')), take] });
      if (!S.api.isLeader()) return;
      const staff = (await S.api.users().catch(() => [])).filter((u) => !u.blocked && u.roles.some((r) => ['Manager', 'Owner', 'ObjectAdmin'].includes(r)));
      const pick = S.select('managerId', [['', t('cust.pickManager')]].concat(staff.map((u) => [u.id, u.name || u.email])), c.managerId || '', { 'aria-label': t('cust.manager') });
      const set = h('button', { class: 'btn soft', type: 'button', onclick: (e) => { if (pick.value) save(pick.value, e.currentTarget); } }, t('common.save'));
      body.append(S.field(t('cust.manager'), pick), h('div', { class: 'row', style: { justifyContent: 'flex-end' } }, set));
    }

    // Выбор дома клиента: владелец и руководитель дома (из своих домов). У клиента с домом — смена дома.
    function buildingPicker(c, done) {
      const bs = S.crmBuildings || [];
      if (ro() || !S.api.isLeader() || !bs.length) return null;
      const pick = S.select('homeBuildingId', [['', t('cust.pickBuilding')]].concat(bs.map((b) => [b.id, b.name])), c.homeBuildingId || '', { 'aria-label': t('cust.setBuilding') });
      const btn = h('button', { class: 'btn soft sm', type: 'button' }, t('cust.setBuilding'));
      btn.addEventListener('click', () => S.busy(btn, async () => {
        if (!pick.value || pick.value === String(c.homeBuildingId || '')) return;
        try { await S.api.setCustomerBuilding(c.id, pick.value); S.toast(t('common.saved'), 'ok'); done && done(); } catch (e) { S.err(e); }
      }));
      return h('div', { class: 'row', style: { gap: '8px', marginTop: '10px', alignItems: 'flex-end' } }, h('div', { style: { minWidth: '200px', flex: '1' } }, S.field(t('cust.building'), pick)), btn);
    }
    function customerEdit(c, done) {
      const name = S.input('fullName', { value: c.fullName || '' }), phone = S.input('phone', { type: 'tel', value: c.phone || '' }), email = S.input('email', { type: 'email', value: c.email || '' }), pass = S.input('passportData', { value: c.passport || '' });
      const form = h('form', { class: 'stack', id: 'custedit', novalidate: true }, S.field(t('f.fullName'), name), S.field(t('f.phone'), phone, t('f.phoneHint')), S.field(t('f.email'), email), S.field(t('f.passport'), pass, t('f.passportHint')), h('p', { class: 'hint' }, t('cust.editNote')));
      const btn = h('button', { class: 'btn', type: 'submit', form: 'custedit' }, t('common.save'));
      const md = S.modal({ title: t('cust.edit'), body: form, actions: [h('button', { class: 'btn ghost', type: 'button', onclick: () => md.close() }, t('common.cancel')), btn] });
      form.addEventListener('submit', async (e) => { e.preventDefault(); S.showErrors(form, null); await S.busy(btn, async () => { try { await S.api.updateCustomer(c.id, { fullName: name.value.trim(), phone: phone.value.replace(/[\s()-]/g, ''), email: email.value.trim() || null, passportData: pass.value.trim() || null }); S.toast(t('common.saved'), 'ok'); md.close(); done && done(); } catch (er) { S.showErrors(form, er); } }); });
    }

    // An apartment from a building's list: its data, the booking or deal on it, and the next step for sales.
    // The booking is found among the pipeline cards — there is no separate "booking of an apartment" request.
    async function aptPanel(a, again) {
      const body = h('div', { class: 'stack' }, S.skeleton(4, 40));
      const md = S.modal({ side: true, body, noFocus: true });
      let card = null, stage = null;
      if (a.status !== 'free' && has('Manager')) {
        try {
          for (const col of await S.api.pipeline()) {
            const it = col.items.find((x) => String(x.apartmentId) === String(a.id) && (x.kind === 'booking' || x.kind === 'deal') && col.stage !== 'Cancelled');
            if (it) { card = it; stage = col.stage; break; }
          }
        } catch (e) { /* the panel still shows the apartment */ }
      }
      const kv = (k, v) => [h('dt', null, k), h('dd', null, v === undefined || v === null || v === '' ? '—' : v)];

      const close = (fn) => () => { md.close(); fn(); };
      const run = (label, fn, cls) => h('button', { class: 'btn ' + (cls || ''), type: 'button', onclick: (e) => S.busy(e.currentTarget, async () => { try { await fn(); } catch (er) { S.err(er); } }) }, label);
      const actions = [];
      if (sales()) {
        if (a.status === 'free') actions.push(h('button', { class: 'btn', type: 'button', onclick: close(() => bookForm(a, again)) }, t('apt.book')), h('button', { class: 'btn ghost', type: 'button', onclick: close(() => newDealModal(again, { apartmentId: a.id })) }, t('deal.new')));
        if (card && card.kind === 'booking') {
          actions.push(h('button', { class: 'btn', type: 'button', onclick: close(() => newDealModal(again, card)) }, t('deal.fromBooking')), confirmationBtn(card.id),
            run(t('book.extend'), async () => { await S.api.extendBooking(card.id); S.toast(t('book.extended'), 'ok'); md.close(); again(); }, 'ghost'),
            run(t('apt.unbook'), async () => { const r = await S.askReason(t('book.cancelTitle'), t('book.cancelReason')); if (r === null) return; await S.api.cancelBooking(card.id, r); S.toast(t('common.saved'), 'ok'); md.close(); again(); }, 'danger'));
        }
        if (card && card.kind === 'deal') actions.push(h('button', { class: 'btn', type: 'button', onclick: close(() => dealDrawer(card.dealId, again)) }, t('apt.openDeal')));
      }
      body.replaceChildren(
        h('div', { class: 'row between', style: { paddingRight: '40px' } }, h('h2', { style: { margin: 0 } }, t('apt.title', { n: a.number })), S.statusChip(a.status)),
        h('dl', { class: 'kv' }, kv(t('floor.nLabel'), a.floor === 0 ? t('floor.commercial') : a.floor), kv(t('f.rooms'), S.fmt.rooms(a.rooms)), kv(t('f.area'), S.fmt.area(a.area)), kv(t('cat.pps'), S.fmt.money(a.pricePerSqm, 'TJS')), kv(t('deal.price'), h('b', null, S.fmt.money(a.price, 'TJS')))),
        card ? h('div', { class: 'card flat stack' }, h('h3', null, t(card.kind === 'booking' ? 'apt.booking' : 'apt.deal')),
          h('dl', { class: 'kv' }, kv(t('deal.customer'), pickName(card)), kv(t('f.phone'), card.subtitle || card.phone),
            kv(t('apt.since'), S.fmt.dt(card.createdAt)), card.kind === 'booking' ? kv(t('book.left'), card.expiresAt ? S.cd(card.expiresAt) : '—') : kv(t('deal.stage'), S.stageChip(stage)))) : null,
        a.status === 'booked' && !card && sales() ? h('p', { class: 'hint' }, t('apt.noCard')) : null,
        actions.length ? h('div', { class: 'row apt-actions' }, actions) : null);
    }
    const pickName = (c) => c.clientName || c.customerName || c.name || c.title || '—';

    function bookForm(a, done) {
      const name = S.input('name', { autocomplete: 'off' }), phone = S.input('phone', { type: 'tel', value: '+992' }), cm = h('textarea', { class: 'inp', name: 'comment', id: 'book-cm', rows: 2 });
      const form = h('form', { class: 'stack', id: 'bookform', novalidate: true }, h('p', { class: 'muted' }, t('apt.bookText', { n: a.number })), S.field(t('f.fullName'), name), S.field(t('f.phone'), phone, t('f.phoneHint')), S.field(t('f.comment'), cm, null, 'book-cm'));
      const btn = h('button', { class: 'btn', type: 'submit', form: 'bookform' }, t('apt.book'));
      const md = S.modal({ title: t('apt.bookTitle', { n: a.number }), body: form, actions: [h('button', { class: 'btn ghost', type: 'button', onclick: () => md.close() }, t('common.cancel')), btn] });
      form.addEventListener('submit', async (e) => { e.preventDefault(); S.showErrors(form, null); await S.busy(btn, async () => { try {
        await S.api.book(a.id, { name: name.value.trim(), phone: phone.value.replace(/[\s()-]/g, ''), comment: cm.value.trim() });
        S.toast(t('apt.booked'), 'ok'); md.close(); done && done();
      } catch (er) { S.showErrors(form, er); } }); });
    }

    async function newDealModal(done, booking) {
      const holder = h('div', null, S.skeleton(3)); const md = S.modal({ title: t('deal.new'), body: holder });
      try {
        const [customers, bs] = await Promise.all([S.api.customers(''), S.api.buildings()]);
        const perBuilding = await Promise.all(bs.map(async (b) => (await S.api.allApartments(await S.api.floors(b.id))).map((a) => Object.assign(a, { buildingName: b.name }))));
        const apts = perBuilding.flat().filter((a) => a.status === 'free' || (booking && String(a.id) === String(booking.apartmentId)));
        const cust = S.select('customerId', [['', t('deal.pickCustomer')]].concat(customers.map((c) => [c.id, c.fullName + ' · ' + c.phone])), '');
        const apt = S.select('apartmentId', [['', t('deal.pickApt')]].concat(apts.sort((a, b) => a.number - b.number).map((a) => [a.id, (bs.length > 1 ? a.buildingName + ' · ' : '') + '№ ' + a.number + ' · ' + t('floor.n', { n: a.floor }) + ' · ' + S.fmt.rooms(a.rooms) + ' · ' + S.fmt.money(a.price, 'TJS')])), booking && booking.apartmentId ? booking.apartmentId : '');
        const cur = S.select('currency', [['TJS', 'TJS'], ['USD', 'USD']], 'TJS'); const disc = S.input('discount', { type: 'number', min: 0, value: 0 }); const rs = S.input('discountReason', { placeholder: t('deal.reasonPh') });
        const form = h('form', { class: 'stack', id: 'dealform', novalidate: true }, S.field(t('deal.customer'), cust, null), S.field(t('deal.apt'), apt), h('div', { class: 'grid g2' }, S.field(t('deal.currency'), cur, t('deal.currencyHint')), S.field(t('deal.discount'), disc)), S.field(t('deal.discountReason'), rs));
        const btn = h('button', { class: 'btn', type: 'submit', form: 'dealform' }, t('deal.create'));
        holder.replaceChildren(form, h('div', { class: 'actions' }, h('button', { class: 'btn ghost', type: 'button', onclick: () => md.close() }, t('common.cancel')), h('button', { class: 'btn ghost', type: 'button', onclick: () => customerForm(null, () => { md.close(); newDealModal(done, booking); }) }, t('cust.new')), btn));
        form.addEventListener('submit', async (e) => { e.preventDefault(); S.showErrors(form, null); await S.busy(btn, async () => { try { const d = await S.api.createDeal({ customerId: cust.value || undefined, apartmentId: apt.value || undefined, currency: cur.value, discount: +disc.value || 0, discountReason: rs.value.trim() }); S.toast(t('deal.created'), 'ok'); md.close(); done && done(); dealDrawer(d.id, done); } catch (er) { S.showErrors(form, er); } }); });
      } catch (e) { holder.replaceChildren(h('div', { class: 'form-err' }, e.message)); }
    }

    function aptForm(a, floor, done) {
      const f = (n, o) => S.input(n, o);
      const num = f('number', { type: 'number', value: a ? a.number : '' }), rooms = f('rooms', { type: 'number', min: 0, max: 6, value: a ? a.rooms : 1 }), area = f('area', { type: 'number', step: '0.1', value: a ? a.area : '' }), pps = f('pricePerSqm', { type: 'number', value: a ? a.pricePerSqm : '' }), slot = f('planSlot', { type: 'number', min: 0, max: 7, value: a && a.planSlot !== null ? a.planSlot : '' }), m3 = f('model3dId', { value: a && a.model3dId ? a.model3dId : '' });
      const form = h('form', { class: 'stack', id: 'aptform', novalidate: true }, h('div', { class: 'grid g2' }, S.field(t('cat.number'), num), S.field(t('f.rooms'), rooms, t('cat.studioHint'))), h('div', { class: 'grid g2' }, S.field(t('f.area') + ' (' + t('u.m2') + ')', area), S.field(t('cat.pps') + ' (TJS)', pps)), h('div', { class: 'grid g2' }, S.field(t('cat.slot'), slot, t('cat.slotHint')), S.field(t('cat.model3d'), m3, t('cat.model3dHint'))));
      // the apartment's own class (KLASS_REMONT_RAQAM PR Б): «как у дома» or one of the four
      const clsSel = a ? S.select('ownClass', [['', t('cls.asBuilding')]].concat(['Economy', 'Comfort', 'Business', 'Vip'].map((c) => [c, t('cls.' + c.toLowerCase())])), a.ownClass || '') : null;
      if (clsSel) form.append(S.field(t('cls.own'), clsSel, t('cls.ownHint')));
      const btn = h('button', { class: 'btn', type: 'submit', form: 'aptform' }, t('common.save'));
      const md = S.modal({ title: a ? t('cat.editApt', { n: a.number }) : t('cat.addApt'), body: form, actions: [h('button', { class: 'btn ghost', type: 'button', onclick: () => md.close() }, t('common.cancel')), btn] });
      form.addEventListener('submit', async (e) => { e.preventDefault(); S.showErrors(form, null); await S.busy(btn, async () => { try { const body = { number: +num.value, rooms: +rooms.value, area: +area.value, pricePerSqm: +pps.value, planSlot: slot.value === '' ? undefined : +slot.value, model3dId: m3.value || null }; if (a) { await S.api.updateApartment(a.id, body); if (clsSel && (clsSel.value || null) !== (a.ownClass || null)) await S.api.setApartmentClass(a.id, clsSel.value || null); } else await S.api.createApartment(Object.assign(body, { floorId: floor.id })); S.toast(t('common.saved'), 'ok'); md.close(); done && done(); } catch (er) { S.showErrors(form, er); } }); });
    }

    function stageForm(s, bid, done) {
      const title = S.input('title', { value: s ? s.title : '' }); const pct = h('input', { class: 'range', type: 'range', name: 'percent', id: 'st-pct', min: 0, max: 100, step: 5, value: s ? s.percent : 0 }); const pv = h('b', { class: 'num' }, (s ? s.percent : 0) + '%'); pct.addEventListener('input', () => { pv.textContent = pct.value + '%'; });
      const ds = h('textarea', { class: 'inp', name: 'description', id: 'st-ds' }); ds.value = s ? s.description : '';
      const file = h('input', { type: 'file', id: 'st-photo', accept: 'image/png,image/jpeg' });
      const form = h('form', { class: 'stack', id: 'stform', novalidate: true }, S.field(t('con.stage'), title), h('div', { class: 'field' }, h('label', { for: 'st-pct' }, t('con.progress')), pct, pv), S.field(t('f.comment'), ds), s ? S.field(t('con.addPhoto'), file, t('con.photoHint')) : null);
      const btn = h('button', { class: 'btn', type: 'submit', form: 'stform' }, t('common.save'));
      const md = S.modal({ title: s ? s.title : t('con.add'), body: form, actions: [h('button', { class: 'btn ghost', type: 'button', onclick: () => md.close() }, t('common.cancel')), btn] });
      form.addEventListener('submit', async (e) => { e.preventDefault(); S.showErrors(form, null); await S.busy(btn, async () => { try {
        if (s) { await S.api.updateStage(s.id, { title: title.value, percent: +pct.value, description: ds.value, order: s.order }); const f = file.files[0]; if (f) { f.dataUrl = await new Promise((res) => { const r = new FileReader(); r.onload = () => res(r.result); r.readAsDataURL(f); }); await S.api.uploadPhoto(s.id, f); } } else await S.api.createStage(bid, { title: title.value, percent: +pct.value, description: ds.value });
        S.toast(t('common.saved'), 'ok'); md.close(); done && done(); } catch (er) { S.showErrors(form, er); } }); });
    }

    // Invite a person by e-mail: they get a link and then sign in with a code. A building admin invites only into their building.
    // Money from the statistics: in somoni when it can be counted, otherwise by currency ("120 000 TJS + 5 000 USD").
    const statMoney = (m) => (m && m.tjs !== null && m.tjs !== undefined ? S.fmt.money(m.tjs, 'TJS')
      : m && m.byCurrency && m.byCurrency.length ? m.byCurrency.map((x) => S.fmt.money(x.amount, x.currency)).join(' + ') : S.fmt.money(0, 'TJS'));
    const statTjs = (m) => (m && m.tjs !== null && m.tjs !== undefined ? +m.tjs : null);
    const canExport = () => S.api.isOwner() || (S.api.user.roles || []).includes('Accountant');

    // Excel export for a period: the current year up to today by default.
    function exportRange() {
      const today = new Date().toISOString().slice(0, 10);
      const from = h('input', { type: 'date', class: 'input', value: today.slice(0, 4) + '-01-01', max: today, 'aria-label': t('stats.from') });
      const to = h('input', { type: 'date', class: 'input', value: today, max: today, 'aria-label': t('stats.to') });
      return h('span', { class: 'export-range' }, from, '—', to,
        h('button', { class: 'btn ghost', onclick: (e) => S.busy(e.currentTarget, () => S.api.openDoc('/stats/export', { from: from.value || undefined, to: to.value || undefined }, 'Excel').catch(S.err)) }, t('stats.export')));
    }

    // The overview's statistics: apartments, contract money (a CSS ring), sales by month (CSS bars), overdue payments.
    // One KPI tile. o: { gold, fmt, note, delta: { up, text }, series } — the number counts up (800 ms, ease-out) when the
    // tile first comes into view; the sparkline is drawn when there is a series of at least two points.
    function kpiCard(icon, label, n, o) {
      o = o || {};
      const fmt = o.fmt || ((v) => S.fmt.n(v));
      const num = h('div', { class: 'kpi-num' + (o.gold ? ' gold' : '') }, fmt(0));
      const spark = o.series && o.series.length > 1 ? h('canvas', { class: 'kpi-spark', 'aria-hidden': 'true' }) : null;
      // Line icons of the «Премиум» design (stage 2, A6): the icon's name, not a colour emoji.
      const el = h('div', { class: 'card kpi-card' },
        h('div', { class: 'kpi-icon', 'aria-hidden': 'true' }, S.icon(icon)), num, h('div', { class: 'kpi-label' }, label),
        o.delta ? h('span', { class: 'kpi-delta ' + (o.delta.up ? 'up' : 'down') }, o.delta.text) : o.note ? h('div', { class: 'kpi-note' }, o.note) : null,
        spark);
      const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const run = () => {
        if (spark) drawSparkline(spark, o.series, getComputedStyle(document.documentElement).getPropertyValue('--gold').trim() || '#c9a227');
        if (reduce) { num.textContent = fmt(n); return; }
        const t0 = performance.now();
        let finished = false;
        const step = (now) => { if (finished) return; const p = Math.min(1, (now - t0) / 800); num.textContent = fmt(Math.round(n * (1 - Math.pow(1 - p, 3)))); if (p < 1) requestAnimationFrame(step); else finished = true; };
        requestAnimationFrame(step);
        // Without frames (a background tab) the final number still appears.
        setTimeout(() => { finished = true; num.textContent = fmt(n); }, 1100);
      };
      if ('IntersectionObserver' in window) {
        const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); run(); } }, { threshold: 0.3 });
        requestAnimationFrame(() => io.observe(el));
      } else requestAnimationFrame(run);
      return el;
    }
    // Sparkline: the line of the series, a soft fill under it and a dot on the last point.
    function drawSparkline(canvas, data, color) {
      const W = Math.max(80, canvas.parentNode.clientWidth - 40), H = 60, dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = W * dpr; canvas.height = H * dpr; canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
      const ctx = canvas.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const max = Math.max(...data), min = Math.min(...data), range = max - min || 1;
      const pts = data.map((v, i) => [(i / (data.length - 1)) * (W - 6) + 3, H - ((v - min) / range) * H * 0.8 - H * 0.1]);
      ctx.beginPath(); ctx.moveTo(pts[0][0], H); pts.forEach(([x, y]) => ctx.lineTo(x, y)); ctx.lineTo(pts[pts.length - 1][0], H); ctx.closePath();
      const grad = ctx.createLinearGradient(0, 0, 0, H); grad.addColorStop(0, color + '40'); grad.addColorStop(1, color + '00');
      ctx.fillStyle = grad; ctx.fill();
      ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); pts.forEach(([x, y]) => ctx.lineTo(x, y)); ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.lineJoin = 'round'; ctx.stroke();
      const [lx, ly] = pts[pts.length - 1]; ctx.beginPath(); ctx.arc(lx, ly, 3, 0, Math.PI * 2); ctx.fillStyle = color; ctx.fill();
    }

    // Sales analytics on the dashboard (Canvas 2D, no chart library): the one «by month» chart (audit 03.12, item 1) — bars of
    // new deals grow in turn (left axis), the gold line is the month's receipts in TJS (right axis), a tooltip with the month,
    // deals, completed and money; the funnel leads → bookings → deals → completed, «reached the step».
    function salesCharts() {
      const months = h('canvas', { class: 'chart-canvas', role: 'img', 'aria-label': t('an.months') });
      const funnel = h('canvas', { class: 'chart-canvas', role: 'img', 'aria-label': t('an.funnel') });
      const tip = h('div', { class: 'chart-tip', hidden: true });
      const box = h('div', { class: 'grid g2 an-grid' },
        h('div', { class: 'card' }, h('h3', null, t('an.months')), h('div', { class: 'chart-box' }, months, tip),
          h('p', { class: 'hint chart-legend' }, h('i', { class: 'lg-b' }), t('an.legendDeals'), h('i', { class: 'lg-line' }), t('an.legendMoney'))),
        h('div', { class: 'card' }, h('h3', null, t('an.funnel')), h('div', { class: 'chart-box' }, funnel), h('p', { class: 'hint' }, t('an.funnelHint'))));
      S.api.salesAnalytics().then((data) => {
        let animated = false;
        const draw = (animate) => {
          if (!box.isConnected) { window.removeEventListener('resize', onResize); return; }
          drawMonths(months, data.months, animate); drawFunnel(funnel, data.funnel);
        };
        const onResize = S.debounce(() => draw(false), 150);
        window.addEventListener('resize', onResize);
        requestAnimationFrame(() => { draw(!animated); animated = true; });
        // Tooltip: the month under the pointer.
        const names = t('top.months').split(',');
        months.addEventListener('pointermove', (e) => {
          const r = months.getBoundingClientRect(), slot = (r.width - 34) / data.months.length;
          const i = Math.floor((e.clientX - r.left - 28) / slot);
          const row = data.months[i];
          if (!row) { tip.hidden = true; return; }
          tip.replaceChildren(h('b', null, names[+row.month.slice(5) - 1] + ' ' + row.month.slice(0, 4)),
            h('span', null, t('an.signed') + ': ' + row.deals), h('span', null, t('an.completed') + ': ' + row.completed),
            h('span', null, t('wow.an.money') + ': ' + S.fmt.money(+row.collected || 0, 'TJS')));
          tip.hidden = false;
          const x = Math.min(r.width - 150, Math.max(0, e.clientX - r.left + 12));
          tip.style.left = x + 'px'; tip.style.top = Math.max(0, e.clientY - r.top - 70) + 'px';
        });
        months.addEventListener('pointerleave', () => { tip.hidden = true; });
      }).catch((e) => box.replaceChildren(h('div', { class: 'form-err' }, e.message)));
      return box;
    }
    // A canvas the width of its box, sharp on high-density screens; the colours follow the theme.
    function prepare(canvas, height) {
      const w = Math.max(240, canvas.parentNode.clientWidth), dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = w * dpr; canvas.height = height * dpr; canvas.style.width = w + 'px'; canvas.style.height = height + 'px';
      const g = canvas.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0);
      const css = getComputedStyle(document.documentElement);
      return { g, w, h: height, ink: css.getPropertyValue('--ink-2').trim() || '#888', muted: css.getPropertyValue('--muted').trim() || '#888', line: css.getPropertyValue('--line').trim() || '#ccc', gold: css.getPropertyValue('--gold').trim() || '#c9a227' };
    }
    // Bars of signed deals: they grow from the bottom one after another (600 ms each, 50 ms apart); the last one is the current month.
    function drawMonths(canvas, rows, animate) {
      const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const t0 = performance.now(), D = 600, GAP = 50, total = D + GAP * rows.length;
      const frame = () => {
        const c = prepare(canvas, 220), g = c.g, padL = 28, padR = 48, padB = 26, top = 16;
        const max = Math.max(1, ...rows.map((r) => r.deals));
        const money = rows.map((r) => Math.max(0, +r.collected || 0)), maxMoney = Math.max(1, ...money);
        const compact = new Intl.NumberFormat(S.lang === 'tg' ? 'ru' : S.lang || 'ru', { notation: 'compact', maximumFractionDigits: 1 });
        const plotW = c.w - padL - padR, plotH = c.h - padB - top, slot = plotW / rows.length, bw = Math.max(6, slot * 0.56);
        g.font = '11px Inter, system-ui, sans-serif'; g.fillStyle = c.muted; g.strokeStyle = c.line; g.lineWidth = 1;
        [0, 0.5, 1].forEach((f) => {
          const y = top + plotH * (1 - f); g.beginPath(); g.moveTo(padL, y); g.lineTo(c.w - padR, y); g.stroke(); g.textBaseline = 'middle';
          g.fillStyle = c.muted; g.textAlign = 'right'; g.fillText(String(Math.round(max * f)), padL - 6, y);
          g.fillStyle = c.gold; g.textAlign = 'left'; g.fillText(compact.format(maxMoney * f), c.w - padR + 6, y);
        });
        const names = t('top.months').split(',');
        const el = performance.now() - t0;
        const grow = (i) => { const p = !animate || reduce ? 1 : Math.max(0, Math.min(1, (el - i * GAP) / D)); return 1 - Math.pow(1 - p, 3); };
        rows.forEach((r, i) => {
          const x = padL + slot * i + slot / 2;
          const hh = (r.deals / max) * plotH * grow(i);
          const last = i === rows.length - 1;
          g.fillStyle = last ? c.ink : c.muted; g.globalAlpha = last ? 0.75 : 0.4;
          const y = top + plotH - hh, rad = Math.min(4, bw / 2, hh);
          g.beginPath(); g.moveTo(x - bw / 2, top + plotH); g.lineTo(x - bw / 2, y + rad); g.quadraticCurveTo(x - bw / 2, y, x - bw / 2 + rad, y);
          g.lineTo(x + bw / 2 - rad, y); g.quadraticCurveTo(x + bw / 2, y, x + bw / 2, y + rad); g.lineTo(x + bw / 2, top + plotH); g.closePath(); g.fill();
          g.globalAlpha = 1;
          // The number above a bar is the same thing as its height: new deals.
          if (r.deals > 0 && hh > 0) { g.fillStyle = c.ink; g.textAlign = 'center'; g.textBaseline = 'bottom'; g.fillText(String(r.deals), x, y - 2); }
          // Narrow chart: every other month, counted from the current one so that it always has its label.
          if (slot > 26 || (rows.length - 1 - i) % 2 === 0) { g.fillStyle = last ? c.ink : c.muted; g.textAlign = 'center'; g.textBaseline = 'top'; g.fillText(names[+r.month.slice(5) - 1] || r.month.slice(5), x, top + plotH + 6); }
        });
        // Receipts: straight segments between the months (no smoothing that invents rises), a dot on each month.
        g.strokeStyle = c.gold; g.fillStyle = c.gold; g.lineWidth = 2; g.lineJoin = 'round';
        const pts = money.map((v, i) => [padL + slot * i + slot / 2, top + plotH - (v / maxMoney) * plotH * grow(i)]);
        g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke();
        pts.forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 3, 0, Math.PI * 2); g.fill(); });
        if (animate && !reduce && el < total && canvas.isConnected) requestAnimationFrame(frame);
      };
      frame();
    }
    // Funnel: one rounded bar per step, centred, its width by the count, a slope down to the next one; blue, amber, gold, green.
    function drawFunnel(canvas, steps) {
      const COLORS = { leads: '#3b82f6', bookings: '#f59e0b', deals: '#c9a227', completed: '#22c55e' };
      const c = prepare(canvas, 220), g = c.g, W = c.w, H = c.h, n = steps.length, rowH = H / n, gap = 8, barH = rowH - gap;
      const maxCount = Math.max(1, ...steps.map((s) => s.count));
      // The narrowest bar still holds its label.
      const width = (s) => Math.max(W * 0.34, (s.count / maxCount) * W * 0.9);
      g.font = '700 13px Inter, system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      steps.forEach((s, i) => {
        const y = i * rowH, w = width(s), x = (W - w) / 2;
        if (i < n - 1) {
          const nw = width(steps[i + 1]), nx = (W - nw) / 2;
          g.globalAlpha = 0.25; g.fillStyle = COLORS[s.key] || c.gold;
          g.beginPath(); g.moveTo(x + 8, y + barH); g.lineTo(x + w - 8, y + barH); g.lineTo(nx + nw - 8, y + barH + gap); g.lineTo(nx + 8, y + barH + gap); g.closePath(); g.fill();
          g.globalAlpha = 1;
        }
        g.fillStyle = COLORS[s.key] || c.gold;
        g.beginPath();
        if (g.roundRect) g.roundRect(x, y, w, barH, 8); else g.rect(x, y, w, barH);
        g.fill();
        g.fillStyle = '#fff';
        g.fillText(t('an.step.' + s.key) + ' · ' + s.count + ' (' + s.percent + '%)', W / 2, y + barH / 2);
      });
    }

    // «Деньги по договорам»: the ring of the collected share, contracts, collected and remaining.
    function moneyCard(st) {
      const total = statTjs(st.totalRevenue), got = statTjs(st.collectedRevenue);
      const raw = total ? Math.min(100, ((got || 0) * 100) / total) : 0;
      const pct = Math.round(raw);
      const ring = h('div', { class: 'money-ring', style: { '--p': pct }, role: 'img', 'aria-label': t('stats.collectedPct', { p: S.fmt.pct(raw) }) }, h('b', null, S.fmt.pct(raw)), h('small', null, t('stats.collected')));
      return h('div', { class: 'card' }, h('h3', null, t('stats.money')), h('div', { class: 'money-wrap' }, ring,
        h('dl', { class: 'kv money-legend' }, h('dt', null, t('stats.contracts')), h('dd', null, statMoney(st.totalRevenue)),
          h('dt', null, h('i', { class: 'dot gold' }), t('stats.collected')), h('dd', null, statMoney(st.collectedRevenue)),
          h('dt', null, h('i', { class: 'dot' }), t('stats.remaining')), h('dd', null, statMoney(st.remaining)))),
        total === null ? h('p', { class: 'hint' }, t('dash.usdNoRate')) : null);
    }
    // «Этот месяц» is not finished: no «−92% за месяц» against the whole previous month (stage 2, A4) — the note says which
    // days it covers instead («1–8 дек»); the honest comparison with the same days is on the «Премиум» overviews.
    const monthToDate = () => { const d = new Date(); return t('wow.kpi.mtd', { a: 1, b: d.getDate(), m: t('cab.month.' + d.getMonth()).slice(0, 3) }); };
    const rowTjs = (row) => statTjs(row.revenue) || 0;

    // The sales overview's top: apartments by status and this month's deals, receipts, leads and conversion. The one
    // chart «by month» is salesCharts() below (audit 03.12, item 1); the money card goes next to «Сделки по этапам».
    function statsBlock(st, rows) {
      // One base for the line and the «Конверсия» tile: this month's new deals / this month's leads (B).
      const conv = st.leadsThisMonth ? S.fmt.pct((st.newDealsThisMonth * 100) / st.leadsThisMonth) : '—';
      const head = h('div', { class: 'toolbar' },
        st.overduePayments > 0 ? S.chip('Overdue', t('stats.overdue', { n: st.overduePayments })) : S.chip('Active ok', t('stats.noOverdue')),
        h('span', { class: 'hint', title: t('pm.convFormula', { d: st.newDealsThisMonth, l: st.leadsThisMonth }) }, t('stats.monthLine', { l: st.leadsThisMonth, d: st.newDealsThisMonth, c: conv })),
        h('span', { class: 'spacer' }),
        canExport() ? exportRange() : null);
      // KPI tiles: an icon, the number counting up, a note under it; where a monthly series exists — the change against the
      // previous month and a sparkline of the last 7 months. Apartment statuses have no history: their note is the share of all.
      const share = (n) => (st.totalApartments ? t('pm.ofAll', { p: S.fmt.pct((n * 100) / st.totalApartments) }) : null);
      const last7 = rows.slice(-7);
      const dealsSeries = last7.map((r) => r.deals), moneySeries = last7.map(rowTjs);
      const thisMonth = rows.length ? rows[rows.length - 1] : null;
      return [head,
        h('div', { class: 'kpis' },
          kpiCard('building', t('stats.total'), st.totalApartments, { note: t('wow.kpi.inBuildings') }),
          kpiCard('home', t('status.free'), st.free, { note: share(st.free) }),
          kpiCard('clock', t('status.booked'), st.booked, { note: share(st.booked) }),
          kpiCard('handshake', t('status.sold'), st.sold, { gold: true, note: share(st.sold) })),
        rows.length ? h('div', { class: 'kpis' },
          kpiCard('file', t('wow.kpi.deals'), thisMonth ? thisMonth.deals : 0, { note: monthToDate(), series: dealsSeries }),
          kpiCard('coins', t('wow.kpi.money'), thisMonth ? rowTjs(thisMonth) : 0, { gold: true, fmt: (v) => S.fmt.money(v, 'TJS'), note: monthToDate(), series: moneySeries }),
          kpiCard('inbox', t('wow.kpi.leads'), st.leadsThisMonth || 0, { note: monthToDate() }),
          kpiCard('trend', t('wow.kpi.conversion'), 0, { fmt: () => conv, note: t('pm.convShort', { d: st.newDealsThisMonth, l: st.leadsThisMonth }) })) : null];
    }

    // A building without floors (created before floors were made automatically): offer to create 1..N in one go.
    function noFloors(b, done) {
      const btn = h('button', { class: 'btn', onclick: () => S.busy(btn, async () => {
        try { await S.api.createFloors(b.id, b.floorsCount, (n) => { btn.lastChild.textContent = t('wiz.floorsN', { n, c: b.floorsCount }); }); S.toast(t('common.saved'), 'ok'); done(); } catch (er) { S.err(er); }
      }) }, h('span', null, t('obj.makeFloors', { n: b.floorsCount })));
      return h('div', { class: 'card stack', style: { alignItems: 'flex-start' } }, S.empty(t('obj.noFloors'), 'building'), btn);
    }

    function userForm(done, presetBuilding) {
      const u = S.api.user; const bs = S.crmBuildings || [];
      const roles = (S.api.isOwner() ? STAFF_POSITIONS : STAFF_POSITIONS.filter((r) => r !== 'ObjectAdmin'));
      const first = S.input('firstName', { autocomplete: 'off' }), last = S.input('lastName', { autocomplete: 'off' });
      const email = S.input('email', { type: 'email' }), role = S.select('role', roles.map((r) => [r, t('role.' + r)]), 'Manager');
      const code = staffCode.field();
      const own = u.buildingIds.length ? bs.filter((b) => u.buildingIds.includes(b.id)) : bs;
      const boxes = h('div', { class: 'stack', style: { gap: '6px' } }, own.map((b) => h('label', { class: 'row', style: { gap: '8px', flexWrap: 'nowrap' } }, h('input', { type: 'checkbox', value: b.id, checked: own.length === 1 || String(b.id) === String(presetBuilding) }), b.name)));
      const hint = h('div', { class: 'hint' });
      const syncHint = () => { hint.textContent = role.value === 'ObjectAdmin' ? t('inv.oneBuilding') : t('inv.allHint'); };
      role.addEventListener('change', syncHint); syncHint();
      const form = h('form', { class: 'stack', id: 'userform', novalidate: true }, h('div', { class: 'grid g2' }, S.field(t('reg.firstName'), first), S.field(t('reg.lastName'), last)),
        S.field(t('login.email'), email, t('inv.emailHint')), code.field, S.field(t('users.role'), role),
        h('div', { class: 'field', dataset: { name: 'buildingIds' } }, h('label', null, t('users.buildings')), boxes, hint, h('div', { class: 'ferr' })));
      const btn = h('button', { class: 'btn', type: 'submit', form: 'userform' }, t('inv.send'));
      const md = S.modal({ title: t('inv.new'), body: form, actions: [h('button', { class: 'btn ghost', type: 'button', onclick: () => md.close() }, t('common.cancel')), btn] });
      form.addEventListener('submit', async (e) => { e.preventDefault(); S.showErrors(form, null);
        const pw = code.input.value.trim(); const bad = staffCode.error(pw);
        if (bad) { S.showErrors(form, { message: bad, errors: { password: [bad] } }); code.input.focus(); return; }
        await S.busy(btn, async () => { try {
          const buildingIds = S.$$('input[type=checkbox]:checked', boxes).map((c) => c.value);
          const res = await S.api.invite({ firstName: first.value.trim(), lastName: last.value.trim(), email: email.value.trim(), role: role.value, buildingIds, password: pw });
          md.close(); staffCode.show(email.value.trim(), pw, res.emailSent); done && done(); } catch (er) { S.showErrors(form, er); } }); });
    }

    // Owner only: which buildings a person works in (empty — all). Their sessions end, new rights apply on the next sign-in.
    // Audit 03.12, item 10: a staff member without a role gets one here (the same roles and buildings as an invitation).
    function roleForm(u, done) {
      const roles = S.api.isOwner() ? ['ObjectAdmin', 'Manager', 'Accountant', 'Content'] : ['Manager', 'Accountant', 'Content'];
      const role = S.select('role', roles.map((r) => [r, t('role.' + r)]), 'Manager');
      const bs = S.crmBuildings || [];
      const boxes = h('div', { class: 'stack', style: { gap: '6px' } }, bs.map((b) => h('label', { class: 'row', style: { gap: '8px', flexWrap: 'nowrap' } }, h('input', { type: 'checkbox', value: b.id }), b.name)));
      const hint = h('div', { class: 'hint' });
      const sync = () => { hint.textContent = role.value === 'ObjectAdmin' ? t('inv.oneBuilding') : t('inv.allHint'); };
      role.addEventListener('change', sync); sync();
      const form = h('form', { class: 'stack', id: 'roleform', novalidate: true }, h('p', { class: 'muted' }, u.name + ' · ' + u.email), S.field(t('users.role'), role),
        S.api.isOwner() && bs.length ? h('div', { class: 'field', dataset: { name: 'buildingIds' } }, h('label', null, t('users.buildings')), boxes, hint, h('div', { class: 'ferr' })) : null,
        h('p', { class: 'hint' }, t('users.roleNote')));
      const btn = h('button', { class: 'btn', type: 'submit', form: 'roleform' }, t('common.save'));
      const md = S.modal({ title: t('users.assignRole'), body: form, actions: [h('button', { class: 'btn ghost', type: 'button', onclick: () => md.close() }, t('common.cancel')), btn] });
      form.addEventListener('submit', async (e) => { e.preventDefault(); S.showErrors(form, null); await S.busy(btn, async () => { try { await S.api.setUserRole(u.id, role.value, S.$$('input:checked', boxes).map((c) => c.value)); S.toast(t('common.saved'), 'ok'); md.close(); done && done(); } catch (er) { S.showErrors(form, er); } }); });
    }

    function buildingsForm(u, done) {
      const bs = S.crmBuildings || [];
      const boxes = h('div', { class: 'stack', style: { gap: '6px' } }, bs.map((b) => h('label', { class: 'row', style: { gap: '8px', flexWrap: 'nowrap' } }, h('input', { type: 'checkbox', value: b.id, checked: u.buildingIds.includes(b.id) }), b.name)));
      const form = h('form', { class: 'stack', id: 'bldform', novalidate: true }, h('p', { class: 'muted' }, u.name + ' · ' + u.roles.map((r) => t('role.' + r)).join(', ')),
        h('div', { class: 'field', dataset: { name: 'buildingIds' } }, boxes, h('div', { class: 'hint' }, u.roles.includes('ObjectAdmin') ? t('inv.oneBuilding') : t('inv.allHint')), h('div', { class: 'ferr' })), h('p', { class: 'hint' }, t('users.buildingsNote')));
      const btn = h('button', { class: 'btn', type: 'submit', form: 'bldform' }, t('common.save'));
      const md = S.modal({ title: t('users.setBuildings'), body: form, actions: [h('button', { class: 'btn ghost', type: 'button', onclick: () => md.close() }, t('common.cancel')), btn] });
      form.addEventListener('submit', async (e) => { e.preventDefault(); S.showErrors(form, null); await S.busy(btn, async () => { try { await S.api.setUserBuildings(u.id, S.$$('input:checked', boxes).map((c) => c.value)); S.toast(t('common.saved'), 'ok'); md.close(); done && done(); } catch (er) { S.showErrors(form, er); } }); });
    }

    // Owner only: a new building of the organization.
    function buildingForm(done) {
      const nameRu = S.input('nameRu'), nameTg = S.input('nameTg'), addr = S.input('address'), floors = S.input('floorsCount', { type: 'number', min: 1, max: 100, value: 9 });
      const form = h('form', { class: 'stack', id: 'newbform', novalidate: true }, h('div', { class: 'grid g2' }, S.field(t('cat.nameRu'), nameRu), S.field(t('cat.nameTg'), nameTg)), S.field(t('f.address'), addr), S.field(t('cat.floorsCount'), floors));
      const btn = h('button', { class: 'btn', type: 'submit', form: 'newbform' }, t('common.save'));
      const md = S.modal({ title: t('cat.newBuilding'), body: form, actions: [h('button', { class: 'btn ghost', type: 'button', onclick: () => md.close() }, t('common.cancel')), btn] });
      form.addEventListener('submit', async (e) => { e.preventDefault(); S.showErrors(form, null); await S.busy(btn, async () => { try { const b = await S.api.createBuilding({ nameRu: nameRu.value.trim(), nameTg: nameTg.value.trim() || nameRu.value.trim(), address: addr.value.trim(), floorsCount: +floors.value }); await S.api.createFloors(b.id, b.floorsCount || +floors.value); S.crmBuildings = null; S.store.set('sitora.crmBuilding', b.id); S.toast(t('common.saved'), 'ok'); md.close(); done && done();
          // The next step of a new building — the 3D helper: floors and apartments from its plan (close it to fill by hand).
          if (S.assistant3d && S.assistant3d.allowed()) S.assistant3d.open(b, () => done && done()); } catch (er) { S.showErrors(form, er); } }); });
    }

    // Buildings for the «Дом» selectors (audit 03.12, item 6): those published on the site first, by SortOrder (the API's
    // order), then the hidden ones — a selector no longer opens a building hidden from the site by default.
    function orderBuildings(bs) {
      return (bs || []).map((b, i) => ({ b, i })).sort((x, y) => (x.b.isPublished === false) - (y.b.isPublished === false) || x.i - y.i).map((x) => x.b);
    }
    // The building the CRM sections work on: the last choice (sitora.crmBuilding), else the first published one.
    function pickBuilding(bs) {
      const saved = S.store.get('sitora.crmBuilding');
      return (bs.find((b) => String(b.id) === String(saved)) || orderBuildings(bs)[0]).id;
    }
    // A «Дом» selector: published first, the hidden ones marked; the choice is remembered for every section.
    function buildingSelect(bs, onChange) {
      const sel = S.select('building', orderBuildings(bs).map((b) => [b.id, b.name + (b.isPublished === false ? ' · ' + t('cat.hiddenShort') : '')]), pickBuilding(bs), { 'aria-label': t('cust.building') });
      sel.addEventListener('change', () => { S.store.set('sitora.crmBuilding', sel.value); if (onChange) onChange(); });
      return sel;
    }
    function buildingBar(bs, bid, tab) {
      // «3D-помощник»: этажность и квартиры нового дома по его материалам (контент, владелец, админ объекта).
      const cur = bs.find((b) => String(b.id) === String(bid));
      const a3d = cur && tab === 'catalog' && S.assistant3d && S.assistant3d.allowed() ? h('button', { class: 'btn soft', type: 'button', onclick: () => S.assistant3d.open(cur, () => { S.crmBuildings = null; S.crmGo(tab); }) }, '🧊 ', t('a3d.title')) : null;
      // «Альбом проекта (PDF)»: генплан, этажи, фасады, разрез, типы квартир, рендеры — собирает сервер (владелец, админ объекта).
      const leader = (S.api.user.roles || []).some((r) => r === 'Owner' || r === 'ObjectAdmin');
      const album = tab === 'catalog' && leader && !S.isDemo() && bs.some((b) => b.blockCode) ? h('button', { class: 'btn ghost', type: 'button', onclick: (e) => S.busy(e.currentTarget, () => S.api.openDoc('/owner/album.pdf', { lang: S.lang }, t('crm.album')).catch(S.err)) }, t('crm.album')) : null;
      if (bs.length < 2 && !S.api.isOwner() && !a3d && !album) return null;
      const sel = buildingSelect(bs, () => S.crmGo(tab)); sel.value = bid;
      return h('div', { class: 'toolbar' }, bs.length > 1 ? h('div', { style: { minWidth: '240px' } }, S.field(t('cust.building'), sel)) : null, h('span', { class: 'spacer' }), album, a3d,
        cur && tab === 'catalog' && S.api.isLeader() && !ro() ? h('button', { class: 'btn ghost', type: 'button', onclick: () => commissioningForm(cur, () => { S.crmBuildings = null; S.crmGo(tab); }) },
          cur.commissionedOn ? t('odoc.comm.done', { d: S.fmt.date(cur.commissionedOn) }) : t('odoc.comm.btn')) : null,
        cur && tab === 'catalog' && S.api.isLeader() && !ro() ? h('button', { class: 'btn ghost', type: 'button', onclick: () => S.docs.contractInfoModal(cur, () => { S.crmBuildings = null; S.crmGo(tab); }) },
          cur.contractInfo && cur.contractInfo.permitNumber ? t('odoc.ci.btnDone') : t('odoc.ci.btn')) : null,
        S.api.isOwner() ? h('button', { class: 'btn ghost', onclick: () => buildingForm(() => S.crmGo(tab)) }, t('cat.newBuilding')) : null);
    }

    // Date the building was put into operation: with it the acceptance act of the apartments opens (leaders).
    function commissioningForm(b, done) {
      const date = S.input('commissionedOn', { type: 'date', value: b.commissionedOn || '', max: S.today() });
      const save = h('button', { class: 'btn', type: 'button', onclick: (e) => S.busy(e.currentTarget, async () => {
        try { await S.api.setCommissioning(b.id, date.value || null); S.toast(t('common.saved'), 'ok'); md.close(); done && done(); } catch (er) { S.err(er); } }) }, t('common.save'));
      const md = S.modal({ title: t('odoc.comm.title'), body: h('div', { class: 'stack' }, h('p', { class: 'hint', style: { margin: 0 } }, t('odoc.comm.hint')), S.field(t('odoc.comm.date'), date)),
        actions: [h('button', { class: 'btn ghost', type: 'button', onclick: () => md.close() }, t('common.cancel')), save] });
    }

    // Reminders to the buyer: «Напомнить сейчас» for an unpaid schedule item (with a confirmation, once a day) and the log —
    // when, through which channel (cabinet, Telegram, e-mail) and how it ended.
    // A module-level function (it was declared inside aptPanel and called from the deal drawer: «График» stayed a skeleton
    // with «remindersCard is not defined»). dealId — the deal whose schedule it is.
    function remindersCard(s, dealId) {
      const box = h('section', { class: 'card flat stack rem-card' }, h('h3', null, t('rem.title')), S.skeleton(2, 28));
      const open = (s.items || []).filter((i) => i.status !== 'Paid' && i.amountDue > i.amountPaid);
      const draw = (log) => {
        const parts = [h('h3', null, t('rem.title')), h('p', { class: 'hint' }, t('rem.hint'))];
        if (open.length && (S.api.has('Accountant') || S.api.has('Manager')) && !ro()) {
          const sel = S.select('dueDate', open.slice(0, 24).map((i) => [i.dueDate, S.fmt.date(i.dueDate) + ' · ' + S.fmt.money(i.amountDue - i.amountPaid, s.currency)]), open[0].dueDate, { 'aria-label': t('rem.item') });
          const btn = h('button', { class: 'btn soft', type: 'button', 'data-remind-now': '', onclick: async () => {
            if (!(await S.confirm(t('rem.confirm', { d: S.fmt.date(sel.value) }), t('rem.now')))) return;
            await S.busy(btn, async () => {
              try { const r = await S.api.remindNow(dealId, sel.value); S.toast(t('rem.sent', { n: r.queued || 0 }), 'ok'); draw(await S.api.reminders(dealId)); }
              catch (er) { S.err(er.code === 'reminder_too_soon' ? Object.assign(er, { message: t('rem.tooSoon') }) : er); }
            });
          } }, '🔔 ' + t('rem.now'));
          parts.push(h('div', { class: 'row' }, sel, btn));
        }
        parts.push(log.length ? S.tbl([
          { label: t('rem.when'), render: (m) => S.fmt.date(m.createdAt) + ' ' + new Date(m.createdAt).toLocaleTimeString(S.lang === 'en' ? 'en-GB' : 'ru-RU', { hour: '2-digit', minute: '2-digit' }) },
          { label: t('rem.event'), render: (m) => t('rem.ev.' + m.event, null, m.event) + (m.dueDate ? ' · ' + S.fmt.date(m.dueDate) : '') },
          { label: t('rem.channel'), render: (m) => t('rem.ch.' + m.channel, null, m.channel) },
          { label: t('rem.status'), render: (m) => h('span', { class: 'chip ' + ({ Sent: 'good', Failed: 'bad', Skipped: 'warn' }[m.status] || ''), title: m.error || '' }, t('rem.st.' + m.status, null, m.status)) },
          { label: t('rem.by'), render: (m) => m.createdBy || t('rem.auto') },
        ], log, { rowClass: () => 'rem-log' }) : h('p', { class: 'muted' }, t('rem.none')));
        box.replaceChildren(...parts);
      };
      S.api.reminders(dealId).then(draw, (er) => box.replaceChildren(h('h3', null, t('rem.title')), h('div', { class: 'form-err' }, er.message)));
      return box;
    }
    /* ---------- deal drawer ---------- */
    // hint — a report row with the client and apartment: an accountant cannot open the deal card itself.
    function dealDrawer(id, done, hint, firstTab) {
      let d = null, sched = null; let tab = firstTab || 'overview';
      // The AI conversation about this deal lives only while the card is open.
      const aiHistory = [];
      const body = h('div', null, S.skeleton(4, 60));
      const md = S.modal({ side: true, body, onClose: () => done && done(), noFocus: true });
      (async function init() {
        try { d = await S.api.deal(id, hint); } catch (e) { body.replaceChildren(h('div', { class: 'form-err' }, e.message)); return; }
        draw();
      })();
      async function reload() { d = await S.api.deal(id, hint); sched = null; draw(); }
      async function getSched() { if (sched) return sched; try { sched = await S.api.schedule(id); } catch (e) { sched = { none: true }; } return sched; }
      const tabsDef = () => [['overview', t('deal.tab.overview')], ['schedule', t('deal.tab.schedule')], ['payments', t('deal.tab.payments')], ['docs', t('deal.tab.docs')], ['chat', t('deal.tab.chat')], ['ai', t('deal.tab.ai')]].filter(([k]) => k !== 'ai' || !ro());
      function draw() {
        const content = h('div', { class: 'stack' });
        body.replaceChildren(h('div', { class: 'row between', style: { paddingRight: '40px', marginBottom: '14px' } }, h('div', null, h('h2', { style: { margin: 0, padding: 0 } }, (d.blockCode ? S.unitName(d) : t('deal.title', { n: d.apartmentNumber }))), h('div', { class: 'muted', style: { fontWeight: 600 } }, [d.buildingName, d.customerName || '—', '#' + shortId(d.id)].filter(Boolean).join(' · '))), d.readOnly ? null : S.stageChip(d.stage)),
          h('div', { class: 'tabs' }, tabsDef().map(([k, l]) => h('button', { class: tab === k ? 'on' : '', onclick: () => { tab = k; draw(); } }, l))), content);
        panes[tab](content);
      }
      const panes = {
        overview(c) {
          // A deal that holds the apartment (booking … completed) is released only by the building's leader: a manager does not see
          // the stages that would free it (the server answers 403 anyway).
          const holds = (st) => STAGES.indexOf(st) >= STAGES.indexOf('Booking') && STAGES.indexOf(st) <= STAGES.indexOf('Completed');
          const lockedHold = holds(d.stage) && !S.api.canReleaseHold();
          const stageSel = S.select('stage', STAGES.filter((st) => !lockedHold || holds(st)).map((st) => [st, t('stage.' + st)]), d.stage); const reason = S.input('reason', { placeholder: t('deal.reasonPh') });
          const canMove = S.api.has('Manager') && d.stage !== 'Completed' && d.stage !== 'Cancelled' && sales();
          const btn = h('button', { class: 'btn', type: 'submit' }, t('deal.move'));
          const sf = h('form', { class: 'card flat stack', novalidate: true }, h('h3', null, t('deal.changeStage')), h('div', { class: 'grid g2' }, S.field(t('deal.stage'), stageSel), S.field(t('deal.reason'), reason, t('deal.reasonHint'))), lockedHold ? h('p', { class: 'hint' }, t('hold.leaderOnly')) : null, btn);
          sf.addEventListener('submit', async (e) => { e.preventDefault(); S.showErrors(sf, null); if (stageSel.value === d.stage) { S.toast(t('deal.sameStage')); return; }
            const idx = STAGES.indexOf(stageSel.value) < STAGES.indexOf(d.stage) || stageSel.value === 'Cancelled';
            if (idx && !reason.value.trim()) { S.showErrors(sf, { message: t('val.reason'), errors: { reason: [t('val.reason')] } }); return; }
            if (stageSel.value === 'Cancelled' && !(await S.confirm(t('deal.cancelConfirm'), t('deal.cancelDo'), true))) return;
            await S.busy(btn, async () => { try { await S.api.setStage(d.id, stageSel.value, reason.value.trim()); S.toast(t('common.saved'), 'ok'); await reload(); } catch (er) { S.showErrors(sf, er); } }); });
          c.append(h('div', { class: 'card flat' }, h('dl', { class: 'kv' }, kv(t('deal.customer'), d.customerName), kv(t('f.phone'), d.customerPhone), kv(t('deal.apt'), S.aptShort(d) + ' · ' + t('floor.n', { n: d.floor })), d.apartmentCode ? kv(t('code.col'), h('span', { class: 'code-cell', translate: 'no' }, d.apartmentCode)) : null, kv(t('f.rooms'), S.fmt.rooms(d.rooms)), kv(t('f.area'), S.fmt.area(d.area)), kv(t('deal.price'), S.fmt.money(d.price, d.currency)), d.finishName ? kv(t('fin.title'), d.finishName + ' — ' + S.fmt.money(d.finishPrice, d.currency)) : null, d.discount ? kv(t('deal.discount'), '− ' + S.fmt.money(d.discount, d.currency) + (d.discountReason ? ' (' + d.discountReason + ')' : '')) : null, kv(t('deal.manager'), d.managerName), kv(t('sch.paid'), S.fmt.money(d.paid, d.currency)), kv(t('sch.left'), S.fmt.money(d.remaining, d.currency)), kv(t('deal.since'), S.fmt.date(d.createdAt)))), canMove ? sf : null, sales() && !ro() && !['Completed', 'Cancelled'].includes(d.stage) ? finishCard(d, reload) : null, sales() && !ro() && !['Completed', 'Cancelled'].includes(d.stage) ? aptChangeCard(d, reload) : null);
        },
        async schedule(c) {
          c.replaceChildren(S.skeleton(3, 50)); const s = await getSched();
          if (!s.none) { c.replaceChildren(S.panels.schedule(s), remindersCard(s, id), h('div', { class: 'row' }, h('button', { class: 'btn ghost', onclick: (e) => S.busy(e.currentTarget, () => S.api.openDoc('/deals/' + id + '/schedule.pdf', null, 'PDF').catch(S.err)) }, t('cab.pdfSchedule')), h('button', { class: 'btn ghost', onclick: (e) => S.busy(e.currentTarget, () => S.api.openDoc('/deals/' + id + '/statement.pdf', { date: S.today() }, 'PDF').catch(S.err)) }, t('cab.pdfAct')), s.paid === 0 && sales() ? h('button', { class: 'btn soft', onclick: () => planForm(true) }, t('plan.rebuild')) : null)); return; }
          c.replaceChildren(sales() ? planFormEl() : S.empty(t('plan.none'), 'wallet'));
        },
        async payments(c) {
          c.replaceChildren(S.skeleton(3, 40));
          const canPay = money();
          const parts = [receiptCard(canPay)];
          if (canPay) {
            const sc = await getSched();
            if (sc.none) { c.replaceChildren(...parts, S.empty(t('pay.needPlan'), 'wallet')); return; }
            const amount = S.input('amount', { type: 'number', min: 1, step: '0.01' }), cur = S.select('currency', [['TJS', 'TJS'], ['USD', 'USD']], d.currency), date = S.input('date', { type: 'date', value: S.today(), max: S.today() }), cm = S.input('comment');
            const btn = h('button', { class: 'btn', type: 'submit' }, t('pay.add'));
            const f = h('form', { class: 'card flat stack', novalidate: true }, h('h3', null, t('pay.new')), h('div', { class: 'grid g2' }, S.field(t('pay.amount'), amount), S.field(t('deal.currency'), cur, d.currency === cur.value ? null : t('pay.convHint'))), h('div', { class: 'grid g2' }, S.field(t('doc.date'), date), S.field(t('pay.comment'), cm)), btn);
            f.addEventListener('submit', async (e) => { e.preventDefault(); S.showErrors(f, null); await S.busy(btn, async () => { try { await S.api.addPayment(id, { amount: +amount.value, currency: cur.value, date: date.value, comment: cm.value.trim() }); S.toast(t('pay.added'), 'ok'); await reload(); tab = 'payments'; draw(); } catch (er) { S.showErrors(f, er); } }); });
            parts.push(f);
          }
          let list = null;
          try { list = canPay ? await S.api.payments(id) : null; } catch (e) { list = null; }
          if (list) parts.push(S.tbl([{ label: t('doc.date'), render: (p) => S.fmt.date(p.date) }, { label: t('pay.amount'), r: true, num: true, render: (p) => (p.reversal ? '− ' : '') + S.fmt.money(p.amount, p.currency) }, { label: t('pay.inDeal'), r: true, num: true, render: (p) => (p.reversal ? '− ' : '') + S.fmt.money(p.amountDeal, d.currency) }, { label: t('pay.rate'), r: true, num: true, render: (p) => p.rate || '—' }, { label: t('pay.comment'), render: (p) => p.comment }, { label: '', r: true, render: (p) => (!p.reversal && !list.some((x) => String(x.reversedId) === String(p.id)) ? h('button', { class: 'btn danger sm', onclick: async () => { const r = await S.askReason(t('pay.reverseTitle'), t('pay.reverseReason')); if (r === null) return; try { await S.api.reversePayment(p.id, r); S.toast(t('pay.reversed'), 'ok'); await reload(); tab = 'payments'; draw(); } catch (er) { S.err(er); } } }, t('pay.reverse')) : '') }], list, { rowClass: (p) => (p.reversal ? 'rev' : ''), empty: t('pay.none') }));
          else parts.push(h('p', { class: 'muted' }, t('pay.readOnly')), h('div', { class: 'row' }, h('button', { class: 'btn ghost', onclick: (e) => S.busy(e.currentTarget, () => S.api.openDoc('/deals/' + id + '/statement.pdf', { date: S.today() }, 'PDF').catch(S.err)) }, t('cab.pdfAct'))));
          c.replaceChildren(...parts);
        },
        // Sales and leaders form a contract from a template: the check names what is missing, then the PDF is a document.
        docs(c) {
          // «Создать документ» — the documents the system forms (sales and accounting; the debt notice is the accountant's too).
          const staff = (sales() || money()) && !S.isDemo();
          const draw = () => c.replaceChildren(...(staff ? [h('div', { class: 'row', style: { marginBottom: '10px', gap: '8px' } },
            sales() ? h('button', { class: 'btn soft sm ctr-gen', type: 'button', onclick: () => generateContract(id, draw) }, S.icon('file'), t('ctr.gen.btn')) : null,
            h('button', { class: 'btn soft sm odoc-gen', type: 'button', onclick: () => S.docs.createModal({ id, bookingId: d.bookingId, stage: d.stage, area: d.area }, draw) }, S.icon('file'), t('odoc.btn')),
            h('button', { class: 'btn ghost sm odoc-buyer', type: 'button', onclick: () => S.docs.buyerModal(id) }, t('odoc.id.title')),
            S.api.isOwner() && !['Cancelled', 'Completed'].includes(d.stage) ? h('button', { class: 'btn ghost sm odoc-assign', type: 'button', onclick: () => S.docs.assignModal(d, async () => { await reload(); }) }, t('odoc.assign.btn')) : null)] : []), S.panels.documents(id, !ro(), { verify: sales() }));
          draw();
        },
        chat(c) { c.append(h('div', { class: 'card flat' }, S.panels.chat(id, 'staff'))); },
        // The assistant already knows this deal: the server puts the buyer, apartment, price, stage and payments into its prompt.
        ai(c) {
          const log = h('div', { class: 'chat ai-log', 'aria-live': 'polite' }, h('div', { class: 'muted', style: { padding: '14px', textAlign: 'center' } }, t('ai.deal.hint')));
          const input = h('textarea', { class: 'inp', id: 'ai-in-' + id, rows: 2, maxlength: 2000, placeholder: t('ai.deal.ph') });
          const btn = h('button', { class: 'btn', type: 'submit', 'aria-label': t('chat.send') }, S.icon('send'));
          const form = h('form', { class: 'row', style: { flexWrap: 'nowrap', marginTop: '10px', alignItems: 'flex-end' } }, input, btn);
          const add = (role, text) => { if (!aiHistory.length) log.replaceChildren(); log.appendChild(h('div', { class: 'msg' + (role === 'user' ? ' me' : '') }, text)); log.scrollTop = log.scrollHeight; };
          aiHistory.forEach((m) => log.appendChild(h('div', { class: 'msg' + (m.role === 'user' ? ' me' : '') }, m.content)));
          form.addEventListener('submit', async (e) => {
            e.preventDefault(); const text = input.value.trim(); if (!text) return;
            add('user', text); input.value = '';
            await S.busy(btn, async () => {
              try { const r = await S.api.aiChat(text, aiHistory.slice(), id); aiHistory.push({ role: 'user', content: text }, { role: 'assistant', content: r.reply }); add('assistant', r.reply); }
              catch (er) { log.appendChild(h('div', { class: 'form-err' }, er.message)); }
            });
          });
          input.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); form.requestSubmit(); } });
          c.append(h('div', { class: 'card flat' }, log, form, h('p', { class: 'hint' }, t('ai.deal.note'))));
          setTimeout(() => input.focus(), 30);
        },
      };
      const kv = (k, v) => [h('dt', null, k), h('dd', null, v === undefined || v === null || v === '' ? '—' : v)];

      // A photo of a bank receipt: the AI reads the amount, date and bank and finds the unpaid schedule line it pays.
      // The payment itself is posted only by the accountant's click.
      function receiptCard(canPay) {
        const out = h('div');
        const inp = h('input', { type: 'file', id: 'rcpt-' + id, accept: 'image/png,image/jpeg,image/gif,image/webp,application/pdf', hidden: true });
        inp.addEventListener('change', async () => {
          const f = inp.files[0]; inp.value = ''; if (!f) return;
          if (f.size > 10 * 1024 * 1024) { S.err({ message: t('ai.rc.tooBig') }); return; }
          out.replaceChildren(S.skeleton(2, 28));
          try {
            const r = await S.api.readReceipt(id, f); const rc = r.receipt;
            if (!rc.isReadable) { out.replaceChildren(h('div', { class: 'form-err' }, t('ai.rc.unread'))); return; }
            const items = [h('b', null, [t('ai.rc.amount') + ': ' + (rc.amount != null ? S.fmt.money(rc.amount, rc.currency || d.currency) : '—'),
              t('ai.rc.date') + ': ' + (rc.paymentDate ? S.fmt.date(rc.paymentDate) : '—'), t('ai.rc.bank') + ': ' + (rc.bankName || '—')].join(' | ')),
              rc.description ? h('div', { class: 'muted' }, rc.description) : null];
            if (r.suggestedScheduleItemId) {
              items.push(h('div', { class: 'hint' }, t('ai.rc.match', { d: S.fmt.date(r.suggestedDueDate), s: S.fmt.money(r.suggestedAmount, r.suggestedCurrency) })));
              items.push(canPay
                ? h('div', null, h('button', { class: 'btn', type: 'button', onclick: (e) => S.busy(e.currentTarget, async () => {
                  try {
                    await S.api.addPayment(id, { amount: rc.amount, currency: rc.currency || d.currency, date: rc.paymentDate && rc.paymentDate <= S.today() ? rc.paymentDate : S.today(), method: 'BankTransfer', comment: t('ai.rc.comment', { b: rc.bankName || '' }).trim() });
                    S.toast(t('pay.added'), 'ok'); await reload();
                  } catch (er) { S.err(er); }
                }) }, '✅ ' + t('ai.rc.confirm')))
                : h('div', { class: 'hint' }, t('ai.rc.toAccountant')));
            } else items.push(h('div', { class: 'hint' }, t('ai.rc.noMatch')));
            out.replaceChildren(h('div', { class: 'card flat stack' }, ...items));
          } catch (er) { out.replaceChildren(h('div', { class: 'form-err' }, er.message)); }
        });
        return h('div', { class: 'stack' }, h('div', { class: 'row' }, inp, h('label', { class: 'btn ghost', for: inp.id }, '📷 ' + t('ai.rc.upload')), h('span', { class: 'hint' }, t('ai.rc.hint'))), out);
      }
      function planFormEl() {
        const down = S.input('downPaymentPercent', { type: 'number', min: 0, max: 90, value: 30 }), months = S.input('months', { type: 'number', min: 1, max: 360, value: 60 }), day = S.input('paymentDay', { type: 'number', min: 1, max: 28, value: 10 });
        const preview = h('div', { class: 'next' }); const btn = h('button', { class: 'btn', type: 'submit' }, t('plan.build'));
        const net = d.price - d.discount; const upd = () => { const dw = Math.round((net * (+down.value || 0)) / 100); const m = Math.round((net - dw) / (+months.value || 1)); preview.replaceChildren(h('span', null, t('plan.preview')), h('b', { class: 'num' }, S.fmt.money(dw, d.currency) + ' + ' + (+months.value || 0) + ' × ' + S.fmt.money(m, d.currency))); };
        [down, months].forEach((el) => el.addEventListener('input', upd)); upd();
        const f = h('form', { class: 'card flat stack', novalidate: true }, h('h3', null, t('plan.title')), h('div', { class: 'grid g3' }, S.field(t('plan.down'), down), S.field(t('plan.months'), months), S.field(t('plan.day'), day, t('plan.dayHint'))), preview, btn);
        f.addEventListener('submit', async (e) => { e.preventDefault(); S.showErrors(f, null); await S.busy(btn, async () => { try { await S.api.createPlan(id, { downPaymentPercent: +down.value, months: +months.value, paymentDay: +day.value }); S.toast(t('plan.created'), 'ok'); sched = null; tab = 'schedule'; draw(); } catch (er) { S.showErrors(f, er); } }); });
        return f;
      }
      function planForm() { const c = S.$('.stack', body); c.replaceChildren(planFormEl()); }
    }

    return () => {};
  };

  /* ---------- first sign-in of a new owner ---------- */
  // Welcome → the first building (with its floors, so apartments can be added at once) → invite a manager and an accountant.
  const CITIES = ['dushanbe', 'khujand', 'bokhtar', 'other'];
  // The point of the building on the map and its floor height (Content and leaders): the 3D model of the site shows the
  // real surroundings and the distances only with the coordinates; without the floor height it counts 3,0 m as an estimate.
  // «Найти на карте» opens Google Maps by the address (the owner copies the point from there); the preview — the same map as
  // the site (the iframe only when the API has the key), or the links.
  function mapTools(address, lat, lon) {
    const preview = h('div', { class: 'map-preview' });
    let key = null;
    const draw = () => {
      const v = (el) => (el.value.trim() === '' ? null : Number(el.value.replace(',', '.')));
      const la = v(lat), lo = v(lon);
      const ok = la != null && lo != null && la >= -90 && la <= 90 && lo >= -180 && lo <= 180;
      if (!S.map || !ok) { preview.replaceChildren(h('p', { class: 'hint' }, t('locf.noPoint'))); return; }
      const p = { address: address(), lat: la, lon: lo, key };
      preview.replaceChildren(key ? S.map.iframe(p) : h('p', { class: 'hint' }, t('locf.noKey')), S.map.links(p));
    };
    const find = h('button', { class: 'btn soft', type: 'button', onclick: () => { const a = address(); if (!a) { S.toast(t('locf.noAddress'), 'warn'); return; } window.open('https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(a), '_blank', 'noopener'); } }, t('locf.find'));
    [lat, lon].forEach((el) => el.addEventListener('change', draw));
    if (S.api.publicBrand) S.api.publicBrand().then((b) => { key = (b && b.mapsEmbedKey) || null; draw(); }).catch(() => draw()); else draw();
    return { find, preview, draw };
  }
  // The point of the complex (owner, CRM → «Настройки → Компания на сайте»): the site's map uses it; without it — the centre of
  // the blocks that have coordinates.
  function orgLocationForm(br, address) {
    const num = (name, v, attrs) => S.input(name, Object.assign({ type: 'number', inputmode: 'decimal', value: v == null ? '' : v }, attrs));
    const lat = num('latitude', br.latitude, { step: 'any', min: -90, max: 90, placeholder: '38.5598' });
    const lon = num('longitude', br.longitude, { step: 'any', min: -180, max: 180, placeholder: '68.7870' });
    const tools = mapTools(address, lat, lon);
    const btn = h('button', { class: 'btn', type: 'submit' }, t('common.save'));
    const f = h('form', { class: 'card stack loc-form', novalidate: true }, h('h3', null, t('locf.orgTitle')), h('p', { class: 'muted' }, t('locf.orgHint')),
      h('div', { class: 'grid g2' }, S.field(t('locf.lat'), lat), S.field(t('locf.lon'), lon)), h('div', { class: 'row' }, btn, tools.find), tools.preview);
    const val = (el) => (el.value.trim() === '' ? null : Number(el.value.replace(',', '.')));
    f.addEventListener('submit', async (e) => {
      e.preventDefault(); S.showErrors(f, null);
      await S.busy(btn, async () => {
        try { const r = await S.api.saveOwnerLocation({ latitude: val(lat), longitude: val(lon) }); Object.assign(br, { latitude: r.latitude, longitude: r.longitude }); tools.draw(); S.toast(t('common.saved'), 'ok'); } catch (er) { S.showErrors(f, er); }
      });
    });
    return f;
  }
  // «Параметры дома» для 3D-тура (PROMPT_3D_ZINDA): лифты, лестница, коридор, паркинг, магазины, азимут фасада. Править —
  // руководители (владелец, руководитель дома); остальные видят значения только для чтения. Пока руководитель не нажал
  // «Проверено», горит плашка: значения могли прийти из --fill-tour-defaults.
  function tourForm(b) {
    const canEdit = S.api.isLeader();
    const tr = b.tour || {};
    const num = (name, v, attrs) => S.input(name, Object.assign({ type: 'number', inputmode: 'numeric', value: v == null ? '' : v, disabled: !canEdit }, attrs));
    const pick = (name, opts, v) => { const el = S.select(name, [['', t('tourf.unset')]].concat(opts), v == null ? '' : String(v)); el.disabled = !canEdit; return el; };
    const yesNo = [['true', t('common.yes')], ['false', t('common.no')]];
    const az = num('facadeAzimuthDeg', tr.facadeAzimuthDeg, { min: 0, max: 359, step: 1, placeholder: '180' });
    const ent = num('entrancesCount', tr.entrancesCount, { min: 1, max: 20, step: 1 });
    const lifts = num('liftsPerEntrance', tr.liftsPerEntrance, { min: 0, max: 12, step: 1 });
    const freight = num('freightLiftsPerEntrance', tr.freightLiftsPerEntrance, { min: 0, max: 6, step: 1 });
    const stair = pick('stairType', [['Enclosed', t('tour.stair.Enclosed')], ['Open', t('tour.stair.Open')]], tr.stairType);
    const corrWin = pick('corridorHasWindow', yesNo, tr.corridorHasWindow);
    const ceil = num('ceilingHeightM', tr.ceilingHeightM, { min: 2.4, max: 6, step: '0.05', inputmode: 'decimal', placeholder: '3.0' });
    const pUnder = pick('parkingUnderground', yesNo, tr.parkingUnderground);
    const pSpaces = num('parkingSpaces', tr.parkingSpaces, { min: 0, max: 5000, step: 1 });
    const pSide = pick('parkingEntranceSide', ['N', 'E', 'S', 'W'].map((k) => [k, t('tour.side.' + k)]), tr.parkingEntranceSide);
    const shops = pick('groundFloorCommercial', yesNo, tr.groundFloorCommercial);
    const filled = ['facadeAzimuthDeg', 'entrancesCount', 'liftsPerEntrance', 'freightLiftsPerEntrance', 'stairType', 'corridorHasWindow', 'ceilingHeightM', 'parkingUnderground', 'parkingSpaces', 'parkingEntranceSide', 'groundFloorCommercial'].some((k) => tr[k] != null);
    const btn = h('button', { class: 'btn', type: 'submit', hidden: !canEdit }, t('common.save'));
    const verify = h('button', { class: 'btn ghost', type: 'button' }, t('tourf.verify'));
    const banner = h('div', { class: 'tourf-check', role: 'status', hidden: !(filled && !tr.verifiedAt) }, h('span', null, t('tourf.check')), canEdit ? verify : null);
    const corridor = tr.corridorLengthM != null ? h('p', { class: 'muted' }, t('tourf.corridor', { m: String(tr.corridorLengthM).replace('.', ',') })) : null;
    const f = h('form', { class: 'card stack tour-form', novalidate: true }, h('h3', null, t('tourf.title')), h('p', { class: 'muted' }, t('tourf.hint')), banner,
      h('div', { class: 'grid g3' }, S.field(t('tourf.azimuth'), az, t('tourf.azimuthHint')), S.field(t('tourf.entrances'), ent), S.field(t('tourf.ceiling'), ceil),
        S.field(t('tourf.lifts'), lifts), S.field(t('tourf.freight'), freight), S.field(t('tourf.stair'), stair),
        S.field(t('tourf.corridorWindow'), corrWin), S.field(t('tourf.shops'), shops), S.field(t('tourf.parking'), pUnder),
        S.field(t('tourf.spaces'), pSpaces), S.field(t('tourf.parkingSide'), pSide)), corridor, h('div', { class: 'row' }, btn));
    const val = (el) => (el.value.trim() === '' ? null : Number(el.value.replace(',', '.')));
    const sel = (el) => (el.value === '' ? null : el.value);
    const bool = (el) => (el.value === '' ? null : el.value === 'true');
    const apply = (r) => { b.tour = r.tour || null; f.replaceWith(tourForm(b)); };
    verify.addEventListener('click', () => S.busy(verify, async () => {
      try { apply(await S.api.verifyBuildingTour(b.id)); S.toast(t('tourf.verified'), 'ok'); } catch (er) { S.showErrors(f, er); }
    }));
    f.addEventListener('submit', async (e) => {
      e.preventDefault(); S.showErrors(f, null);
      await S.busy(btn, async () => {
        try {
          apply(await S.api.saveBuildingTour(b.id, { facadeAzimuthDeg: val(az), entrancesCount: val(ent), liftsPerEntrance: val(lifts), freightLiftsPerEntrance: val(freight),
            stairType: sel(stair), corridorHasWindow: bool(corrWin), ceilingHeightM: val(ceil), parkingUnderground: bool(pUnder), parkingSpaces: val(pSpaces),
            parkingEntranceSide: sel(pSide), groundFloorCommercial: bool(shops) }));
          S.toast(t('common.saved'), 'ok');
        } catch (er) { S.showErrors(f, er); }
      });
    });
    return f;
  }
  function locationForm(b) {
    const num = (name, v, attrs) => S.input(name, Object.assign({ type: 'number', inputmode: 'decimal', value: v == null ? '' : v }, attrs));
    const lat = num('latitude', b.latitude, { step: 'any', min: -90, max: 90, placeholder: '38.5598' });
    const lon = num('longitude', b.longitude, { step: 'any', min: -180, max: 180, placeholder: '68.7870' });
    const fh = num('floorHeight', b.floorHeight, { step: '0.05', min: 2.4, max: 6, placeholder: '3.0' });
    const btn = h('button', { class: 'btn', type: 'submit' }, t('common.save'));
    const tools = mapTools(() => b.address || '', lat, lon);
    const f = h('form', { class: 'card stack loc-form', novalidate: true }, h('h3', null, t('locf.title')), h('p', { class: 'muted' }, t('locf.hint')),
      h('div', { class: 'grid g3' }, S.field(t('locf.lat'), lat), S.field(t('locf.lon'), lon), S.field(t('locf.floorH'), fh, t('locf.floorHint'))), h('div', { class: 'row' }, btn, tools.find), tools.preview);
    const val = (el) => (el.value.trim() === '' ? null : Number(el.value.replace(',', '.')));
    f.addEventListener('submit', async (e) => {
      e.preventDefault(); S.showErrors(f, null);
      await S.busy(btn, async () => {
        try { const r = await S.api.saveBuildingLocation(b.id, { latitude: val(lat), longitude: val(lon), floorHeight: val(fh) }); Object.assign(b, { latitude: r.latitude, longitude: r.longitude, floorHeight: r.floorHeight }); S.toast(t('common.saved'), 'ok'); } catch (er) { S.showErrors(f, er); }
      });
    });
    return f;
  }
  function wizard(box, finish) {
    const u = S.api.user;
    let building = null, floorsDone = 0;
    const steps = (n) => h('ol', { class: 'wiz-steps', 'aria-label': t('wiz.progress') }, [1, 2, 3].map((i) =>
      h('li', { class: i < n ? 'done' : i === n ? 'on' : '', 'aria-current': i === n ? 'step' : null }, h('b', null, i < n ? '✓' : String(i)), h('span', null, t('wiz.step' + i)))));
    const shell = (n, ...content) => { box.replaceChildren(h('div', { class: 'card wiz' }, steps(n), ...content)); window.scrollTo(0, 0); };

    function welcome() {
      shell(1, h('div', { class: 'wiz-hero' }, h('div', { class: 'wiz-ok', 'aria-hidden': 'true' }, '✓'), h('h1', null, t('wiz.welcome')),
        h('p', { class: 'muted' }, t('wiz.approved', { o: u.organizationName || '' })),
        h('button', { class: 'btn lg', type: 'button', onclick: buildingStep }, t('wiz.start'))));
    }

    function buildingStep() {
      const nameRu = S.input('nameRu', { placeholder: 'Блок A' }), nameTg = S.input('nameTg', { placeholder: 'Блоки A' });
      const city = S.select('city', CITIES.map((c) => [c, t('wiz.city.' + c)]), 'dushanbe');
      const cityOther = S.input('cityOther');
      const other = h('div', { hidden: true }, S.field(t('wiz.cityName') + ' *', cityOther));
      city.addEventListener('change', () => { other.hidden = city.value !== 'other'; });
      const addr = S.input('address', { placeholder: t('wiz.addrPh') });
      const floors = S.input('floorsCount', { type: 'number', min: 1, max: 50, value: 12, inputmode: 'numeric' });
      const apts = S.input('plannedApartments', { type: 'number', min: 1, max: 1000, value: 96, inputmode: 'numeric' });
      const year = S.input('completionYear', { type: 'number', min: 2024, max: 2035, value: Math.min(2035, new Date().getFullYear() + 2), inputmode: 'numeric' });
      const desc = h('textarea', { class: 'inp', name: 'descriptionRu', id: 'wiz-desc', rows: 3, maxlength: 4000 });
      const btn = h('button', { class: 'btn lg', type: 'submit' }, h('span', null, t('wiz.create')));
      const form = h('form', { class: 'stack', novalidate: true },
        h('div', { class: 'grid g2' }, S.field(t('cat.nameRu') + ' *', nameRu), S.field(t('cat.nameTg') + ' *', nameTg, t('wiz.tgHint'))),
        h('div', { class: 'grid g2' }, S.field(t('wiz.city') + ' *', city), S.field(t('f.address') + ' *', addr)), other,
        h('div', { class: 'grid g3' }, S.field(t('cat.floorsCount') + ' *', floors, '1–50'), S.field(t('wiz.apts') + ' *', apts, '1–1000'), S.field(t('wiz.year') + ' *', year, '2024–2035')),
        S.field(t('wiz.desc'), desc, null, 'wiz-desc'),
        h('div', { class: 'row between' }, h('button', { class: 'btn ghost', type: 'button', onclick: welcome }, '← ' + t('wiz.back')), btn));
      const int = (el, min, max) => { const v = Number(el.value); return Number.isInteger(v) && v >= min && v <= max ? v : null; };
      form.addEventListener('submit', async (e) => {
        e.preventDefault(); S.showErrors(form, null);
        const errors = {};
        if (!nameRu.value.trim()) errors.nameRu = [t('wiz.errName')];
        if (!nameTg.value.trim()) errors.nameTg = [t('wiz.errName')];
        if (city.value === 'other' && !cityOther.value.trim()) errors.cityOther = [t('wiz.errCity')];
        if (!addr.value.trim()) errors.address = [t('wiz.errAddr')];
        if (int(floors, 1, 50) === null) errors.floorsCount = [t('wiz.errRange', { a: 1, b: 50 })];
        if (int(apts, 1, 1000) === null) errors.plannedApartments = [t('wiz.errRange', { a: 1, b: 1000 })];
        if (int(year, 2024, 2035) === null) errors.completionYear = [t('wiz.errRange', { a: 2024, b: 2035 })];
        if (Object.keys(errors).length) { S.showErrors(form, { message: t('wiz.errForm'), errors }); return; }
        const cityName = city.value === 'other' ? cityOther.value.trim() : t('wiz.city.' + city.value);
        await S.busy(btn, async () => {
          try {
            // A retry after a failure goes on from where it stopped instead of creating a second building.
            if (!building) {
              building = await S.api.createBuilding({ nameRu: nameRu.value.trim(), nameTg: nameTg.value.trim(), address: cityName + ', ' + addr.value.trim(), floorsCount: int(floors, 1, 50),
                plannedApartments: int(apts, 1, 1000), completionYear: int(year, 2024, 2035), descriptionRu: desc.value.trim() });
            }
            await S.api.createFloors(building.id, building.floorsCount, (n) => { floorsDone = n; btn.lastChild.textContent = t('wiz.floorsN', { n, c: building.floorsCount }); }, floorsDone + 1);
            S.crmBuildings = null; S.store.set('sitora.crmBuilding', building.id);
            inviteStep();
          } catch (er) { S.showErrors(form, er); }
        });
      });
      shell(2, h('h2', null, t('wiz.buildingTitle')), h('p', { class: 'muted' }, t('wiz.buildingSub')), form);
      setTimeout(() => nameRu.focus(), 30);
    }

    function inviteStep() {
      const card = (role) => {
        const first = S.input('firstName'), last = S.input('lastName'), email = S.input('email', { type: 'email', placeholder: 'name@company.tj', inputmode: 'email' });
        const code = staffCode.field();
        const btn = h('button', { class: 'btn', type: 'submit' }, t('wiz.invite'));
        const f = h('form', { class: 'card flat stack wiz-inv', novalidate: true }, h('h3', null, t('role.' + role)), h('p', { class: 'hint' }, t('wiz.inv.' + role)),
          S.field(t('reg.firstName'), first), S.field(t('reg.lastName'), last), S.field(t('login.email'), email), code.field, btn);
        f.addEventListener('submit', async (e) => {
          e.preventDefault(); S.showErrors(f, null);
          const errors = {};
          if (!first.value.trim()) errors.firstName = [t('wiz.errPerson')];
          if (!last.value.trim()) errors.lastName = [t('wiz.errPerson')];
          if (!/^\S+@\S+\.\S+$/.test(email.value.trim())) errors.email = [t('val.email')];
          const pw = code.input.value.trim(); const bad = staffCode.error(pw);
          if (bad) errors.password = [bad];
          if (Object.keys(errors).length) { S.showErrors(f, { message: t('wiz.errForm'), errors }); return; }
          await S.busy(btn, async () => {
            try {
              const res = await S.api.invite({ firstName: first.value.trim(), lastName: last.value.trim(), email: email.value.trim(), role, buildingIds: [building.id], password: pw });
              f.replaceChildren(h('h3', null, t('role.' + role)), h('div', { class: 'wiz-sent', role: 'status' }, '✓ ' + t('inv.createdShort', { e: email.value.trim() })),
                h('dl', { class: 'kv staff-code-card' }, h('dt', null, t('login.email')), h('dd', null, h('b', null, email.value.trim())), h('dt', null, t('inv.code')), h('dd', null, h('b', { class: 'num staff-code-value' }, pw))),
                h('p', { class: res.emailSent ? 'hint' : 'staff-code-warn' }, res.emailSent ? t('inv.mailSent', { e: email.value.trim() }) : t('inv.mailNotSent')));
            } catch (er) { S.showErrors(f, er); }
          });
        });
        return f;
      };
      shell(3, h('h2', null, t('wiz.created')), h('p', { class: 'muted' }, t('wiz.inviteSub', { b: building.name })),
        h('div', { class: 'grid g2' }, card('Manager'), card('Accountant')),
        h('div', { class: 'row between wiz-foot' }, h('button', { class: 'btn ghost', type: 'button', onclick: finish }, t('wiz.skip')), h('button', { class: 'btn', type: 'button', onclick: finish }, t('wiz.done'))));
    }

    welcome();
  }
})();
