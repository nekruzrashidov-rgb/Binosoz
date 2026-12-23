/* «О компании» (KLASS_REMONT_RAQAM PR В): страница /company и блок на главной.
   Всё — из GET /public/{org}/company: описание застройщика, год основания, цифры (только посчитанные из объектов и
   отмеченные владельцем), объекты — внесённые застройщиком и дома платформы. Пусто — блока нет; ничего не выдумываем
   (ни отзывов, ни наград, ни цифр). Анимации — только общее появление при прокрутке (S.site.reveal, prefers-reduced-motion). */
(function () {
  'use strict';
  const S = window.S, h = S.h, t = (k, p) => S.t(k, p);
  let cached = null;
  const load = () => (cached = cached || S.api.company().catch(() => null));

  // Цифры: только те, что пришли (null — не показываем).
  function statsList(st, cls) {
    if (!st) return null;
    const items = [
      st.completedBuildings != null ? [S.fmt.n(st.completedBuildings), t('co.num.buildings')] : null,
      st.completedApartments != null ? [S.fmt.n(st.completedApartments), t('co.num.apartments')] : null,
      st.underConstruction != null ? [S.fmt.n(st.underConstruction), t('co.num.building')] : null
    ].filter(Boolean);
    return items.length ? h('dl', { class: cls || 'co-stats' }, items.map(([v, l]) => h('div', null, h('dt', null, l), h('dd', null, v)))) : null;
  }

  function projectCard(p) {
    const meta = [p.status === 'Completed' ? (p.year ? t('co.doneIn', { y: p.year }) : t('co.status.Completed')) : (p.year ? t('co.dueIn', { y: p.year }) : t('co.status.UnderConstruction')),
      p.apartmentsCount != null ? t('co.apts', { n: S.fmt.n(p.apartmentsCount) }) : null].filter(Boolean).join(' · ');
    return h('li', { class: 'co-card' + (p.photoUrl ? '' : ' co-card--text') },
      p.photoUrl ? h('img', { src: p.photoUrl, alt: p.name, loading: 'lazy', decoding: 'async', width: 480, height: 320 }) : null,
      h('div', { class: 'co-card-body' },
        h('span', { class: 'chip ' + (p.status === 'Completed' ? 'good' : 'info') }, t('co.status.' + p.status)),
        h('h3', null, p.onPlatform && p.buildingId ? h('a', { href: '/apartments?building=' + encodeURIComponent(p.buildingId) }, p.name) : p.name),
        p.address ? h('p', { class: 'muted' }, p.address) : null,
        meta ? h('p', null, meta) : null));
  }

  // Страница /company.
  S.views.company = function (root) {
    const page = h('div', { class: 'page-in nr co-page' });
    root.appendChild(page);
    const body = h('div', { class: 'nr-wrap stack co-body' }, S.skeleton(4, 40));
    page.append(h('section', { class: 'nr-sec co-head' }, h('div', { class: 'nr-wrap' },
      h('nav', { class: 'nr-crumbs', 'aria-label': t('cat.crumbs') }, h('a', { href: '/' }, t('nav.home')), h('span', { 'aria-hidden': 'true' }, '/'), h('span', { 'aria-current': 'page' }, t('nav.company'))),
      S.site.kicker(t('co.kicker')), h('h1', { class: 'nr-page-title' }, t('nav.company')))),
      h('section', { class: 'nr-sec nr-sec--tight' }, body), S.site.footer());
    load().then((c) => {
      const parts = [];
      if (c && (c.about || c.foundedYear)) parts.push(h('div', { class: 'co-about' },
        h('h2', { class: 'nr-h2' }, c.name), c.foundedYear ? h('p', { class: 'co-founded' }, t('co.foundedIn', { y: c.foundedYear })) : null,
        c.about ? c.about.split(/\n{2,}/).map((x) => h('p', { class: 'nr-lead' }, x)) : null));
      const st = c && statsList(c.stats);
      if (st) parts.push(st);
      const done = c ? c.projects.filter((p) => p.status === 'Completed') : [], building = c ? c.projects.filter((p) => p.status !== 'Completed') : [];
      if (done.length) parts.push(h('div', null, h('h2', { class: 'nr-h2' }, t('co.built')), h('ul', { class: 'co-grid' }, done.map(projectCard))));
      if (building.length) parts.push(h('div', null, h('h2', { class: 'nr-h2' }, t('co.building')), h('ul', { class: 'co-grid' }, building.map(projectCard))));
      body.replaceChildren(...(parts.length ? parts : [h('p', { class: 'nr-lead' }, t('co.empty')), h('a', { class: 'btn nr-btn nr-btn--primary', href: '/apartments' }, t('wow.hero.pick'))]));
      if (S.site.reveal) S.site.reveal(page);
    });
  };

  // Блок на главной: описание (первый абзац) и цифры; нет ни того, ни другого — секции нет.
  function homeBlock() {
    const sec = h('section', { class: 'nr-sec', id: 'company', hidden: true });
    load().then((c) => {
      if (!c) return;
      const st = statsList(c.stats, 'co-stats co-stats--home');
      const first = c.about ? c.about.split(/\n{2,}/)[0] : null;
      if (!st && !first) return;
      sec.replaceChildren(h('div', { class: 'nr-wrap nr-split' },
        h('div', { class: 'reveal' }, S.site.kicker(t('co.kicker')), h('h2', { class: 'nr-h2' }, c.name), first ? h('p', { class: 'nr-lead' }, first) : null,
          h('a', { class: 'nr-link', href: '/company' }, t('co.more'), ' ', S.site.arrow())),
        st ? h('div', { class: 'reveal' }, st) : null));
      sec.hidden = false;
      if (S.site.reveal) S.site.reveal(sec);
    });
    return sec;
  }

  S.company = { homeBlock };
})();
