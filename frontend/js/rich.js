/* Rich Tower design (ChatGPT, taken by the owner 17.12): the complex's mark instead of the old logo, and on the home page
   the hero's scene switcher «День / Вечер / Ночь» with the links into the 3D tour (tour.html).
   The pictures are frames of that tour (img/renders/tour-hero-*, tools/renders), one view at three times of day, signed
   «Визуализация 3D-модели, концепт» (docs/DECISIONS.md, the owner's decision 19.12). Texts — rich.scene.* in js/i18n/*.js. No inline handlers (CSP): addEventListener only. */
(function () {
  'use strict';
  const q = (s, p) => (p || document).querySelector(s);
  const t = (k) => (window.S && S.t ? S.t('rich.scene.' + k) : k);
  const SCENES = ['day', 'evening', 'night'];

  function setPicture(img, kind) {
    const src = (w) => '/img/renders/tour-hero-' + kind + '-' + w + '.webp';
    img.srcset = [800, 1600, 2400].map((w) => src(w) + ' ' + w + 'w').join(', ');
    img.src = src(1600);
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
    const pic = q('.nr-hero-media img');
    if (!pic) return;
    const bar = document.createElement('div');
    bar.className = 'rt-scenes';
    bar.setAttribute('role', 'group');
    bar.setAttribute('aria-label', t('group'));
    const buttons = SCENES.map((kind, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = t(kind);
      b.setAttribute('aria-pressed', String(i === 0));
      b.addEventListener('click', () => {
        setPicture(pic, kind);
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
