/* The 3D tour of Rich Tower (tour.html): everything around the scene, readable and without the bundle.
   1. Texts: the page's data-t / data-t-title / data-t-aria / data-t-ph keys (tour.* in js/i18n/*.js), the site's language.
   2. WebGL: no WebGL or a lost context — the card «3D недоступно на этом устройстве» with a link to the catalog, never a white page.
   3. Data: the same public API as the catalog (S.api): blocks with blockCode, their floors and apartments, the NBT rate.
      No API, an error or no apartments — the tour is a model without prices (RT.data.ok = false), with «Продажи скоро откроются».
   4. Loading: the bundle (js/rich-tour.js, Three.js r180 + the scene; only this page loads it) and the sky texture are fetched
      with a real progress bar; then the bundle is added as a normal <script src> (CSP script-src 'self': no blob scripts).
   5. Two modes of one page: /tour.html?building=&floor=&unit= (the whole tour, opened at that apartment) and ?embed=1 — inside
      the catalog's «3D-модель дома» (js/rich-tour-embed.js): only the scene, the page around it has the buttons and the card.
   The bundle reads window.RT (t, data, reduced, mobile, ready, fail) and gives back RT.dispose for leaving the page. */
(function () {
  'use strict';
  const S = window.S || {};
  const $ = (id) => document.getElementById(id);
  const RT = (window.RT = window.RT || {});
  const t = (key, params) => (S.t ? S.t('tour.' + key, params) : key);
  RT.t = t;
  RT.reduced = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const query = new URLSearchParams(location.search);
  // The catalog around this frame (same origin only): its data, the choice in both directions.
  RT.embedded = query.get('embed') === '1';
  let host = null;
  try { host = RT.embedded && window.frameElement ? window.frameElement.rtHost || null : null; } catch (e) { host = null; }
  document.body.classList.toggle('rt-embed', RT.embedded);
  RT.mobile = !!(window.matchMedia && (matchMedia('(pointer: coarse)').matches || matchMedia('(max-width: 820px)').matches));

  function applyTexts(root) {
    (root || document).querySelectorAll('[data-t]').forEach((el) => { el.textContent = S.t ? S.t(el.dataset.t) : el.textContent; });
    (root || document).querySelectorAll('[data-t-title]').forEach((el) => { el.title = S.t(el.dataset.tTitle); });
    (root || document).querySelectorAll('[data-t-aria]').forEach((el) => { el.setAttribute('aria-label', S.t(el.dataset.tAria)); });
    (root || document).querySelectorAll('[data-t-ph]').forEach((el) => { el.placeholder = S.t(el.dataset.tPh); });
    document.title = t('title');
  }

  // ---------- the picture quality ----------
  // auto — the scene gives up detail itself when the frames are slow; high — it never does; light — fewer people and cars, the
  // phone's models, no shadows. The choice is kept on this device; the scene is built again at the same apartment.
  RT.quality = 'auto';
  try { const q = localStorage.getItem('richTourQuality'); if (q === 'high' || q === 'eco') RT.quality = q; } catch (e) { /* storage may be blocked */ }
  // Without a video card every pixel is drawn by the processor: the scene is drawn at half the sharpness (except «Высокое»).
  try {
    const gl = document.createElement('canvas').getContext('webgl'), ext = gl && gl.getExtension('WEBGL_debug_renderer_info');
    RT.soft = !!gl && /swiftshader|llvmpipe|softpipe|basic render/i.test(String(gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER)));
    const lose = gl && gl.getExtension('WEBGL_lose_context'); if (lose) lose.loseContext();
  } catch (e) { RT.soft = false; }
  document.querySelectorAll('#quality button').forEach((b) => {
    b.setAttribute('aria-pressed', String(b.dataset.q === RT.quality));
    b.addEventListener('click', () => {
      if (b.dataset.q === RT.quality) return;
      try { localStorage.setItem('richTourQuality', b.dataset.q); } catch (e) { return; }
      const s = RT.state ? RT.state() : null, d = s && s.block >= 0 && RT.data ? RT.data.blocks['ABC'[s.block]] : null;
      location.href = location.pathname + (d ? '?' + new URLSearchParams({ building: d.id, floor: s.floor, unit: s.number }) : '');
    });
  });

  // ---------- no 3D ----------
  let failed = false;
  RT.fail = function () {
    if (failed) return;
    failed = true;
    document.body.classList.add('rt-failed');
    $('wait').hidden = true;
    $('no3d').hidden = false;
    if (host) host.fail();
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
    // Inside the catalog: its own loaded buildings and apartments, not a second round of the same requests.
    const given = host && host.data ? host.data() : null;
    const blocks = (given ? given.blocks : await S.api.buildings()).filter((b) => /^[ABC]$/.test(String(b.blockCode || '')));
    if (!blocks.length) return empty;
    const out = { ok: false, blocks: {}, units: {}, rate: null };
    let step = 0;
    await Promise.all(blocks.map(async (b) => {
      const units = given ? given.units.filter((a) => a.block === b.blockCode) : await S.api.allApartments(await S.api.floors(b.id));
      const parking = units.filter((a) => a.kind === 'parking');
      // tour: the building's answers for buyers (lifts, stairs, corridor, parking, shops, facade azimuth) — only what the API has.
      // floorHeight: metres from floor to floor; null — the tour uses 3.0 m marked «оценка».
      out.blocks[b.blockCode] = { id: b.id, name: b.name, currency: (b.priceRule && b.priceRule.currency) || null, tour: b.tour || null,
        floorHeight: b.floorHeight == null ? null : b.floorHeight, amenities: b.amenities || [],
        // parking spaces on sale: how many of them are free (the board over the ramp); none in the API — null
        parkingFree: parking.length ? parking.filter((a) => a.status === 'free').length : null,
        shape: b.footprint ? { footprint: b.footprint, setbacks: b.setbacks, wings: b.wings || null, floors: b.floorsCount || b.floors, sitePosition: b.sitePosition || null } : null,
        // «Ход стройки» (PROMPT_GENPLAN_PODYEZD, PR Б): the stages and the overall percent as the developer keeps them
        progress: S.api.publicProgress ? await S.api.publicProgress(b.id).catch(() => null) : null };
      units.forEach((a) => {
        if (a.kind === 'parking' || a.floor < 1) return;
        out.units[b.blockCode + '|' + a.floor + '|' + String(a.number)] = { id: a.id, number: a.number, status: a.status, price: a.price > 0 ? a.price : null,
          currency: a.currency, area: a.area > 0 ? a.area : null, rooms: a.rooms, pricePerSqm: a.pricePerSqm > 0 ? a.pricePerSqm : null, kind: a.kind, buildingId: b.id,
          windows: a.windows, windowSides: a.windowSides, slot: a.planSlot, terraceArea: a.terraceArea > 0 ? a.terraceArea : null, layoutCode: a.layoutCode || null, entrance: a.entrance || null, balconyArea: a.balconyArea || null };
      });
      progress('data', ++step, blocks.length + 1);
    }));
    out.ok = Object.keys(out.units).length > 0;
    // the merges of apartments the developer allows (PROMPT_PLANHO_GUNOGUN, PR Б): the line on the card, one outline in the scene
    out.merges = given && given.merges ? given.merges : (await Promise.all(blocks.filter((b) => b.allowMerge).map((b) => (S.api.merges ? S.api.merges(b.id).catch(() => []) : [])))).flat();
    // the site plan (boundary and the yard's zones) for the places of the blocks and the yard — RT.site (rich-site.js)
    if (given && given.sitePlan !== undefined) out.sitePlan = given.sitePlan || null;
    else try { const brand = S.api.publicBrand ? await S.api.publicBrand() : null; out.sitePlan = brand && brand.sitePlan ? brand.sitePlan : null; } catch (e) { out.sitePlan = null; }
    if (given) out.rate = given.rate || null;
    else try { out.rate = await S.api.rate(); } catch (e) { out.rate = null; }
    return out;
  }

  // a plain script of the site (no module): resolves when it has run
  const load = (src) => new Promise((ok, no) => { const e = document.createElement('script'); e.src = src; e.onload = ok; e.onerror = no; document.body.append(e); });

  // ---------- start ----------
  async function start() {
    try { if (S.initLang) await S.initLang(); } catch (e) { /* Russian stays */ }
    applyTexts();
    if (!webglOk()) { RT.fail(); return; }
    // The data can be late: the scene does not wait for it (RT.onData repaints when it comes).
    RT.data = { ok: false, blocks: {}, units: {}, rate: null, pending: true };
    const dataP = loadData().catch(() => ({ ok: false, blocks: {}, units: {}, rate: null })).then((d) => {
      RT.data = d; progress('data', 1, 1); syncBuild();
      document.body.classList.toggle('rt-nodata', !d.ok);
      if (RT.onData) RT.onData(d);
      goQuery();
      return d;
    });
    const skyUrl = '/img/rich/sky-' + (RT.mobile ? 2048 : 4096) + '.webp';
    // the block geometry (the same as the catalog's) and the site model — before the bundle, which builds the towers from them
    // and the plan generator: the facade's windows are the apartments' own (PROMPT_FORMA_CHATGPT v2, PR Б)
    const site = load('/js/geometriya-blok-script.js').then(() => load('/js/planirovki-data.js')).then(() => load('/js/rich-site.js')).catch(() => null);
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
    // The site from the database (rich-site.js): the blocks' places and outlines, the yard; no data in time — ChatGPT's towers.
    try { await site; RT.site = RT.data && RT.data.ok && S.richSite ? S.richSite.build(RT.data) : null; } catch (e) { RT.site = null; }
    const s = document.createElement('script');
    s.src = '/js/rich-tour.js';
    s.onerror = RT.fail;
    document.body.append(s);
  }
  // The scene is built: hide the loader. A film link (?film=1) starts the film tour.
  // The card's line «Можно объединить с № …» and «Посмотреть объединение» (one outline around the merge in the scene).
  function mergeNote(p) {
    const box = $('mergeNote'); if (!box) return;
    const list = p && p.id ? ((RT.data && RT.data.merges) || []).filter((m) => m.apartments.some((x) => x.id === p.id)) : [];
    box.hidden = !list.length; box.replaceChildren();
    list.forEach((m) => {
      const others = m.apartments.filter((x) => x.id !== p.id).map((x) => x.number).join(', ');
      const line = document.createElement('p'); line.textContent = S.t(m.kind === 'Vertical' ? 'merge.canWithUp' : 'merge.canWith', { n: others });
      const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'rt-act'; btn.textContent = S.t('merge.view');
      btn.addEventListener('click', () => { RT.highlightMerge(m.blockCode, m.apartments[0].floor, m.kind === 'Vertical' ? [m.apartments[0].planSlot] : m.apartments.map((x) => x.planSlot), m.kind === 'Vertical' ? 2 : 1); });
      box.append(line, btn);
    });
  }
  RT.mergeNote = mergeNote;

  // The panel of «Ход стройки»: the percent of each block from the API («Мы здесь — NN %»), the date of the last photo, the
  // phase of the slider (a phase ahead — «будет»), the stages; the photos only for those the server shows them to.
  function buildPanel(s) {
    if (!s) return;
    const blocks = (RT.data && RT.data.blocks) || {};
    $('buildHead').textContent = t('build.title');
    $('buildNow').replaceChildren(...s.blocks.map((x) => {
      const p = blocks[x.block] && blocks[x.block].progress, li = document.createElement('span');
      li.className = 'rt-build-now';
      li.textContent = x.percent == null ? t('build.none', { b: x.block })
        : t('build.now', { b: x.block, p: x.percent }) + (p && p.lastPhotoAt ? ' · ' + t('build.photo', { d: new Date(p.lastPhotoAt).toLocaleDateString('ru-RU') }) : '');
      return li;
    }));
    const now = RT.build.now(), k = s.preview == null ? now : s.preview, range = $('buildRange');
    if (+range.value !== k) range.value = String(k);
    $('buildPhase').textContent = t('build.phase.' + RT.build.phases[k]) + (s.preview != null && s.preview > now ? ' — ' + t('build.future') : '');
    const first = Object.keys(blocks).sort().map((c) => ({ c, p: blocks[c].progress })).find((x) => x.p && x.p.stages && x.p.stages.length);
    $('buildStages').replaceChildren(...(first ? first.p.stages.map((st) => { const li = document.createElement('li'); li.textContent = st.name + ' — ' + st.percent + ' %'; return li; }) : []));
    // the photos: the stages with photos are the buyers' with a deal in the house and the staff's (the server decides)
    const box = $('buildPhotos');
    if (first && S.api.isAuthed && S.api.stages && !box.dataset.loaded) {
      box.dataset.loaded = '1';
      S.api.stages(blocks[first.c].id).then((list) => {
        const photos = list.flatMap((st) => st.photos.map((ph) => Object.assign({ stage: st.title }, ph))).filter((ph) => ph.url).slice(0, 12);
        box.replaceChildren(...photos.map((ph) => { const f = document.createElement('figure'), img = document.createElement('img'), cap = document.createElement('figcaption');
          img.src = ph.url; img.alt = ph.caption || ph.stage; img.loading = 'lazy'; cap.textContent = (ph.takenAt ? new Date(ph.takenAt).toLocaleDateString('ru-RU') + ' · ' : '') + (ph.caption || ph.stage); f.append(img, cap); return f; }));
        box.hidden = !photos.length;
      }).catch(() => { box.hidden = true; });
    }
  }
  RT.onBuild = buildPanel;
  // «Ход стройки» only when the API has stages of at least one block (the data may come after the scene)
  function syncBuild() { const bm = $('buildMode'); if (bm) bm.hidden = !Object.values((RT.data && RT.data.blocks) || {}).some((b) => b.progress && b.progress.stages && b.progress.stages.length); }

  RT.ready = function () {
    if (failed) return;
    syncBuild();
    { const was = RT.onPick; RT.onPick = (p) => { mergeNote(p); if (was) was(p); }; }
    progress('bundle', 1, 1); progress('sky', 1, 1);
    $('wait').hidden = true;
    document.body.classList.add('rt-ready');
    goQuery();
    if (RT.embedded) {
      const quiet = (fn) => { const was = RT.onPick; RT.onPick = null; try { return fn(); } finally { RT.onPick = was; } };
      RT.onPick = (p) => { mergeNote(p); if (host) host.select(p); };
      RT.embed = {
        time: (k) => RT.time(k),
        zoom: (k) => RT.zoom(k),
        view: (v) => quiet(() => (v === 'home' ? RT.view(0) : RT.pick(v.block, v.floor, v.unit))),
        pause: (on) => { RT.paused = on; },
        film: () => RT.film(),
        // the whole screen of the same page: every control of the tour; back — only the scene again
        full: (on) => {
          if (!on) { if (RT.city && RT.city.walk.on) RT.city.walk.stop(); RT.leave(); }
          RT.embedded = !on;
          document.body.classList.toggle('rt-embed', !on);
          document.body.classList.toggle('rt-hosted', on);
          RT.resized();
          if (on) city();
        },
        refresh: () => loadData().then((d) => { RT.data = d; quiet(() => RT.onData(d)); }).catch(() => { /* the old data stays */ }),
      };
      if (host) {
        RT.toggleFull = () => host.close();
        const back = $('tour-return');
        back.textContent = t('collapse');
        back.addEventListener('click', (e) => { e.preventDefault(); host.close(); });
        // links of the card («Открыть в каталоге», «Забронировать») belong to the page around, not to the frame
        document.addEventListener('click', (e) => { const a = e.target.closest && e.target.closest('a[href]'); if (!a || a === back || a.getAttribute('aria-disabled') === 'true') return; e.preventDefault(); host.link(a.getAttribute('href')); });
        host.ready(RT.embed);
      }
    }
    // In the catalog on a phone the scene stays light: the living city is in the whole tour.
    if (!(RT.embedded && RT.mobile)) city();
  };
  // ?building=&floor=&unit= — the apartment of the link; needs both the scene and the data. A block that is not here: the overview.
  let asked = query.get('building');
  function goQuery() {
    if (!asked || !RT.pick || !document.body.classList.contains('rt-ready') || RT.data.pending) return;
    const code = Object.keys(RT.data.blocks).find((k) => String(RT.data.blocks[k].id) === asked);
    asked = null;
    if (code) RT.pick(code, query.get('floor'), query.get('unit'));
  }
  // The unit of the tour's model → the apartment of the generator (null: no outline or no data — the tour's typical one stays).
  // For the tests (PROMPT_FORMA_CHATGPT, the drawing = the tour): the generated apartment of a block, floor and plan slot.
  // layoutCode — another layout variant of it (v1…v3, PROMPT_PLANHO_GUNOGUN).
  RT.flatAt = (letter, floor, slot, layoutCode) => {
    const api = Object.keys((RT.data && RT.data.units) || {}).filter((k) => k.startsWith(letter + '|' + floor + '|')).map((k) => RT.data.units[k]).find((x) => x.slot === slot);
    return api ? flat(letter, floor, { api: layoutCode ? Object.assign({}, api, { layoutCode }) : api }, { x: 0, z: 0, bx: 0, bz: 0, front: true }) : null;
  };
  function flat(letter, floor, unit, model) {
    const b = RT.data && RT.data.blocks[letter], a = unit && unit.api;
    if (!b || !b.shape || !a || a.slot == null || !a.area || !/^(residential|penthouse)$/i.test(a.kind || '')) return null;
    const all = Object.keys(RT.data.units).filter((k) => k.startsWith(letter + '|' + floor + '|')).map((k) => RT.data.units[k]).sort((x, y) => x.slot - y.slot);
    const slot = all.findIndex((x) => x === a || (x.id != null && x.id === a.id)), areas = all.map((x) => x.area);
    // with the database's site the apartment stands where it is in its block (rich-site.js; flat.js «exact»)
    const site = RT.site ? { pos: b.shape.sitePosition, cx: RT.site.cx, cz: RT.site.cz } : null;
    try { return window.RichCity.makeFlat(S, { block: b.shape, floor, areas, slot, rooms: a.rooms, area: a.area, kind: String(a.kind).toLowerCase(), sides: a.windowSides, layoutCode: a.layoutCode, model, site }, t); } catch (e) { return null; }
  }
  // ---------- the living city ----------
  // People, cars, the street, the yard and the walk (js/rich-city.js, source in tools/tour-city) come after the first picture:
  // the tour is usable at once, the models are added when they are here. Without them the tour stays as it was.
  let cityOn = false, hintOff = 0;
  async function city() {
    if (cityOn) return;
    cityOn = true;
    for (let i = 0; i < 100 && (!RT.env || (RT.data && RT.data.pending)); i++) await new Promise((r) => setTimeout(r, 100));
    if (failed || RT.disposed || !RT.env) return;
    // The apartment inside comes from the plan generator of the catalog: the same files, loaded here only.
    const add = (src) => new Promise((ok, no) => { const e = document.createElement('script'); e.src = src; e.onload = ok; e.onerror = no; document.body.append(e); });
    const plans = (S.geom ? Promise.resolve() : add('/js/geometriya-blok-script.js')).then(() => (S.plans ? true : add('/js/planirovki-data.js'))).then(() => true, () => false);
    const s = document.createElement('script');
    s.src = '/js/rich-city.js';
    s.onload = async () => {
      if (await plans) { RT.flat = flat; if (RT.plansReady) RT.plansReady(); }
      const ui = {
        pad: $('walkPad'),
        change(on) {
          document.body.classList.toggle('rt-walking', on);
          $('walkUI').hidden = !on;
          $('walkHint').hidden = !on; clearTimeout(hintOff);
          if (on) hintOff = setTimeout(() => { $('walkHint').hidden = true; }, 5000);
          if (!on) { $('walkDoor').hidden = true; $('goWalk').focus({ preventScroll: true }); }
        },
        // in the lobby: the lift's cabin or the stairs; the doors themselves open on foot
        door(e) { $('walkDoor').hidden = !e; if (e) $('walkDoor').textContent = t('walk.' + e.kind); },
      };
      try {
        const c = await window.RichCity.start(Object.assign({ quality: RT.quality, mobile: RT.mobile || RT.quality === 'eco', reduced: RT.reduced, t, ui }, RT.env));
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
