/* Rich Tower design (ChatGPT, taken by the owner 17.12): the complex's mark instead of the old logo, and on the home page
   the hero's scene switcher «Панорама / Утро / Ночь» with the links into the 3D tour (tour.html).
   The illustrations are WebP 800/1600/full width with a JPEG fallback (img/rich/), always signed «Концепт · Иллюстрация»
   (docs/DECISIONS.md). Texts — rich.scene.* in js/i18n/*.js. No inline handlers (CSP): addEventListener only. */
(function () {
  'use strict';
  const q = (s, p) => (p || document).querySelector(s);
  const t = (k) => (window.S && S.t ? S.t('rich.scene.' + k) : k);
  // [width, height] of each illustration: the real sizes, no layout shift.
  const PICS = { concept: [1860, 846], day: [1859, 423], night: [1859, 423] };
  const SCENES = [['concept', 'panorama'], ['day', 'morning'], ['night', 'night']];

  function setPicture(pic, kind) {
    const [W, H] = PICS[kind];
    const source = q('source', pic), img = q('img', pic);
    if (!source || !img) return;
    source.type = 'image/webp';
    source.srcset = [800, 1600, W].map((w) => '/img/rich/' + kind + '-' + w + '.webp ' + w + 'w').join(', ');
    img.removeAttribute('srcset');
    img.src = '/img/rich/' + kind + '-1600.jpg';
    img.width = W; img.height = H;
    img.alt = t('alt');
  }

  function markLogos() {
    document.querySelectorAll('.tower-logo,.lg-brand svg,.foot-brand svg').forEach((svg) => {
      const mark = document.createElement('span');
      mark.className = 'rich-mark';
      mark.setAttribute('aria-hidden', 'true');
      svg.replaceWith(mark);
    });
  }

  function heroScenes() {
    if (document.body.dataset.page !== 'home') return;
    const hero = q('.nr-hero'), box = q('.nr-hero-text');
    if (!hero || !box || q('.rt-scenes', box)) return;
    const pic = q('.nr-hero-media picture'), cap = q('.nr-hero-media figcaption');
    if (!pic || !cap) return;
    cap.textContent = t('caption');
    const bar = document.createElement('div');
    bar.className = 'rt-scenes';
    bar.setAttribute('role', 'group');
    bar.setAttribute('aria-label', t('group'));
    const buttons = SCENES.map(([kind, key], i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = t(key);
      b.setAttribute('aria-pressed', String(i === 0));
      b.addEventListener('click', () => {
        setPicture(pic, kind);
        cap.textContent = t('caption'); // the same caption for every illustration
        buttons.forEach((x, j) => x.setAttribute('aria-pressed', String(j === i)));
      });
      return b;
    });
    bar.append(...buttons);
    if (q('.rich-tour-links', box)) { box.append(bar); return; }
    const tour = document.createElement('div');
    tour.className = 'rich-tour-links';
    [[t('enter3d'), '/tour.html'], [t('film'), '/tour.html?film=1']].forEach(([label, url]) => {
      const a = document.createElement('a');
      a.href = url; a.textContent = label;
      tour.append(a);
    });
    box.append(bar, tour);
  }

  function stylePage() { markLogos(); heroScenes(); }
  // The pages draw themselves after the scripts load (and again on a language switch): restyle on the next frame.
  let pending = false;
  new MutationObserver(() => {
    if (pending) return;
    pending = true;
    requestAnimationFrame(() => { pending = false; stylePage(); });
  }).observe(document.body, { subtree: true, childList: true });
  stylePage();
})();
