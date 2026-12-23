/* Public site, three pages: the landing (home), the catalog with the 3D tower, booking and calculator (apartments),
   and the contact page (contact). */
(function () {
  const S = (window.S = window.S || {});
  const { h, t } = { h: (...a) => S.h(...a), t: (...a) => S.t(...a) };
  S.views = S.views || {};

  const STATUS_VAR = { free: 'var(--good)', booked: 'var(--warn)', sold: 'var(--muted)', onrequest: 'var(--info)' };
  const STATUS_BG = { free: 'var(--good-soft)', booked: 'var(--warn-soft)', sold: 'var(--surface-3)', onrequest: 'var(--info-soft)' };
  // Public-site icons (24×24, stroke).
  const LAND_ICONS = {
    cube: '<path d="M12 2 3 7v10l9 5 9-5V7z"/><path d="m3 7 9 5 9-5M12 12v10"/>',
    crane: '<path d="M4 21h9"/><path d="M7 21V3l12 4H7"/><path d="M15 7v5"/><path d="M13.5 12h3v2.5h-3z"/><path d="M7 7 4 3h3"/><path d="M7 11h3M7 15h3"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    mountain: '<path d="m2 20 7-11 4 6 3-4 6 9z"/><path d="m7.5 11.5 1.5 1 1.5-1"/>',
    screen: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/><path d="m8 11 2.5-2.5L13 11l3-3"/>',
    card: '<rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="M2.5 10h19M6.5 15h4"/>',
    pin: '<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
    key: '<circle cx="8" cy="15" r="4.5"/><path d="m11.2 11.8 8.3-8.3M16.5 6.5l2.5 2.5M14 9l2 2"/>',
    phone: '<path d="M5 3.5h3l1.5 4.5-2 1.5a11 11 0 0 0 5 5l1.5-2 4.5 1.5v3A2 2 0 0 1 17 21 15 15 0 0 1 3 5.5a2 2 0 0 1 2-2z"/>',
    send: '<path d="m21.5 3-19 7.5 7 2.5 2.5 7z"/><path d="m9.5 13 5-5"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    chat: '<path d="M4 20l1.4-3.6A8 8 0 1 1 8.5 19z"/><path d="M9 10.5h6M9 13.5h4"/>',
    down: '<path d="m6 9 6 6 6-6"/>',
    bed: '<path d="M3 18V6M21 18v-5a3 3 0 0 0-3-3H10v8"/><path d="M3 14h18"/><circle cx="6.5" cy="10.5" r="1.8"/>',
    car: '<path d="M5 16V11l2-5h10l2 5v5"/><path d="M3 16h18v2H3z"/><circle cx="7.5" cy="13" r="1"/><circle cx="16.5" cy="13" r="1"/>',
    play: '<path d="M4 21V9l5-5 5 5v12"/><path d="M14 13h4a3 3 0 0 1 3 3v5"/><path d="M7.5 21v-4h3v4"/>',
    shield: '<path d="M12 3 5 6v5c0 4.5 3 8.3 7 10 4-1.7 7-5.5 7-10V6z"/><path d="m9 12 2 2 4-4"/>',
    leaf: '<path d="M5 19c0-8 5-13 15-14-1 10-6 15-14 15"/><path d="M5 19 13 11"/>',
    lock: '<rect x="4.5" y="10.5" width="15" height="10" rx="2"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/>',
    clipboard: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M9 10h6M9 14h6M9 18h3"/>',
    percent: '<circle cx="7" cy="7" r="2.5"/><circle cx="17" cy="17" r="2.5"/><path d="M19 5 5 19"/>',
    calendar: '<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    image: '<rect x="3" y="4.5" width="18" height="15" rx="2.5"/><circle cx="9" cy="10" r="1.8"/><path d="m21 16-5-5-8 8.5"/>',
    users: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20a6 6 0 0 1 12 0"/><path d="M16 4.6a3.2 3.2 0 0 1 0 6.3M18 20a6 6 0 0 0-3-5.2"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    camera: '<rect x="3" y="7" width="13" height="10" rx="2"/><path d="m16 11 5-3v8l-5-3"/>',
    lift: '<rect x="5" y="3" width="14" height="18" rx="1"/><path d="M12 3v18M8.5 9 7 7l-1.5 2M15.5 7 17 9l1.5-2"/>',
    shop: '<path d="M4 9h16l-1-4H5zM5 9v11h14V9"/><path d="M9.5 20v-5h5v5"/>',
    box: '<path d="M3.5 7.5 12 3l8.5 4.5v9L12 21l-8.5-4.5z"/><path d="M3.5 7.5 12 12l8.5-4.5M12 12v9"/>',
    access: '<circle cx="12" cy="4.5" r="1.8"/><path d="M12 7v7h5l2 5"/><path d="M8.5 11a5.5 5.5 0 1 0 6.8 7"/>',
    gym: '<path d="M6 8v8M3 10v4M18 8v8M21 10v4M6 12h12"/>',
    pool: '<path d="M3 17c2 0 2-1.5 4.5-1.5S10 17 12 17s2-1.5 4.5-1.5S19 17 21 17M3 21c2 0 2-1.5 4.5-1.5S10 21 12 21s2-1.5 4.5-1.5S19 21 21 21"/><path d="M8 13V6a2 2 0 0 1 4 0M16 13V6a2 2 0 0 0-4 0M8 9h8"/>',
    gate: '<path d="M3 21V8l9-5 9 5v13"/><path d="M7 21v-9h10v9M12 12v9"/>',
    ball: '<circle cx="12" cy="12" r="9"/><path d="M3.5 9.5c5 1 12 1 17 0M3.5 14.5c5-1 12-1 17 0M12 3c-3 5-3 13 0 18"/>',
  };
  // Gallery photos: views of Dushanbe from Wikimedia Commons, not the complex (a demo project; there are no photos of it).
  // Files: /img/gallery/<file>-400|800|1200.webp, cropped to 3:2. Author, licence and the file page — under every photo
  // and in img/gallery/CREDITS.md. Licences allowed: CC0, public domain, CC BY, CC BY-SA (no NC, no ND).
  const COMMONS = 'https://commons.wikimedia.org/wiki/File:';
  const SAADIEV = 'Шухрат Саъдиев';
  const GALLERY_PHOTOS = [
    // First — the most striking one: it also opens the landing's gallery.
    { id: 'plaza', file: 'dushanbe-plaza', author: SAADIEV, license: 'CC BY-SA 3.0', page: 'Dushanbe-Plaza.JPG' },
    { id: 'highrise', file: 'dushanbe-highrise', author: SAADIEV, license: 'CC BY-SA 4.0', page: 'Buildings_in_Dushanbe_03.jpg' },
    { id: 'towers', file: 'dushanbe-towers', author: SAADIEV, license: 'CC BY-SA 4.0', page: 'Buildings_in_the_city_of_Dushanbe_04.jpg' },
    { id: 'newstreet', file: 'dushanbe-newstreet', author: SAADIEV, license: 'CC BY-SA 4.0', page: 'Buildings_in_Dushanbe_25.jpg' },
    { id: 'tower', file: 'dushanbe-tower', author: SAADIEV, license: 'CC BY-SA 4.0', page: 'Buildings_in_Dushanbe_31.jpg' },
    { id: 'center', file: 'dushanbe-center', author: SAADIEV, license: 'CC BY-SA 4.0', page: 'Buildings_in_Dushanbe_22.jpg' },
    { id: 'newbuilds', file: 'dushanbe-newbuilds', author: SAADIEV, license: 'CC BY 4.0', page: 'Buildings_in_Dushanbe_06.jpg' },
    { id: 'street', file: 'dushanbe-street', author: SAADIEV, license: 'CC BY-SA 4.0', page: 'Buildings_in_Dushanbe_23.jpg' },
    { id: 'rudaki', file: 'dushanbe-rudaki', author: SAADIEV, license: 'CC BY 4.0', page: 'Проспект_Рудаки_в_г._Душанбе_06.jpg' },
    { id: 'embankment', file: 'dushanbe-embankment', author: SAADIEV, license: 'CC BY-SA 4.0', page: 'Набережная_реки_в_Душанбе.jpg' },
    { id: 'square', file: 'dushanbe-square', author: SAADIEV, license: 'CC BY 4.0', page: 'Park_in_Dushanbe_city_(20).jpg' },
    { id: 'park', file: 'dushanbe-park', author: 'Harry Breault', license: 'CC0', page: 'Park_in_Dushanbe,_Tajikistan.jpg' },
  ];
  function galleryImg(p, sizes, cls) {
    const src = (w) => '/img/gallery/' + p.file + '-' + w + '.webp';
    return h('img', { class: cls, src: src(800), srcset: [400, 800, 1200].map((w) => src(w) + ' ' + w + 'w').join(', '),
      sizes, width: 1200, height: 800, alt: t('galpg.p.' + p.id), loading: 'lazy', decoding: 'async' });
  }
  // «Фото: автор, лицензия» — a link to the file page on Commons (attribution required by CC BY / CC BY-SA).
  const galleryCredit = (p) => h('a', { class: 'photo-credit', href: COMMONS + encodeURIComponent(p.page), target: '_blank', rel: 'noopener' },
    t('galpg.photo') + ': ' + p.author + ', ' + (p.license || t('galpg.pd')));
  const FAQ = ['visit', 'down', 'delivery', 'booking', 'fees'];
  // Amenity key (BuildingAmenities on the server) → icon.
  const AMEN_ICON = { underground_parking: 'car', guest_parking: 'car', closed_yard: 'gate', playground: 'play', sports_ground: 'ball', security: 'shield',
    cctv: 'camera', concierge: 'users', elevators: 'lift', landscaping: 'leaf', commercial_floor: 'shop', storage_rooms: 'box', barrier_free: 'access', fitness: 'gym', pool: 'pool' };
  function landIcon(name) {
    const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('fill', 'none'); s.setAttribute('stroke', 'currentColor'); s.setAttribute('stroke-width', '1.8');
    s.setAttribute('stroke-linecap', 'round'); s.setAttribute('stroke-linejoin', 'round'); s.setAttribute('aria-hidden', 'true');
    s.innerHTML = LAND_ICONS[name];
    return s;
  }
  // No apartments to show (no building yet, an empty catalog, or the API did not answer): one honest card with the
  // phone and a way to leave a request, instead of invented numbers or two error messages.
  function soonCard(state, retry) {
    const c = contacts();
    return h('div', { class: 'soon-block card' },
      h('h3', null, t(state === 'error' ? 'home.soon.error' : 'home.soon.title')),
      h('p', { class: 'muted' }, t('home.soon.text')),
      h('div', { class: 'row' },
        c.phone ? h('a', { class: 'btn gold', href: 'tel:+' + phoneDigits(c.phone) }, landIcon('phone'), c.phone) : null,
        h('a', { class: 'btn ghost', href: '/contact' }, t('home.soon.lead')),
        state === 'error' && retry ? h('button', { class: 'btn ghost', type: 'button', onclick: retry }, t('common.retry')) : null));
  }

  // The 3D of the site is one: the tour (/tour.html). Its loader is a few KB; the tour itself (≈ 1 MB) comes with the frame.
  let tourLoading = null;
  function loadTour() {
    if (window.RT && RT.mount) return Promise.resolve();
    if (!tourLoading) tourLoading = new Promise((ok, fail) => { const el = document.createElement('script'); el.src = '/js/rich-tour-embed.js'; el.onload = ok; el.onerror = () => { tourLoading = null; fail(new Error('rich-tour-embed.js')); }; document.head.appendChild(el); });
    return tourLoading;
  }

  // No video card (or no driver): the processor draws every pixel, the scene would take the whole page with it. Asked once, only
  // when the stage is near the screen.
  let noGpu = null;
  function softwareGL() {
    if (noGpu != null) return noGpu;
    noGpu = false;
    try {
      const gl = document.createElement('canvas').getContext('webgl'), ext = gl && gl.getExtension('WEBGL_debug_renderer_info');
      if (gl) noGpu = /swiftshader|llvmpipe|softpipe|basic render/i.test(String(gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER)));
      const lose = gl && gl.getExtension('WEBGL_lose_context'); if (lose) lose.loseContext();
    } catch (e) { /* no WebGL: the tour shows its own card */ }
    return noGpu;
  }

  // The tour inside a page: a picture → the live scene (near the screen on a computer, on a tap on a phone) → the whole screen of
  // the same page. o: { poster, data, onSelect, onFail, onReady, onLink }. /tour.html stays only as a spare address.
  function tourStage(o) {
    const src = (w) => '/img/renders/' + o.poster + '-' + w + '.webp';
    const poster = h('img', { class: 'nr-3d-poster', src: src(800), srcset: src(800) + ' 800w, ' + src(1600) + ' 1600w', sizes: o.sizes || '100vw', alt: '', 'aria-hidden': 'true', decoding: 'async', loading: 'lazy' });
    const wait = h('div', { class: 'nr-3d-wait', role: 'status', hidden: true }, t('hero.loading3d'));
    const box = h('div', { class: 'nr-house', id: o.id }, poster, wait);
    const touch = !!(window.matchMedia && window.matchMedia('(max-width: 900px), (pointer: coarse)').matches);
    let house = null, started = null, alive = true, full = false, dead = false, hold = null, tap = null;
    const fail = (key) => { house = null; dead = true; if (full) leave(); box.replaceChildren(h('div', { class: 'empty nr-no3d' }, t(key))); if (o.onFail) o.onFail(); };
    function start() {
      if (started || dead) return started || Promise.resolve();
      if (tap) { tap.remove(); tap = null; }
      wait.hidden = false;
      return (started = loadTour().then(() => {
        if (!alive) return;
        house = RT.mount(box, {
          mode: 'embed', title: t('nr.cat.model'), data: o.data, onSelect: o.onSelect, onFail: () => fail('house.no3d'),
          onReady: () => { box.classList.add('is-ready'); setTimeout(() => { poster.remove(); wait.remove(); }, 500); },
          onClose: () => leave(),
          onLink: (href) => { leave(); if (o.onLink) o.onLink(href); else location.href = href; },
        });
        if (touch) holdTouch();
        if (full) { house.full(true); if (hold) hold(false); house.frame.focus(); }
        if (o.onReady) o.onReady(house);
      }).catch(() => { if (alive) fail('house.no3d'); }));
    }
    // On a touch screen the page scrolls over the model until «Взаимодействовать»; «Готово» gives the gestures back.
    function holdTouch() {
      const cover = h('button', { class: 'nr-3d-touch', type: 'button', onclick: () => hold(false, true) }, h('span', null, t('nr.cat.touch')));
      const done = h('button', { class: 'nr-3d-done', type: 'button', onclick: () => hold(true, true) }, t('nr.cat.touchDone'));
      hold = (on, focus) => { cover.hidden = !on; done.hidden = on; house.frame.tabIndex = on ? -1 : 0; if (focus) (on ? cover : done).focus({ preventScroll: true }); };
      cover.hidden = false; done.hidden = true; house.frame.tabIndex = -1;
      box.append(cover, done);
    }
    // Near the screen and when the browser is idle — on a computer; a button over the picture — on a phone (A-06) and on a computer
    // without a video card.
    function arm() {
      const byTap = () => { if (tap || started || dead) return; tap = h('button', { class: 'btn nr-btn nr-btn--primary nr-3d-load', type: 'button', onclick: start }, landIcon('cube'), t('nr.cat.load3d')); box.append(tap); };
      if (touch) { byTap(); return; }
      const go = () => { if (alive) { if (softwareGL()) byTap(); else start(); } };
      const idle = (fn) => ('requestIdleCallback' in window ? window.requestIdleCallback(fn, { timeout: 3000 }) : setTimeout(fn, 1200));
      if (!('IntersectionObserver' in window)) { idle(go); return; }
      const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); idle(go); } }, { rootMargin: '200px' });
      io.observe(box);
    }
    // The whole screen: the browser's own (Fullscreen API); where it is not given (iPhone, no click) — the box over the page.
    let left = null, out = null; // the browser is still leaving its full screen: the next one is asked after it, its event is not ours
    const pinned = (on) => { box.classList.toggle('is-pinned', on); document.documentElement.classList.toggle('rt-lock', on); };
    function expand(film) {
      if (dead) return;
      full = true; box.classList.add('is-full');
      const ask = () => (!full ? null : box.requestFullscreen ? box.requestFullscreen() : Promise.reject(new Error('no fullscreen')));
      Promise.resolve(out ? out.then(ask) : ask()).then(() => { if (!full) quit(); }, () => { if (full) pinned(true); });
      const ready = start();
      if (house) { house.full(true); if (hold) hold(false); }
      if (film) Promise.resolve(ready).then(() => { if (house && full) house.film(); });
    }
    function quit() {
      if (document.fullscreenElement !== box || out) return;
      // Chrome settles the promise before its «fullscreenchange», on a busy page by a second: the end is the event.
      out = new Promise((ok) => { left = () => { left = null; out = null; ok(); }; setTimeout(() => { if (left) left(); }, 3000); });
      document.exitFullscreen().catch(() => { if (left) left(); });
    }
    function leave() {
      if (!full) return;
      full = false; pinned(false); box.classList.remove('is-full');
      quit();
      if (house) house.full(false);
      if (hold) hold(true);
    }
    const onChange = () => { if (left) { if (!document.fullscreenElement) left(); return; } if (full && !document.fullscreenElement && !box.classList.contains('is-pinned')) leave(); };
    const onKey = (e) => { if (e.key === 'Escape' && full) leave(); };
    document.addEventListener('fullscreenchange', onChange); document.addEventListener('keydown', onKey);
    return {
      box, start, arm, expand, leave, none: (key) => fail(key),
      get house() { return house; },
      destroy() { alive = false; leave(); document.removeEventListener('fullscreenchange', onChange); document.removeEventListener('keydown', onKey); if (house) house.destroy(); },
    };
  }
  // День / Вечер / Ночь over a stage.
  function timeSwitch(now, set) {
    const seg = h('div', { class: 'nr-seg', role: 'group', 'aria-label': t('hero.time') }, ['day', 'dusk', 'night'].map((k) => h('button', { type: 'button', 'aria-pressed': String(now === k), 'data-k': k,
      onclick: () => { set(k); S.$$('button', seg).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.k === k))); } }, t('time.' + k))));
    return seg;
  }

  // Section headings are plain text: the old "first word in copper" on every title carried no meaning.
  // The name is kept so the pages that call it need no change.
  function accentFirst(text) { return String(text); }
  // "16 этажей", "21 этаж", "71 квартира": the i18n value holds the forms as "one|few|many" (S.plural).
  const plural = (n, key) => S.plural(n, key);
  const counted = (n, key) => S.fmt.n(n) + ' ' + plural(n, key);
  const PRICE_STEP = 10000;
  // Contacts from config.js (phone, Telegram, manager, hours); the address is not there — only from the API (S.brandAddressEl).
  const contacts = () => { const c = (window.SITORA_CONFIG || {}).CONTACT || {}; return Object.assign({}, c, { manager: c.manager === 'Некруз' ? t('contact.manager') : c.manager }); };
  const telegramUrl = (tg) => 'https://t.me/' + String(tg || '').replace('@', '');
  const phoneDigits = (p) => String(p || '').replace(/\D/g, '');

  // The organization's first building: leads without an apartment need it to know whose they are.
  async function siteBuilding() {
    if (S.siteBuildingId) return S.siteBuildingId;
    const cfg = window.SITORA_CONFIG || {};
    const bs = await S.api.buildings();
    const b = bs.find((x) => String(x.id) === String(cfg.DEFAULT_BUILDING_ID)) || bs[0];
    if (b) S.siteBuildingId = b.id;
    return S.siteBuildingId;
  }


  // Blocks with .reveal fade in as they scroll into view: the page-wide reveal (routing-va-navigatsiya.js) watches every
  // block, also those drawn later. Kept for the pages that still call it; onShow runs for each block once it is in.
  function revealIn(root, onShow) {
    if (S.revealSections && !onShow) { S.revealSections(root); return () => {}; }
    const els = S.$$('.reveal', root);
    const show = (el) => { el.classList.add('in'); if (onShow) onShow(el); setTimeout(() => { el.style.transitionDelay = ''; }, 900); };
    // Same rule as page.js (S.motionOk): no observer, a robot or less motion — everything at once.
    if (!('IntersectionObserver' in window) || S.motionOk === false) { els.forEach(show); return () => {}; }
    const io = new IntersectionObserver((entries) => entries.forEach((e) => { if (e.isIntersecting) { show(e.target); io.unobserve(e.target); } }), { threshold: 0.05, rootMargin: '0px 0px -40px 0px' });
    // What is already on screen comes in right away (after the first frame, so the transition still plays).
    requestAnimationFrame(() => els.forEach((el) => { if (el.classList.contains('in')) return; if (el.getBoundingClientRect().top < window.innerHeight) show(el); else io.observe(el); }));
    return () => io.disconnect();
  }

  function siteFooter() {
    const c = contacts();
    // h2: on pages without section headings (the gallery) an h3 right after the h1 broke the heading order (A-29).
    const col = (title, ...items) => h('div', { class: 'foot-col' }, h('h2', null, title), ...items);
    return h('footer', { class: 'footer lux-footer' }, h('div', { class: 'wrap' },
      h('div', { class: 'foot-grid' },
        h('div', { class: 'foot-brand' }, h('a', { class: 'row', href: '/', style: { gap: '12px' } }, S.towerLogo(), h('b', { 'data-brand': '' }, S.brandName())), h('p', null, t('foot.tagline')),
          h('div', { class: 'foot-social' },
            c.telegram ? h('a', { class: 'soc tg', href: telegramUrl(c.telegram), target: '_blank', rel: 'noopener', 'aria-label': 'Telegram', title: 'Telegram' }, landIcon('send')) : null,
            c.phone ? h('a', { class: 'soc wa', href: 'https://wa.me/' + phoneDigits(c.phone), target: '_blank', rel: 'noopener', 'aria-label': 'WhatsApp', title: 'WhatsApp' }, landIcon('chat')) : null,
            h('a', { class: 'btn ghost sm', href: '/login' }, t('foot.login'))),
          // Desktop only: a QR code of the site, to open it on a phone during a demo (frontend/tools/qr/make-qr.mjs).
          h('div', { class: 'foot-qr' }, h('img', { src: '/img/qr-binosoz.svg', alt: t('qr.alt'), width: 88, height: 88, loading: 'lazy' }), h('span', null, t('qr.open')))),
        col(t('foot.apts'), h('a', { href: '/apartments' }, t('foot.catalog')), h('a', { href: '/apartments#calc' }, t('foot.calc')), h('a', { href: '/apartments' }, t('foot.3d'))),
        col(t('foot.info'), h('a', { href: '/#why' }, t('foot.why')), h('a', { href: '/#steps' }, t('foot.steps')), h('a', { href: '/company' }, t('nav.company')), h('a', { href: '/login' }, t('foot.cabinet')), h('a', { href: '/verify' }, t('foot.verify'))),
        col(t('foot.contacts'), S.brandAddressEl((s) => s), S.map ? S.map.footerLink() : null, c.phone ? h('a', { href: 'tel:+' + phoneDigits(c.phone) }, c.phone) : null, c.telegram ? h('a', { href: telegramUrl(c.telegram), target: '_blank', rel: 'noopener' }, c.telegram) : null, h('a', { href: '/contact' }, t('foot.write')))),
      h('div', { class: 'foot-bottom' }, h('span', null, '© ' + new Date().getFullYear() + ' ' + S.brandName() + '. ' + t('footer.rights') + ' · ' + t('footer.platform')),
        h('a', { class: 'foot-privacy', href: '/privacy' }, t('privacy.link')),
        h('span', { class: 'foot-dev' }, t('foot.dev') + ' ', h('a', { href: '/register' }, t('foot.devLink')))),
      h('p', { class: 'foot-demo' }, t('foot.demo'), frontendVersion())));
  }

  // Which builds are served: the site (version.txt — the short commit SHA written by the Docker build and by the Vercel
  // build command; «dev» in the repository) and the API (/health/live of the API's own origin). On Vercel they are two
  // deploys and can differ for a while, so both are shown: «сайт v 1e394f0 · API v c29bfc1».
  function frontendVersion() {
    const el = h('span', { class: 'foot-ver' });
    const clean = (v) => { v = String(v || '').trim().toLowerCase(); return /^([0-9a-f]{7}|dev)$/.test(v) ? v : 'dev'; };
    const site = fetch('/version.txt', { cache: 'no-store' }).then((r) => (r.ok ? r.text() : '')).then(clean).catch(() => 'dev');
    let apiOrigin = '';
    try { apiOrigin = new URL(S.apiBase ? S.apiBase() : '/api/v1', location.href).origin; } catch (e) { /* no API address */ }
    const api = apiOrigin ? fetch(apiOrigin + '/health/live', { cache: 'no-store' }).then((r) => (r.ok ? r.json() : null)).then((j) => (j && j.version ? clean(j.version) : null)).catch(() => null) : Promise.resolve(null);
    Promise.all([site, api]).then(([sv, av]) => {
      el.textContent = ' · ' + t('foot.verSite') + ' v ' + sv + (av ? ' · API v ' + av : '');
      console.info('Binosoz: ' + t('foot.verSite') + ' ' + sv + (av ? ', API ' + av : ''));
    });
    return el;
  }

  // Page head of the inner pages: a way back to the landing and the title.
  const pageHead = (title, sub) => h('section', { class: 'lux-pagehead' }, h('div', { class: 'wrap' },
    h('a', { class: 'back-link', href: '/' }, '← ' + t('nav.home')), h('h1', null, accentFirst(title)), sub ? h('p', null, sub) : null));

  /* ---------- catalog (design docs/design/Apartments.dc.html): the 3D model in a frame with the floors on its right,
     the panel of the chosen floor and apartment, the calculator over the developer's terms, then the layouts, the eco
     passport and the whole list with filters. Every number comes from the API. ---------- */
  S.views.apartments = function (root) {
    const cfg = window.SITORA_CONFIG || {};
    const st = { building: null, blocks: null, floorsAll: [], blockSel: null, blockFilter: '', site: null, floors: [], apts: [], units: [], kind: '', rate: null, sel: null, floor: null, floorRooms: 'all', rooms: 'all', maxPrice: 0, priceCap: 0, sort: 'price', onlyFree: true, shown: 12, time: 'dusk', calcApt: null };
    // The catalogue's currency: the apartments' own (the blocks of Rich Tower — USD), TJS without data.
    const cur = () => (st.apts[0] && st.apts[0].currency) || 'TJS';
    let alive = true;
    const page = h('div', { class: 'page-in nr nr-cat' });
    root.appendChild(page);

    // 1. Page head: breadcrumbs, the title, live numbers, the ways to reach the manager.
    const cc = contacts();
    const topStats = h('dl', { class: 'nr-cat-stats' });
    page.appendChild(h('section', { class: 'nr-pagehead' }, h('div', { class: 'nr-wrap nr-pagehead-in' },
      h('div', null,
        h('nav', { class: 'nr-crumbs', 'aria-label': t('cat.crumbs') }, h('a', { href: '/' }, t('nav.home')), h('span', { 'aria-hidden': 'true' }, '/'), h('span', { 'aria-current': 'page' }, t('nav.apartments'))),
        (() => { const el = fromShell('catTitle') || h('h1', { class: 'nr-page-title' }); el.textContent = t('cat.title'); return el; })(), h('p', { class: 'nr-page-sub' }, t('nr.cat.sub')), topStats),
      (cc.phone || cc.telegram) ? h('div', { class: 'nr-pagehead-contact' },
        cc.phone ? h('a', { class: 'nr-phone', href: 'tel:+' + phoneDigits(cc.phone) }, landIcon('phone'), cc.phone) : null,
        cc.telegram ? h('a', { class: 'btn nr-btn nr-btn--primary', href: telegramUrl(cc.telegram), target: '_blank', rel: 'noopener' }, landIcon('send'), 'Telegram') : null) : null)));

    // 2. The model and the floor panel.
    const tour = tourStage({
      id: 'house3d', poster: 'tour-evening-tall', sizes: '(max-width: 900px) 100vw, 60vw',
      data: () => ({ blocks: st.blocks, units: st.units, rate: st.rate }),
      onSelect: modelSelect, onFail: () => { open3d.hidden = timeSeg.hidden = tools.hidden = true; },
      onReady: (x) => { x.setTime(st.time); showInTour(); },
      onLink: () => scrollTo('home'), // the apartment of the card is already chosen in the catalog
    });
    const houseBox = tour.box, house = () => tour.house;
    const loading = h('div', { class: 'nr-stage-loading' }, t('hero.loading'));
    const rail = h('div', { class: 'nr-rail', role: 'group', 'aria-label': t('hero.floors') });
    // «Весь ЖК / Блок A / B / C» — only for a complex of several blocks.
    const blockSeg = h('div', { class: 'nr-seg nr-blocks', role: 'group', 'aria-label': t('blk.switch'), hidden: true });
    const timeSeg = timeSwitch(st.time, (k) => { st.time = k; if (house()) house().setTime(k); });
    const tools = h('div', { class: 'nr-model-tools' },
      h('button', { class: 'nr-icon-btn', type: 'button', title: t('hero.zoomIn'), 'aria-label': t('hero.zoomIn'), onclick: () => house() && house().zoom(0.8) }, S.icon('zin')),
      h('button', { class: 'nr-icon-btn', type: 'button', title: t('hero.zoomOut'), 'aria-label': t('hero.zoomOut'), onclick: () => house() && house().zoom(1.25) }, S.icon('zout')),
      h('button', { class: 'nr-icon-btn', type: 'button', title: t('hero.reset'), 'aria-label': t('hero.reset'), onclick: () => house() && house().home() }, S.icon('rotate')));
    // «На весь экран»: the whole tour (the yard, the entrance, the lifts, the parking…) on the same page.
    const open3d = h('button', { class: 'btn nr-btn nr-btn--dark nr-open3d', type: 'button', onclick: () => tour.expand() }, landIcon('cube'), t('nr.cat.full'));
    const legend = h('div', { class: 'nr-legend' }, ['free', 'booked', 'sold', 'onrequest'].map((k) => h('span', null, h('i', { class: 'nr-dot ' + k }), t('status.' + k))));
    const panel = h('div', { class: 'nr-floorpanel', 'aria-live': 'polite' });
    const stage = h('section', { class: 'nr-sec nr-stage-sec', id: 'hero-top' }, h('div', { class: 'nr-wrap nr-stage-grid' },
      h('div', { class: 'nr-model' },
        h('div', { class: 'nr-model-head' }, h('span', { class: 'nr-model-title' }, t('nr.cat.model')), h('div', { class: 'nr-model-acts' }, blockSeg, timeSeg, open3d)),
        h('div', { class: 'nr-stage' }, houseBox, loading, rail, tools),
        legend, h('p', { class: 'nr-concept-note' }, t('viz.concept'))),
      panel));
    page.appendChild(stage);

    const calcSection = h('section', { class: 'nr-sec nr-dark', id: 'calc' });
    const plansSection = h('section', { class: 'nr-sec', id: 'plans' });
    const ecoSection = h('section', { class: 'nr-sec nr-sec--tight', id: 'eco', hidden: true });
    const aptSection = h('section', { class: 'nr-sec nr-band', id: 'apartments' });
    page.append(calcSection, plansSection, ecoSection, aptSection, siteFooter());

    // ---------- data ----------
    // No building, no apartments, or the API did not answer: one honest card instead of the model, the calculator and the
    // lists (with the phone and a request link). Nothing invented is shown.
    function showEmpty(state) {
      [stage, calcSection, plansSection, ecoSection].forEach((s) => { s.hidden = true; });
      topStats.replaceChildren();
      aptSection.replaceChildren(h('div', { class: 'nr-wrap' }, soonCard(state, () => {
        [stage, calcSection, plansSection].forEach((s) => { s.hidden = false; });
        aptSection.replaceChildren(); load();
      })));
    }
    let stopLive = null;
    function liveStatus(e) {
      const a = (st.units || []).find((x) => String(x.id) === String(e.apartmentId));
      // A paid (closed) apartment is shown as sold: in its place, grey, without a price (the API does not send it either).
      const status = e.closed ? 'sold' : e.status;
      if (!a || !alive || (a.status === status && !!a.closed === !!e.closed)) return;
      a.status = status; a.closed = !!e.closed;
      if (status === 'sold') { a.price = 0; a.pricePerSqm = 0; } else if (e.price > 0) a.price = e.price;
      if (house()) house().refresh();
      renderPanel(); renderRail(); renderApartments(); renderTopStats();
    }
    async function load() {
      try {
        const bs = await S.api.buildings();
        if (!alive) return;
        if (!bs.length) { showEmpty('empty'); return; }
        // A complex of blocks (buildings with a letter): all of them, in their order; otherwise one building as before.
        const blocks = bs.filter((b) => b.blockCode && b.footprint).sort((a, b) => a.sortOrder - b.sortOrder);
        const chosen = blocks.length ? blocks : [bs.find((b) => String(b.id) === String(cfg.DEFAULT_BUILDING_ID)) || bs[0]];
        const loaded = await Promise.all(chosen.map(async (b) => {
          const full = Object.assign({}, b, await S.api.building(b.id).catch(() => b));
          const floors = (await S.api.floors(b.id)).map((f) => Object.assign(f, { block: b.blockCode || null }));
          const units = (await S.api.allApartments(floors)).map((a) => Object.assign(a, { block: b.blockCode || null, blockName: b.blockCode ? full.name : null }));
          return { b: full, floors, units };
        }));
        const [rate, brand, real] = await Promise.all([S.api.rate().catch(() => null), blocks.length ? S.api.publicBrand().catch(() => null) : null, S.api.publicLayouts().catch(() => [])]);
        if (S.plans && S.plans.setReal) S.plans.setReal((real || []).map((x) => ({ code: x.code, layout: x.layout })));
        S.setExplications(real);
        if (!alive) return;
        st.blocks = loaded.map((x) => x.b);
        st.building = st.blocks[0];
        S.siteBuildingId = st.building.id;
        st.floorsAll = loaded.flatMap((x) => x.floors);
        st.blockSel = st.blocks[0].blockCode || null;
        st.floors = st.floorsAll.filter((f) => f.block === st.blockSel);
        st.site = brand && brand.sitePlan ? brand.sitePlan : null;
        const apts = loaded.flatMap((x) => x.units);
        if (!apts.length) { showEmpty('empty'); return; }
        // st.apts — homes (apartments, penthouses): the model, the stats, the layouts, the calculator; st.units — everything,
        // with the shops of floors 1–2 and the parking spaces of −1/−2 (the floor panel and the list's «Коммерция»/«Паркинг»).
        st.units = apts; st.apts = apts.filter(S.isHome); st.rate = rate && rate.rate ? rate : null;
        if (!st.apts.length && !apts.length) { showEmpty('empty'); return; }
        // Live statuses: a booking or a sale anywhere repaints the model, the floor, the list and the counters at once.
        stopLive = S.live ? S.live.watch(st.blocks.map((b) => b.id), liveStatus) : null;
        await loadFinishes();
        st.classInfo = await S.api.apartmentClasses().catch(() => []);
        // The slider's ends are multiples of its step: max rounded up, min down — the right end keeps the dearest apartments.
        st.maxPrice = Math.ceil(Math.max(...apts.map((a) => a.price), 0) / PRICE_STEP) * PRICE_STEP;
        st.priceCap = st.maxPrice;
      } catch (e) {
        if (alive) showEmpty('error');
        return;
      }
      if (!alive) return;
      loading.remove();
      // The floor with free apartments, the highest first (the best views); without free ones — the top floor.
      const residential = st.floors.filter((f) => !f.commercial && !f.parking).map((f) => f.number).sort((a, b) => b - a);
      const inBlock = (a) => !st.blockSel || a.block === st.blockSel;
      st.floor = residential.find((n) => st.apts.some((a) => inBlock(a) && a.floor === n && a.status === 'free')) || residential[0] || null;
      st.sel = firstFree(st.floor);
      // A selection in the tour is a hint. Resolve it against the current inventory.
      const requested = new URLSearchParams(location.search);
      const building = st.blocks.find(b => String(b.id) === requested.get('building'));
      const selected = building && st.units.find(a => a.block === (building.blockCode || null)
        && String(a.number) === requested.get('unit') && String(a.floor) === requested.get('floor'));
      if (selected) {
        st.blockSel = selected.block;
        st.wholeComplex = false;
        st.floors = st.floorsAll.filter(f => f.block === selected.block);
        st.floor = selected.floor;
        st.sel = selected;
      }
      const askedRooms = new URLSearchParams(location.search).get('rooms');
      if (askedRooms && roomOptions(st.apts).some(([v]) => v !== 'all' && v === askedRooms)) st.rooms = askedRooms;
      renderAll();
      // ?remont=1 (from the cabinet) opens the configurator on the asked apartment; ?remontShare=<token> — a read-only variant
      if (selected && requested.get('remont') === '1') {
        const vid = requested.get('variant');
        if (vid && S.api.isCustomer && S.api.isCustomer()) S.api.myRenovationVariants().then((all) => openRenovation(selected, (all || []).find((v) => String(v.id) === vid) || null), () => openRenovation(selected));
        else openRenovation(selected);
      }
      if (requested.get('remontShare')) openShared(requested.get('remontShare'));
      initHouse();
      if (st.rooms !== 'all') setTimeout(() => scrollTo('apartments'), 100);
      // /apartments#calc from the landing: the calculator exists only now, after the data.
      if (location.hash === '#calc') setTimeout(() => scrollTo('calc'), 100);
    }
    const firstFree = (n) => (st.units || st.apts).filter((a) => a.floor === n && (!st.blockSel || a.block === st.blockSel)).sort((a, b) => a.number - b.number).find((a) => a.status === 'free') || null;

    // The tour is the model of Rich Tower (blocks A, B, C with their outlines): another house must not be shown as it.
    const hasTour = () => !!st.blocks && st.blocks.some((b) => /^[ABC]$/.test(b.blockCode || '') && b.footprint);
    function initHouse() {
      if (!hasTour()) { tour.none('house.noModel'); return; }
      // /apartments#3d: the tour at once on the whole window (the browser gives its own full screen only on a click).
      if (location.hash === '#3d') { stage.scrollIntoView(); tour.expand(); return; }
      tour.arm();
    }
    // What is chosen in the catalog → the tour: an apartment, a floor (parking levels are under the ground: the block), a block.
    function showInTour() {
      const x = house();
      if (!x) return;
      if (st.wholeComplex) { x.home(); return; }
      if (!st.blockSel) return;
      x.select({ block: st.blockSel, floor: st.floor > 0 ? st.floor : null, unit: st.sel && st.sel.floor > 0 ? st.sel.number : null });
    }
    // A click in the tour → the catalog: the apartment by its id; without one — the floor.
    function modelSelect(p) {
      const apt = p.id && st.units.find((x) => x.id === p.id);
      if (apt) pickApt(apt, true); else selectFloor(p.floor, true, p.block);
    }

    // ---------- render ----------
    // Each block on its own: an error in one (logged) must not leave the calculator, layouts and list empty.
    function renderAll() {
      [renderBlocks, renderTopStats, renderRail, renderPanel, renderCalc, renderPlans, renderEco, renderApartments].forEach((fn) => {
        try { fn(); } catch (e) { console.error('Каталог: блок ' + fn.name + ' не отрисован', e); if (S.logError) S.logError(e); }
      });
    }
    function renderTopStats() {
      const free = st.apts.filter((a) => a.status === 'free');
      const prices = (free.length ? free : st.apts).map((a) => a.price).filter((p) => p > 0);
      const stat = (v, l) => h('div', null, h('dt', null, l), h('dd', null, v));
      topStats.replaceChildren(stat(S.fmt.n(free.length), t('wow.cat.free')),
        prices.length ? stat(S.fmt.money(Math.min(...prices), cur()), t('wow.cat.from')) : null,
        stat(S.fmt.n(Math.max(...(st.blocks || [st.building]).map((b) => b.floorsCount || 0)) || st.floors.length), t('wow.cat.floors')),
        st.blocks && st.blocks.length > 1 ? stat(S.fmt.n(st.blocks.length), t('blk.blocksN')) : null);
    }
    function renderEco() {
      const card = S.eco ? S.eco.block(st.building.eco) : null;
      ecoSection.hidden = !card;
      ecoSection.replaceChildren(card ? h('div', { class: 'nr-wrap' }, card) : '');
    }

    // Floors on the right of the model, the top floor first; the number of free apartments under each.
    function renderRail() {
      const free = (n) => st.units.filter((a) => a.floor === n && (!st.blockSel || a.block === st.blockSel) && a.status === 'free').length;
      rail.replaceChildren(...st.floors.slice().sort((a, b) => b.number - a.number).map((f) => {
        const c = free(f.number);
        return h('button', { type: 'button', class: 'nr-rail-btn' + (c ? '' : ' zero'), 'aria-pressed': String(st.floor === f.number),
          'aria-label': (f.commercial ? t('floor.commercialN', { n: f.number }) : S.floorName(f)) + ', ' + t('floor.free', { n: c }), onclick: () => selectFloor(f.number) },
        h('span', null, f.number === 0 ? t('nr.cat.comShort') : f.parking ? S.floorNo(f.number) : f.commercial ? f.number + t('nr.cat.comShort') : f.number));
      }));
      const on = S.$('[aria-pressed="true"]', rail);
      if (on && on.scrollIntoView && rail.scrollHeight > rail.clientHeight) on.scrollIntoView({ block: 'nearest' });
    }
    function blockName(code) { const b = (st.blocks || []).find((x) => x.blockCode === code); return b ? b.name : t('blk.block', { c: code }); }
    // The chosen block: its floors on the rail; the camera flies to it (null — the whole complex).
    function selectBlock(code, fly) {
      if (!st.blocks || st.blocks.length < 2) return;
      st.blockSel = code || st.blocks[0].blockCode;
      st.floors = st.floorsAll.filter((f) => f.block === st.blockSel);
      if (!st.floors.some((f) => f.number === st.floor)) st.floor = (st.floors.filter((f) => !f.commercial && !f.parking).map((f) => f.number).sort((a, b) => b - a)[0]) || null;
      st.sel = st.floor != null ? firstFree(st.floor) : null;
      if (fly !== false) showInTour();
      renderBlocks(); renderRail(); renderPanel(); syncCalc();
    }
    function renderBlocks() {
      if (!st.blocks || st.blocks.length < 2) { blockSeg.hidden = true; return; }
      blockSeg.hidden = false;
      blockSeg.replaceChildren(...[[null, t('blk.all')]].concat(st.blocks.map((b) => [b.blockCode, b.name])).map(([c, l]) =>
        h('button', { type: 'button', 'data-block': c || 'all', 'aria-pressed': String(c ? st.blockSel === c && !st.wholeComplex : !!st.wholeComplex), onclick: () => { st.wholeComplex = !c; if (c) selectBlock(c); else { renderBlocks(); showInTour(); } } }, l)));
    }
    function selectFloor(n, fromModel, block) {
      if (block && block !== st.blockSel) { st.blockSel = block; st.floors = st.floorsAll.filter((f) => f.block === block); st.wholeComplex = false; renderBlocks(); }
      st.floor = n; st.floorRooms = 'all';
      st.sel = firstFree(n);
      st.wholeComplex = false;
      if (!fromModel) showInTour();
      renderRail(); renderPanel(); syncCalc();
    }
    function pickApt(a, fromModel) {
      if (a.block && a.block !== st.blockSel) { st.blockSel = a.block; st.floors = st.floorsAll.filter((f) => f.block === a.block); st.wholeComplex = false; renderBlocks(); }
      st.sel = a; st.floor = a.floor;
      st.wholeComplex = false; renderBlocks();
      if (!fromModel) showInTour();
      renderRail(); renderPanel(); syncCalc();
    }

    // The developer's terms for «от … в месяц»: the minimum down payment over the longest term.
    const terms = () => siteTerms(st.building);
    function cheapestMonthly(price) {
      const x = terms(); if (!x || !x.months) return null;
      const down = Math.round(price * (x.down || 0) / 100);
      return { monthly: Math.round((price - down) / x.months), down: x.down || 0, months: x.months };
    }

    /* ---------- the renovation configurator (XONAI_MAN PR 4) ----------
       Loaded only by the button (with the 3D apartment module); a signed-in buyer of this apartment can save, share, send. */
    let renoLoading = null;
    function loadRenovation() {
      if (S.renovation) return Promise.resolve();
      if (renoLoading) return renoLoading;
      const add = (src) => new Promise((ok, no) => { const el = document.createElement('script'); el.src = src; el.onload = ok; el.onerror = no; document.head.append(el); });
      renoLoading = (S.House3D && S.House3D.interior ? Promise.resolve() : add('/js/modeli-3d-kvartira-script.js')).then(() => add('/js/remont-konfigurator-script.js'))
        .catch((e) => { renoLoading = null; throw e; });
      return renoLoading;
    }
    async function openRenovation(a, variant) {
      try { await loadRenovation(); } catch (e) { S.toast(t('rr.loadFail'), 'bad'); return; }
      const gen = ownLayout(a);
      const lay = gen && S.plans.layout ? S.plans.layout(a.rooms, a.area, null, gen) : null;
      S.renovation.open({ apartment: a, buildingId: bidOf(a), layout: lay, canSave: !!(S.api.isCustomer && S.api.isCustomer()), variant: variant || null });
    }
    async function openShared(token) {
      try {
        const v = await S.api.sharedRenovation(token);
        await loadRenovation();
        S.modal({ title: t('rr.sharedTitle', { unit: v.unit }), wide: true, body: h('div', { class: 'stack' },
          h('ul', { class: 'rr-shared' }, v.estimate.lines.map((l) => h('li', null, S.renovation.roomName(l.room) + ' · ' + t('rr.cat.' + l.category) + ': ' + l.material + ' — ' + (l.sum == null ? t('rr.onRequest') : S.fmt.money(l.sum, l.currency))))),
          h('p', { class: 'rr-total' }, t('rr.total') + ' ', v.estimate.totals.map((x) => S.fmt.money(x.sum, x.currency)).join(' + ') || t('rr.onRequest')),
          h('p', { class: 'rr-note' }, t('rr.preliminary')), h('p', { class: 'rr-note' }, t('rr.colorsNote'))) });
      } catch (e) { S.toast(e.message, 'bad'); }
    }

    /* ---------- finish levels (XONAI_MAN PR 3) ----------
       The developer's levels of the apartment's building (names, contents, prices — from the API; none — no switcher). The buyer
       picks one: the price is the apartment's + the finish (per m² × the area, or a fixed sum); a finish in another currency
       is shown on its own, not added. The pick is kept per building; the 3D apartment shows the level's look (S.finishVisual). */
    st.finishes = {}; st.finishPick = {};
    // the building of an apartment: its own field, or its floor's (an older API answers floor by floor without it)
    const bidOf = (a) => a.buildingId || ((st.floorsAll || []).find((f) => String(f.id) === String(a.floorId)) || {}).buildingId || (st.building && st.building.id);
    const levelsOf = (a) => (a && st.finishes[bidOf(a)]) || [];
    const levelOf = (a) => { const all = levelsOf(a); return all.find((l) => l.id === st.finishPick[bidOf(a)]) || all[0] || null; };
    const finishCost = (l, a) => (!l ? 0 : l.pricing === 'PerM2' ? Math.round(a.area * l.price) : l.price);
    function withFinish(a) {
      const l = S.isHome(a) && a.status === 'free' ? levelOf(a) : null;
      const cost = finishCost(l, a), same = !l || l.currency === a.currency;
      return { level: l, cost, same, total: a.price + (same ? cost : 0) };
    }
    async function loadFinishes() {
      await Promise.all((st.blocks || []).map(async (b) => {
        try { st.finishes[b.id] = (await S.api.finishLevels(b.id)) || []; } catch (e) { st.finishes[b.id] = []; }
      }));
    }
    function finishPicker(a) {
      const all = levelsOf(a); if (!all.length || !S.isHome(a) || a.status !== 'free') return null;
      const cur = levelOf(a);
      S.finishVisual = cur ? String(cur.visual || '').toLowerCase() : null;
      const name = 'finish-' + a.id;
      const opts = all.map((l) => h('label', { class: 'nr-finish-opt' + (cur && cur.id === l.id ? ' on' : '') },
        h('input', { type: 'radio', name, value: l.id, checked: !!(cur && cur.id === l.id), onchange: () => { st.finishPick[bidOf(a)] = l.id; renderPanel(); if (!st.calcApt || st.calcApt === a) renderCalc(); } }),
        h('span', { class: 'nr-finish-name' }, l.name),
        h('span', { class: 'nr-finish-price' }, finishCost(l, a) ? '+ ' + S.fmt.money(finishCost(l, a), l.currency) : t('fin.included'))));
      const img = cur && cur.imageUrl
        ? h('img', { class: 'nr-finish-img', src: S.fileSrc ? S.fileSrc(cur.imageUrl) : cur.imageUrl, alt: t('fin.imageAlt', { name: cur.name }), width: 320, height: 200, loading: 'lazy' })
        : h('p', { class: 'nr-finish-noimg' }, t('fin.noImage'));
      return h('fieldset', { class: 'nr-finish' }, h('legend', { class: 'nr-detail-label' }, t('fin.title')),
        h('div', { class: 'nr-finish-opts' }, opts),
        cur ? h('div', { class: 'nr-finish-info' },
          cur.includes && cur.includes.length ? h('ul', { class: 'nr-finish-list' }, cur.includes.map((x) => h('li', null, x))) : null,
          cur.readyMonths != null ? h('p', { class: 'nr-finish-note' }, t('fin.ready', { n: cur.readyMonths })) : null,
          img, h('p', { class: 'nr-finish-note' }, t('fin.example'))) : null);
    }

    function renderPanel() {
      const f = st.floor, fl = st.floors.find((x) => x.number === f);
      if (f === null || !fl) { panel.replaceChildren(h('p', { class: 'nr-panel-hint' }, t('nr.cat.pickHint'))); return; }
      // The old commercial floor 0 without premises in the catalogue: a request to the manager.
      if (fl.commercial && !st.units.some((a) => a.floor === f)) {
        panel.replaceChildren(h('div', { class: 'nr-panel-head' }, h('div', null, h('div', { class: 'nr-kicker' }, t('nr.cat.selFloor')), h('h2', { class: 'nr-panel-floor' }, t('floor.commercial')))),
          h('p', { class: 'nr-lead' }, t('floor.commercialText')),
          h('button', { class: 'btn nr-btn nr-btn--primary', type: 'button', onclick: () => leadModal(t('lead.commercial')) }, t('lead.send')));
        return;
      }
      const onFloor = st.units.filter((a) => a.floor === f && (!st.blockSel || a.block === st.blockSel)).sort((a, b) => a.number - b.number);
      const free = onFloor.filter((a) => a.status === 'free').length;
      const match = (a) => S.roomsKind.match(a, st.floorRooms);
      const units = onFloor.filter(match);
      const homes = onFloor.every(S.isHome);
      const blk = (st.blocks || []).find((b) => b.blockCode === st.blockSel);
      let floorPlan = null;
      if (blk && blk.footprint && f > 0 && onFloor.length) {
        const cv = h('canvas', { class: 'nr-block-floor', width: 360, height: 220, role: 'img', 'aria-label': t('plans.blockFloor', { b: blk.name, n: f }) });
        floorPlan = h('div', { class: 'nr-block-floor-box' }, cv, h('p', { class: 'nr-plan-note' }, t('plans.blockFloorNote')));
        const byslot = onFloor.slice().sort((x, y) => (x.planSlot || 0) - (y.planSlot || 0));
        requestAnimationFrame(() => {
          const hit = drawBlockFloor(cv, blk, f, byslot, st.sel && st.sel.id);
          if (hit) cv.addEventListener('click', (e) => { const r = cv.getBoundingClientRect(); const a = hit((e.clientX - r.left) * (360 / r.width), (e.clientY - r.top) * (220 / r.height)); if (a) pickApt(a); });
        });
      }
      const pills = !homes ? null : h('div', { class: 'nr-pills', role: 'group', 'aria-label': t('filter.rooms') }, roomOptions(onFloor).map(([v, l]) =>
        h('button', { type: 'button', class: 'nr-pill', 'aria-pressed': String(st.floorRooms === v), onclick: () => { st.floorRooms = v; renderPanel(); } }, l)));
      const list = h('div', { class: 'nr-units' }, units.map((a) => h('button', { type: 'button', class: 'nr-unit st-' + a.status, 'aria-pressed': String(!!st.sel && st.sel.id === a.id), onclick: () => pickApt(a) },
        h('span', { class: 'nr-unit-top' }, h('b', null, S.unitName(a)), h('span', { class: 'nr-unit-st' }, h('i', { class: 'nr-dot ' + a.status }), t('status.' + a.status))),
        h('span', { class: 'nr-unit-type' }, S.unitType(a)),
        h('span', { class: 'nr-unit-meta' }, S.fmt.area(a.area)),
        h('span', { class: 'nr-unit-price' }, S.fmt.money(a.price, cur())))));
      panel.replaceChildren(
        h('div', { class: 'nr-panel-head' },
          h('div', null, h('div', { class: 'nr-kicker' }, (st.blockSel ? blockName(st.blockSel) + ' · ' : '') + (fl.parking ? t('floor.parking') : fl.commercial ? t('floor.commercial') : t('nr.cat.selFloor'))), h('h2', { class: 'nr-panel-floor' }, S.floorName(fl))),
          h('div', { class: 'nr-panel-free' }, t('nr.cat.freeOf', { n: S.fmt.n(free), m: S.fmt.n(onFloor.length) }),
            st.building.elevators ? h('small', { class: 'nr-panel-lifts' }, t('nr.cat.lifts', { n: st.building.elevators })) : null)),
        floorPlan, pills, units.length ? list : h('p', { class: 'nr-panel-hint' }, t('nr.cat.noUnits')),
        st.sel && st.sel.floor === f ? detail(st.sel) : h('p', { class: 'nr-panel-hint' }, t('nr.cat.pickHint')));
    }
    // The chosen apartment: its plan, the facts, the price, «от … в месяц» by the developer's terms, booking.
    function detail(a) {
      const plan = S.isHome(a) ? h('canvas', { class: 'nr-detail-plan', width: 300, height: 200, role: 'img', 'aria-label': S.roomsKind.label(a.rooms) }) : null;
      const lay = plan ? drawFloorPlan(plan, S.roomsKind.group(a.rooms), a.area, a.layoutCode, { areas: true, gen: ownLayout(a) }) : null;
      const planNote = lay ? h('p', { class: 'nr-plan-note' }, (lay.exact ? '' : t('plans.inexact') + ' · ') + (lay.real ? t('plans.real') : t('viz.concept'))) : null;
      const wf = withFinish(a);
      const eq = S.priceEq(wf.total, a.currency, st.rate);
      const m = cheapestMonthly(wf.total);
      const badge = S.eco && S.eco.badge(st.building.eco);
      // The drawings of the apartment (chertezhi-script.js): «План / Чертёж / 3D» when it has them, the live 2D plan otherwise.
      const live = plan ? h('div', null, plan, planNote) : null;
      const pic = plan ? (S.sheets ? S.sheets.view(a, { old: live, on3d: () => { pickApt(a); scrollTo('home'); } }) : live) : null;
      return h('div', { class: 'nr-detail' + (plan ? '' : ' nr-detail--unit') }, plan ? h('div', { class: 'nr-detail-pic' }, pic) : null,
        h('div', { class: 'nr-detail-body' },
          h('div', { class: 'nr-detail-kicker' }, S.unitName(a) + ' · ' + S.floorName({ number: a.floor, parking: a.floor < 0 })),
          a.code ? h('div', { class: 'nr-detail-code' }, t('unit.code'), ' ', h('b', { translate: 'no' }, a.code)) : null,
          h('h3', { class: 'nr-detail-type' }, S.unitType(a), a.kind === 'penthouse' ? h('span', { class: 'chip warn nr-badge-ph' }, t('kind.penthouseOne')) : null,
            a.cls ? h('span', { class: 'nr-class-badge cls-' + a.cls.toLowerCase() }, t('cls.' + a.cls.toLowerCase())) : null),
          h('dl', { class: 'nr-detail-facts' }, h('div', null, h('dt', null, t('nr.cat.area')), h('dd', null, S.fmt.area(a.area))), a.kind === 'parking' || a.status === 'sold' ? null : h('div', null, h('dt', null, t('nr.cat.sqm')), h('dd', null, S.fmt.money(sqmPrice(a), cur()))),
            a.terraceArea ? h('div', null, h('dt', null, t('unit.terrace')), h('dd', null, S.fmt.area(a.terraceArea))) : null,
            a.kind === 'penthouse' ? h('div', null, h('dt', null, t('unit.ceiling')), h('dd', null, t('unit.ceilingEst', { h: String(S.PENTHOUSE_CEILING).replace('.', ',') }))) : null),
          a.terraceArea ? h('p', { class: 'nr-detail-note' }, t('unit.terraceNote')) : null,
          S.isHome(a) && a.layoutCode ? S.explicationView(S.explications[a.layoutCode], a.area) : null,
          finishPicker(a),
          a.status === 'sold' ? null : h('div', { class: 'nr-detail-label' }, t(wf.level && wf.cost ? 'fin.totalLabel' : 'nr.cat.price')),
          a.status === 'sold' ? null : h('div', { class: 'nr-detail-price' }, S.fmt.money(wf.total, cur())),
          wf.level && wf.cost ? h('div', { class: 'nr-detail-note' }, wf.same
            ? t('fin.split', { apt: S.fmt.money(a.price, cur()), fin: S.fmt.money(wf.cost, a.currency) })
            : t('fin.otherCurrency', { fin: S.fmt.money(wf.cost, wf.level.currency) })) : null,
          eq && a.status !== 'sold' ? h('div', { class: 'nr-detail-note' }, eq + ' · ' + t('price.estimate')) : null,
          m && a.status === 'free' ? h('div', { class: 'nr-detail-month' }, t('nr.cat.perMonth', { s: S.fmt.money(m.monthly, cur()) }), h('small', null, t('nr.cat.perMonthNote', { d: S.fmt.n(m.down), t: termText(m.months) }))) : null,
          badge ? h('a', { href: '#eco', class: 'eco-badge-link', onclick: (e) => { e.preventDefault(); scrollTo('eco'); } }, badge) : null,
          a.status === 'free'
            ? h('button', { class: 'btn nr-btn nr-btn--primary block', type: 'button', onclick: () => bookModal(a) }, t('book.cta'))
            : h('p', { class: 'nr-detail-off' }, t(a.status === 'sold' ? 'book.soldNote' : a.status === 'booked' ? 'book.bookedNote' : 'book.unavailable')),
          // «Подобрать ремонт» — with the «под ключ» level picked (XONAI_MAN PR 4)
          wf.level && String(wf.level.visual).toLowerCase() === 'turnkey' && S.isHome(a) ? h('button', { class: 'btn ghost block rr-open', type: 'button', onclick: () => openRenovation(a) }, t('rr.open')) : null,
          h('div', { class: 'nr-detail-links' },
            a.status === 'sold' ? null : h('button', { class: 'nr-link', type: 'button', onclick: () => { st.calcApt = a; renderCalc(); scrollTo('calc'); } }, t('calc.open'), arrow()),
            h('button', { class: 'nr-link', type: 'button', onclick: () => leadModal(t('lead.aboutApt', { n: a.number }), a.id) }, t('lead.ask'), arrow()))));
    }

    // ---------- booking ----------
    function bookModal(a) {
      const name = S.input('name', { placeholder: t('f.namePh'), required: true, autocomplete: 'name' });
      const phone = S.input('phone', { placeholder: '+992 9XX XX XX XX', type: 'tel', value: '+992', autocomplete: 'tel' });
      const form = h('form', { class: 'stack', novalidate: true }, S.field(t('f.name'), name), S.field(t('f.phone'), phone, t('f.phoneHint')), h('p', { class: 'hint' }, t('book.note')), S.privacyNote());
      const btn = h('button', { class: 'btn gold', type: 'submit' }, t('book.confirm'));
      form.id = 'bookform'; btn.setAttribute('form', 'bookform');
      const md = S.modal({ title: t('book.title', { n: a.number }), body: [h('div', { class: 'card flat', style: { marginBottom: '14px' } }, h('div', { class: 'row between' }, h('b', null, t('apt.title', { n: a.number })), S.fmt.money(a.price, cur())), h('div', { class: 'muted' }, t('floor.n', { n: a.floor }) + ' · ' + S.fmt.rooms(a.rooms) + ' · ' + S.fmt.area(a.area))), form], actions: [h('button', { class: 'btn ghost', type: 'button', onclick: () => md.close() }, t('common.cancel')), btn] });
      form.addEventListener('submit', async (e) => {
        e.preventDefault(); S.showErrors(form, null);
        if (!namePhoneOk(form, name, phone)) return;
        await S.busy(btn, async () => {
          try {
            const fin = withFinish(a).level;
            const r = await S.api.book(a.id, { name: name.value.trim(), phone: phone.value.replace(/[\s()-]/g, ''), comment: fin ? t('fin.bookComment', { name: fin.name }) : null });
            md.close(); a.status = 'booked'; if (house()) house().refresh(); renderPanel(); renderRail(); renderApartments(); renderTopStats();
            S.modal({ title: t('book.doneTitle'), body: h('div', { class: 'stack' }, h('p', null, t('book.doneText', { n: a.number })), r && r.expiresAt ? h('div', { class: 'next' }, h('span', null, t('book.until')), h('b', null, S.fmt.dt(r.expiresAt))) : null, h('p', { class: 'muted' }, t('book.doneNote'))), actions: [h('button', { class: 'btn', onclick: (ev) => ev.target.closest('.overlay').querySelector('.x').click() }, t('common.ok'))] });
          } catch (er) { S.showErrors(form, er); if (er.status === 409) { refreshApts(); } }
        });
      });
    }
    async function refreshApts() { try { const byB = {}; (st.blocks || []).forEach((b) => { byB[b.blockCode] = b.name; }); st.units = (await S.api.allApartments(st.floorsAll.length ? st.floorsAll : st.floors)).map((a) => { const f = (st.floorsAll || []).find((x) => x.id === a.floorId); return Object.assign(a, { block: f ? f.block : null, blockName: f && f.block ? byB[f.block] : null }); }); st.apts = st.units.filter(S.isHome); if (house()) house().refresh(); renderPanel(); renderRail(); renderApartments(); renderTopStats(); } catch (e) { /* ignore */ } }

    function leadModal(preset, aptId) {
      const name = S.input('name', { placeholder: t('f.namePh'), autocomplete: 'name' });
      const phone = S.input('phone', { type: 'tel', value: '+992', autocomplete: 'tel' });
      const cm = h('textarea', { class: 'inp', name: 'comment', id: 'lead-comment', maxlength: 400 }); cm.value = preset || '';
      const form = h('form', { class: 'stack', id: 'leadform', novalidate: true }, S.field(t('f.name'), name), S.field(t('f.phone'), phone, t('f.phoneHint')), S.field(t('f.comment'), cm), S.privacyNote());
      const btn = h('button', { class: 'btn', type: 'submit', form: 'leadform' }, t('lead.send'));
      const md = S.modal({ title: t('lead.title'), body: form, actions: [h('button', { class: 'btn ghost', type: 'button', onclick: () => md.close() }, t('common.cancel')), btn] });
      form.addEventListener('submit', async (e) => {
        e.preventDefault(); S.showErrors(form, null);
        if (!namePhoneOk(form, name, phone)) return;
        await S.busy(btn, async () => { try { await S.api.createLead({ name: name.value.trim(), phone: phone.value.replace(/[\s()-]/g, ''), comment: cm.value.trim(), apartmentId: aptId }); md.close(); S.toast(t('lead.ok'), 'ok'); } catch (er) { S.showErrors(form, er); } });
      });
    }

    // ---------- calculator (dark): the chosen apartment, the developer's terms ----------
    function syncCalc() { if (!st.calcApt) renderCalc(); }
    function renderCalc() {
      const x = terms();
      const a = st.calcApt || st.sel;
      const free = st.apts.filter((z) => z.status === 'free');
      // the chosen apartment with the chosen finish (XONAI_MAN PR 3)
      const price = a ? withFinish(a).total : free.length ? Math.round(free.reduce((s, z) => s + z.price, 0) / free.length / 10000) * 10000 : 0;
      if (!price) { calcSection.hidden = true; return; }
      calcSection.hidden = false;
      const minDown = Math.max(0, Math.ceil(x && x.down != null ? x.down : 0));
      const maxYears = x && x.months ? Math.max(1, Math.floor(x.months / 12)) : 10;
      const cs = { down: Math.min(90, Math.max(minDown, 20)), years: Math.min(maxYears, 5) };
      const out = { down: h('b'), years: h('b'), monthly: h('span', { class: 'nr-calc-sum' }), note: h('p', { class: 'nr-calc-note' }) };
      const range = (id, label, min, max, step, key) => {
        const inp = h('input', { id, type: 'range', min, max, step, value: cs[key] });
        inp.addEventListener('input', () => { cs[key] = Number(inp.value); draw(); });
        return h('div', { class: 'nr-range' }, h('div', { class: 'nr-range-top' }, h('label', { for: id }, label), out[key]), inp);
      };
      let monthlyNow = 0;
      function draw() {
        const down = Math.round(price * cs.down / 100), months = cs.years * 12;
        monthlyNow = Math.round((price - down) / months);
        out.down.textContent = cs.down + '% · ' + S.fmt.money(down, cur());
        out.years.textContent = counted(cs.years, 'nr.yearsN');
        out.monthly.textContent = S.fmt.money(monthlyNow, cur());
        out.note.textContent = (a ? t('nr.cat.calcFor', { n: a.number, p: S.fmt.money(price, cur()) }) + ' · ' : '') + (x && x.zero ? t('nr.cat.zero') : t('nr.calc.totalAsk'));
      }
      const utilHost = h('div', { class: 'util-host' });
      const send = h('button', { class: 'btn nr-btn nr-btn--primary', type: 'button', onclick: () => leadModal(t('lead.calc', { p: S.fmt.n(price), d: cs.down, m: cs.years * 12, mo: S.fmt.n(monthlyNow) }), a && a.id) }, t('calc.send'));
      calcSection.replaceChildren(h('div', { class: 'nr-wrap nr-split nr-split--top' },
        h('div', null, kicker(t('nr.plan.kicker')), h('h2', { class: 'nr-h2' }, t('nr.cat.calcTitle')), h('p', { class: 'nr-lead' }, t(x && x.zero ? 'nr.cat.calcSubZero' : 'nr.cat.calcSub')), utilHost),
        h('div', { class: 'nr-calc nr-calc--dark' },
          range('c-down', t('plan.down'), minDown, 90, 5, 'down'),
          range('c-years', t('plan.term'), 1, maxYears, 1, 'years'),
          h('div', { class: 'nr-calc-out' }, h('span', { class: 'nr-calc-label' }, t('nr.calc.monthly')), out.monthly, out.note), send)));
      draw();
      // Energy costs of the chosen apartment (S.eco.utility): only with the building's estimated use and the developer's tariff.
      if (a && S.eco) S.api.utility(a.id).then((r) => { if (alive && r && utilHost.isConnected) utilHost.replaceChildren(S.eco.utility(r, a)); }).catch(() => {});
    }

    // ---------- layouts: one card per type, the button filters the list ----------
    function renderPlans() {
      const cards = PLAN_TYPES.map((type) => {
        const list = st.apts.filter((a) => S.roomsKind.group(a.rooms) === type);
        if (!list.length) return null;
        const prices = (list.some((a) => a.status === 'free') ? list.filter((a) => a.status === 'free') : list).map((a) => a.price).filter((p) => p > 0);
        const lo = Math.floor(Math.min(...list.map((a) => a.area))), hi = Math.ceil(Math.max(...list.map((a) => a.area)));
        const typeLabel = S.roomsKind.groupLabel(type, list);
        const canvas = h('canvas', { class: 'nr-layout-plan', width: 320, height: 210, role: 'img', 'aria-label': typeLabel });
        drawFloorPlan(canvas, type);
        return h('button', { class: 'nr-layout', type: 'button', onclick: () => { st.rooms = String(type); st.shown = 12; renderApartments(); scrollTo('apartments'); } },
          h('div', { class: 'nr-layout-pic' }, canvas),
          h('div', { class: 'nr-layout-body' },
            h('div', { class: 'nr-layout-top' }, h('span', { class: 'nr-layout-type' }, typeLabel), h('span', { class: 'nr-layout-area' }, (lo === hi ? S.fmt.n(lo) : S.fmt.n(lo) + '–' + S.fmt.n(hi)) + ' ' + t('u.m2'))),
            h('div', { class: 'nr-layout-bottom' }, prices.length ? h('span', { class: 'nr-layout-price' }, t('home.chip.from', { p: S.fmt.money(Math.min(...prices), cur()) })) : h('span'),
              h('span', { class: 'nr-layout-more' }, t('nr.look'), arrow()))));
      }).filter(Boolean);
      plansSection.hidden = !cards.length;
      plansSection.replaceChildren(h('div', { class: 'nr-wrap' },
        h('div', { class: 'nr-head-row' }, h('div', null, kicker(t('nr.layouts.kicker')), h('h2', { class: 'nr-h2' }, t('plans.title'))), h('p', { class: 'nr-head-note' }, t('nr.cat.plansSub'))),
        h('div', { class: 'nr-layouts', style: { '--n': String(Math.max(1, cards.length)) } }, cards)));
    }

    // ---------- the whole list with filters ----------
    // Room buttons: «Все» and only the types that exist (no «Студия» in a building without studios).
    function roomOptions(list) {
      // One pill per type that has apartments: studio, 1, 2, 3, 4+ (S.roomsKind).
      return [['all', t('filter.all')]].concat(S.roomsKind.types.filter((g) => list.some((a) => S.roomsKind.group(a.rooms) === g)).map((g) => [String(g), S.roomsKind.pill(g)]));
    }
    function filtered() {
      let l = (st.kind === 'commercial' ? st.units.filter((a) => a.kind === 'commercial') : st.kind === 'parking' ? st.units.filter((a) => a.kind === 'parking')
        : st.kind === 'penthouse' ? st.apts.filter((a) => a.kind === 'penthouse') : st.apts).slice();
      // Sold and paid (closed) apartments are never in the list, the search or the selection — only in their place on the
      // model and the floor plan (the API's list has none of them either).
      l = l.filter((a) => a.status !== 'sold' && !a.closed);
      if (st.onlyFree) l = l.filter((a) => a.status === 'free');
      if (st.blockFilter) l = l.filter((a) => a.block === st.blockFilter);
      // the class (KLASS_REMONT_RAQAM PR Б): the apartment's own or the building's, as the API gives it
      if (st.aptClass) l = l.filter((a) => a.cls === st.aptClass);
      if (st.rooms !== 'all' && (!st.kind || st.kind === 'penthouse')) l = l.filter((a) => S.roomsKind.match(a, st.rooms));
      if (st.priceCap && (!st.kind || st.kind === 'penthouse')) l = l.filter((a) => a.price <= st.priceCap);
      const cls = st.building && st.building.eco && st.building.eco.energyClass;
      if (cls && st.minClass && st.minClass !== 'any' && S.eco.rank(cls) > S.eco.rank(st.minClass)) l = [];
      const s = { price: (a, b) => a.price - b.price, priceDesc: (a, b) => b.price - a.price, area: (a, b) => b.area - a.area, floor: (a, b) => b.floor - a.floor }[st.sort];
      return l.sort(s);
    }
    function renderApartments() {
      const rooms = roomOptions(st.apts);
      const minP = Math.floor(Math.min(...st.apts.map((a) => a.price)) / PRICE_STEP) * PRICE_STEP;
      const price = h('input', { type: 'range', id: 'f-price', min: minP, max: st.maxPrice, step: PRICE_STEP, value: st.priceCap, oninput: (e) => { st.priceCap = +e.target.value; priceVal.textContent = S.fmt.money(st.priceCap, cur()); st.shown = 12; drawList(); } });
      const priceVal = h('b', null, S.fmt.money(st.priceCap, cur()));
      const sort = S.select('sort', [['price', t('sort.price')], ['priceDesc', t('sort.priceDesc')], ['area', t('sort.area')], ['floor', t('sort.floor')]], st.sort); sort.addEventListener('change', () => { st.sort = sort.value; drawList(); });
      const grid = h('div', { class: 'nr-unit-grid', id: 'apt-grid' });
      const more = h('div', { class: 'nr-more' });
      const count = h('p', { class: 'nr-head-note' });
      function drawList() {
        const l = filtered(); count.textContent = t('list.found', { n: l.length });
        grid.replaceChildren(...(l.length ? l.slice(0, st.shown).map(renderCard) : [h('div', { style: { gridColumn: '1/-1' } }, S.empty(t('list.none'), 'building'))]));
        more.replaceChildren(l.length > st.shown ? h('button', { class: 'btn nr-btn nr-btn--dark', type: 'button', onclick: () => { st.shown += 12; drawList(); } }, t('list.more', { n: l.length - st.shown })) : '');
      }
      aptSection.replaceChildren(h('div', { class: 'nr-wrap' },
        h('div', { class: 'nr-head-row' }, h('div', null, kicker(t('nr.cat.allKicker')), h('h2', { class: 'nr-h2' }, t('apts.title'))), count),
        kindPills(), blockPills(),
        h('div', { class: 'nr-filters', hidden: !!st.kind && st.kind !== 'penthouse' },
          h('div', { class: 'nr-filter' }, h('span', { class: 'nr-filter-label', id: 'f-rooms' }, t('filter.rooms')), h('div', { class: 'nr-pills', role: 'group', 'aria-labelledby': 'f-rooms' }, rooms.map(([v, l]) => h('button', { type: 'button', class: 'nr-pill', 'aria-pressed': String(st.rooms === v), onclick: (e) => { st.rooms = v; st.shown = 12; S.$$('.nr-pill', e.currentTarget.parentNode).forEach((p) => p.setAttribute('aria-pressed', String(p === e.currentTarget))); drawList(); } }, l)))),
          h('div', { class: 'nr-filter nr-range' }, h('div', { class: 'nr-range-top' }, h('label', { for: 'f-price' }, t('filter.priceTo')), priceVal), price),
          h('div', { class: 'nr-filter' }, S.field(t('filter.sort'), sort)),
          ecoFilter(),
          classFilter(drawList), finishFilter(drawList),
          h('label', { class: 'check nr-filter nr-check' }, h('input', { type: 'checkbox', checked: st.onlyFree, onchange: (e) => { st.onlyFree = e.target.checked; st.shown = 12; drawList(); } }), t('filter.onlyFree'))),
        classCompare(),
        grid, more));
      drawList();
    }
    // The list by block: «Все блоки / A / B / C» for a complex.
    function blockPills() {
      if (!st.blocks || st.blocks.length < 2) return null;
      return h('div', { class: 'nr-pills nr-block-pills', role: 'group', 'aria-label': t('blk.filter') }, [['', t('blk.allBlocks')]].concat(st.blocks.map((b) => [b.blockCode, b.name])).map(([v, l]) =>
        h('button', { type: 'button', class: 'nr-pill', 'aria-pressed': String((st.blockFilter || '') === v), 'data-block': v || 'all', onclick: () => { st.blockFilter = v; st.shown = 12; renderApartments(); } }, l)));
    }
    // Kinds of premises in the list: shown only when the API has shops or parking spaces.
    function kindPills() {
      const has = (k) => st.units.some((a) => a.kind === k);
      if (!has('commercial') && !has('parking') && !has('penthouse')) return null;
      const opts = [['', t('kind.homes')]].concat(has('penthouse') ? [['penthouse', t('kind.penthouse')]] : []).concat(has('commercial') ? [['commercial', t('kind.commercial')]] : []).concat(has('parking') ? [['parking', t('kind.parking')]] : []);
      return h('div', { class: 'nr-pills nr-kinds', role: 'group', 'aria-label': t('kind.label') }, opts.map(([v, l]) =>
        h('button', { type: 'button', class: 'nr-pill', 'aria-pressed': String((st.kind || '') === v), 'data-kind': v || 'homes', onclick: () => { st.kind = v; st.shown = 12; renderApartments(); } }, l)));
    }
    /* ---------- classes and finish in the list (KLASS_REMONT_RAQAM PR Б) ----------
       «Класс» — only the classes the apartments have (none — no filter); «Отделка» — the levels of the developer: the list's
       prices are shown with it; «Сравнить классы» — the developer's own descriptions side by side (none — no button). */
    const CLASSES = ['Economy', 'Comfort', 'Business', 'Vip'];
    function classFilter(draw) {
      const have = CLASSES.filter((c) => st.apts.some((a) => a.cls === c));
      if (!have.length) return null;
      const s = S.select('aptClass', [['', t('filter.all')]].concat(have.map((c) => [c, t('cls.' + c.toLowerCase())])), st.aptClass || '');
      s.addEventListener('change', () => { st.aptClass = s.value || null; st.shown = 12; draw(); });
      return h('div', { class: 'nr-filter' }, S.field(t('cls.filter'), s));
    }
    function finishFilter(draw) {
      const b = st.blocks && st.blocks.find((x) => !st.blockFilter || x.blockCode === st.blockFilter);
      const all = b ? st.finishes[b.id] || [] : [];
      if (!all.length) return null;
      const s = S.select('finishFilter', all.map((l) => [l.id, l.name]), st.finishPick[b.id] || all[0].id);
      s.addEventListener('change', () => { (st.blocks || []).forEach((x) => { if ((st.finishes[x.id] || []).some((l) => l.id === s.value)) st.finishPick[x.id] = s.value; }); draw(); renderPanel(); renderCalc(); });
      return h('div', { class: 'nr-filter' }, S.field(t('fin.title'), s));
    }
    function classCompare() {
      const info = (st.classInfo || []).filter((x) => x.description);
      if (!info.length) return null;
      const open = () => S.modal({ title: t('cls.compareTitle'), wide: true, body: h('div', { class: 'nr-class-compare', style: { '--n': String(info.length) } },
        info.map((x) => h('section', { class: 'nr-class-col' }, h('h3', null, h('span', { class: 'nr-class-badge cls-' + String(x.class).toLowerCase() }, t('cls.' + String(x.class).toLowerCase()))),
          h('p', null, x.description))), h('p', { class: 'hint' }, t('cls.compareNote'))) });
      return h('div', { class: 'nr-class-compare-row' }, h('button', { class: 'nr-link', type: 'button', onclick: open }, t('cls.compare'), arrow()));
    }
    function ecoFilter() {
      const cls = st.building && st.building.eco && st.building.eco.energyClass;
      if (!cls || !S.eco) return null;
      const s = S.select('minClass', [['any', t('filter.all')]].concat(S.eco.classes.map(([k, l]) => [k, l])), st.minClass || 'any');
      s.addEventListener('change', () => { st.minClass = s.value; st.shown = 12; renderApartments(); });
      return h('div', { class: 'nr-filter' }, S.field(t('eco.filter'), s));
    }
    // The apartment's own plan: generated inside its outline on its floor (the floor's homes by slot give the outlines), the
    // same one the 3D model builds inside; null — no block geometry (a house without blocks): the typical plan is drawn.
    function ownLayout(a) {
      if (!S.plans || !S.plans.forUnit || !a || a.planSlot == null || !a.block || !S.isHome(a)) return null;
      const b = (st.blocks || []).find((x) => x.blockCode === a.block);
      if (!b || !b.footprint) return null;
      const areas = [];
      st.units.forEach((u) => { if (u.block === a.block && u.floor === a.floor && S.isHome(u) && u.planSlot != null) areas[u.planSlot] = u.area; });
      for (let q = 0; q < areas.length; q++) if (!(areas[q] > 0)) return null;
      return S.plans.forUnit({ footprint: b.footprint, setbacks: b.setbacks, floors: b.floorsCount }, a.floor, areas, a.planSlot, a.rooms, { terrace: a.kind === 'penthouse' });
    }
    S.site.ownLayout = ownLayout;
    // A card of the list: the apartment's own plan, status and floor, number, type, area, price; it opens it on the model.
    function renderCard(a) {
      const plan = h('canvas', { class: 'nr-unit-plan', width: 320, height: 180, 'aria-hidden': 'true' });
      if (S.isHome(a)) drawFloorPlan(plan, S.roomsKind.group(a.rooms), a.area, a.layoutCode, { gen: ownLayout(a) });
      return h('button', { class: 'nr-unit-card', type: 'button', onclick: () => { pickApt(a); scrollTo('home'); } },
        h('span', { class: 'nr-unit-card-pic' }, plan),
        h('span', { class: 'nr-unit-card-body' },
          h('span', { class: 'nr-unit-top' }, h('b', null, S.unitName(a)), h('span', { class: 'nr-unit-st' }, h('i', { class: 'nr-dot ' + a.status }), t('status.' + a.status))),
          h('span', { class: 'nr-unit-type' }, S.unitType(a), a.kind === 'penthouse' ? h('span', { class: 'chip warn nr-badge-ph' }, t('kind.penthouseOne')) : null),
          h('span', { class: 'nr-unit-meta' }, (a.blockName ? a.blockName + ' · ' : '') + S.floorName({ number: a.floor, parking: a.floor < 0 }) + ' · ' + S.fmt.area(a.area) + (a.kind === 'parking' || a.status === 'sold' ? '' : ' · ' + S.fmt.money(sqmPrice(a), a.currency) + ' / ' + t('u.m2'))),
          a.cls ? h('span', { class: 'nr-class-badge cls-' + a.cls.toLowerCase() }, t('cls.' + a.cls.toLowerCase())) : null,
          h('span', { class: 'nr-unit-price' }, a.status === 'sold' ? t('status.sold') : S.fmt.money(withFinish(a).total, cur()))));
    }

    function scrollTo(id) { const el = document.getElementById(id === 'home' ? 'hero-top' : id); if (el) el.scrollIntoView({ behavior: S.motionOk === false ? 'auto' : 'smooth', block: 'start' }); }
    S.scrollTo = scrollTo;

    load();
    return () => { alive = false; if (stopLive) stopLive(); tour.destroy(); };
  };

  /* ---------- landing (design docs/design/Main.dc.html) ----------
     Everything that is a fact about the house comes from the API: name, floors, apartments, free ones, prices, year,
     description, amenities, eco passport, installment terms. Without the data a block is not shown; without a building —
     one honest card «Продажи скоро откроются». The pictures are renders of the site's 3D model, signed as such. */
  // A render of the 3D model (frontend/tools/renders): WebP 800/1600/2400 — «О проекте», the gallery, the catalog.
  function renderImg(name, sizes, alt, eager) {
    const src = (w) => '/img/renders/' + name + '-' + w + '.webp';
    const tall = /tall/.test(name);
    return h('img', { src: src(1600), srcset: [800, 1600, 2400].map((w) => src(w) + ' ' + w + 'w').join(', '), sizes,
      width: 2400, height: tall ? 3000 : 1350, alt, loading: eager ? 'eager' : 'lazy', decoding: 'async', fetchpriority: eager ? 'high' : null });
  }
  // The hero: a frame of the 3D tour by day (the scene switcher of rich.js shows the same view in the evening and at night).
  function heroPicture() { return renderImg('tour-hero-day', '100vw', t('nr.render.alt'), true); }
  // Installment terms of the developer (GET /buildings → installment); null when the developer has set none.
  function siteTerms(b) {
    const x = b && b.installment;
    if (!x || (x.downPaymentMinPct == null && x.maxMonths == null && !x.noOverpayment)) return null;
    return { down: x.downPaymentMinPct == null ? null : Number(x.downPaymentMinPct), months: x.maxMonths == null ? null : Number(x.maxMonths), zero: !!x.noOverpayment };
  }
  // «до 10 лет» / «до 18 месяцев»: whole years when the months divide by 12.
  function termText(months) {
    return months % 12 === 0 ? counted(months / 12, 'plan.years') : counted(months, 'nr.months');
  }
  // Elements of the static first paint (index.html, apartments.html), taken while they are still in the page.
  const SHELL = {
    heroImg: document.querySelector('[data-shell] ~ #view .nr-hero-media picture, #app .nr-hero-media picture, [data-shell] ~ #view .nr-hero-media img, #app .nr-hero-media img'),
    catTitle: document.querySelector('#app .nr-cat .nr-page-title'),
    heroTitle: document.querySelector('#app .nr-hero-title'),
    heroSub: document.querySelector('#app .nr-hero-sub'),
  };
  const fromShell = (key) => { const el = SHELL[key]; SHELL[key] = null; return el; };
  const kicker = (text) => h('div', { class: 'nr-kicker' }, h('span', { class: 'nr-kicker-line', 'aria-hidden': 'true' }), text);
  const arrow = () => { const s = landIcon('arrow'); s.classList.add('nr-arrow'); return s; };

  S.views.home = function (root) {
    const c = contacts();
    // state: 'loading' → 'ready' (a building with apartments) | 'empty' (no building or no apartments yet) | 'error'.
    const d = { state: 'loading', b: null, apts: [], types: [] };
    // Prices in the apartments' own currency (the blocks of Rich Tower — USD).
    const lcur = () => (d.apts[0] && d.apts[0].currency) || 'TJS';
    let alive = true;
    const page = h('div', { class: 'page-in nr nr-home' });
    root.appendChild(page);

    // 1. Hero: the render of the 3D model on the whole width, the name, two actions and a band of live numbers.
    const heroKicker = h('div', { class: 'nr-kicker nr-kicker--light' });
    const heroTitle = fromShell('heroTitle') || h('h1', { class: 'nr-hero-title' });
    heroTitle.setAttribute('data-brand', '');
    const heroSub = fromShell('heroSub') || h('p', { class: 'nr-hero-sub' });
    heroSub.textContent = t('nr.hero.sub');
    // «Rich Tower — 3 блока» from the API (the brand's published blocks); hidden for one building.
    const heroBlocks = h('p', { class: 'nr-hero-blocks', hidden: true });
    const drawBlocksLine = () => { const l = S.blocksLine(); heroBlocks.hidden = !l; heroBlocks.textContent = l || ''; };
    drawBlocksLine(); if (S.bus) S.bus.on('brand', drawBlocksLine);
    const heroStats = h('dl', { class: 'nr-hero-stats', hidden: true });
    const hero = h('section', { class: 'nr-hero nr-dark', id: 'top' },
      h('figure', { class: 'nr-hero-media' }, fromShell('heroImg') || heroPicture(),
        h('figcaption', { class: 'nr-render-note' }, t('nr.render'))),
      h('div', { class: 'nr-hero-shade', 'aria-hidden': 'true' }),
      h('div', { class: 'nr-wrap nr-hero-in' },
        h('div', { class: 'nr-hero-text' }, heroKicker, heroTitle, heroSub, heroBlocks,
          h('div', { class: 'nr-actions' },
            h('a', { class: 'btn nr-btn nr-btn--primary', href: '/apartments' }, t('wow.hero.pick'), arrow()),
            h('a', { class: 'btn nr-btn nr-btn--light', href: '#tour3d', onclick: (e) => { e.preventDefault(); tourSec.scrollIntoView({ behavior: S.motionOk === false ? 'auto' : 'smooth', block: 'start' }); tour.start(); } }, t('wow.hero.3d'))),
          // the links into the 3D tour are part of the hero (not added later by rich.js): nothing shifts after the first paint
          h('div', { class: 'rich-tour-links' }, h('a', { href: '#tour3d', onclick: (e) => { e.preventDefault(); tour.expand(); } }, t('rich.scene.enter3d')), h('a', { href: '#tour3d', onclick: (e) => { e.preventDefault(); tour.expand(true); } }, t('rich.scene.film')))),
        heroStats));

    // 1a. The live 3D tour on the whole width of the page, «На весь экран» — on the same page.
    const tour = tourStage({ id: 'tour3d-box', poster: 'tour-hero-evening', onFail: () => { tourBar.hidden = true; }, onLink: (href) => { location.href = href; } });
    const tourBar = h('div', { class: 'nr-tour-bar' }, timeSwitch('dusk', (k) => { Promise.resolve(tour.start()).then(() => tour.house && tour.house.setTime(k)); }),
      h('div', { class: 'nr-tour-acts' }, h('a', { class: 'btn nr-btn nr-btn--primary', href: '/apartments' }, t('wow.hero.pick'), arrow()),
        h('button', { class: 'btn nr-btn nr-btn--dark', type: 'button', onclick: () => tour.expand() }, landIcon('cube'), t('nr.cat.full'))));
    const tourSec = h('section', { class: 'nr-sec nr-sec--tight nr-tour-sec', id: 'tour3d', 'aria-label': t('nr.cat.model') },
      h('div', { class: 'nr-tour-stage' }, tour.box), tourBar, h('p', { class: 'nr-concept-note' }, t('viz.concept')));

    // 2. About the house: the description, amenities and the eco passport from the API; the render on the right.
    const aboutText = h('p', { class: 'nr-lead' });
    const amenList = h('ul', { class: 'nr-amen' });
    const ecoHost = h('div', { class: 'nr-eco' });
    const about = h('section', { class: 'nr-sec', id: 'about' }, h('div', { class: 'nr-wrap nr-split' },
      h('div', { class: 'reveal' }, kicker(t('about.kicker')), h('h2', { class: 'nr-h2' }, t('nr.about.title')), aboutText, amenList, ecoHost),
      h('figure', { class: 'nr-figure reveal' }, renderImg('tour-yard-wide', '(max-width: 900px) 100vw, 600px', t('nr.render.alt') + ' — ' + t('nr.render.yard')),
        h('figcaption', { class: 'nr-figure-cap' }, t('nr.render') + ' · ' + t('nr.render.yard')))));

    // 3. Dark band: what the platform really gives the buyer (no claims about the developer that the data does not hold).
    const whyGrid = h('div', { class: 'nr-why-grid' });
    const why = h('section', { class: 'nr-sec nr-dark nr-why', id: 'why' }, h('div', { class: 'nr-wrap' },
      kicker(t('nr.why.kicker')), h('h2', { class: 'nr-h2' }, t('why.sub')), whyGrid));

    // 4. Layouts: one card per apartment type of the house (areas and prices from the apartments).
    const layoutGrid = h('div', { class: 'nr-layouts' });
    const layouts = h('section', { class: 'nr-sec', id: 'layouts', hidden: true }, h('div', { class: 'nr-wrap' },
      h('div', { class: 'nr-head-row' }, h('div', null, kicker(t('nr.layouts.kicker')), h('h2', { class: 'nr-h2' }, t('layouts.title'))),
        h('p', { class: 'nr-head-note' }, t('layouts.sub'))),
      layoutGrid));

    // 5. What the complex looks like: frames of the 3D tour (tools/renders), each signed «Визуализация 3D-модели, концепт».
    const shot = (name, key, cls) => h('figure', { class: 'nr-shot ' + (cls || '') },
      renderImg('tour-' + name, cls ? '(max-width: 900px) 100vw, 760px' : '(max-width: 900px) 100vw, 520px', t('nr.render.alt') + ' — ' + t(key)),
      h('figcaption', null, t('nr.render') + ' · ' + t(key)));
    const visuals = h('section', { class: 'nr-sec nr-sec--tight', id: 'visuals' }, h('div', { class: 'nr-wrap' },
      h('div', { class: 'nr-head-row' }, h('div', null, kicker(t('nr.vis.kicker')), h('h2', { class: 'nr-h2' }, t('nr.vis.title'))),
        h('a', { class: 'nr-link', href: '/gallery' }, t('nr.vis.all'), arrow())),
      h('div', { class: 'nr-shots' }, shot('evening-wide', 'nr.render.dusk', 'nr-shot--big'), shot('street-wide', 'nr.render.street'), shot('window-wide', 'nr.render.window')),
      h('p', { class: 'nr-note' }, t('nr.vis.note'))));

    // 6. Installment: the developer's terms and the calculator over the real prices; hidden without terms or apartments.
    const planHost = h('div', { class: 'nr-wrap nr-split nr-split--top' });
    const plan = h('section', { class: 'nr-sec nr-band', id: 'installment', hidden: true }, planHost);

    // 7. How to buy.
    const steps = h('section', { class: 'nr-sec', id: 'steps' }, h('div', { class: 'nr-wrap' },
      kicker(t('nr.steps.kicker')), h('h2', { class: 'nr-h2' }, t('nr.steps.title')),
      h('ol', { class: 'nr-steps' }, [1, 2, 3].map((n) => h('li', { class: 'reveal' },
        h('span', { class: 'nr-step-no', 'aria-hidden': 'true' }, '0' + n), h('h3', null, t('steps.' + n)), h('p', null, t('steps.' + n + '.d')))))));

    // 8. Contacts and a call-back form (dark).
    const callBox = h('div', { class: 'nr-call' });
    const contactBand = h('section', { class: 'nr-sec nr-dark nr-contact', id: 'contact' }, h('div', { class: 'nr-wrap nr-split' },
      h('div', null, kicker(t('nr.contact.kicker')), h('h2', { class: 'nr-h2' }, t('cta.title')), h('p', { class: 'nr-lead' }, t('cta.sub')),
        h('ul', { class: 'nr-contact-lines' },
          S.brandAddressEl((s) => h('li', null, landIcon('pin'), s)),
          c.phone ? h('li', null, landIcon('phone'), h('a', { href: 'tel:+' + phoneDigits(c.phone) }, c.phone)) : null,
          c.telegram ? h('li', null, landIcon('send'), h('a', { href: telegramUrl(c.telegram), target: '_blank', rel: 'noopener' }, c.telegram)) : null)),
      callBox));

    const soonHost = h('div', { class: 'nr-wrap nr-soon', hidden: true });
    // «Зелёный эффект Binosoz» — real counters from the API; hidden when there is nothing to show.
    const green = S.eco ? S.eco.impactSection() : null;
    // «Как добраться» — before «Остались вопросы?»; hidden without an address and a point.
    const mapSec = S.map ? h('section', { class: 'nr-sec nr-map-sec', id: 'map' }, h('div', { class: 'nr-wrap' }, kicker(t('map.kicker')), h('h2', { class: 'nr-h2' }, t('map.title')), S.map.block({ size: 'band' }))) : null;
    // «О компании» (KLASS_REMONT_RAQAM PR В): only when the developer filled the description or the numbers.
    const companySec = S.company ? S.company.homeBlock() : null;
    page.append(hero, tourSec, soonHost, about, why, layouts, visuals, green, plan, steps, companySec, mapSec, contactBand, siteFooter());
    renderData(); renderCall(); tour.arm();
    const stopReveal = revealIn(page);

    function renderData() {
      const b = d.b, ready = d.state === 'ready';
      const year = b && b.completionYear;
      heroKicker.replaceChildren(h('span', { class: 'nr-kicker-line', 'aria-hidden': 'true' }), year ? t('nr.hero.kicker', { y: year }) : t('nr.hero.city'));
      heroTitle.textContent = S.brandName();
      // Live numbers: floors, apartments, free now, year of completion — each only when the API has it.
      const free = d.apts.filter((a) => a.status === 'free').length;
      const stat = (v, label) => h('div', { class: 'nr-stat' }, h('dt', null, label), h('dd', null, v));
      const stats = ready ? [
        b.floorsCount ? stat(b.floorsMin && b.floorsMin < b.floorsCount ? S.fmt.n(b.floorsMin) + '–' + S.fmt.n(b.floorsCount) : S.fmt.n(b.floorsCount), plural(b.floorsCount, 'nr.floors')) : null,
        stat(S.fmt.n(d.apts.length), plural(d.apts.length, 'nr.apts')),
        stat(S.fmt.n(free), t('nr.freeNow')),
        // Without construction stages with progress the year is only the plan (A-04).
        year ? stat(String(year), t(d.planned ? 'nr.yearPlanned' : 'nr.yearDone')) : null,
      ].filter(Boolean) : [];
      // While loading: four empty cells keep the band's height, so nothing below jumps when the numbers arrive.
      const wait = d.state === 'loading';
      heroStats.replaceChildren(...(wait ? [0, 1, 2, 3].map(() => h('div', { class: 'nr-stat is-wait', 'aria-hidden': 'true' }, h('dt', null, ' '), h('dd', null, ' '))) : stats));
      heroStats.hidden = !wait && !stats.length;

      // No building or no apartments: one card instead of the house blocks.
      const none = d.state === 'empty' || d.state === 'error';
      soonHost.hidden = !none;
      soonHost.replaceChildren(none ? soonCard(d.state, () => { d.state = 'loading'; renderData(); load(); }) : '');
      // Shown while loading too (the render keeps its height): hidden only when there is no building at all.
      about.hidden = d.state === 'empty' || d.state === 'error';
      aboutText.textContent = S.localText(b, 'description');
      aboutText.hidden = !aboutText.textContent;
      amenList.replaceChildren(...((b && b.amenities) || []).map((k) => h('li', null, landIcon(AMEN_ICON[k] || 'check'), h('span', null, t('amen.' + k)))));
      amenList.hidden = !amenList.children.length;
      ecoHost.replaceChildren((b && S.eco && S.eco.block(b.eco, { compact: true })) || '');

      const terms = siteTerms(b);
      const feats = [
        ['cube', 'nr.why.3d'], ['key', 'nr.why.booking'],
        terms ? ['percent', 'nr.why.plan', termsLine(terms)] : null,
        ['screen', 'nr.why.cabinet'], ['chat', 'nr.why.chat'], ['clipboard', 'nr.why.prices'],
      ].filter(Boolean);
      whyGrid.replaceChildren(...feats.map(([ic, k, d2]) => h('article', { class: 'nr-why-item reveal' },
        h('span', { class: 'nr-why-ic' }, landIcon(ic)), h('h3', null, t(k)), h('p', null, d2 || t(k + '.d')))));
      // The cards are rebuilt when the data arrives: the page-wide reveal picks them up (MutationObserver).

      layouts.hidden = !d.types.length;
      layoutGrid.replaceChildren(...d.types.map(layoutCard)); layoutGrid.style.setProperty('--n', String(Math.max(1, d.types.length)));
      renderPlan(terms);
    }
    // «Взнос от 10%, срок до 10 лет, без переплаты» — only the terms the developer has set.
    function termsLine(x) {
      return [x.down != null ? t('nr.terms.down', { n: S.fmt.n(x.down) }) : null, x.months ? t('nr.terms.term', { n: termText(x.months) }) : null,
        x.zero ? t('nr.terms.zero') : null].filter(Boolean).join(', ');
    }
    // A layout card as in the design: the plan drawing, the type, the area range, the price from.
    function layoutCard(x) {
      const area = x.areaFrom === x.areaTo ? S.fmt.n(x.areaFrom) : S.fmt.n(x.areaFrom) + '–' + S.fmt.n(x.areaTo);
      const planCanvas = h('canvas', { class: 'nr-layout-plan', width: 320, height: 210, 'aria-hidden': 'true' });
      drawFloorPlan(planCanvas, x.rooms);
      return h('a', { class: 'nr-layout', href: '/apartments?rooms=' + x.rooms }, h('div', { class: 'nr-layout-pic' }, planCanvas),
        h('div', { class: 'nr-layout-body' },
          h('div', { class: 'nr-layout-top' }, h('span', { class: 'nr-layout-type' }, x.label), h('span', { class: 'nr-layout-area' }, area + ' ' + t('u.m2'))),
          h('div', { class: 'nr-layout-bottom' }, h('span', { class: 'nr-layout-price' }, t('home.chip.from', { p: S.fmt.money(x.priceFrom, lcur()) })),
            h('span', { class: 'nr-layout-more' }, t('nr.look'), arrow()))));
    }
    // Installment: the terms on the left, on the right the calculator over the prices of the free apartments.
    function renderPlan(terms) {
      const prices = d.apts.filter((a) => a.status === 'free').map((a) => a.price).filter((p) => p > 0);
      plan.hidden = !terms || !prices.length;
      if (plan.hidden) { planHost.replaceChildren(); return; }
      const big = (v, l) => h('div', { class: 'nr-term' }, h('b', null, v), h('span', null, l));
      const left = h('div', null, kicker(t('nr.plan.kicker')), h('h2', { class: 'nr-h2' }, t(terms.zero ? 'nr.plan.titleZero' : 'nr.plan.title')),
        h('p', { class: 'nr-lead' }, t(terms.zero ? 'nr.plan.subZero' : 'nr.plan.sub')),
        h('div', { class: 'nr-terms' },
          terms.down != null ? big(t('plan.downV', { n: S.fmt.n(terms.down) }), t('plan.down')) : null,
          terms.months ? big(termText(terms.months), t('plan.term')) : null,
          terms.zero ? big('0%', t('plan.over')) : null));
      const step = 10000;
      const lo = Math.floor(Math.min(...prices) / step) * step, hi = Math.ceil(Math.max(...prices) / step) * step;
      const minDown = Math.max(0, Math.ceil(terms.down != null ? terms.down : 0));
      const maxYears = terms.months ? Math.max(1, Math.floor(terms.months / 12)) : 10;
      const st = { price: Math.min(hi, Math.max(lo, Math.round((lo + hi) / 2 / step) * step)), down: Math.min(90, Math.max(minDown, 20)), years: Math.min(maxYears, 5) };
      const out = { price: h('b'), down: h('b'), years: h('b'), monthly: h('span', { class: 'nr-calc-sum' }), total: h('p', { class: 'nr-calc-note' }) };
      const range = (id, label, min, max, stp, key) => {
        const inp = h('input', { id, type: 'range', min, max, step: stp, value: st[key] });
        inp.addEventListener('input', () => { st[key] = Number(inp.value); draw(); });
        return h('div', { class: 'nr-range' }, h('div', { class: 'nr-range-top' }, h('label', { for: id }, label), out[key]), inp);
      };
      function draw() {
        const down = Math.round(st.price * st.down / 100), months = st.years * 12;
        out.price.textContent = S.fmt.money(st.price, lcur());
        out.down.textContent = st.down + '% · ' + S.fmt.money(down, lcur());
        out.years.textContent = counted(st.years, 'plan.years');
        out.monthly.textContent = S.fmt.money(Math.round((st.price - down) / months), lcur());
        out.total.textContent = terms.zero ? t('nr.calc.totalZero', { s: S.fmt.money(st.price, lcur()) }) : t('nr.calc.totalAsk');
      }
      const calc = h('div', { class: 'nr-calc', id: 'calc' }, h('div', { class: 'nr-calc-title' }, t('nr.calc.title')),
        range('nr-price', t('nr.calc.price'), lo, hi, step, 'price'),
        range('nr-down', t('plan.down'), minDown, 90, 5, 'down'),
        range('nr-years', t('plan.term'), 1, maxYears, 1, 'years'),
        h('div', { class: 'nr-calc-out nr-dark' }, h('span', { class: 'nr-calc-label' }, t('nr.calc.monthly')), out.monthly, out.total),
        h('a', { class: 'btn nr-btn nr-btn--primary', href: '/apartments#calc' }, t('nr.calc.pick'), arrow()));
      draw();
      planHost.replaceChildren(left, calc);
    }

    function renderCall() {
      const phone = S.input('phone', { type: 'tel', value: '+992', autocomplete: 'tel', id: 'nr-cb-phone' });
      const btn = h('button', { class: 'btn nr-btn nr-btn--primary block', type: 'submit' }, t('cta.call'));
      const form = h('form', { class: 'nr-call-form', novalidate: true }, h('h3', null, t('cta.formTitle')),
        h('label', { class: 'nr-field-label', for: 'nr-cb-phone' }, t('f.phone')), phone,
        // The error goes under the field (S.showErrors uses this box instead of putting one above the heading).
        h('div', { class: 'form-err', role: 'alert', hidden: true }), btn, h('small', { class: 'nr-micro' }, t('cta.micro')), S.privacyNote());
      form.addEventListener('submit', async (e) => {
        e.preventDefault(); S.showErrors(form, null);
        await S.busy(btn, async () => {
          try {
            await siteBuilding();
            await S.api.createLead({ name: t('cta.leadName'), phone: phone.value.replace(/[\s()-]/g, ''), comment: t('cta.leadComment') });
            callBox.replaceChildren(successBlock(t('cta.done')));
          } catch (er) { S.showErrors(form, er); }
        });
      });
      callBox.replaceChildren(form);
    }

    async function load() {
      try {
        // Several published blocks (blockCode, audit 29.11): the numbers, layouts and the calculator count the blocks of
        // the complex only — a building without a block is not mixed in. One building without blocks — as before.
        const blocks = (await S.api.buildings()).filter((x) => x.blockCode).sort((a, c) => (a.sortOrder || 0) - (c.sortOrder || 0));
        const ids = blocks.length > 1 ? blocks.map((x) => x.id) : [await siteBuilding()].filter(Boolean);
        if (!alive) return;
        if (!ids.length) { d.state = 'empty'; renderData(); return; }
        if (ids.length > 1) S.siteBuildingId = ids[0];
        const full = await Promise.all(ids.map((x) => S.api.building(x)));
        // Homes only (apartments, penthouses): parking spaces and shops of the blocks are not «квартиры» and not in the calculator.
        const apts = (await S.api.allApartments((await Promise.all(ids.map((x) => S.api.floors(x)))).flat())).filter(S.isHome);
        const progs = await Promise.all(ids.map((x) => S.api.publicProgress(x).catch(() => null)));
        if (!alive) return;
        const floorsN = full.map((x) => x.floorsCount || 0).filter((n) => n > 0);
        // The complex: the first block's description, amenities and terms; floors as a range, the latest year.
        const b = ids.length > 1 ? Object.assign({}, full[0], { floorsCount: floorsN.length ? Math.max(...floorsN) : null, floorsMin: floorsN.length ? Math.min(...floorsN) : null,
          completionYear: Math.max(0, ...full.map((x) => x.completionYear || 0)) || null, isDemo: full.some((x) => x.isDemo) }) : full[0];
        d.b = b; d.apts = apts;
        d.planned = !progs.some((p) => p && p.stages && p.stages.length && p.overallPercent);
        d.state = apts.length ? 'ready' : 'empty';
        // Types from the real apartments (S.roomsKind: 4 — four rooms and more): area range of all, price from the free ones (else from all).
        d.types = S.roomsKind.types.map((rooms) => {
          const all = apts.filter((a) => S.roomsKind.group(a.rooms) === rooms);
          if (!all.length) return null;
          const priced = all.filter((a) => a.status === 'free').length ? all.filter((a) => a.status === 'free') : all;
          return { rooms, label: S.roomsKind.groupLabel(rooms, all), areaFrom: Math.floor(Math.min(...all.map((a) => a.area))), areaTo: Math.ceil(Math.max(...all.map((a) => a.area))), priceFrom: Math.min(...priced.map((a) => a.price)) };
        }).filter(Boolean);
        renderData();
      } catch (e) { if (alive) { d.state = 'error'; renderData(); } }
    }
    load();
    return () => { alive = false; tour.destroy(); stopReveal(); };
  };
  S.siteTerms = siteTerms;

  // A drawn check mark with a message: the end state of the forms.
  function successBlock(text, again) {
    return h('div', { class: 'success-box', role: 'status' },
      h('div', { class: 'success-ic', html: '<svg viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="24"/><path d="m15 27 7.5 7.5L38 19"/></svg>' }),
      h('b', null, t('ok.title')), h('p', null, text), again || null);
  }

  /* ---------- contact page ---------- */
  S.views.contact = function (root) {
    const c = contacts();
    const page = h('div', { class: 'page-in nr contact-page' });
    root.appendChild(page);
    const head = h('section', { class: 'nr-pagehead' }, h('div', { class: 'nr-wrap' },
      h('nav', { class: 'nr-crumbs', 'aria-label': t('cat.crumbs') }, h('a', { href: '/' }, t('nav.home')), h('span', { 'aria-hidden': 'true' }, '/'), h('span', { 'aria-current': 'page' }, t('nav.contact'))),
      h('h1', { class: 'nr-page-title' }, t('ct.title')), h('p', { class: 'nr-page-sub' }, t('ct.sub'))));

    const line = (ic, label, ...value) => h('div', { class: 'ct-card' }, h('span', { class: 'ct-ic' }, landIcon(ic)), h('div', null, h('small', null, label), h('div', { class: 'ct-val' }, ...value)));
    const schedule = c.schedule || [];
    const left = h('div', { class: 'ct-left' },
      c.manager ? h('div', { class: 'ct-manager' }, h('span', { class: 'ct-avatar', 'aria-hidden': 'true' }, S.fmt.initials(c.manager)),
        h('div', null, h('b', null, t('ct.manager', { n: c.manager })), h('small', null, h('i', { class: 'live-dot' }), t('ct.managerSub')))) : null,
      h('div', { class: 'ct-cards' },
        S.brandAddressEl((s) => line('pin', t('ct.address'), s)),
        line('phone', t('ct.phone'), c.phone ? h('a', { href: 'tel:+' + phoneDigits(c.phone) }, c.phone) : '', c.phone ? h('button', { class: 'btn ghost sm', type: 'button', onclick: () => S.copy(c.phone) }, t('common.copy')) : null),
        c.telegram ? line('send', 'Telegram', h('a', { href: telegramUrl(c.telegram), target: '_blank', rel: 'noopener' }, c.telegram)) : null,
        // Office hours come only from CONTACT.schedule (one source); without it the card is not shown.
        schedule.length
          ? h('div', { class: 'ct-card ct-hours' }, h('span', { class: 'ct-ic' }, landIcon('clock')), h('div', null, h('small', null, t('ct.hours')),
            h('dl', null, schedule.map(([day, time]) => [h('dt', null, t('day.' + day)), h('dd', { class: time ? '' : 'off' }, time || t('day.off'))]))))
          : null),
      null);

    // Above the form — straight to the messengers; under it — why it is safe to write.
    const formHost = h('div');
    const right = h('div', { class: 'ct-right' }, h('div', { class: 'ct-form-wrap' },
      (c.telegram || c.phone) ? h('div', { class: 'ct-direct' }, h('span', null, t('ct.direct')), h('div', { class: 'ct-buttons' },
        c.telegram ? h('a', { class: 'nr-link', href: telegramUrl(c.telegram), target: '_blank', rel: 'noopener' }, landIcon('send'), 'Telegram') : null,
        c.phone ? h('a', { class: 'nr-link', href: 'https://wa.me/' + phoneDigits(c.phone), target: '_blank', rel: 'noopener' }, landIcon('chat'), 'WhatsApp') : null)) : null,
      formHost,
      h('ul', { class: 'trust' }, [['lock', 'ct.trust1'], ['check', 'ct.trust2'], ['clipboard', 'ct.trust3']].map(([ic, k]) => h('li', null, landIcon(ic), t(k))))));
    // FAQ: one answer open at a time. The contacts come from config.js; the down payment, the term and the delivery year
    // only from the API (the developer's installment terms and the building) — without them that question is not shown.
    const vars = { phone: c.phone || '', tg: c.telegram || '' };
    const faqList = h('div', { class: 'faq-list' });
    const drawFaq = (b) => {
      const x = siteTerms(b);
      if (x && x.down != null) { vars.down = S.fmt.n(x.down); vars.term = x.months ? t('faq.down.term', { t: termText(x.months) }) : ''; vars.zero = x.zero ? t('faq.down.zero') : ''; }
      if (b && b.completionYear) vars.year = b.completionYear;
      const keys = FAQ.filter((k) => (k !== 'down' || vars.down != null) && (k !== 'delivery' || vars.year));
      faqList.replaceChildren(...keys.map(faqItem));
    };
    const faqItem = (k, i) => {
      const id = 'faq-' + k;
      const item = h('div', { class: 'faq-item' });
      const q = h('button', { class: 'faq-q', type: 'button', 'aria-expanded': 'false', 'aria-controls': id, onclick: () => {
        const open = !item.classList.contains('open');
        S.$$('.faq-item.open', faqList).forEach((x) => { x.classList.remove('open'); x.querySelector('.faq-q').setAttribute('aria-expanded', 'false'); });
        item.classList.toggle('open', open); q.setAttribute('aria-expanded', String(open));
      } }, h('span', null, t('faq.' + k)), landIcon('down'));
      item.append(q, h('div', { class: 'faq-a', id, role: 'region' }, h('div', null, h('p', null, t('faq.' + k + '.a', vars)))));
      if (i === 0) { item.classList.add('open'); q.setAttribute('aria-expanded', 'true'); }
      return item;
    };
    drawFaq(null);
    const faq = h('section', { class: 'nr-sec nr-band', id: 'faq' }, h('div', { class: 'nr-wrap nr-faq-wrap' },
      kicker(t('nr.faq.kicker')), h('h2', { class: 'nr-h2' }, t('faq.title')), faqList,
      h('p', { class: 'nr-note' }, t('faq.sub'))));
    // The map of the complex: the address and the point from the API (S.map), loaded from Google only after a click.
    const mapSec = S.map ? h('section', { class: 'nr-sec nr-map-sec', id: 'map' }, h('div', { class: 'nr-wrap' }, S.map.block({ size: 'large' }))) : null;
    page.append(head, h('section', { class: 'nr-sec nr-ct' }, h('div', { class: 'nr-wrap ct-split' }, left, right)), mapSec, faq, siteFooter());

    // Floating labels: the label sits in the field and moves up when the field has focus or a value.
    const fl = (field, label, req) => h('label', { class: 'fl' }, field, h('span', null, label + (req ? ' *' : '')), h('em', { class: 'fl-err' }));
    function renderForm() {
      const name = h('input', { class: 'inp', name: 'name', placeholder: ' ', autocomplete: 'name', maxlength: 200 });
      const phone = h('input', { class: 'inp', name: 'phone', type: 'tel', placeholder: ' ', value: '+992', autocomplete: 'tel' });
      const kind = h('select', { class: 'inp', name: 'kind' }, ['buy', 'plan', 'other'].map((k) => h('option', { value: k }, t('ct.kind.' + k))));
      const when = h('select', { class: 'inp', name: 'when' }, ['morning', 'day', 'evening'].map((k) => h('option', { value: k }, t('ct.when.' + k))));
      const cm = h('textarea', { class: 'inp', name: 'comment', placeholder: ' ', maxlength: 800, rows: 4 });
      const btn = h('button', { class: 'btn nr-btn nr-btn--primary block', type: 'submit' }, t('ct.send'));
      const form = h('form', { class: 'ct-form', novalidate: true },
        h('h2', { class: 'nr-form-title' }, t('ct.formTitle')),
        fl(name, t('f.name'), true), fl(phone, t('f.phone'), true),
        h('div', { class: 'fl-row' }, h('label', { class: 'fl fixed' }, kind, h('span', null, t('ct.kind'))), h('label', { class: 'fl fixed' }, when, h('span', null, t('ct.when')))),
        fl(cm, t('f.comment')),
        btn, S.privacyNote());
      const fail = (el, msg) => { const box = el.closest('label'); box.classList.add('err'); box.querySelector('.fl-err').textContent = msg; };
      form.addEventListener('input', (e) => { const box = e.target.closest('label'); if (box) box.classList.remove('err'); });
      form.addEventListener('submit', async (e) => {
        e.preventDefault(); S.showErrors(form, null);
        S.$$('label.err', form).forEach((l) => l.classList.remove('err'));
        const ph = phone.value.replace(/[\s()-]/g, '');
        let ok = true;
        if (!name.value.trim()) { fail(name, t('ct.errName')); ok = false; }
        if (!/^\+992\d{9}$/.test(ph)) { fail(phone, t('ct.errPhone')); ok = false; }
        if (!ok) return;
        await S.busy(btn, async () => {
          try {
            await siteBuilding();
            await S.api.createLead({ name: name.value.trim(), phone: ph, comment: [t('ct.kind.' + kind.value), t('ct.when') + ': ' + t('ct.when.' + when.value), cm.value.trim()].filter(Boolean).join('. ') });
            formHost.replaceChildren(successBlock(t('ct.done'), h('button', { class: 'btn ghost', type: 'button', onclick: renderForm }, t('ct.again'))));
          } catch (er) { S.showErrors(form, er); }
        });
      });
      formHost.replaceChildren(form);
    }
    renderForm();
    let alive = true;
    siteBuilding().then((id) => (id ? S.api.building(id) : null)).then((b) => { if (alive && b) drawFaq(b); }).catch(() => {});
    return () => { alive = false; };
  };

  /* ---------- register: a developer's application to join the platform ---------- */
  // "+992 98 363 70 70" as the person types; 9 digits without the country code are taken as a Tajik number.
  const formatPhone = (v) => {
    const d = phoneDigits(v).replace(/^992/, '').slice(0, 9);
    const parts = [d.slice(0, 2), d.slice(2, 5), d.slice(5, 7), d.slice(7, 9)].filter(Boolean);
    return '+992' + (parts.length ? ' ' + parts.join(' ') : '');
  };
  const validPhone = (v) => { const d = phoneDigits(v); return /^992\d{9}$/.test(d) || /^\d{9}$/.test(d); };
  // The booking and question forms check the name and the phone before sending, like the contact form (A-17):
  // the errors appear under the fields, the server is not asked with an empty form.
  const namePhoneOk = (form, name, phone) => {
    const errors = {};
    if (name.value.trim().length < 2) errors.name = [t('ct.errName')];
    if (!validPhone(phone.value)) errors.phone = [t('ct.errPhone')];
    if (!Object.keys(errors).length) return true;
    S.showErrors(form, { errors, message: t('ct.errPhone') });
    (errors.name ? name : phone).focus();
    return false;
  };

  S.views.register = function (root) {
    // Design docs/design/Register.dc.html: on the left a dark column with what the platform gives, on the right the form.
    const page = h('div', { class: 'page-in nr reg-page' });
    root.appendChild(page);
    const card = h('div', { class: 'reg-card' });
    const perks = [['cube', 'reg2.perk1'], ['clipboard', 'reg2.perk2'], ['screen', 'reg2.perk3']];
    const aside = h('aside', { class: 'reg-aside nr-dark' },
      h('div', { class: 'nr-kicker' }, h('span', { class: 'nr-kicker-line', 'aria-hidden': 'true' }), 'BINOSOZ'),
      h('h1', { class: 'reg-title' }, t('reg2.title')), h('p', { class: 'reg-lead' }, t('reg2.sub')),
      h('ul', { class: 'reg-perks' }, perks.map(([ic, k]) => h('li', null, h('span', { class: 'reg-perk-ic' }, landIcon(ic)), h('div', null, h('b', null, t(k)), h('span', null, t(k + '.d')))))));
    page.append(h('section', { class: 'reg-split' }, aside, h('div', { class: 'reg-main' }, card)), siteFooter());

    const fl = (field, label, req) => h('label', { class: 'fl' }, field, h('span', null, label + (req ? ' *' : '')), h('em', { class: 'fl-err' }));
    const company = h('input', { class: 'inp', name: 'companyName', placeholder: ' ', maxlength: 200, autocomplete: 'organization' });
    const owner = h('input', { class: 'inp', name: 'ownerFullName', placeholder: ' ', maxlength: 200, autocomplete: 'name' });
    const email = h('input', { class: 'inp', name: 'contactEmail', type: 'email', placeholder: ' ', maxlength: 256, autocomplete: 'email' });
    const phone = h('input', { class: 'inp', name: 'contactPhone', type: 'tel', placeholder: ' ', value: '+992', autocomplete: 'tel' });
    const comment = h('textarea', { class: 'inp', name: 'comment', placeholder: ' ', maxlength: 1000, rows: 4 });
    phone.addEventListener('input', () => { phone.value = formatPhone(phone.value); });
    const btn = h('button', { class: 'btn nr-btn nr-btn--primary block', type: 'submit' }, t('reg2.send'));
    const form = h('form', { class: 'ct-form reg-form', novalidate: true },
      fl(company, t('reg2.company'), true), h('small', { class: 'fl-hint' }, t('reg2.companyPh')),
      fl(owner, t('reg2.owner'), true),
      fl(email, t('reg2.email'), true),
      fl(phone, t('reg2.phone'), true),
      fl(comment, t('reg2.comment')), h('small', { class: 'fl-hint' }, t('reg2.commentPh')),
      btn, S.privacyNote());

    const fail = (el, msg) => { const box = el.closest('label'); box.classList.add('err'); box.querySelector('.fl-err').textContent = msg; };
    form.addEventListener('input', (e) => { const box = e.target.closest('label'); if (box) box.classList.remove('err'); });
    form.addEventListener('submit', async (e) => {
      e.preventDefault(); S.showErrors(form, null);
      S.$$('label.err', form).forEach((l) => l.classList.remove('err'));
      let ok = true;
      if (company.value.trim().length < 2) { fail(company, t('reg2.errCompany')); ok = false; }
      if (owner.value.trim().length < 2) { fail(owner, t('reg2.errOwner')); ok = false; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) { fail(email, t('reg2.errEmail')); ok = false; }
      if (!validPhone(phone.value)) { fail(phone, t('ct.errPhone')); ok = false; }
      if (!ok) return;
      await S.busy(btn, async () => {
        try {
          await S.api.submitApplication({ companyName: company.value.trim(), ownerFullName: owner.value.trim(), contactEmail: email.value.trim(), contactPhone: phone.value, comment: comment.value.trim() });
          card.replaceChildren(h('div', { class: 'reg-done' }, successBlock(t('reg2.done', { e: email.value.trim() }), h('a', { class: 'btn ghost', href: '/' }, '← ' + t('reg2.back')))));
        } catch (er) { S.showErrors(form, er); }
      });
    });

    card.append(h('h2', { class: 'nr-form-title' }, t('reg2.formTitle')), form,
      h('p', { class: 'reg-have' }, t('reg2.have') + ' ', h('a', { href: '/login' }, t('nav.login'))));
    return () => {};
  };

  /* ---------- accept-invite: a staff member opens the link from the invitation letter ---------- */
  // The letter links to /accept-invite#token=…; older letters carry #invite=…, and ?token=… is accepted too.
  // The token stays in the hash where it can: the hash never reaches server logs.
  const inviteToken = () => {
    const m = location.hash.match(/(?:token|invite)=([^&]+)/);
    return (m && decodeURIComponent(m[1])) || new URLSearchParams(location.search).get('token') || '';
  };
  // Same rules as the server (ASP.NET Identity): 8+ characters with a digit, a lowercase and an uppercase letter.
  const strongPassword = (v) => v.length >= 8 && /\d/.test(v) && /\p{Ll}/u.test(v) && /\p{Lu}/u.test(v);

  S.views.acceptInvite = function (root) {
    const page = h('div', { class: 'page-in lux reg-page' });
    root.appendChild(page);
    const card = h('div', { class: 'reg-card inv-card' }, S.skeleton(4, 38));
    page.append(h('section', { class: 'reg-wrap' }, card), siteFooter());
    const brand = () => h('div', { class: 'reg-brand' }, S.logo(), h('b', null, 'BINOSOZ'));
    const token = inviteToken();

    const invalid = () => card.replaceChildren(brand(), h('div', { class: 'inv-bad' }, landIcon('lock'), h('h1', null, t('inv.badTitle')), h('p', { class: 'muted-lux' }, t('inv.badText')),
      h('a', { class: 'btn gold', href: '/' }, '← ' + t('nav.home'))));

    const fl = (field, label, extra) => h('label', { class: 'fl' }, field, h('span', null, label), extra || null, h('em', { class: 'fl-err' }));
    const secret = (name, autocomplete) => {
      const inp = h('input', { class: 'inp', name, type: 'password', placeholder: ' ', autocomplete, maxlength: 128 });
      const eye = h('button', { class: 'pw-eye', type: 'button', 'aria-label': t('inv.show'), 'aria-pressed': 'false', onclick: () => {
        const show = inp.type === 'password'; inp.type = show ? 'text' : 'password';
        eye.setAttribute('aria-pressed', String(show)); eye.setAttribute('aria-label', t(show ? 'inv.hide' : 'inv.show')); eye.replaceChildren(S.icon(show ? 'eyeOff' : 'eye'));
      } }, S.icon('eye'));
      return [inp, eye];
    };

    function form(info) {
      const role = t('inv.role.' + info.role, null, info.role);
      const name = h('input', { class: 'inp', name: 'fullName', placeholder: ' ', value: info.fullName || '', readonly: !!info.fullName, autocomplete: 'name' });
      const email = h('input', { class: 'inp', name: 'email', placeholder: ' ', value: info.email, readonly: true });
      const [pass, eye1] = secret('password', 'new-password');
      const [again, eye2] = secret('confirm', 'new-password');
      const btn = h('button', { class: 'btn gold lg block', type: 'submit' }, t('inv.accept'));
      const f = h('form', { class: 'ct-form reg-form', novalidate: true },
        fl(name, t('inv.name')), fl(email, t('reg2.email')),
        fl(pass, t('inv.password') + ' *', eye1), h('small', { class: 'fl-hint' }, t('inv.passHint')),
        fl(again, t('inv.confirm') + ' *', eye2),
        btn);
      const fail = (el, msg) => { const box = el.closest('label'); box.classList.add('err'); box.querySelector('.fl-err').textContent = msg; };
      f.addEventListener('input', (e) => { const box = e.target.closest('label'); if (box) box.classList.remove('err'); });
      f.addEventListener('submit', async (e) => {
        e.preventDefault(); S.showErrors(f, null);
        S.$$('label.err', f).forEach((l) => l.classList.remove('err'));
        let ok = true;
        if (!strongPassword(pass.value)) { fail(pass, t('inv.errPass')); ok = false; }
        if (again.value !== pass.value) { fail(again, t('inv.errMatch')); ok = false; }
        if (!ok) return;
        await S.busy(btn, async () => {
          try {
            const r = await S.api.acceptInvitation(token, pass.value);
            S.toast(t('login.welcome'), 'ok');
            location.replace(S.homeFor ? '/' + S.homeFor(r.user) : '/crm');
          } catch (er) {
            // Used or revoked while the page was open: the same screen as for a bad link.
            if (er.status === 401) invalid(); else S.showErrors(f, er);
          }
        });
      });
      card.replaceChildren(
        brand(),
        h('h1', null, accentFirst(t('inv.title'))),
        h('p', { class: 'inv-lead' }, t('inv.invited', { o: info.organizationName, r: role })),
        h('p', { class: 'muted-lux' }, t('inv.sub')),
        f);
      setTimeout(() => pass.focus(), 30);
    }

    if (!token) invalid();
    else S.api.invitationInfo(token).then(form, (er) => { if (er.status === 404 || er.status === 401 || er.status === 400) invalid(); else card.replaceChildren(brand(), h('div', { class: 'form-err' }, er.message)); });
    return () => {};
  };
  /* ---------- floor plans drawn on a canvas (catalog) ---------- */
  const PLAN_TYPES = [0, 1, 2, 3, 4];
  // The price of a square metre the buyer actually pays: price / area, rounded to a somoni (A-27). The stored price per m²
  // can differ from it when the total price was rounded; without an area or a price — the stored one.
  const sqmPrice = (a) => (a.area > 0 && a.price > 0 ? Math.round(a.price / a.area) : a.pricePerSqm);
  // An architect's plan as in the design: walls in the ink colour on the paper of the card (outer thicker than the ones
  // between rooms), windows and the balcony in copper, doors as gaps with a thin swing, room names (and m²) in the middle.
  // The rooms are polygons from S.plans (planirovki-data.js) — the same layout the 3D model builds inside; a concept layout is
  // scaled to the area; a real one with rooms off the API's area by more than 3 % shows no m² («уточняйте у менеджера»).
  // Colours come from the page tokens, so the plan follows the light and the dark theme; sharp on high-density screens.
  function drawFloorPlan(canvas, type, area, code, o) {
    o = o || {};
    // The size in CSS px is kept in data-w/h: canvas.width grows with the pixel ratio, a redraw must not grow it again.
    if (!canvas.dataset.w) { canvas.dataset.w = canvas.getAttribute('width'); canvas.dataset.h = canvas.getAttribute('height'); }
    const W = +canvas.dataset.w, H = +canvas.dataset.h, dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = W * dpr; canvas.height = H * dpr;
    const g = canvas.getContext('2d'); if (!g || !S.plans) return null;
    g.scale(dpr, dpr);
    const css = getComputedStyle(canvas.isConnected ? canvas : document.documentElement);
    const tok = (n, f) => (css.getPropertyValue(n) || '').trim() || f;
    const paper = tok('--surface', '#fbf8f2'), room = tok('--bg', '#f4efe7'), ink = tok('--ink', '#1b1815'), copper = tok('--accent-text', '#8a4e2a'), muted = tok('--muted', '#6b6258');
    g.fillStyle = paper; g.fillRect(0, 0, W, H);
    const lay = S.plans.layout(type, area, code, o.gen);
    const all = lay.outline.concat(lay.balcony ? lay.balcony.poly : []);
    const xs = all.map((p) => p.x), ys = all.map((p) => p.y), x0 = Math.min(...xs), y0 = Math.min(...ys), spanX = Math.max(...xs) - x0, spanY = Math.max(...ys) - y0, pad = 12;
    const s = Math.min((W - pad * 2) / spanX, (H - pad * 2) / spanY);
    const ox = (W - spanX * s) / 2 - x0 * s, oy = (H - spanY * s) / 2 - y0 * s;
    const X = (x) => ox + x * s, Y = (y) => oy + y * s;
    const path = (poly) => { g.beginPath(); poly.forEach((p, i) => (i ? g.lineTo(X(p.x), Y(p.y)) : g.moveTo(X(p.x), Y(p.y)))); g.closePath(); };
    lay.rooms.forEach((r) => { path(r.poly); g.fillStyle = room; g.fill(); });
    // The balcony / loggia / terrace: a dashed copper outline.
    if (lay.balcony) { path(lay.balcony.poly); g.setLineDash([5, 4]); g.strokeStyle = copper; g.lineWidth = 1.5; g.stroke(); g.setLineDash([]); }
    // Walls with their thickness: outer 0.4 m, between apartments 0.2 m, between rooms 0.12 m (not thinner than a hairline).
    g.strokeStyle = ink; g.lineCap = 'square';
    S.plans.walls(lay).forEach(([x1, y1, x2, y2, , kind]) => {
      g.lineWidth = Math.max(kind === 'inner' ? 1.2 : 2, S.plans.THICK[kind] * s);
      g.beginPath(); g.moveTo(X(x1), Y(y1)); g.lineTo(X(x2), Y(y2)); g.stroke();
    });
    // Door swings: a quarter circle from one side of the opening.
    g.lineWidth = 0.8; g.lineCap = 'butt';
    lay.doors.forEach((d) => {
      if (d.open) return;
      const r = Math.hypot(d.b.x - d.a.x, d.b.y - d.a.y) * s, a0 = Math.atan2(d.b.y - d.a.y, d.b.x - d.a.x);
      g.beginPath(); g.moveTo(X(d.a.x), Y(d.a.y)); g.arc(X(d.a.x), Y(d.a.y), r, a0, a0 + (d.entrance ? -Math.PI / 2 : Math.PI / 2), !!d.entrance); g.stroke();
    });
    // Windows: thick copper strokes on the facade.
    g.strokeStyle = copper; g.lineWidth = 4;
    lay.windows.forEach((w) => { g.beginPath(); g.moveTo(X(w.a.x), Y(w.a.y)); g.lineTo(X(w.b.x), Y(w.b.y)); g.stroke(); });
    const fit = (label, ww) => (label.length * 6 > ww - 6 ? label.slice(0, Math.max(3, Math.floor((ww - 6) / 6) - 1)) + '.' : label);
    g.font = '600 10.5px Onest, system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    lay.rooms.forEach((r) => {
      const ww = r.w * s, hh = r.h * s;
      if (ww < 30 || hh < 18) return;
      g.fillStyle = ink; g.fillText(fit(t('plans.room.' + r.key), ww), X(r.label.x), Y(r.label.y) - (o.areas && lay.exact ? 6 : 0));
      if (o.areas && lay.exact && hh > 30) { g.fillStyle = muted; g.fillText(S.fmt.n(Math.round(r.area * 10) / 10) + ' ' + t('u.m2'), X(r.label.x), Y(r.label.y) + 7); }
    });
    if (lay.balcony && lay.balcony.w * s > 36 && lay.balcony.h * s > 12) {
      const b = lay.balcony; g.fillStyle = copper; g.fillText(fit(t('plans.room.' + (b.kind === 'terrace' ? 'terrace' : b.kind === 'loggia' ? 'loggia' : 'balcony')), b.w * s), X(b.x + b.w / 2), Y(b.y + b.h / 2));
    }
    canvas.dataset.vertices = String(Math.max(...lay.rooms.map((r) => r.poly.length)));
    canvas.dataset.exact = String(lay.exact);
    return lay;
  }

  // The floor of a block: the outline, the apartments (or shops) laid along the facade — each a polygon coloured by its
  // status, the chosen one outlined —, the corridor and the lift core with its lifts. The same split as the 3D windows
  // (S.geom.floor). Returns the hit test (x, y in CSS px → the unit) for clicks.
  function drawBlockFloor(canvas, block, n, units, selId) {
    if (!S.geom || !block || !block.footprint) return null;
    // The size in CSS px is kept in data-w/h: canvas.width grows with the pixel ratio, a redraw must not grow it again.
    if (!canvas.dataset.w) { canvas.dataset.w = canvas.getAttribute('width'); canvas.dataset.h = canvas.getAttribute('height'); }
    // Audit 03.12, item 17: the scheme fills its column (CSS) with its proportions; the bitmap follows the shown width,
    // so a wide column does not blur it. Drawing stays in W × H units.
    const W = +canvas.dataset.w, H = +canvas.dataset.h, dpr = Math.min(window.devicePixelRatio || 1, 2);
    const k = Math.min(6, dpr * Math.max(1, (canvas.clientWidth || W) / W));
    canvas.width = Math.round(W * k); canvas.height = Math.round(H * k);
    const g = canvas.getContext('2d'); if (!g) return null;
    g.scale(k, k);
    const css = getComputedStyle(canvas.isConnected ? canvas : document.documentElement);
    const tok = (k, f) => (css.getPropertyValue(k) || '').trim() || f;
    const col = { free: tok('--good', '#2e7d5b'), booked: tok('--warn', '#b7791f'), sold: tok('--muted', '#6b6258'), onrequest: tok('--info', '#3b6ea8') };
    g.fillStyle = tok('--surface', '#fbf8f2'); g.fillRect(0, 0, W, H);
    const fp = S.geom.footprintOf(block, n);
    const depth = S.geom.depthOf(block, n);
    const plan = S.geom.floor(fp, units.map((u) => u.area || 1), { depth, lifts: block.elevators || 0 });
    const outline = S.geom.expand(fp), b = S.geom.bounds(outline), pad = 10;
    const s = Math.min((W - pad * 2) / (b.x1 - b.x0), (H - pad * 2) / (b.y1 - b.y0));
    const ox = (W - (b.x1 - b.x0) * s) / 2 - b.x0 * s, oy = (H - (b.y1 - b.y0) * s) / 2 - b.y0 * s;
    const X = (x) => ox + x * s, Y = (y) => oy + y * s;
    const path = (poly) => { g.beginPath(); poly.forEach((p, i) => (i ? g.lineTo(X(p.x), Y(p.y)) : g.moveTo(X(p.x), Y(p.y)))); g.closePath(); };
    path(plan.corridor); g.fillStyle = tok('--surface-2', '#efe8dc'); g.fill();
    plan.units.forEach((u, k) => {
      const a = units[k]; path(u.poly);
      g.globalAlpha = 0.32; g.fillStyle = col[a && a.status] || col.free; g.fill(); g.globalAlpha = 1;
      g.lineWidth = a && a.id === selId ? 3 : 1.2; g.strokeStyle = a && a.id === selId ? tok('--accent-text', '#8a4e2a') : tok('--ink', '#1b1815'); g.stroke();
      if (a) {
        const c = u.poly.reduce((acc, p) => ({ x: acc.x + p.x / u.poly.length, y: acc.y + p.y / u.poly.length }), { x: 0, y: 0 });
        g.fillStyle = tok('--ink', '#1b1815'); g.font = '700 11px Onest, system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillText(String(a.number), X(c.x), Y(c.y));
      }
    });
    path(outline); g.lineWidth = 2.4; g.strokeStyle = tok('--ink', '#1b1815'); g.stroke();
    // The lift core: the shafts and the stairs.
    path(plan.core.poly); g.fillStyle = tok('--muted', '#6b6258'); g.fill();
    plan.core.lifts.forEach((r) => { path(r); g.fillStyle = tok('--surface', '#fbf8f2'); g.fill(); });
    canvas.dataset.units = String(plan.units.length);
    canvas.dataset.vertices = String(Math.max(...plan.units.map((u) => u.poly.length)));
    canvas.dataset.lifts = String(plan.core.lifts.length);
    return (px, py) => {
      const p = { x: (px - ox) / s, y: (py - oy) / s };
      const k = plan.units.findIndex((u) => S.geom.contains(u.poly, p));
      return k >= 0 ? units[k] : null;
    };
  }

  // For the other public pages (about.js, gallery.js): the same footer, reveal on scroll, icons and headings.
  // Search engines: Schema.org data about the complex — the phone from the config.js contacts, the name and the address
  // from the API (redrawn when the brand answers; no address — no PostalAddress).
  // A JSON data block, not code: the Content-Security-Policy does not apply to it, and nothing runs it.
  (function structuredData() {
    const page = document.body && document.body.dataset.page;
    if (!['home', 'apartments', 'about', 'gallery', 'contact'].includes(page) || document.querySelector('script[type="application/ld+json"]')) return;
    const c = contacts();
    const el = document.createElement('script'); el.type = 'application/ld+json';
    const fill = (b) => {
      const name = S.brandName(), a = S.brandAddress(b && b.address);
      const address = a ? { '@type': 'PostalAddress', streetAddress: a, addressLocality: 'Душанбе', addressCountry: 'TJ' } : undefined;
      el.textContent = JSON.stringify({ '@context': 'https://schema.org', '@graph': [
        { '@type': 'Organization', '@id': location.origin + '/#org', name, url: location.origin + '/', logo: location.origin + '/favicon.svg', telephone: c.phone || undefined, address },
        { '@type': 'ApartmentComplex', name, url: location.origin + '/', telephone: c.phone || undefined, address, containedInPlace: { '@type': 'City', name: 'Душанбе' } },
      ] });
    };
    fill(S.brandInfo);
    document.head.appendChild(el);
    if (S.bus) S.bus.on('brand', fill);
  })();
  S.site = { footer: siteFooter, reveal: revealIn, icon: landIcon, accentFirst, contacts, drawFloorPlan, drawBlockFloor, building: siteBuilding, galleryPhotos: GALLERY_PHOTOS, galleryImg, galleryCredit, renderImg, kicker: (x) => kicker(x), arrow: () => arrow(), amenIcon: (k) => AMEN_ICON[k] || 'check' };
})();
