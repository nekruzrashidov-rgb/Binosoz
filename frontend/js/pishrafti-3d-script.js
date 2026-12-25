/* «3D-прогресс стройки» в CRM (владелец, админ объекта, контент): 3D-модель дома на движке каталога (S.House3D) и
   полупрозрачная заливка, поднимающаяся по высоте дома до общего процента готовности — простого среднего по этапам
   «Хода стройки» (то же число, что в карточке проекта). Только общий процент, не этажи. Нет этапов — нет заливки и нет
   3D-прогресса: ничего не подставляется. Публичный сайт этот модуль не подключает. */
(function () {
  const S = (window.S = window.S || {});
  const h = (...a) => S.h(...a);
  const t = (...a) => S.t(...a);
  const ROLES = ['Content', 'Owner', 'ObjectAdmin'];

  const allowed = () => !!(S.api && S.api.user && !S.isDemo() && (S.api.user.roles || []).some((r) => ROLES.includes(r)));

  // Three.js r128 (cdnjs, allowed by the CSP) and the catalog's 3D engine — only when the model is asked for.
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

  // The overall percent as on the server (ConstructionService): the average of the stages, rounded. No stages — null.
  const overall = (stages) => (stages.length ? Math.round(stages.reduce((s, x) => s + (+x.percent || 0), 0) / stages.length) : null);

  // The building as the catalog draws it: its own outline when it has one, otherwise the plain block by the floors count.
  async function modelOf(buildingId) {
    const b = await S.api.building(buildingId);
    const floors = await S.api.floors(buildingId).catch(() => []);
    const units = floors.length ? await S.api.allApartments(floors).catch(() => []) : [];
    const code = b.blockCode || 'P';
    const complex = b.footprint ? { site: null, blocks: [{ id: b.id, code, name: b.name, footprint: b.footprint, position: b.sitePosition || { x: 0, y: 0, rotationDeg: 0 },
      setbacks: b.setbacks || [], wings: b.wings || null, floors: b.floorsCount || Math.max(1, ...floors.map((f) => f.number)), elevators: b.elevators || null, amenities: [] }] } : null;
    const list = units.map((a) => ({ id: a.id, block: complex ? code : null, floor: a.floor, planSlot: a.planSlot, number: a.number, status: a.status, rooms: a.rooms, area: a.area, kind: a.kind }));
    return { building: b, complex, list, floors: Math.max(1, b.floorsCount || 0, ...floors.map((f) => f.number)) };
  }

  // The block: the percent and its source, the 3D stage with the fill, the honest notes. stages — from S.api.stages (optional).
  function view(buildingId, opts) {
    const o = opts || {};
    const stage = h('div', { class: 'p3d-stage' });
    const badge = h('div', { class: 'p3d-badge', hidden: true });
    const note = h('p', { class: 'muted p3d-note' });
    const head = h('div', { class: 'p3d-head' });
    const el = h('div', { class: 'p3d stack' }, head, h('div', { class: 'p3d-wrap' }, stage, badge), note);
    let house = null, alive = true;

    (async function init() {
      stage.replaceChildren(S.skeleton(1, 300));
      try {
        const stages = o.stages || await S.api.stages(buildingId);
        const pct = overall(stages);
        if (pct == null) {
          // Honest data: no stages — no 3D progress, no made-up 0 % or 100 %.
          head.replaceChildren(h('b', null, t('p3d.title')));
          stage.replaceWith(h('div', { class: 'empty card' }, t('p3d.noStages')));
          note.textContent = '';
          return;
        }
        head.replaceChildren(h('b', null, t('p3d.title')), h('span', { class: 'muted' }, ' · ', t('p3d.overall', { p: pct, n: stages.length })));
        badge.textContent = pct + '%'; badge.hidden = false;
        badge.setAttribute('aria-label', t('p3d.overall', { p: pct, n: stages.length }));
        note.textContent = t('p3d.note');
        const m = await modelOf(buildingId);
        await load3d();
        if (!alive) return;
        stage.replaceChildren();
        house = S.House3D.create(stage, { floors: m.floors, view: true });
        house.setData(m.list, m.complex);
        house.setProgress(pct);
        house.setAutoRotate && house.setAutoRotate(true);
      } catch (e) {
        S.logError && S.logError(e);
        stage.replaceChildren(h('div', { class: 'empty' }, t('house.no3d')));
      }
    })();

    return { el, destroy() { alive = false; if (house && house.destroy) house.destroy(); house = null; } };
  }

  // A window with the block (from the project card: the owner's short menu has no «Ход стройки»).
  function open(building) {
    const v = view(building.id);
    S.modal({ title: t('p3d.title') + ' — ' + (building.name || ''), wide: true, body: v.el, onClose: () => v.destroy() });
  }

  S.progress3d = { allowed, view, open, overall };
})();
