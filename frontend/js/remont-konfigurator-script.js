/* The renovation configurator (XONAI_MAN PR 4): the buyer picks, room by room, the developer's materials — walls, floor,
   ceiling, doors, tiles, splash, plumbing, sockets — and sees them in 3D at once; the estimate on the right is the server's:
   the room's areas from the plan (floor, walls without the openings, ceiling) × the catalogue's price; no price — «по запросу».
   Ready sets are the styles (Модерн / Классика / Тёмная) of the developer's materials, or «Свой». A signed-in buyer of this
   apartment saves variants, compares two, shares a read-only link, downloads the PDF and sends one to the developer.
   On a phone the 3D comes by a button. Loaded only when the configurator opens (S.renovation.open). Honesty: colours on
   the screen may differ; the estimate is preliminary — the final one after measuring. */
(function () {
  'use strict';
  const S = window.S, h = S.h, t = S.t;
  const CATS = ['WallPaint', 'Wallpaper', 'Floor', 'Ceiling', 'Door', 'BathTile', 'KitchenSplash', 'Plumbing', 'Sockets'];
  const SURFACE = { WallPaint: 'walls', Wallpaper: 'walls', BathTile: 'walls', Floor: 'floor', Ceiling: 'ceiling' };
  const WET = ['bath', 'wc'];
  const STYLES = ['Modern', 'Classic', 'Dark'];
  const phone = () => !!(window.matchMedia && matchMedia('(max-width: 820px)').matches);
  const roomName = (key) => t('rr.room.' + String(key).replace(/\d+$/, ''), {}, key) + (/\d$/.test(key) ? ' ' + key.match(/\d+$/)[0] : '');
  const catsOf = (key) => CATS.filter((c) => (c === 'BathTile' || c === 'Plumbing' ? WET.includes(key) : c === 'KitchenSplash' ? key === 'kitchen' : true));

  // ---------- 3D: Three r128 from cdnjs (as the CRM's 3D), the apartment of the plan generator ----------
  let three = null;
  function loadThree() {
    if (window.THREE) return Promise.resolve(window.THREE);
    if (three) return three;
    three = new Promise((ok, no) => { const el = document.createElement('script'); el.src = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js'; el.onload = () => ok(window.THREE); el.onerror = no; document.head.append(el); })
      .catch((e) => { three = null; throw e; });
    return three;
  }
  function viewer(holder, lay) {
    const box = h('div', { class: 'rr-3d', role: 'img', 'aria-label': t('rr.view3d') });
    holder.replaceChildren(box, h('p', { class: 'rr-note' }, t('rr.note3d')));
    const api = { set() {}, dispose() {} };
    loadThree().then((T) => {
      if (!box.isConnected || !S.House3D || !S.House3D.interior) return;
      const built = S.House3D.interior.build(T, lay, { finish: 'turnkey' });
      built.setFurniture(false); built.setCeiling(false);
      const scene = new T.Scene(); scene.background = new T.Color(0xf3f1ec);
      scene.add(new T.HemisphereLight(0xffffff, 0xb8ad9c, 0.9)); const sun = new T.DirectionalLight(0xffffff, 0.6); sun.position.set(6, 12, 8); scene.add(sun);
      scene.add(built.group);
      const w = box.clientWidth || 600, hh = box.clientHeight || 380;
      const cam = new T.PerspectiveCamera(42, w / hh, 0.1, 200);
      const R = Math.max(lay.w, lay.d) * 1.35 + 3; let yaw = 0.7, pitch = 0.95;
      const place = () => { cam.position.set(Math.sin(yaw) * Math.cos(pitch) * R, Math.sin(pitch) * R, Math.cos(yaw) * Math.cos(pitch) * R); cam.lookAt(0, 0, 0); };
      const renderer = new T.WebGLRenderer({ antialias: true }); renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1)); renderer.setSize(w, hh);
      box.append(renderer.domElement);
      let drag = null; const draw = () => { place(); renderer.render(scene, cam); };
      renderer.domElement.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY }; renderer.domElement.setPointerCapture(e.pointerId); });
      renderer.domElement.addEventListener('pointermove', (e) => { if (!drag) return; yaw -= (e.clientX - drag.x) * 0.01; pitch = Math.min(1.45, Math.max(0.35, pitch + (e.clientY - drag.y) * 0.01)); drag = { x: e.clientX, y: e.clientY }; draw(); });
      renderer.domElement.addEventListener('pointerup', () => { drag = null; });
      const loader = new T.TextureLoader();
      const matOf = (m) => {
        const mat = new T.MeshStandardMaterial({ color: new T.Color(m.color).convertSRGBToLinear(), roughness: 0.8 });
        if (m.textureUrl) {
          loader.load(S.fileSrc ? S.fileSrc(m.textureUrl) : m.textureUrl, (tx) => { tx.wrapS = tx.wrapT = T.RepeatWrapping; const k = 1 / (+m.tileSizeM || 1); tx.repeat.set(k, k); mat.map = tx; mat.color.set(0xffffff); mat.needsUpdate = true; draw(); });
        }
        return mat;
      };
      api.set = (room, cat, m) => {
        const surface = SURFACE[cat];
        if (surface === 'floor') built.floors.forEach((f) => { const r = built.rooms[f.userData.room]; if (r && r.key === room) f.material = matOf(m); });
        // walls and ceiling: one colour for the whole apartment in 3D (the estimate is still by room)
        else if (surface === 'walls') built.materials.wall.color.set(m.color).convertSRGBToLinear();
        else if (surface === 'ceiling') { built.materials.ceiling.color.set(m.color).convertSRGBToLinear(); }
        draw();
      };
      api.dispose = () => { renderer.dispose(); };
      draw();
    }).catch(() => { holder.replaceChildren(h('p', { class: 'rr-note' }, t('rr.no3d'))); });
    return api;
  }

  // ---------- the configurator ----------
  async function open(o) {
    const a = o.apartment;
    const body = h('div', { class: 'rr' }, S.skeleton(4, 40));
    const md = S.modal({ title: t('rr.title', { unit: S.unitName(a) }), body, wide: true, actions: [] });
    let rooms, materials;
    try {
      [rooms, materials] = await Promise.all([S.api.apartmentRooms(a.id), S.api.renovationMaterials(o.buildingId)]);
    } catch (e) { body.replaceChildren(h('p', { class: 'form-err' }, e.message)); return; }
    if (!materials.length) { body.replaceChildren(h('p', { class: 'hint' }, t('rr.noMaterials'))); return; }
    const byCat = (c) => materials.filter((m) => m.category === c);
    // choice: { 'room|cat': { materialId, quantity } }
    const pick = {};
    if (o.variant) o.variant.selections.forEach((x) => { pick[x.room + '|' + x.category] = { materialId: x.materialId, quantity: x.quantity }; });
    let room = rooms.rooms[0].key, cat = catsOf(room)[0], style = null, estimate = null;
    const selections = () => Object.keys(pick).map((k) => { const [r, c] = k.split('|'); return { room: r, category: c, materialId: pick[k].materialId, quantity: pick[k].quantity == null ? null : +pick[k].quantity }; });

    const view = h('div', { class: 'rr-view' });
    const lay = o.layout || null;
    let v3d = { set() {}, dispose() {} };
    const show3d = () => { if (lay) v3d = viewer(view, lay); else view.replaceChildren(h('p', { class: 'rr-note' }, t('rr.no3d'))); applyAll(); };
    if (phone()) view.replaceChildren(h('button', { class: 'btn nr-btn', type: 'button', onclick: show3d }, t('rr.show3d')));
    else show3d();
    function applyAll() { Object.keys(pick).forEach((k) => { const [r, c] = k.split('|'); const m = materials.find((x) => x.id === pick[k].materialId); if (m) v3d.set(r, c, m); }); }

    const roomTabs = h('div', { class: 'rr-rooms', role: 'tablist', 'aria-label': t('rr.rooms') });
    const catTabs = h('div', { class: 'rr-cats', role: 'tablist', 'aria-label': t('rr.categories') });
    const swatches = h('div', { class: 'rr-swatches' });
    const styles = h('div', { class: 'rr-styles', role: 'group', 'aria-label': t('rr.sets') });
    const sum = h('div', { class: 'rr-sum', 'aria-live': 'polite' });
    const actions = h('div', { class: 'rr-actions' });

    function drawRooms() {
      roomTabs.replaceChildren(...rooms.rooms.map((r) => h('button', { type: 'button', role: 'tab', class: 'rr-tab', 'aria-selected': String(r.key === room),
        onclick: () => { room = r.key; if (!catsOf(room).includes(cat)) cat = catsOf(room)[0]; drawRooms(); drawCats(); drawSwatches(); } }, roomName(r.key), h('small', null, S.fmt.area(r.floor)))));
    }
    function drawCats() {
      catTabs.replaceChildren(...catsOf(room).map((c) => h('button', { type: 'button', role: 'tab', class: 'rr-tab', 'aria-selected': String(c === cat), onclick: () => { cat = c; drawCats(); drawSwatches(); } }, t('rr.cat.' + c))));
    }
    function drawSwatches() {
      const list = byCat(cat), key = room + '|' + cat, cur = pick[key];
      const qty = !SURFACE[cat] ? S.input('quantity', { type: 'number', min: 0, max: 1000, step: cat === 'KitchenSplash' ? '0.5' : '1', inputmode: 'decimal', value: cur && cur.quantity != null ? cur.quantity : 1, 'aria-label': t('rr.quantity') }) : null;
      if (qty) qty.addEventListener('change', () => { if (pick[key]) { pick[key].quantity = +qty.value; recount(); } });
      swatches.replaceChildren(
        list.length ? h('div', { class: 'rr-grid' }, list.map((m) => h('button', { type: 'button', class: 'rr-swatch' + (cur && cur.materialId === m.id ? ' on' : ''), 'aria-pressed': String(!!(cur && cur.materialId === m.id)), disabled: !m.inStock,
          onclick: () => { pick[key] = { materialId: m.id, quantity: qty ? +qty.value : null }; style = null; v3d.set(room, cat, m); drawSwatches(); drawStyles(); recount(); } },
          h('span', { class: 'rr-chip', style: m.textureUrl ? { backgroundImage: 'url("' + (S.fileSrc ? S.fileSrc(m.textureUrl) : m.textureUrl) + '")' } : { background: m.color } }),
          h('span', { class: 'rr-sw-name' }, m.name),
          h('span', { class: 'rr-sw-price' }, m.price == null ? t('rr.onRequest') : S.fmt.money(m.price, m.currency) + ' / ' + t(m.unit === 'M2' ? 'u.m2' : 'rr.piece')),
          m.inStock ? null : h('span', { class: 'rr-sw-out' }, t('rr.outOfStock'))))) : h('p', { class: 'hint' }, t('rr.noneInCat')),
        qty ? S.field(t('rr.quantity'), qty, cat === 'KitchenSplash' ? t('rr.splashHint') : null) : h('p', { class: 'rr-note' }, t('rr.areaHint', { s: t('rr.surface.' + SURFACE[cat]) })),
        cur ? h('button', { class: 'nr-link', type: 'button', onclick: () => { delete pick[key]; drawSwatches(); recount(); } }, t('rr.clear')) : null);
    }
    function drawStyles() {
      styles.replaceChildren(...STYLES.filter((s) => materials.some((m) => m.style === s)).map((s) => h('button', { type: 'button', class: 'nr-pill', 'aria-pressed': String(style === s), onclick: () => applyStyle(s) }, t('rr.style.' + s))),
        h('button', { type: 'button', class: 'nr-pill', 'aria-pressed': String(style === null && Object.keys(pick).length > 0), onclick: () => { style = null; drawStyles(); } }, t('rr.style.own')));
    }
    // A ready set: in every room, for every category it has, the first in-stock material of that style.
    function applyStyle(s) {
      style = s;
      rooms.rooms.forEach((r) => catsOf(r.key).forEach((c) => { const m = materials.find((x) => x.category === c && x.style === s && x.inStock); if (m) pick[r.key + '|' + c] = { materialId: m.id, quantity: SURFACE[c] ? null : 1 }; }));
      applyAll(); drawSwatches(); drawStyles(); recount();
    }
    let timer = null;
    function recount() { clearTimeout(timer); timer = setTimeout(async () => {
      try { estimate = await S.api.renovationEstimate(a.id, selections()); drawSum(); } catch (e) { sum.replaceChildren(h('p', { class: 'form-err' }, e.message)); }
    }, 250); }
    function drawSum() {
      const e = estimate; if (!e) { sum.replaceChildren(h('p', { class: 'hint' }, t('rr.pickHint'))); return; }
      const byRoom = {};
      e.lines.forEach((l) => { (byRoom[l.room] = byRoom[l.room] || []).push(l); });
      sum.replaceChildren(
        h('h3', null, t('rr.estimate')),
        ...Object.keys(byRoom).map((r) => h('div', { class: 'rr-room-sum' }, h('b', null, roomName(r)),
          h('ul', null, byRoom[r].map((l) => h('li', { 'data-cat': l.category }, h('span', null, t('rr.cat.' + l.category) + ': ' + l.material + ' · ' + (l.unit === 'M2' ? S.fmt.area(l.quantity) : S.fmt.n(l.quantity) + ' ' + t('rr.piece'))),
            h('span', { class: 'rr-line-sum' }, l.sum == null ? t('rr.onRequest') : S.fmt.money(l.sum, l.currency))))))),
        h('div', { class: 'rr-total' }, e.totals.length ? e.totals.map((x) => h('div', null, h('span', null, t('rr.total')), h('b', { class: 'rr-total-sum' }, S.fmt.money(x.sum, x.currency)))) : h('span', null, t('rr.onRequest'))),
        e.hasOnRequest ? h('p', { class: 'rr-note' }, t('rr.someOnRequest')) : null,
        h('p', { class: 'rr-note' }, t('rr.preliminary') + (e.heightEstimated ? ' ' + t('rr.heightEstimate', { h: S.fmt.n(e.ceilingHeight) }) : '')),
        h('p', { class: 'rr-note' }, t('rr.colorsNote')));
    }
    function drawActions() {
      if (!o.canSave) { actions.replaceChildren(h('p', { class: 'hint' }, t('rr.loginToSave'))); return; }
      const name = S.input('variantName', { value: o.variant ? o.variant.name : t('rr.defaultName'), maxlength: 100, 'aria-label': t('rr.variantName') });
      const save = h('button', { class: 'btn', type: 'button' }, t('rr.save'));
      save.addEventListener('click', () => S.busy(save, async () => {
        try { const v = await S.api.saveRenovationVariant(o.variant && o.variant.status === 'Draft' ? o.variant.id : null, { apartmentId: a.id, name: name.value.trim(), selections: selections() });
          o.variant = v; S.toast(t('rr.saved'), 'ok'); drawActions(); } catch (er) { S.err(er); }
      }));
      const v = o.variant;
      actions.replaceChildren(h('div', { class: 'row', style: { gap: '8px', flexWrap: 'wrap', alignItems: 'flex-end' } }, S.field(t('rr.variantName'), name), save),
        v ? h('div', { class: 'row', style: { gap: '8px', flexWrap: 'wrap' } },
          h('button', { class: 'btn ghost', type: 'button', onclick: async () => { const url = location.origin + '/apartments?remontShare=' + v.shareToken; try { await navigator.clipboard.writeText(url); S.toast(t('rr.linkCopied'), 'ok'); } catch (e) { S.modal({ title: t('rr.share'), body: h('input', { class: 'inp', value: url, readonly: true, 'aria-label': t('rr.share') }) }); } } }, t('rr.share')),
          h('button', { class: 'btn ghost', type: 'button', onclick: (e) => S.busy(e.currentTarget, () => S.api.openDoc('/cabinet/renovation-variants/' + v.id + '/pdf', null, 'PDF').catch(S.err)) }, t('rr.pdf')),
          v.status === 'Draft' || v.status === 'Rejected' ? h('button', { class: 'btn', type: 'button', onclick: async (e) => { const btn = e.currentTarget; if (!(await S.confirm(t('rr.sendConfirm'), t('rr.send')))) return; S.busy(btn, async () => { try { o.variant = await S.api.sendRenovationVariant(v.id); S.toast(t('rr.sentToast'), 'ok'); drawActions(); } catch (er) { S.err(er); } }); } }, t('rr.send')) : h('span', { class: 'chip' }, t('rr.status.' + v.status))) : null);
    }

    body.replaceChildren(h('div', { class: 'rr-layout' },
      h('div', { class: 'rr-left' }, view, styles),
      h('div', { class: 'rr-right' }, roomTabs, catTabs, swatches, sum, actions)));
    drawRooms(); drawCats(); drawSwatches(); drawStyles(); drawActions();
    if (Object.keys(pick).length) recount(); else drawSum();
    return md;
  }

  // Two saved variants side by side: the totals and each room's lines (for «Сравнить»).
  function compare(a, b) {
    const col = (v) => h('section', { class: 'rr-cmp-col' }, h('h3', null, v.name),
      h('ul', null, v.estimate.lines.map((l) => h('li', null, roomName(l.room) + ' · ' + t('rr.cat.' + l.category) + ': ' + l.material + ' — ' + (l.sum == null ? t('rr.onRequest') : S.fmt.money(l.sum, l.currency))))),
      h('p', { class: 'rr-total' }, t('rr.total') + ' ', v.estimate.totals.map((x) => S.fmt.money(x.sum, x.currency)).join(' + ') || t('rr.onRequest')));
    S.modal({ title: t('rr.compare'), wide: true, body: h('div', { class: 'rr-cmp' }, col(a), col(b)) });
  }

  S.renovation = { open, compare, roomName };
})();
