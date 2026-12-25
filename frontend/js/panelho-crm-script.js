/* Shared panels used by the buyer cabinet and the manager CRM: workspace shell, schedule, documents, chat, construction. */
(function () {
  const S = (window.S = window.S || {});
  const h = (...a) => S.h(...a);
  const t = (...a) => S.t(...a);
  S.panels = {};

  /* Workspace shell: side menu on desktop, scrolling tabs on phones.
     opts.topTabs (CRM): one navigation only — the side menu (no tab bar above it, owner's decision of 07.12); on a phone the
     side menu is the drawer opened from the top bar. The section is kept in the address (#leads) and comes back on reload. */
  // The section and its inner tab from the address: #clients/new → { key: 'customers', sub: 'new' } (an item may carry its
  // own address word in `hash`; its key works too).
  S.wsHash = (items) => {
    const [a, sub] = decodeURIComponent(location.hash.slice(1)).split('/');
    const it = items.find((i) => i.key === a || i.hash === a);
    return { key: it ? it.key : a, sub: sub || '' };
  };
  S.workspace = (items, initial, onSelect, opts) => {
    const top = !!(opts && opts.topTabs);
    const fromHash = top ? S.wsHash(items).key : '';
    let cur = items.some((i) => i.key === fromHash) ? fromHash : initial || items.filter((i) => !i.group)[0].key;
    const main = h('main', { class: 'main', id: 'ws-main' });
    // The menu: the list of sections scrolls by itself; the AI assistant is the row under it (stage 2 «Премиум»: the ✦ never
    // floats over the items or the numbers — at any window height the row stays below the list).
    const list = h('div', { class: 'side-list' });
    const foot = h('div', { class: 'side-foot' });
    const side = h('nav', { class: 'side', 'aria-label': t('nav.sections') }, list, foot);
    const tabs = top ? null : h('div', { class: 'tabs mobile-only', style: { margin: 0, padding: '0 12px', background: 'var(--surface)' }, role: 'tablist' });
    const draw = () => {
      list.replaceChildren(); let lastGroup = null;
      items.forEach((it) => {
        // a section opened from another page (a button), not from the menu: routable by its hash, no row in the list
        if (it.nav === false) return;
        if (it.group !== undefined && it.group !== lastGroup) { lastGroup = it.group; if (it.group) list.appendChild(h('div', { class: 'grp' }, it.group)); }
        list.appendChild(h('button', { class: it.key === cur ? 'on' : '', 'data-key': it.key, onclick: () => go(it.key), 'aria-current': it.key === cur ? 'page' : null }, S.icon(it.icon || 'grid'), h('span', { class: 'grow' }, it.label), it.badge ? h('span', { class: 'badge' }, it.badge) : null));
      });
      // The AI assistant: the row under the menu (desktop and the phone's drawer); the ✦ bubble is hidden on these pages.
      const ai = document.querySelector('.ai-fab');
      if (ai && !ai.wsWatched) { ai.wsWatched = true; new MutationObserver(() => draw()).observe(ai, { attributes: true, attributeFilter: ['class'] }); }
      const aiOn = !!ai && !ai.classList.contains('hidden');
      foot.hidden = !aiOn;
      side.classList.toggle('has-ai', aiOn);
      foot.replaceChildren(aiOn ? h('button', { class: 'side-ai', type: 'button', 'aria-haspopup': 'dialog', onclick: () => { closeDrawer(); ai.click(); } }, h('span', { class: 'side-ai-i', 'aria-hidden': 'true' }, '✦'), h('span', { class: 'grow' }, t('ai.title'))) : null);
      if (tabs) tabs.replaceChildren(...items.map((it) => h('button', { class: it.key === cur ? 'on' : '', type: 'button', role: 'tab', 'aria-selected': String(it.key === cur), 'data-key': it.key, onclick: () => go(it.key) },
        it.label, it.badge ? h('span', { class: 'badge' }, it.badge) : null)));
    };
    // Phones: the side menu is a drawer over a dim backdrop, opened by the «Разделы» button in the top bar (audit 03.12,
    // item 13: no second round button floating bottom-left over the cards). The backdrop lives on <body>; a redrawn page
    // replaces both.
    document.querySelectorAll('.mob-sidebar-toggle, body > .mob-backdrop').forEach((n) => n.remove());
    const closeDrawer = () => { side.classList.remove('mob-open'); backdrop.classList.remove('open'); toggleBtn.setAttribute('aria-expanded', 'false'); };
    const backdrop = h('div', { class: 'mob-backdrop', onclick: closeDrawer });
    const toggleBtn = h('button', { class: 'mob-sidebar-toggle mob-only', type: 'button', 'aria-label': t('nav.sections'), 'aria-expanded': 'false',
      onclick: () => { const open = side.classList.toggle('mob-open'); backdrop.classList.toggle('open', open); toggleBtn.setAttribute('aria-expanded', String(open)); } }, S.icon('grid'));
    side.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeDrawer(); });
    document.body.append(backdrop);
    S.wsToggle = toggleBtn;
    const topIn = document.querySelector('header .top-in');
    if (topIn) topIn.insertBefore(toggleBtn, topIn.querySelector('.menu-btn'));
    const go = (k) => {
      cur = k; closeDrawer(); draw(); onSelect(k, main);
      // replaceState: the address can be bookmarked, but every click is not a step of the Back button. The inner tab
      // (#clients/new) stays while the section is the same.
      if (top && S.wsHash(items).key !== k) { const it = items.find((i) => i.key === k); history.replaceState(null, '', '#' + ((it && it.hash) || k)); }
      const m = document.getElementById('ws-main'); if (m && window.scrollY > 140) window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    const el = h('div', null, tabs, h('div', { class: 'ws' + (top ? ' ws-crm' : '') }, side, main));
    draw();
    // ai-assistent.js runs after the workspace: once its ✦ exists, redraw so the menu gets the AI row.
    setTimeout(draw, 0);
    // A section's inner tab into the address: #clients → #clients/new.
    const setSub = (sub) => { if (!top) return; const it = items.find((i) => i.key === cur); history.replaceState(null, '', '#' + ((it && it.hash) || cur) + (sub ? '/' + sub : '')); };
    return { el, main, go, setSub, get current() { return cur; }, get sub() { return top ? S.wsHash(items).sub : ''; }, redraw: draw, setItems(n) { items = n; draw(); } };
  };

  /* Schedule table + summary */
  S.panels.schedule = (sc) => {
    const eq = sc.eq; const cur = sc.currency;
    const head = h('div', { class: 'grid g4', style: { marginBottom: '14px' } },
      kpi(t('sch.total'), S.fmt.money(sc.total, cur), eq && eq.total != null ? '≈ ' + S.fmt.money(eq.total, eq.currency) : null),
      kpi(t('sch.paid'), S.fmt.money(sc.paid, cur), eq && eq.paid != null ? '≈ ' + S.fmt.money(eq.paid, eq.currency) : null),
      kpi(t('sch.left'), S.fmt.money(sc.remaining, cur)),
      kpi(t('sch.terms'), (sc.down !== null && sc.down !== undefined ? sc.down + '% · ' : '') + (sc.months || sc.items.length - 1) + ' ' + t('u.monthsShort') + (sc.day ? ' · ' + t('sch.day', { d: sc.day }) : '')));
    const cols = [
      { label: '#', render: (r) => (r.kind === 'Down' || r.number === 0 ? t('sch.down') : r.number) },
      { label: t('sch.due'), render: (r) => S.fmt.date(r.dueDate) },
      { label: t('sch.amount'), r: true, num: true, render: (r) => S.fmt.money(r.amountDue, cur) },
    ];
    if (eq) cols.push({ label: t('sch.eq'), r: true, num: true, render: (r) => (r.eqDue != null ? '≈ ' + S.fmt.money(r.eqDue, eq.currency) : '—') });
    cols.push({ label: t('sch.paidCol'), r: true, num: true, render: (r) => S.fmt.money(r.amountPaid, cur) }, { label: t('sch.status'), render: (r) => S.chip(r.status, t('pay.' + r.status)) });
    const rows = h('div', { style: { maxHeight: '520px', overflow: 'auto' } }, S.tbl(cols, sc.items, { rowClass: (r) => (r.status === 'Paid' ? 'dim' : '') }));
    return h('div', null, head, eq ? h('p', { class: 'hint', style: { marginBottom: '10px' } }, t('sch.eqNote', { rate: eq.rate, date: S.fmt.date(eq.date) })) : null, rows);
  };
  const kpi = (l, v, s) => h('div', { class: 'card kpi' }, h('span', null, l), h('b', { style: { fontSize: '20px' } }, v), s ? h('div', { class: 'muted', style: { fontSize: '12.5px', fontWeight: 600 } }, s) : null, h('i'));
  S.kpi = kpi;

  /* Documents */
  const DOC_TYPES = ['Contract', 'Annex', 'Act', 'Invoice', 'Receipt', 'Other'];
  const DOC_TYPE_RU = { Contract: 'Договор', Annex: 'Приложение', Act: 'Акт', Invoice: 'Счёт', Receipt: 'Квитанция', Other: 'Другое' }; // TODO: i18n
  // "Check with AI": the document is read by Claude on the server; the result is a hint next to the file, the deal does not change.
  function aiVerify(d) {
    const slot = h('span');
    const btn = h('button', { class: 'btn ghost sm', type: 'button', onclick: (e) => S.busy(e.currentTarget, async () => {
      try {
        const r = await S.api.verifyDocument(d.id);
        const mismatch = !r.isValid && !r.nameMatches && !!r.extractedFullName && !r.isExpired;
        const text = r.isValid ? t('ai.doc.valid') : mismatch ? t('ai.doc.nameMismatch', { n: r.extractedFullName }) : t('ai.doc.invalid', { i: r.issue || t('ai.doc.unread') });
        const kind = r.isValid ? 'Active ok' : mismatch ? 'warn' : 'Overdue';
        slot.replaceChildren(S.chip(kind, (r.isValid ? '✅ ' : kind === 'warn' ? '⚠️ ' : '❌ ') + text));
        slot.title = [r.extractedFullName, r.expiryDate ? t('ai.doc.until', { d: S.fmt.date(r.expiryDate) }) : ''].filter(Boolean).join(' · ');
      } catch (er) { S.err(er); }
    }) }, '🔍 ' + t('ai.doc.check'));
    slot.appendChild(btn);
    return slot;
  }

  // opts.verify — staff may have an identity document read by the AI (name of the buyer, expiry date).
  S.panels.documents = (dealId, canUpload, opts) => {
    const box = h('div', { class: 'stack' });
    const list = h('div');
    const load = async () => {
      list.replaceChildren(S.skeleton(3, 38));
      try {
        const docs = await S.api.documents(dealId);
        list.replaceChildren(S.tbl([
          { label: t('doc.name'), render: (d) => h('span', { class: 'row', style: { gap: '8px', flexWrap: 'nowrap' } }, S.icon('file'), d.name, d.version ? h('span', { class: 'chip info' }, t('doc.version', { n: d.version })) : null, S.docs && S.docs.statusChip ? S.docs.statusChip(d) : null, t('doc.type.' + d.type, null, DOC_TYPE_RU[d.type] || '') ? h('span', { class: 'muted', style: { fontSize: '12.5px' } }, t('doc.type.' + d.type, null, DOC_TYPE_RU[d.type] || '')) : null) },
          { label: t('doc.date'), render: (d) => S.fmt.date(d.createdAt) },
          { label: t('doc.size'), render: (d) => S.fmt.size(d.size) },
          { label: '', r: true, render: (d) => h('span', { class: 'row', style: { gap: '6px', justifyContent: 'flex-end', flexWrap: 'nowrap' } },
            opts && opts.verify && /^(image\/|application\/pdf)/.test(d.contentType || '') ? aiVerify(d) : null,
            h('button', { class: 'btn soft sm', onclick: (e) => S.busy(e.currentTarget, async () => { try { await S.api.openSigned(d.id, d.name); } catch (er) { S.err(er); } }) }, t('doc.open'))) },
        ], docs, { empty: t('doc.none') }));
      } catch (e) { list.replaceChildren(h('div', { class: 'form-err' }, e.message)); }
    };
    if (canUpload) {
      const inp = h('input', { type: 'file', id: 'doc-file-' + dealId, accept: '.pdf,.png,.jpg,.jpeg,.docx', hidden: true });
      // Document type is stored with the file (contract, act, receipt...); the buyer sees it in the cabinet.
      const type = S.select('type', DOC_TYPES.map((k) => [k, t('doc.type.' + k, null, DOC_TYPE_RU[k])]), 'Contract', { 'aria-label': t('doc.typeLabel', null, 'Тип документа'), style: { width: 'auto' } });
      inp.addEventListener('change', async () => { const f = inp.files[0]; if (!f) return; if (f.size > 20 * 1024 * 1024) { S.toast(t('doc.tooBig'), 'bad'); return; } try { await S.api.uploadDocument(dealId, f, type.value); S.toast(t('doc.uploaded'), 'ok'); inp.value = ''; load(); } catch (e) { S.err(e); inp.value = ''; } });
      box.appendChild(h('div', { class: 'row' }, inp, type, h('label', { class: 'btn ghost sm', for: inp.id }, S.icon('clip', ''), t('doc.upload')), h('span', { class: 'hint' }, t('doc.hint'))));
      S.$$('svg', box).forEach((s) => { s.style.cssText = 'width:16px;height:16px;stroke:currentColor;fill:none;stroke-width:1.8'; });
    }
    box.appendChild(list); load();
    return box;
  };

  /* Chat: live through SignalR when the real API is connected, polling otherwise */
  S.panels.chat = (dealId, side) => {
    const log = h('div', { class: 'chat', 'aria-live': 'polite' });
    const input = h('input', { class: 'inp', id: 'chat-in-' + dealId, placeholder: t('chat.ph'), maxlength: 1000, autocomplete: 'off' });
    const btn = h('button', { class: 'btn', type: 'submit', 'aria-label': t('chat.send') }, S.icon('send'));
    const form = h('form', { class: 'row', style: { flexWrap: 'nowrap', marginTop: '10px' } }, input, btn);
    // «… печатает»: the other side's typing, through the hub; it fades out 4 seconds after the last signal.
    const typing = h('div', { class: 'chat-typing', 'aria-live': 'polite', hidden: true }, h('span', { class: 'dots', 'aria-hidden': 'true' }, h('i'), h('i'), h('i')), h('span', null, t(side === 'customer' ? 'chat.typingManager' : 'chat.typingCustomer')));
    let typingTimer = 0, sentTyping = 0;
    const box = h('div', null, log, typing, form);
    let last = '';
    const mine = (m) => (m.mine !== undefined && m.mine !== null ? m.mine : m.sender === side || (side === 'staff' && m.sender !== 'customer' && m.sender !== 'client'));
    // Messages grouped by day; each with the sender's initials, the time and, on one's own, ✓ sent / ✓✓ read.
    const dayKey = (d) => { const x = new Date(d); return Number.isNaN(x.getTime()) ? '' : x.getFullYear() + '-' + x.getMonth() + '-' + x.getDate(); };
    const dayLabel = (d) => {
      const x = new Date(d), today = new Date(), y = new Date(Date.now() - 86400000);
      if (dayKey(x) === dayKey(today)) return t('chat.today');
      if (dayKey(x) === dayKey(y)) return t('chat.yesterday');
      return S.fmt.date(d);
    };
    const time = (d) => { const x = new Date(d); return Number.isNaN(x.getTime()) ? '' : String(x.getHours()).padStart(2, '0') + ':' + String(x.getMinutes()).padStart(2, '0'); };
    const draw = (msgs) => {
      const sig = msgs.map((m) => m.id + (m.read ? 'r' : '')).join(',');
      if (sig === last) return; last = sig;
      const nodes = [];
      let prevDay = '';
      msgs.forEach((m) => {
        const k = dayKey(m.createdAt);
        if (k !== prevDay) { nodes.push(h('div', { class: 'chat-day', role: 'separator' }, h('span', null, dayLabel(m.createdAt)))); prevDay = k; }
        // Audit 03.12, item 35: in the CRM every staff message is on the right — one's own in the accent colour, a
        // colleague's in another colour with the name; the buyer's on the left. In the cabinet — the buyer's own on the right.
        const own = mine(m), me = side === 'staff' ? own || m.sender === 'staff' : own, colleague = me && !own;
        nodes.push(h('div', { class: 'msg-row' + (me ? ' me' : '') }, h('span', { class: 'avatar sm', 'aria-hidden': 'true' }, S.fmt.initials(m.senderName)),
          h('div', { class: 'msg' + (me ? ' me' : '') + (colleague ? ' colleague' : '') }, m.text, h('small', null, own ? '' : (m.senderName || '') + ' · ', time(m.createdAt),
            me ? h('span', { class: 'msg-tick' + (m.read ? ' read' : ''), title: t(m.read ? 'chat.read' : 'chat.sent'), 'aria-label': t(m.read ? 'chat.read' : 'chat.sent') }, m.read ? '✓✓' : '✓') : null))));
      });
      log.replaceChildren(...(nodes.length ? nodes : [h('div', { class: 'muted', style: { textAlign: 'center', padding: '24px' } }, t('chat.empty'))]));
      log.scrollTop = log.scrollHeight;
    };
    const load = async () => { try { const m = await S.api.messages(dealId); draw(m.slice().sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))); } catch (e) { /* keep last */ } };
    input.addEventListener('input', () => { if (!conn || !input.value.trim() || Date.now() - sentTyping < 3000) return; sentTyping = Date.now(); conn.invoke('SendTyping', dealId).catch(() => {}); });
    form.addEventListener('submit', async (e) => { e.preventDefault(); const text = input.value.trim(); if (!text) return; await S.busy(btn, async () => { try { await S.api.sendMessage(dealId, text); input.value = ''; await load(); } catch (er) { S.err(er); } }); });
    load();
    const timer = setInterval(() => { if (!box.isConnected) { clearInterval(timer); stopLive(); return; } if (!document.hidden) load(); }, S.isDemo() ? 4000 : 9000);
    const off = S.bus.on('chat', (id) => { if (id === dealId) load(); });
    let conn = null;
    function stopLive() { off(); if (conn) { try { conn.stop(); } catch (e) { /* closed */ } conn = null; } }
    if (!S.isDemo() && window.signalR) {
      try {
        conn = new window.signalR.HubConnectionBuilder().withUrl(S.hubUrl(), { accessTokenFactory: () => S.accessToken() }).withAutomaticReconnect().configureLogging(window.signalR.LogLevel.None).build();
        conn.on('messageReceived', () => { typing.hidden = true; load(); });
        conn.on('typing', (e) => { if (!e || String(e.dealId) !== String(dealId)) return; typing.hidden = false; clearTimeout(typingTimer); typingTimer = setTimeout(() => { typing.hidden = true; }, 4000); });
        // Deal ids are GUIDs: pass the id as is (Number() would turn it into NaN).
        conn.onreconnected(() => conn.invoke('JoinDeal', dealId).catch(() => {}));
        conn.start().then(() => conn.invoke('JoinDeal', dealId)).catch(() => { /* polling covers it */ });
      } catch (e) { conn = null; }
    }
    return box;
  };

  /* Construction progress */
  S.panels.stages = (buildingId) => {
    const box = h('div', { class: 'stack' });
    (async () => {
      box.replaceChildren(S.skeleton(4, 60));
      try {
        const st = await S.api.stages(buildingId);
        if (!st.length) { box.replaceChildren(S.empty(t('con.none'), 'hammer')); return; }
        const total = Math.round(st.reduce((s, x) => s + x.percent, 0) / st.length);
        box.replaceChildren(
          h('div', { class: 'card flat' }, h('div', { class: 'row between' }, h('b', null, t('con.total')), h('b', { class: 'num' }, total + '%')), S.bar(total, 'gold')),
          h('div', { class: 'timeline' }, st.map((s) => h('div', { class: 'tl-item' }, S.ring(s.percent), h('div', null, h('div', { class: 'row between' }, h('b', null, s.title), s.date ? h('span', { class: 'muted num', style: { fontSize: '12.5px' } }, S.fmt.date(s.date)) : null), s.description ? h('p', { class: 'muted' }, s.description) : null, s.photos.length ? h('div', { class: 'photos' }, s.photos.map((p) => h('a', { href: S.fileSrc(p.url), target: '_blank', rel: 'noopener' }, h('img', { src: S.fileSrc(p.url), alt: s.title, loading: 'lazy' })))) : null)))));
      } catch (e) { box.replaceChildren(h('div', { class: 'form-err' }, e.message)); }
    })();
    return box;
  };
})();
