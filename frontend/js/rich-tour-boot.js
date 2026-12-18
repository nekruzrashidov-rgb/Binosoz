/* The 3D tour of Rich Tower (tour.html): everything around the scene, readable and without the bundle.
   1. Texts: the page's data-t / data-t-title / data-t-aria / data-t-ph keys (tour.* in js/i18n/*.js), the site's language.
   2. WebGL: no WebGL or a lost context — the card «3D недоступно на этом устройстве» with a link to the catalog, never a white page.
   3. Data: the same public API as the catalog (S.api): blocks with blockCode, their floors and apartments, the NBT rate.
      No API, an error or no apartments — the tour is a model without prices (RT.data.ok = false), with «Продажи скоро откроются».
   4. Loading: the bundle (js/rich-tour.js, Three.js r180 + the scene; only this page loads it) and the sky texture are fetched
      with a real progress bar; then the bundle is added as a normal <script src> (CSP script-src 'self': no blob scripts).
   The bundle reads window.RT (t, data, reduced, mobile, ready, fail) and gives back RT.dispose for leaving the page. */
(function () {
  'use strict';
  const S = window.S || {};
  const $ = (id) => document.getElementById(id);
  const RT = (window.RT = window.RT || {});
  const t = (key, params) => (S.t ? S.t('tour.' + key, params) : key);
  RT.t = t;
  RT.reduced = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  RT.mobile = !!(window.matchMedia && (matchMedia('(pointer: coarse)').matches || matchMedia('(max-width: 820px)').matches));

  function applyTexts(root) {
    (root || document).querySelectorAll('[data-t]').forEach((el) => { el.textContent = S.t ? S.t(el.dataset.t) : el.textContent; });
    (root || document).querySelectorAll('[data-t-title]').forEach((el) => { el.title = S.t(el.dataset.tTitle); });
    (root || document).querySelectorAll('[data-t-aria]').forEach((el) => { el.setAttribute('aria-label', S.t(el.dataset.tAria)); });
    (root || document).querySelectorAll('[data-t-ph]').forEach((el) => { el.placeholder = S.t(el.dataset.tPh); });
    document.title = t('title');
  }

  // ---------- no 3D ----------
  let failed = false;
  RT.fail = function () {
    if (failed) return;
    failed = true;
    document.body.classList.add('rt-failed');
    $('wait').hidden = true;
    $('no3d').hidden = false;
    try { if (RT.dispose) RT.dispose(); } catch (e) { /* already gone */ }
  };
  function webglOk() {
    try {
      const c = document.createElement('canvas');
      const gl = c.getContext('webgl2') || c.getContext('webgl');
      if (!gl) return false;
      const lose = gl.getExtension('WEBGL_lose_context');
      if (lose) lose.loseContext();
      return true;
    } catch (e) { return false; }
  }
  const canvas = $('view');
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); if (!RT.disposed) RT.fail(); });

  // ---------- progress ----------
  const parts = { bundle: [0, 1], sky: [0, 1], data: [0, 1] };
  const weight = { bundle: 0.72, sky: 0.18, data: 0.1 };
  function progress(part, done, total) {
    parts[part] = [done, total || 1];
    let p = 0;
    for (const k in parts) p += weight[k] * Math.min(1, parts[k][0] / parts[k][1]);
    const pct = Math.round(p * 100);
    $('waitBar').style.transform = 'scaleX(' + p.toFixed(3) + ')';
    $('waitPct').textContent = pct + ' %';
    $('wait').querySelector('[role=progressbar]').setAttribute('aria-valuenow', String(pct));
  }
  // A file with its download progress (Content-Length; without it — done at the end).
  async function fetchWithProgress(url, part) {
    const res = await fetch(url, { credentials: 'same-origin' });
    if (!res.ok) throw new Error(url + ' ' + res.status);
    const total = +res.headers.get('Content-Length') || 0;
    if (!res.body || !total) { const b = await res.blob(); progress(part, 1, 1); return b; }
    const reader = res.body.getReader(), chunks = [];
    let got = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      chunks.push(value); got += value.length;
      progress(part, Math.min(got, total), total);
    }
    progress(part, 1, 1);
    return new Blob(chunks, { type: res.headers.get('Content-Type') || '' });
  }

  // ---------- data from the API ----------
  // units: «A|3|1» (block, floor, number) → { id, number, status, price, currency, area, rooms, pricePerSqm, kind }.
  async function loadData() {
    const empty = { ok: false, blocks: {}, units: {}, rate: null };
    if (!S.api || !S.api.buildings) return empty;
    const blocks = (await S.api.buildings()).filter((b) => /^[ABC]$/.test(String(b.blockCode || '')));
    if (!blocks.length) return empty;
    const out = { ok: false, blocks: {}, units: {}, rate: null };
    let step = 0;
    await Promise.all(blocks.map(async (b) => {
      const floors = await S.api.floors(b.id);
      const units = await S.api.allApartments(floors);
      // tour: the building's answers for buyers (lifts, stairs, corridor, parking, shops, facade azimuth) — only what the API has.
      // floorHeight: metres from floor to floor; null — the tour uses 3.0 m marked «оценка».
      out.blocks[b.blockCode] = { id: b.id, name: b.name, currency: (b.priceRule && b.priceRule.currency) || null, tour: b.tour || null,
        floorHeight: b.floorHeight == null ? null : b.floorHeight, amenities: b.amenities || [],
        shape: b.footprint ? { footprint: b.footprint, setbacks: b.setbacks, floors: b.floorsCount || b.floors } : null };
      units.forEach((a) => {
        if (a.kind === 'parking' || a.floor < 1) return;
        out.units[b.blockCode + '|' + a.floor + '|' + String(a.number)] = { id: a.id, number: a.number, status: a.status, price: a.price > 0 ? a.price : null,
          currency: a.currency, area: a.area > 0 ? a.area : null, rooms: a.rooms, pricePerSqm: a.pricePerSqm > 0 ? a.pricePerSqm : null, kind: a.kind, buildingId: b.id,
          windows: a.windows, windowSides: a.windowSides, slot: a.planSlot };
      });
      progress('data', ++step, blocks.length + 1);
    }));
    out.ok = Object.keys(out.units).length > 0;
    try { out.rate = await S.api.rate(); } catch (e) { out.rate = null; }
    return out;
  }

  // ---------- start ----------
  async function start() {
    try { if (S.initLang) await S.initLang(); } catch (e) { /* Russian stays */ }
    applyTexts();
    if (!webglOk()) { RT.fail(); return; }
    // The data can be late: the scene does not wait for it (RT.onData repaints when it comes).
    RT.data = { ok: false, blocks: {}, units: {}, rate: null, pending: true };
    const dataP = loadData().catch(() => ({ ok: false, blocks: {}, units: {}, rate: null })).then((d) => {
      RT.data = d; progress('data', 1, 1);
      document.body.classList.toggle('rt-nodata', !d.ok);
      if (RT.onData) RT.onData(d);
      return d;
    });
    const skyUrl = '/img/rich/sky-' + (RT.mobile ? 2048 : 4096) + '.webp';
    try {
      const [sky] = await Promise.all([
        fetchWithProgress(skyUrl, 'sky'),
        fetchWithProgress('/js/rich-tour.js', 'bundle'),
        Promise.race([dataP, new Promise((r) => setTimeout(r, 6000))]),
      ]);
      window.RT_SKY_URL = URL.createObjectURL(sky);
    } catch (e) {
      window.RT_SKY_URL = skyUrl;
    }
    const s = document.createElement('script');
    s.src = '/js/rich-tour.js';
    s.onerror = RT.fail;
    document.body.append(s);
  }
  // The scene is built: hide the loader. A film link (?film=1) starts the film tour.
  RT.ready = function () {
    if (failed) return;
    progress('bundle', 1, 1); progress('sky', 1, 1);
    $('wait').hidden = true;
    document.body.classList.add('rt-ready');
    city();
  };
  // The unit of the tour's model → the apartment of the generator (null: no outline or no data — the tour's typical one stays).
  function flat(letter, floor, unit, model) {
    const b = RT.data && RT.data.blocks[letter], a = unit && unit.api;
    if (!b || !b.shape || !a || a.slot == null || !a.area || !/^(residential|penthouse)$/i.test(a.kind || '')) return null;
    const all = Object.keys(RT.data.units).filter((k) => k.startsWith(letter + '|' + floor + '|')).map((k) => RT.data.units[k]).sort((x, y) => x.slot - y.slot);
    const slot = all.indexOf(a), areas = all.map((x) => x.area);
    try { return window.RichCity.makeFlat(S, { block: b.shape, floor, areas, slot, rooms: a.rooms, area: a.area, kind: String(a.kind).toLowerCase(), sides: a.windowSides, model }, t); } catch (e) { return null; }
  }
  // ---------- the living city ----------
  // People, cars, the street, the yard and the walk (js/rich-city.js, source in tools/tour-city) come after the first picture:
  // the tour is usable at once, the models are added when they are here. Without them the tour stays as it was.
  let cityOn = false;
  async function city() {
    if (cityOn) return;
    cityOn = true;
    for (let i = 0; i < 100 && (!RT.env || (RT.data && RT.data.pending)); i++) await new Promise((r) => setTimeout(r, 100));
    if (failed || RT.disposed || !RT.env) return;
    // The apartment inside comes from the plan generator of the catalog: the same files, loaded here only.
    const add = (src) => new Promise((ok, no) => { const e = document.createElement('script'); e.src = src; e.onload = ok; e.onerror = no; document.body.append(e); });
    const plans = add('/js/geometriya-blok-script.js').then(() => add('/js/planirovki-data.js')).then(() => add('/js/modeli-3d-kvartira-script.js')).then(() => true, () => false);
    const s = document.createElement('script');
    s.src = '/js/rich-city.js';
    s.onload = async () => {
      if (await plans) RT.flat = flat;
      const ui = {
        pad: $('walkPad'),
        change(on) {
          document.body.classList.toggle('rt-walking', on);
          $('walkUI').hidden = !on;
          if (!on) { $('walkDoor').hidden = true; $('goWalk').focus({ preventScroll: true }); }
        },
        door(b) { $('walkDoor').hidden = !b; if (b) $('walkDoor').textContent = t('walk.door', { b: 'ABC'[b - 1] }); },
      };
      try {
        const c = await window.RichCity.start(Object.assign({ mobile: RT.mobile, reduced: RT.reduced, t, ui }, RT.env));
        if (failed || RT.disposed) { c.dispose(); return; }
        RT.city = c;
        if (RT.mobile) $('walkHint').textContent = t('walk.hintTouch');
        $('goWalk').hidden = false;
        $('goWalk').onclick = () => c.startWalk(1);
        $('walkExit').onclick = () => c.walk.stop();
        $('walkDoor').onclick = () => { if (c.walk.door) c.walk.enter(c.walk.door); };
        await c.ready.catch(() => { /* a model did not come: the rest of the city is there */ });
        RT.cityReady = true;
      } catch (e) { RT.cityError = String(e); }
    };
    document.body.append(s);
  }
  // Leaving the page: free the GPU memory (geometries, textures, the renderer). Back from the bfcache — build again.
  window.addEventListener('pagehide', () => { try { if (RT.dispose) RT.dispose(); } catch (e) { /* ignore */ } });
  window.addEventListener('pageshow', (e) => { if (e.persisted && RT.disposed) location.reload(); });

  start();
})();
