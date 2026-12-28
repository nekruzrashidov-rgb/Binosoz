/* CRM → «Каталог» → «Проверка норм» (PROMPT_RICH_TOWER_MAKSIMUM, stage 2), leaders only: the house, its entrances and every
   apartment against the thresholds of norms.json (GET /buildings/{id}/norms), the same report in PDF. Everything is counted
   on the server; here it is only shown. It is a check of a concept, never «соответствует нормам». */
(function () {
  const S = (window.S = window.S || {});
  const h = (...a) => S.h(...a), t = (k, p) => S.t(k, p);
  const num = (v, d) => { const s = String(+(+v).toFixed(d === undefined ? 2 : d)); return S.lang === 'en' ? s : s.replace('.', ','); };
  const own = (o) => o[S.lang] || o.ru;

  // A value with its unit: the share of a window reads as «1 : 8», pieces are a plain number.
  function value(unit, v) {
    if (unit === 'share') return v > 0 ? '1 : ' + num(1 / v, 1) : '0';
    if (unit === 'ratio') return num(v) + ' : 1';
    if (unit === 'pcs') return num(v, 0);
    return num(v) + ' ' + (unit === 'm' ? t('u.m') : unit === 'm2' ? t('u.m2') : t('norms.hours'));
  }
  function note(n) {
    if (!n) return '';
    if (/^(estimate|techLayer|terrace)$/.test(n)) return t('norms.' + n);
    if (/^№ /.test(n)) return t('norms.apt', { n: n.slice(2) });
    return n.split(', ').map((k) => t('plans.room.' + k)).join(', ');
  }
  // The result in words and colour (never colour alone); a soft rule (the sun) is a remark, not a mistake of the plan.
  const mark = (ok, soft) => (ok === null || ok === undefined ? h('span', { class: 'chip' }, t('norms.noData')) : h('span', { class: 'chip ' + (ok ? 'good' : soft ? 'warn' : 'bad') }, t(ok ? 'norms.yes' : 'norms.no')));

  function rulesTable(rules, rows, caption, extra) {
    const wrap = h('div', { class: 'tbl-wrap', tabindex: '0', role: 'region', 'aria-label': caption }, h('table', { class: 'tbl norms-tbl norms-rules' },
      h('thead', null, h('tr', null, ['rule', 'norm', 'ours', 'source', 'result'].map((k) => h('th', { scope: 'col' }, t('norms.' + k))))),
      h('tbody', null, rows.map((r) => {
        const rule = rules[r.key], more = [note(r.note), extra ? extra(r) : ''].filter(Boolean).join('; ');
        return h('tr', { dataset: { rule: r.key } }, h('td', null, own(rule), more ? h('div', { class: 'hint' }, more) : null),
          h('td', { class: 'nowrap', dataset: { label: t('norms.norm') } }, t('norms.' + rule.op, { v: value(rule.unit, r.need) })), h('td', { class: 'nowrap', dataset: { label: t('norms.ours') } }, r.have === null || r.have === undefined ? '—' : value(rule.unit, r.have)),
          h('td', { dataset: { label: t('norms.source') } }, own(rule.source)), h('td', null, mark(r.ok, rule.soft)));
      }))));
    return h('section', { class: 'stack' }, h('h3', { style: { margin: 0 } }, caption), wrap);
  }

  function open(b) {
    const body = h('div', { class: 'stack norms' }, S.skeleton(6, 38));
    const md = S.modal({ title: t('norms.title') + ': ' + b.name, wide: true, body, noFocus: true });
    S.api.norms(b.id).then((r) => { if (md.overlay.isConnected) draw(b, r, body); }).catch((e) => body.replaceChildren(h('div', { class: 'form-err', role: 'alert' }, e.message)));
  }

  function draw(b, r, body) {
    const rules = Object.fromEntries(r.rules.map((x) => [x.key, x]));
    const pane = h('div', { class: 'stack', style: { gap: '22px' } });
    let tab = 'house';
    const tabs = h('div', { class: 'tabs', role: 'group', 'aria-label': t('norms.title') });
    const show = () => {
      tabs.replaceChildren(...[['house', 'norms.tabHouse'], ['flats', 'norms.tabFlats']].map(([k, l]) => h('button', { type: 'button', class: tab === k ? 'on' : '', 'aria-pressed': String(tab === k), onclick: () => { tab = k; show(); tabs.querySelector('.on').focus(); } }, t(l))));
      pane.replaceChildren(...(tab === 'house' ? house() : flats()));
    };
    const house = () => [rulesTable(rules, r.house, t('norms.house'))].concat(r.entrances.map((e) => rulesTable(rules, e.rows, t('norms.entrance', { n: e.number }))));
    const flats = () => [
      rulesTable(rules, r.flatRules.map((x) => ({ key: x.key, need: x.need, have: x.have, note: x.note, ok: x.have === null || x.have === undefined ? null : !x.failed, x })), t('norms.rules'),
        ({ x }) => (x.failed ? t('norms.failed', { n: x.failed, all: x.checked, apt: x.worstNumber }) : '')),
      list()];

    function list() {
      const box = h('div');
      const sel = S.select('norms-filter', [['all', t('norms.all')], ['bad', t('norms.onlyBad')]], 'all');
      const fill = () => {
        const rows = r.flats.filter((f) => sel.value === 'all' || f.failed.length);
        if (!rows.length) { box.replaceChildren(h('p', { class: 'hint', style: { margin: 0 } }, t('norms.none'))); return; }
        box.replaceChildren(h('div', { class: 'tbl-wrap', tabindex: '0', role: 'region', 'aria-label': t('norms.list') }, h('table', { class: 'tbl norms-tbl' },
          h('thead', null, h('tr', null, [t('norms.tabFlats'), t('norms.result'), t('norms.floor'), t('norms.entranceCol'), t('norms.rooms'), t('norms.area'), t('norms.sun')].map((x) => h('th', { scope: 'col' }, x)))),
          h('tbody', null, rows.map((f) => h('tr', { dataset: { apt: f.number } },
            h('td', null, h('button', { type: 'button', class: 'btn ghost sm', 'aria-label': t('norms.apt', { n: f.number }), onclick: () => flat(b, rules, f) }, '№ ' + f.number)),
            h('td', null, mark(!f.failed.length, f.failed.every((k) => rules[k].soft))), h('td', null, f.floor), h('td', null, f.entrance || '—'), h('td', null, f.penthouse ? t('norms.pent') : f.rooms || t('norms.studio')), h('td', { class: 'nowrap' }, value('m2', f.area)),
            h('td', { class: 'nowrap' }, f.sunHours === null || f.sunHours === undefined ? '—' : value('h', f.sunHours))))))));
      };
      sel.addEventListener('change', fill); fill();
      return h('section', { class: 'stack' }, h('div', { class: 'row between' }, h('h3', { style: { margin: 0 } }, t('norms.list')), S.field(t('norms.filter'), sel)), box);
    }

    show();
    body.replaceChildren(
      h('div', { class: 'row between' }, h('span', { class: 'chip warn' }, t('norms.mark')),
        h('button', { type: 'button', class: 'btn', onclick: (e) => S.busy(e.currentTarget, () => S.api.openDoc('/buildings/' + b.id + '/norms.pdf', { lang: S.lang }, t('norms.title')).catch(S.err)) }, t('norms.pdf'))),
      h('p', { class: 'hint', style: { margin: 0 } }, t('norms.note')), tabs, pane);
  }

  function flat(b, rules, f) {
    const body = h('div', { class: 'stack norms' }, S.skeleton(5, 34));
    const title = t('norms.apt', { n: f.number });
    S.modal({ title, wide: true, body, noFocus: true });
    S.api.normsFlat(b.id, f.id).then((r) => body.replaceChildren(h('span', { class: 'chip warn', style: { alignSelf: 'flex-start' } }, t('norms.mark')), rulesTable(rules, r.rows, t('norms.floor') + ' ' + f.floor + ', ' + value('m2', f.area))))
      .catch((e) => body.replaceChildren(h('div', { class: 'form-err', role: 'alert' }, e.message)));
  }

  S.norms = { open };
})();
