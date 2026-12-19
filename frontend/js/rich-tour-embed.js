/* The 3D tour inside another page of the site (the catalog's «3D-модель дома»): RT.mount(el, options) / RT.unmount().
   The tour is the same page, /tour.html, in a frame of the same origin with ?embed=1 (docs/DECISIONS.md, «Один 3D на сайте»):
   its bundle, styles and element ids stay its own, the GPU memory goes with the frame. The two pages talk directly, without
   messages: the frame reads its host from the element (frameElement.rtHost), the host calls the tour's RT.embed.
   options: { building, floor, unit, time, mode: 'embed', data: () => ({ blocks, units, rate }), onSelect(pick), onReady(), onFail(),
   onClose() — the tour asks to leave the whole screen, onLink(href) — a link of its card }. The whole screen itself is the page's
   (tourStage in sahifai-asosi-script.js): handle.full(true) only shows all the controls of the tour. */
(function () {
  'use strict';
  const RT = (window.RT = window.RT || {});
  let current = null;
  // /tour.html with the same building, floor and unit: «Открыть 3D».
  RT.url = function (o) {
    const q = new URLSearchParams();
    ['building', 'floor', 'unit'].forEach((k) => { if (o && o[k] != null && o[k] !== '') q.set(k, String(o[k])); });
    const s = q.toString();
    return '/tour.html' + (s ? '?' + s : '');
  };
  RT.unmount = function () {
    if (!current) return;
    const c = current; current = null;
    if (c.seen) c.seen.disconnect();
    try { if (c.win() && c.win().RT && c.win().RT.dispose) c.win().RT.dispose(); } catch (e) { /* already gone */ }
    c.frame.remove();
  };
  RT.mount = function (el, o) {
    RT.unmount();
    o = o || {};
    const frame = document.createElement('iframe');
    const wait = []; // calls made before the scene is ready; only the last one of each kind matters
    let api = null;
    const win = () => frame.contentWindow;
    const call = (name, ...args) => {
      if (api) return api[name](...args);
      const i = wait.findIndex((w) => w[0] === name);
      if (i >= 0) wait.splice(i, 1);
      wait.push([name, ...args]);
      return undefined;
    };
    frame.className = 'rt-embed-frame';
    frame.title = o.title || '3D';
    frame.setAttribute('allow', 'fullscreen');
    frame.rtHost = {
      data: o.data || null,
      ready(embed) { api = embed; wait.splice(0).forEach(([n, ...a]) => api[n](...a)); if (o.onReady) o.onReady(); },
      fail() { if (o.onFail) o.onFail(); },
      select(pick) { if (o.onSelect) o.onSelect(pick); },
      close() { if (o.onClose) o.onClose(); },
      link(href) { if (o.onLink) o.onLink(href); else location.href = href; },
    };
    frame.src = RT.url(o).replace(/\?|$/, (m) => '?embed=1' + (m ? '&' : ''));
    el.append(frame);
    const c = (current = { frame, win, seen: null });
    // A frame that is off the screen does not draw.
    if ('IntersectionObserver' in window) {
      c.seen = new IntersectionObserver((es) => call('pause', !es[es.length - 1].isIntersecting), { rootMargin: '100px' });
      c.seen.observe(el);
    }
    return {
      frame,
      ready: () => !!api,
      setTime: (k) => call('time', k),
      zoom: (k) => call('zoom', k),
      home: () => call('view', 'home'),
      block: (code) => call('view', code ? { block: code } : 'home'),
      select: (pick) => call('view', pick), // { block, floor, unit }
      full: (on) => call('full', on),
      film: () => call('film'),
      refresh: () => call('refresh'), // the host's data changed (a booking)
      state: () => (api ? win().RT.state() : null),
      destroy: () => { if (current === c) RT.unmount(); },
    };
  };
})();
