# img/rich — откуда картинки

| Файл | Что это | Автор / источник | Лицензия |
| --- | --- | --- | --- |
| `sky-4096.webp`, `sky-2048.webp` | Небо 3D-тура (`tour.html`) | «Evening Road 01 (Pure Sky)», Poly Haven — https://polyhaven.com/a/evening_road_01_puresky | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |

Изменения: небо перекодировано из встроенного JPEG в WebP 4096/2048 px. Иллюстрации комплекса (concept, day, night) убраны с сайта
19.12.2026 по решению владельца: вместо них — кадры 3D-тура (`img/renders/tour-*`).

## 3D-модели живого города (`models/`)

Изменения: убраны логотипы, номера и надписи, материалы сведены к цветам вершин, модели упрощены и сжаты (meshopt); кузова перекрашены,
на такси поставлен свой знак «ТАКСИ».

| Файл | Название | Автор | Лицензия | Источник |
|---|---|---|---|---|
| `car-sonata*.glb` | '20 Hyundai Sonata \| Rover | S.K. ([Streetsraker](https://sketchfab.com/Streetsraker)) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | https://sketchfab.com/3d-models/20-hyundai-sonata-rover-60be2868b10147d48b421f261a5b3fed |
| `car-hiace*.glb` | Low Poly 2013 Toyota HiAce | [Alvin.Woodly](https://sketchfab.com/Alvin.Woodly) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | https://sketchfab.com/3d-models/low-poly-2013-toyota-hiace-f83b4ed4d8534efb81def77b6c1b642d |
| `car-elantra*.glb` | Hyundai Elantra N 2021 | juoddr ([juod](https://sketchfab.com/juod)) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | https://sketchfab.com/3d-models/hyundai-elantra-n-2021-c0a4792a5e784b10ae7c095d13980ed2 |
| `car-tucson*.glb` | 2015 Hyundai Tucson | razor24 ([razor24](https://sketchfab.com/razor24)) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | https://sketchfab.com/3d-models/2015-hyundai-tucson-7674a3bd168a451daf73fc0a33d39589 |
| `car-octavia*.glb` | low-poly Škoda Octavia RS 2020 | D_U ([DU1701](https://sketchfab.com/DU1701)) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | https://sketchfab.com/3d-models/low-poly-skoda-octavia-rs-2020-d567807ce57e415ba9a1ffdf07e0cf5b |
| `car-vesta.glb` | Low Poly Lada Vesta | kulonee ([ynesolefru](https://sketchfab.com/ynesolefru)) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | https://sketchfab.com/3d-models/low-poly-lada-vesta-b804fab0498f42be8b40f0201d7ed7c0 |
| `car-vestasw*.glb` | Lada Vesta SW NG | S.K. ([Streetsraker](https://sketchfab.com/Streetsraker)) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | https://sketchfab.com/3d-models/lada-vesta-sw-ng-74d0168d94fd486889f93e7f0c6cd264 |
| `car-volvo*.glb` | Volvo EX30 - Free Low poly | LagzDesign ([LagzDesign](https://sketchfab.com/LagzDesign)) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | https://sketchfab.com/3d-models/volvo-ex30-free-low-poly-5e87758ab84646629ada4f7516f70b95 |
| `car-bus*.glb` | Городской автобус | сделан для проекта (Blender, `tools/tour-city/models/bus.py`) | собственная, проекта | — |
| `man*`, `woman*`, `boy*`, `girl*` | Люди: MakeHuman (MPFB2), MakeHuman system assets | MakeHuman Community | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) | https://static.makehumancommunity.org/assets/assetpacks/makehuman_system_assets.html |
| анимации людей | Universal Animation Library [Standard] | [Quaternius](https://quaternius.com/) | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) | https://quaternius.itch.io/universal-animation-library |

Код: [three.js](https://threejs.org/) r180 (MIT), декодер [meshoptimizer](https://github.com/zeux/meshoptimizer) (MIT).
