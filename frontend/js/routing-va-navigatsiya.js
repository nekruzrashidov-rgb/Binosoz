/* Page boot for the multi-page site (index, apartments, about, gallery, contact, register, login, cabinet, crm, platform .html).
   The page names itself in <body data-page="...">. Views keep calling S.go('crm') as in the SPA:
   here that is an ordinary link to /crm. */
(function () {
  const S = (window.S = window.S || {});
  const h = (...a) => S.h(...a);
  const t = (...a) => S.t(...a);
  const PAGES = { home: '/', apartments: '/apartments', gallery: '/gallery', about: '/about', contact: '/contact', register: '/register', 'accept-invite': '/accept-invite', login: '/login', cabinet: '/cabinet', crm: '/crm', platform: '/platform', invite: '/accept-invite' };
  const page = document.body.dataset.page;
  const guarded = page === 'cabinet' || page === 'crm' || page === 'platform';
  // The buyer-facing pages are always dark: the design of the showroom is built for it.
  const isPublic = page === 'home' || page === 'apartments' || page === 'gallery' || page === 'about' || page === 'contact' || page === 'privacy' || page === 'register' || page === 'accept-invite' || page === 'notfound' || page === 'verify';
  const app = document.getElementById('app');
  const header = h('header', { class: 'top' });
  // The page content is the <main> landmark — except where the view draws its own (the login page, the CRM and platform workspaces).
  const ownMain = page === 'login' || page === 'crm' || page === 'platform';
  const main = h(ownMain ? 'div' : 'main', { id: 'view', tabindex: ownMain ? null : '-1' });
  // «Перейти к содержимому»: the first stop of the keyboard, shown only when it has the focus.
  const skip = ownMain ? null : h('a', { class: 'skip-link', href: '#view' }, t('a11y.skip'));
  let cleanup = null;

  // The pages are served by the API itself and carry no demo backend (mock.js), so the API is on this origin.
  const cfg = window.SITORA_CONFIG || (window.SITORA_CONFIG = {});
  if (!cfg.API_BASE) cfg.API_BASE = '/api/v1';
  if (!S.mock && S.store.get('sitora.api') === '') S.store.del('sitora.api');

  S.go = (r) => {
    if (r === page) render();
    else location.href = PAGES[r] || '/';
  };

  // The API address dialog of app.js, without the demo backend: an empty address means this site's own /api/v1.
  S.openSettings = () => {
    const inp = S.input('api', { value: S.store.get('sitora.api') || '', placeholder: cfg.API_BASE });
    const res = h('div', { class: 'hint' });
    const save = (v) => { v = String(v || '').trim(); if (v) S.setApiBase(v); else S.store.del('sitora.api'); };
    const test = h('button', { class: 'btn ghost', type: 'button', onclick: async () => { const old = S.store.get('sitora.api'); save(inp.value); try { const r = await fetch(S.apiBase() + '/buildings'); res.replaceChildren(r.ok ? h('span', { style: { color: 'var(--good)', fontWeight: 700 } }, t('settings.ok')) : h('span', { style: { color: 'var(--bad)', fontWeight: 700 } }, t('settings.http', { s: r.status }))); } catch (e) { res.replaceChildren(h('span', { style: { color: 'var(--bad)', fontWeight: 700 } }, t('settings.cors'))); } save(old); } }, t('settings.test'));
    const ok = h('button', { class: 'btn', onclick: () => { save(inp.value); S.api.clearAuth(); md.close(); S.toast(t('settings.saved'), 'ok'); render(); } }, t('common.save'));
    const md = S.modal({ title: t('settings.title'), body: h('div', { class: 'stack' }, h('p', { class: 'muted' }, t('settings.nowLive', { u: S.apiBase() })), S.field(t('settings.api'), inp, t('settings.apiHint')), test, res, h('p', { class: 'hint' }, t('settings.cors2'))), actions: [ok] });
  };

  function applyTheme() {
    // Public pages: default light (warm showroom), but allow manual dark toggle saved in localStorage
    if (isPublic || page === 'login') {
      const v = S.store.get('sitora.theme');
      document.documentElement.dataset.theme = (v === 'dark') ? 'dark' : 'light';
      return;
    }
    const v = S.store.get('sitora.theme'); if (v === 'dark' || v === 'light') document.documentElement.dataset.theme = v; else delete document.documentElement.dataset.theme;
  }
  function isDark() { const v = document.documentElement.dataset.theme; return v ? v === 'dark' : window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches; }
  // For pages that draw their own top bar (the login page): the same switch as in the header.
  S.isDark = isDark;
  S.toggleTheme = () => { S.store.set('sitora.theme', isDark() ? 'light' : 'dark'); applyTheme(); if (S.bus) S.bus.emit('theme'); };

  const PHONE = '+992 98 363 70 70';
  const PHONE_HREF = 'tel:+992983637070';

  // Gold bar across the top while the page boots, then it fades out.
  function startProgress() {
    const bar = h('div', { class: 'top-bar', 'aria-hidden': 'true' });
    document.body.prepend(bar);
    requestAnimationFrame(() => { bar.style.width = '35%'; });
    setTimeout(() => {
      bar.style.width = '100%';
      setTimeout(() => { bar.classList.add('done'); setTimeout(() => bar.remove(), 900); }, 400);
    }, 300);
  }

  // RU · TJ · EN (S.LANGS).
  function langSwitch() {
    return h('div', { class: 'seg', role: 'group', 'aria-label': 'Language' }, S.LANGS.map(([k, l]) => h('button', { class: S.lang === k ? 'on' : '', onclick: () => { if (S.lang !== k) S.setLang(k); } }, l)));
  }

  // Staff pages: weekday, date and time, refreshed every 30 seconds; one timer for the page however often the header is redrawn.
  let clockTimer = null;
  function liveClock() {
    const el = h('span', { class: 'top-clock desk-only' });
    const tick = () => {
      const d = new Date();
      const days = t('top.days').split(','), months = t('top.months').split(',');
      el.textContent = `${days[d.getDay()]}, ${d.getDate()} ${months[d.getMonth()]} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
    };
    tick();
    if (clockTimer) clearInterval(clockTimer);
    clockTimer = setInterval(() => { if (el.isConnected) tick(); else { clearInterval(clockTimer); clockTimer = null; } }, 30000);
    return el;
  }

  // Phone and tablet menu: a dark full-screen layer with large links, the languages and the phone. Closes on ×, Escape or a link.
  let overlay = null;
  // extra: an optional row under the languages (the public site puts the theme switch there: on phones it leaves the header).
  // While the menu is open the page behind is inert and Tab stays in the menu (S.trapFocus, A-07). The header is redrawn
  // with the menu open (the theme switch inside it): the old menu's trap is released first, or the page would stay inert.
  let releaseFocus = null;
  function buildMobileOverlay(navItems, extra) {
    if (releaseFocus) { releaseFocus(); releaseFocus = null; }
    if (overlay) overlay.remove();
    // Escape closes the menu wherever the focus is (focus moves into the menu only after a moment).
    const onKey = (e) => { if (e.key === 'Escape') close(); };
    const close = () => {
      if (!el.classList.contains('open')) return;
      el.classList.remove('open');
      document.body.classList.remove('menu-open');
      btn.setAttribute('aria-expanded', 'false');
      document.removeEventListener('keydown', onKey);
      if (releaseFocus) { releaseFocus(); releaseFocus = null; }
      btn.focus();
    };
    const navEls = navItems.map(([href, label, active]) => h('a', { href, class: active ? 'on' : '', 'aria-current': active ? 'page' : null, onclick: close }, label));
    const langRow = h('div', { class: 'mob-lang', role: 'group', 'aria-label': 'Language' },
      S.LANGS.map(([k, l]) => h('button', { class: 'mob-lang-btn' + (S.lang === k ? ' on' : ''), type: 'button', onclick: () => { close(); if (S.lang !== k) S.setLang(k); } }, l)));
    const el = h('div', { class: 'mob-overlay', role: 'dialog', 'aria-modal': 'true', 'aria-label': t('nav.menu') },
      h('button', { class: 'mob-close', type: 'button', 'aria-label': t('common.close'), onclick: close }, '×'),
      h('nav', { class: 'mob-nav', 'aria-label': t('nav.main') }, ...navEls),
      langRow,
      extra || null,
      h('div', { class: 'mob-contact' }, h('a', { href: PHONE_HREF, class: 'mob-phone' }, PHONE)));
    overlay = el;
    document.body.appendChild(el);
    document.body.classList.remove('menu-open');
    const btn = h('button', { class: 'icon-btn menu-btn', type: 'button', 'aria-label': t('nav.menu'), 'aria-expanded': 'false',
      onclick: () => { el.classList.add('open'); document.body.classList.add('menu-open'); btn.setAttribute('aria-expanded', 'true'); document.addEventListener('keydown', onKey); releaseFocus = S.trapFocus(el); setTimeout(() => el.querySelector('.mob-close').focus(), 30); } }, S.icon('menu'));
    return { btn, overlay: el };
  }

  function drawHeader() {
    if (page === 'login' || page === 'accept-invite') return;
    if (isPublic) { drawPublicHeader(); return; }
    const u = S.api.user;
    // PROMPT_NAZORATI_OWNER, п. 6: the CRM, the cabinet and the platform are apps, not the site — no «Главная» / «Управление»
    // in their top bar. Another app of the same person (CRM ↔ платформа) and «Открыть сайт» live in the profile menu.
    const apps = appLinks();
    const staffNavItems = apps.map((a) => [a.href, a.label, false]).concat([['/', t('nav.openSite'), false]]);
    const { btn: menuBtn } = buildMobileOverlay(staffNavItems);
    const lang = langSwitch();
    const theme = h('button', { class: 'icon-btn', title: t('nav.theme'), 'aria-label': t('nav.theme'), onclick: () => { S.store.set('sitora.theme', isDark() ? 'light' : 'dark'); applyTheme(); drawHeader(); S.bus.emit('theme'); } }, S.icon(isDark() ? 'sun' : 'moon'));
    const who = !u
      ? h('a', { class: 'btn sm', href: '/login' }, t('nav.login'))
      : h('div', { class: 'row', style: { gap: '8px', flexWrap: 'nowrap' } },
        userMenu(u),
        h('button', { class: 'icon-btn', title: t('nav.logout'), 'aria-label': t('nav.logout'), onclick: async () => { S.leaving = true; await S.api.logout(); location.href = '/'; } }, S.icon('out')));
    // Audit 03.12, item 29: the buyer's cabinet and the developer's CRM carry the developer's brand (the cabinet — the site's
    // name from /public/brand, the CRM — the organization's name); «Binosoz» stays for the platform and small in the footer.
    const orgName = !u || S.api.isPlatform() ? '' : String((S.api.isCustomer() ? S.brandName() : u.organizationName || S.brandName()) || '').trim();
    const home = page === 'crm' ? '/crm' : page === 'cabinet' ? '/cabinet' : page === 'platform' ? '/platform' : '/';
    const brand = orgName
      ? h('a', { class: 'brand brand-org', href: home, 'aria-label': orgName }, S.towerLogo(), h('span', { class: 'brand-org-name' }, orgName))
      : h('a', { class: 'brand', href: home, 'aria-label': 'Binosoz' }, S.logo(), h('span', null, 'BINOSOZ'));
    const crmStaff = page === 'crm' && u && S.api.isStaff() && !S.isDemo();
    // Audit 03.12, item 13: on a phone the CRM sections open from the top bar (S.wsToggle of the workspace), not from a
    // second round button floating over the cards.
    header.replaceChildren(impBanner(), h('div', { class: 'wrap top-in app-top' }, brand, crmStaff ? buildingSwitch() : null,
      crmStaff && S.search ? S.search.button() : null, h('span', { class: 'spacer' }),
      S.api.isCustomer() ? null : liveClock(), lang, theme, u && !S.isDemo() ? S.notifBell() : null, who, S.wsToggle || null, menuBtn));
  }

  // K-02: the name in the top bar opens a menu — «Профиль и настройки» (the settings that exist: the buyer's cabinet tab,
  // the owner's CRM settings, the platform's security), «Устройства» (sign-ins of this account) and «Выйти».
  function userMenu(u) {
    const settingsHref = S.api.isCustomer() ? '/cabinet' : S.api.isPlatform() ? '/platform#security' : S.api.isOwner() ? '/crm#settings' : null;
    const openSettings = () => {
      if (S.api.isCustomer()) S.store.set('sitora.cab.tab', 'settings');
      const target = new URL(settingsHref, location.href);
      if (target.pathname === location.pathname) { location.hash = target.hash; location.reload(); } else location.href = settingsHref;
    };
    const item = (label, onclick) => h('button', { class: 'user-menu-item', type: 'button', role: 'menuitem', onclick: () => { close(); onclick(); } }, label);
    const go = (href) => () => { location.href = href; };
    const list = h('div', { class: 'user-menu', role: 'menu', hidden: true },
      settingsHref ? item(t('nav.profile'), openSettings) : null,
      ...appLinks().map((a) => item(a.label, go(a.href))),
      item(t('nav.openSite'), go('/')),
      S.isDemo() ? null : item(t('dev.title'), devicesDialog),
      item(t('nav.logout'), async () => { S.leaving = true; await S.api.logout(); location.href = '/'; }));
    const chip = h('button', { class: 'userchip', type: 'button', 'aria-haspopup': 'menu', 'aria-expanded': 'false',
      title: [u.email || u.phone, t('role.' + u.role, null, u.role), u.organizationName].filter(Boolean).join(' · '),
      onclick: () => (list.hidden ? open() : close()) },
      h('span', { class: 'avatar' }, S.fmt.initials(u.name)), h('span', { class: 'nm' }, u.name, u.organizationName ? h('small', { class: 'org' }, t('crm.ctxOrg') + ' ' + u.organizationName) : null));
    const box = h('div', { class: 'user-menu-box' }, chip, list);
    const outside = (e) => { if (!box.contains(e.target)) close(); };
    const esc = (e) => { if (e.key === 'Escape') { close(); chip.focus(); } };
    function open() { list.hidden = false; chip.setAttribute('aria-expanded', 'true'); document.addEventListener('click', outside, true); document.addEventListener('keydown', esc); const first = list.querySelector('button'); if (first) first.focus(); }
    function close() { list.hidden = true; chip.setAttribute('aria-expanded', 'false'); document.removeEventListener('click', outside, true); document.removeEventListener('keydown', esc); }
    return box;
  }

  // The other apps of this person (not the page that is open): the CRM, the platform, the buyer's cabinet.
  function appLinks() {
    const l = [];
    if (S.api.isStaff() && page !== 'crm') l.push({ href: '/crm', label: t('nav.crm') });
    if (S.api.isPlatform() && page !== 'platform') l.push({ href: '/platform', label: t('nav.platform') });
    if (S.api.isCustomer() && page !== 'cabinet') l.push({ href: '/cabinet', label: t('nav.cabinet') });
    return l;
  }

  // The CRM's house switch: «Все дома» or one house — kept in the address (?building=…), so the owner's pages, the chessboard
  // and the filters open on it. Shown when more than one house is visible to this person.
  function buildingSwitch() {
    const cur = new URLSearchParams(location.search).get('building') || '';
    const sel = h('select', { class: 'inp top-house', 'aria-label': t('hdr.house'), name: 'house' }, h('option', { value: '' }, t('pm.f.allBuildings')));
    const box = h('label', { class: 'top-house-box desk-only', hidden: true }, S.icon('home'), sel);
    S.api.buildings().then((bs) => {
      if (bs.length < 2) return;
      bs.forEach((b) => sel.appendChild(h('option', { value: b.id }, b.name)));
      sel.value = bs.some((b) => b.id === cur) ? cur : '';
      box.hidden = false;
    }).catch(() => {});
    sel.addEventListener('change', () => {
      const q = new URLSearchParams(location.search);
      if (sel.value) q.set('building', sel.value); else q.delete('building');
      try { const k = 'sitora.filters.owner'; const f = JSON.parse(S.store.get(k) || '{}'); f.building = sel.value; S.store.set(k, JSON.stringify(f)); } catch (e) { /* filters are rebuilt */ }
      location.href = location.pathname + (q.toString() ? '?' + q : '') + location.hash;
    });
    return box;
  }

  // Sign-ins of this account in a dialog (staff have no cabinet tab for them): close one, or all on every device.
  async function devicesDialog() {
    const body = h('div', { class: 'stack' }, S.skeleton(3, 40));
    const md = S.modal({ title: t('dev.title'), body });
    const draw = async () => {
      let list;
      try { list = await S.api.sessions(); } catch (e) { body.replaceChildren(h('div', { class: 'form-err' }, e.message)); return; }
      const row = (s) => h('li', { class: 'dev-row' + (s.current ? ' current' : '') },
        h('span', { class: 'dev-ico', 'aria-hidden': 'true' }, /iPhone|Android|iPad/.test(s.device) ? '📱' : '💻'),
        h('div', { class: 'dev-info' }, h('b', null, s.device || t('dev.unknown')), s.current ? h('span', { class: 'dev-this' }, t('dev.this')) : null,
          h('div', { class: 'muted' }, t('dev.since', { d: S.fmt.date(s.startedAt) }) + ' · ' + t('dev.last', { d: S.fmt.date(s.lastActiveAt) }))),
        s.current ? null : h('button', { class: 'btn ghost sm', type: 'button', onclick: (e) => S.busy(e.currentTarget, async () => {
          try { await S.api.revokeSession(s.id); S.toast(t('dev.closed'), 'ok'); draw(); } catch (er) { S.err(er); }
        }) }, t('dev.close')));
      const all = h('button', { class: 'btn ghost', type: 'button', onclick: async () => {
        if (!(await S.confirm(t('dev.allConfirm'), t('dev.allOut'), true))) return;
        await S.busy(all, async () => { try { await S.api.revokeAllSessions(); } catch (er) { /* signed out anyway */ } location.href = '/login'; });
      } }, t('dev.allOut'));
      body.replaceChildren(h('p', { class: 'muted' }, t('dev.sub')), h('ul', { class: 'dev-list' }, list.map(row)), all);
    };
    draw();
    return md;
  }

  // Buyer-facing pages: the complex, its apartments and contacts; on a phone the menu opens over the whole screen.
  function drawPublicHeader() {
    const link = (href, label, key) => h('a', { class: page === key ? 'on' : '', href, 'aria-current': page === key ? 'page' : null }, label);
    const menu = h('nav', { class: 'nav lux-nav', 'aria-label': t('nav.main') },
      link('/', t('nav.home'), 'home'), link('/apartments', t('nav.apartments'), 'apartments'), link('/gallery', t('nav.gallery'), 'gallery'),
      link('/about', t('nav.project'), 'about'), link('/contact', t('nav.contact'), 'contact'));
    const lang = langSwitch();
    const phone = h('a', { class: 'top-phone desk-only', href: PHONE_HREF }, PHONE);
    const toggleTheme = () => {
      S.store.set('sitora.theme', isDark() ? 'light' : 'dark');
      applyTheme();
      drawPublicHeader();
      S.bus && S.bus.emit('theme');
    };
    const themeLabel = t(isDark() ? 'nav.themeLight' : 'nav.themeDark');
    const themeRow = h('div', { class: 'mob-lang' }, h('button', { class: 'mob-lang-btn', type: 'button', 'aria-label': themeLabel, onclick: toggleTheme }, S.icon(isDark() ? 'sun' : 'moon'), ' ' + t('nav.theme')));
    const { btn: menuBtn } = buildMobileOverlay([
      ['/', t('nav.home'), page === 'home'],
      ['/apartments', t('nav.apartments'), page === 'apartments'],
      ['/gallery', t('nav.gallery'), page === 'gallery'],
      ['/about', t('nav.project'), page === 'about'],
      ['/contact', t('nav.contact'), page === 'contact'],
    ], themeRow);
    lang.classList.add('top-lang');
    const themeToggle = h('button', {
      class: 'icon-btn theme-toggle top-theme',
      title: t('nav.theme'),
      'aria-label': themeLabel,
      onclick: toggleTheme
    }, S.icon(isDark() ? 'sun' : 'moon'));
    // The buyer sees the complex's name; Binosoz (the platform) only on the developers' page (/register) and in the footer.
    const siteBrand = page === 'register' ? 'BINOSOZ' : S.brandName();
    // The wordmark of the design: the first word in large spaced capitals, the rest small in copper under it.
    const words = siteBrand.split(/\s+/);
    const mark = h('span', { class: 'brand-word' }, h('b', null, words[0]), words.length > 1 ? ' ' : null, words.length > 1 ? h('small', null, words.slice(1).join(' ')) : null);
    header.className = 'top lux-top' + (S.api.isAuthed ? ' authed' : '');
    header.replaceChildren(h('div', { class: 'wrap top-in' }, h('a', { class: 'brand', href: '/' }, S.towerLogo(), mark), menu, h('span', { class: 'spacer' }),
      phone, lang, themeToggle, accountLink(), menuBtn));
  }

  // Signed in: the gold button leads to the person's own workspace instead of the login page.
  function accountLink() {
    const u = S.api.isAuthed && S.api.user;
    if (!u) return h('a', { class: 'btn sm gold', href: '/login' }, t('nav.login'));
    const home = u.role === 'SuperAdmin' ? 'platform' : u.role === 'Customer' ? 'cabinet' : 'crm';
    return h('a', { class: 'btn sm gold', href: PAGES[home], title: u.name || '' }, t('nav.' + home));
  }

  // Working "as owner" of an organization: a strip that cannot be missed, with a way back.
  function impBanner() {
    if (isPublic || !S.api.impersonating) return null;
    const u = S.api.user;
    // An organization owner signed in as their accountant or building admin: the same strip, the way back leads to the CRM.
    if (S.api.impersonationKind === 'owner') {
      return h('div', { class: 'imp-banner', role: 'status' }, h('div', { class: 'wrap row between' }, h('span', null, t('imp.asUser', { n: (u && (u.name || u.email)) || '', r: u ? t('role.' + u.role, null, u.role) : '' })),
        h('button', { class: 'btn sm', onclick: (e) => S.busy(e.currentTarget, async () => { await S.api.stopImpersonation(); S.toast(t('imp.backDone'), 'ok'); history.replaceState(null, '', '/crm#users'); location.reload(); }) }, t('imp.back'))));
    }
    return h('div', { class: 'imp-banner', role: 'status' }, h('div', { class: 'wrap row between' }, h('span', null, t('imp.banner', { o: (u && u.organizationName) || '' })),
      h('button', { class: 'btn sm', onclick: (e) => S.busy(e.currentTarget, async () => { await S.api.stopImpersonation(); S.toast(t('imp.stopped'), 'ok'); location.href = '/platform'; }) }, t('imp.stop'))));
  }

  function view() {
    if (page === 'login') return S.views.login;
    if (page === 'accept-invite') return S.views.acceptInvite;
    if (page === 'notfound') return (root) => { root.appendChild(S.errorCard()); };
    return S.views[page];
  }

  // The tab title in the chosen language: the page's name and the brand (the landing keeps the complex's name).
  const TITLES = { apartments: 'nav.apartments', gallery: 'nav.gallery', about: 'nav.project', contact: 'nav.contact', login: 'nav.login', cabinet: 'nav.cabinet', crm: 'nav.crm', platform: 'nav.platform', register: 'reg2.title', 'accept-invite': 'audit.ent.Invitation', notfound: 'errp.notFound', privacy: 'privacy.title', verify: 'verify.title' };
  const htmlTitle = document.title;
  // meta description in the page language (search engines read the Russian one from the HTML; this is for sharing
  // and the browser after a language switch).
  const META = { home: 'meta.home', apartments: 'meta.apartments', about: 'meta.about', gallery: 'meta.gallery', contact: 'meta.contact', register: 'meta.register', privacy: 'meta.privacy' };
  const descTag = document.querySelector('meta[name="description"]');
  const htmlDesc = descTag ? descTag.getAttribute('content') : '';
  // The HTML holds «Rich Tower» (the first paint, search engines); the name from the API replaces it. Binosoz stays as it is.
  const HTML_BRAND = 'Rich Tower';
  function setTitle() {
    const brand = S.brandName(), swap = (s) => String(s).split(HTML_BRAND).join(brand);
    if (descTag && META[page]) descTag.setAttribute('content', S.lang === 'ru' ? swap(htmlDesc) : t(META[page], { b: brand }));
    const last = htmlTitle.split(' — ').pop(), own = last === HTML_BRAND;
    if (S.lang === 'ru') { document.title = own || page === 'home' ? swap(htmlTitle) : htmlTitle; return; }
    document.title = page === 'home' ? brand + ' — ' + t('home.tagline') : TITLES[page] ? t(TITLES[page]) + ' — ' + (own ? brand : last) : document.title;
  }

  // Sections marked .section-reveal (and the site's .reveal blocks) slide up once they come into view. They are hidden
  // beforehand only under html.motion-ok: an observer exists, the page is not driven by a robot (audit tools and
  // screenshot services take the page without scrolling) and the person has not asked for less motion. Otherwise
  // everything is simply shown; what is already on screen is shown at once, without waiting for the observer.
  const motionOk = 'IntersectionObserver' in window && !navigator.webdriver
    && !(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  if (motionOk) document.documentElement.classList.add('motion-ok');
  S.motionOk = motionOk;
  // One reveal for the whole page: .reveal gets .in, .section-reveal gets .visible when it scrolls into view.
  // A MutationObserver picks up every block drawn later (data arrived, language switched, filters), so none of them
  // can stay at opacity 0; what is already on screen or above it (after a jump to /#why) is shown at once.
  const PENDING = '.reveal:not(.in), .section-reveal:not(.visible)';
  const showEl = (el) => {
    el.classList.add(el.classList.contains('section-reveal') ? 'visible' : 'in');
    if (el.classList.contains('reveal')) setTimeout(() => { el.style.transitionDelay = ''; }, 900);
  };
  const revealer = motionOk
    ? new IntersectionObserver((entries) => entries.forEach((e) => { if (e.isIntersecting) { showEl(e.target); revealer.unobserve(e.target); } }), { threshold: 0.05, rootMargin: '0px 0px -40px 0px' })
    : null;
  const track = (el) => {
    if (!revealer || el.getBoundingClientRect().top < window.innerHeight) showEl(el);
    else revealer.observe(el);
  };
  S.revealSections = (root) => {
    const r = root || document;
    const list = S.$$(PENDING, r);
    if (r.matches && r.matches(PENDING)) list.unshift(r);
    // After the first frame, so the fade still plays for what is on screen.
    if (list.length) requestAnimationFrame(() => list.forEach(track));
  };
  if ('MutationObserver' in window) {
    let queued = [], scheduled = false;
    new MutationObserver((records) => {
      records.forEach((r) => r.addedNodes.forEach((n) => { if (n.nodeType === 1) queued.push(n); }));
      if (scheduled || !queued.length) return;
      scheduled = true;
      requestAnimationFrame(() => { scheduled = false; const nodes = queued; queued = []; nodes.forEach((n) => { if (n.isConnected) S.revealSections(n); }); });
    }).observe(document.documentElement, { childList: true, subtree: true });
  }
  // A link to an anchor (/#why, /apartments#calc): everything up to the new position is shown right away.
  const revealToHere = () => setTimeout(() => S.$$(PENDING).forEach((el) => { if (el.getBoundingClientRect().top < window.innerHeight) showEl(el); }), 60);
  window.addEventListener('hashchange', revealToHere);
  window.addEventListener('load', () => { if (location.hash) revealToHere(); });
  window.addEventListener('beforeprint', () => S.$$('.section-reveal, .reveal').forEach((el) => el.classList.add('visible', 'in')));

  // Button ripple: a circle spreads from the point of the press (styles.css, .ripple-active). One listener for every
  // .btn, also those drawn later.
  document.addEventListener('pointerdown', (e) => {
    const b = e.target && e.target.closest ? e.target.closest('.btn') : null;
    if (!b || b.disabled) return;
    const r = b.getBoundingClientRect();
    b.style.setProperty('--rx', e.clientX - r.left + 'px');
    b.style.setProperty('--ry', e.clientY - r.top + 'px');
    b.classList.remove('ripple-active'); void b.offsetWidth; b.classList.add('ripple-active');
    clearTimeout(b._ripple); b._ripple = setTimeout(() => b.classList.remove('ripple-active'), 650);
  }, { passive: true });

  function render() {
    setTitle();
    if (cleanup) { try { cleanup(); } catch (e) { S.logError(e); } cleanup = null; }
    S.clear(main); drawHeader();
    window.scrollTo(0, 0);
    try { const c = view()(main); cleanup = typeof c === 'function' ? c : null; } catch (e) { S.logError(e); main.replaceChildren(S.errorCard(e)); }
    S.revealSections(main);
  }

  // Links of the SPA (#crm, #invite=...) still arrive at the site root, e.g. from invitation letters.
  function oldLink() {
    const r = (location.hash || '').replace(/^#\/?/, '').split(/[?/=]/)[0];
    return r !== 'home' && PAGES[r] ? PAGES[r] + (r === 'invite' ? location.hash : '') : null;
  }

  // An API error nobody caught (a section loading its data): 401 sends to the login page; a section that is still
  // only placeholders gets an error card in its place; otherwise a short message is enough.
  window.addEventListener('unhandledrejection', (ev) => {
    const e = ev.reason;
    if (!e || typeof e.status !== 'number') return;
    ev.preventDefault();
    if (e.status === 401) { if (!isPublic && page !== 'login') { S.api.clearAuth(); location.replace('/login'); } return; }
    const area = document.getElementById('ws-main') || main;
    const loading = S.$('.skel', area) && !S.$('.tbl, form, .card:not(.skel)', area);
    if (loading && (e.status === 0 || e.status === 404 || e.status >= 500)) area.replaceChildren(S.errorCard(e));
    else S.err(e);
  });

  async function boot() {
    if (page === 'home' && oldLink()) { location.replace(oldLink()); return; }
    await S.initLang();
    // The skip link is built before the language has loaded: its text is set again now and on every switch (A-09).
    const skipText = () => { if (skip) skip.textContent = t('a11y.skip'); };
    skipText();
    S.bus.on('lang', skipText);
    applyTheme();
    startProgress();
    // Login and invitation pages draw no top bar (drawHeader skips them): an empty <header> left a blank 68px strip.
    if (page === 'login' || page === 'accept-invite') app.replaceChildren(main);
    else app.replaceChildren(...[skip, header, main].filter(Boolean));
    // Audit 03.12, item 29: the cabinet and the CRM carry the developer's brand in the top bar; the platform is named small here.
    if (page === 'cabinet' || page === 'crm') app.appendChild(h('footer', { class: 'app-foot' }, h('small', null, t('foot.platform'))));
    // The real height of the top bar (taller with the "as owner" banner): sticky bars under it (CRM tabs) start there.
    if ('ResizeObserver' in window) new ResizeObserver(() => document.documentElement.style.setProperty('--hdr-h', header.offsetHeight + 'px')).observe(header);
    // The complex's name from the API (not awaited: the page draws with «Rich Tower» and is redrawn if the name differs).
    if (isPublic || page === 'cabinet' || page === 'login') S.api.publicBrand().then((b) => {
      if (!b || !b.name) return;
      const before = S.brandName(); S.brandInfo = b;
      // The pages listen (the blocks of the complex come with the brand), even when the name is the same.
      if (S.brandName() !== before) {
        drawHeader(); setTitle();
        // Texts already drawn with the name (the landing's title, the footer, the 3D title) are marked data-brand.
        S.$$('[data-brand]').forEach((el) => { el.textContent = S.brandName(); });
      }
      S.bus.emit('brand', b);
    }).catch(() => { /* no API: «Rich Tower» stays */ });
    await S.api.restore();
    if (guarded && !S.api.isAuthed) { location.replace('/login'); return; }
    // Invitation links of older letters (/login#invite=…) now open their own page.
    if (page === 'login' && /invite=/.test(location.hash)) { location.replace(PAGES.invite + location.hash); return; }
    if (page === 'login' && S.api.isAuthed) { location.replace(PAGES[S.homeFor(S.api.user)]); return; }
    render();
    // /#why from the footer of another page: the section exists only after render.
    if (location.hash.length > 1) { const el = document.getElementById(location.hash.slice(1)); if (el) setTimeout(() => el.scrollIntoView(), 50); }
    S.bus.on('lang', render);
    // «Выйти» сам уводит на главную: второй переход на /login оборвал бы первый.
    S.bus.on('auth', () => { if (S.leaving) return; if (guarded && !S.api.isAuthed) location.replace('/login'); else drawHeader(); });
  }
  if (document.readyState === 'loading') window.addEventListener('DOMContentLoaded', boot); else boot();
})();
