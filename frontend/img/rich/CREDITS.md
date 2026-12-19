# img/rich — откуда картинки

| Файл | Что это | Автор / источник | Лицензия |
| --- | --- | --- | --- |
| `sky-4096.webp`, `sky-2048.webp` | Небо 3D-тура (`tour.html`) | «Evening Road 01 (Pure Sky)», Poly Haven — https://polyhaven.com/a/evening_road_01_puresky | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
| `concept-*.webp`, `concept-1600.jpg` | Иллюстрация комплекса, «Панорама» на главной | Иллюстрация, подготовленная для проекта (дизайн ChatGPT, принят владельцем 17.12.2026) | собственная, проекта |
| `day-*.webp`, `day-1600.jpg` | Иллюстрация «Утро» на главной | то же | собственная, проекта |
| `night-*.webp`, `night-1600.jpg` | Иллюстрация «Ночь» на главной | то же | собственная, проекта |

Изменения: небо перекодировано из встроенного JPEG в WebP 4096/2048 px; иллюстрации — WebP 800/1600/полная ширина
(1860 и 1859 px, больше исходника не увеличиваем) и JPEG 1600 как запасной вариант.
Иллюстрации — не фотографии и не рендеры 3D-модели: на сайте под ними всегда подпись «Концепт · Иллюстрация».

## 3D-модели живого города (`models/`)

Изменения: убраны логотипы, номера и надписи, материалы сведены к цветам вершин, модели упрощены и сжаты (meshopt); кузова перекрашены,
на такси поставлен свой знак «ТАКСИ».

| Файл | Название | Автор | Лицензия | Источник |
|---|---|---|---|---|
| `car-sonata*.glb` | '20 Hyundai Sonata \| Rover | S.K. ([Streetsraker](https://sketchfab.com/Streetsraker)) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | https://sketchfab.com/3d-models/20-hyundai-sonata-rover-60be2868b10147d48b421f261a5b3fed |
| `car-hiace*.glb` | Low Poly 2013 Toyota HiAce | [Alvin.Woodly](https://sketchfab.com/Alvin.Woodly) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | https://sketchfab.com/3d-models/low-poly-2013-toyota-hiace-f83b4ed4d8534efb81def77b6c1b642d |
| `car-bus*.glb` | Городской автобус | сделан для проекта (Blender, `tools/tour-city/models/bus.py`) | собственная, проекта | — |
| `man*`, `woman*`, `boy*`, `girl*` | Люди: MakeHuman (MPFB2), MakeHuman system assets | MakeHuman Community | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) | https://static.makehumancommunity.org/assets/assetpacks/makehuman_system_assets.html |
| анимации людей | Universal Animation Library [Standard] | [Quaternius](https://quaternius.com/) | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) | https://quaternius.itch.io/universal-animation-library |

Код: [three.js](https://threejs.org/) r180 (MIT), декодер [meshoptimizer](https://github.com/zeux/meshoptimizer) (MIT).
