/* Поиск Ctrl+K в шапке CRM: разделы CRM (на устройстве) и клиенты, телефоны, квартиры, сделки, документы (GET /search —
   только то, что сотруднику видно). Список — combobox: стрелки, Enter, Esc; клик мышью. Без анимаций (CRM). */
(function () {
  const S = (window.S = window.S || {});
  const h = (...a) => S.h(...a);
  const t = (...a) => S.t(...a);
  let md = null;

  const isMac = () => /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
  const hotkey = () => (isMac() ? '⌘ K' : 'Ctrl K');

  function open(prefill) {
    if (md) { md.close(); md = null; }
    if (!S.api || !S.api.isStaff || !S.api.isStaff()) return;
    const listId = 'srch-list';
    const input = S.input('q', { type: 'search', role: 'combobox', 'aria-expanded': 'true', 'aria-controls': listId, 'aria-autocomplete': 'list', 'aria-label': t('srch.label'),
      placeholder: t('srch.placeholder'), autocomplete: 'off', spellcheck: false, class: 'inp srch-input', value: prefill || '' });
    const list = h('ul', { class: 'srch-list', id: listId, role: 'listbox', 'aria-label': t('srch.results') });
    const status = h('p', { class: 'srch-status pm-sub', role: 'status', 'aria-live': 'polite' });
    let items = [], cur = 0, timer = null, seq = 0;

    const pages = () => (S.crmItems ? S.crmItems() : []).map((i) => ({ kind: 'page', title: i.label, subtitle: i.group, go: () => S.crmGo(i.key) }));
    const goHit = (x) => () => {
      if ((x.kind === 'deal' || x.kind === 'document' || x.kind === 'customer') && x.dealId && S.crmOpenDeal) return S.crmOpenDeal(x.dealId);
      if (x.kind === 'customer') return S.crmGo('customers');
      if (x.kind === 'apartment') { S.store.set('sitora.own.objTab', 'chess'); return S.crmGo(S.api.isOwner() ? 'ownObjects' : 'objects'); }
      return null;
    };
    function draw() {
      list.replaceChildren(...items.map((x, i) => h('li', { role: 'option', id: 'srch-o' + i, class: 'srch-item' + (i === cur ? ' on' : ''), 'aria-selected': String(i === cur),
        onmousedown: (e) => e.preventDefault(), onclick: () => pick(i) },
        h('span', { class: 'srch-kind' }, t('srch.kind.' + x.kind)), h('span', { class: 'srch-t' }, h('b', null, x.title), x.subtitle ? h('small', null, x.subtitle) : null))));
      input.setAttribute('aria-activedescendant', items.length ? 'srch-o' + cur : '');
      const on = list.children[cur]; if (on && on.scrollIntoView) on.scrollIntoView({ block: 'nearest' });
    }
    function pick(i) { const x = items[i]; if (!x) return; md.close(); md = null; x.go(); }
    async function run() {
      const q = input.value.trim(); const my = ++seq;
      const ql = q.toLowerCase();
      const local = pages().filter((p) => !ql || p.title.toLowerCase().includes(ql)).slice(0, q ? 5 : 8);
      items = local; cur = 0; draw();
      if (q.length < 2) { status.textContent = q ? t('srch.more') : t('srch.hint'); return; }
      status.textContent = t('srch.loading');
      try {
        const hits = await S.api.search(q);
        if (my !== seq) return;
        const sub = (x) => (x.kind === 'deal' ? t('stage.' + x.subtitle, null, x.subtitle)
          : x.kind === 'apartment' ? [x.building, x.floor != null ? t('floor.n', { n: x.floor }) : null, x.status ? t('status.' + x.status.toLowerCase(), null, x.status) : null].filter(Boolean).join(' · ')
            : x.subtitle);
        items = local.concat(hits.map((x) => ({ kind: x.kind, title: x.title, subtitle: sub(x), go: goHit(x) })));
        cur = 0; draw();
        status.textContent = items.length ? t('srch.found', { n: items.length }) : t('srch.none');
      } catch (e) { if (my === seq) status.textContent = e.message; }
    }
    input.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(run, 220); });
    input.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') { e.preventDefault(); if (items.length) { cur = (cur + 1) % items.length; draw(); } }
      else if (e.key === 'ArrowUp') { e.preventDefault(); if (items.length) { cur = (cur - 1 + items.length) % items.length; draw(); } }
      else if (e.key === 'Enter') { e.preventDefault(); pick(cur); }
    });
    md = S.modal({ title: t('srch.title'), body: h('div', { class: 'srch' }, input, status, list), onClose: () => { md = null; } });
    md.el.classList.add('srch-modal');
    setTimeout(() => input.focus(), 70);
    run();
  }

  // The button in the header: «Поиск… Ctrl K».
  function button() {
    return h('button', { type: 'button', class: 'srch-btn', 'aria-label': t('srch.title') + ' (' + hotkey() + ')', 'aria-keyshortcuts': isMac() ? 'Meta+K' : 'Control+K', onclick: () => open() },
      S.icon('search'), h('span', { class: 'srch-btn-t' }, t('srch.btn')), h('kbd', null, hotkey()));
  }

  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && !e.altKey && (e.key === 'k' || e.key === 'K' || e.code === 'KeyK') && document.body.dataset.page === 'crm') { e.preventDefault(); open(); }
  });

  S.search = { open, button, hotkey };
})();
