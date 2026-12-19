# Живой город 3D-тура

`src/` → `frontend/js/rich-city.js`: `npm ci && npm run build`. Модуль со своей копией three r180 рисуется рендерером `rich-tour.js`.

Модели (`frontend/img/rich/models/`) собраны скриптами из `models/`; исходники (Sketchfab, MakeHuman, Quaternius) в репозиторий не кладутся —
ссылки и лицензии в `frontend/img/rich/CREDITS.md`.

- `cars.mjs` — машины: без логотипов и номеров, кузов + 4 колеса, метры, simplify + meshopt (`-low` — для телефона).
- `bus.py` — свой городской автобус (без марки и надписей): `blender -b --python bus.py`, затем `cars.mjs`.
- `person.py` — человек из `people-cfg.json` в Blender 4.5 + MPFB 2.0.18 (MakeHuman system assets): `blender -b --python person.py -- man1`;
  ретаргет Quaternius Universal Animation Library [Standard]; «Pram» и «Kick» — свои.
- `people.mjs` — сжатие (meshopt + WebP) и `people.json` (рост, скорость шага и бега клипа).
