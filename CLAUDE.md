# Binosoz — Платформа для застройщика

## Что это
SaaS-платформа для продажи квартир в новостройках. Три клиента на одном backend:
1. **Публичный сайт** — 3D-модель дома, каталог квартир, калькулятор рассрочки, заявка.
2. **CRM для сотрудников** — лиды, брони, сделки, платежи, документы, чат.
3. **Личный кабинет покупателя** — свои сделки, график платежей, документы, чат с менеджером.

## Стек
- **Backend:** .NET 10 LTS, ASP.NET Core Web API, PostgreSQL 18, EF Core 10 (Npgsql)
- **Auth:** ASP.NET Core Identity + JWT (access 15 мин, refresh 30 дней, ротация)
- **Фоновые задачи:** Hangfire (PostgreSQL-хранилище, схема `hangfire`)
- **Чат:** SignalR (хаб `/hubs/chat`)
- **PDF:** QuestPDF (Community-лицензия)
- **Excel:** ClosedXML (импорт квартир)
- **Валидация:** FluentValidation
- **Логи:** Serilog
- **API-документация:** Swagger (OpenAPI, отключён в Production)
- **Тесты:** xUnit + Testcontainers (postgres:18)
- **Frontend:** Vanilla JavaScript (без сборщика), HTML/CSS статика
- **Деплой:** Docker Compose + Caddy (reverse proxy)
- **CI:** GitHub Actions (`.github/workflows/ci.yml`)

## Структура проекта
```
Binosoz/
├── CLAUDE.md                  ← этот файл
├── .env / .env.example        ← переменные окружения (секреты только здесь)
├── docker-compose.yml         ← dev
├── docker-compose.prod.yml    ← prod
├── deploy/Caddyfile           ← reverse proxy (prod)
├── run.cmd / run.ps1          ← запуск API + сайта для разработки
├── docs/
│   ├── TZ.md                  ← полное техзадание
│   ├── DECISIONS.md           ← все принятые решения с обоснованием
│   ├── RESULT.md              ← что реализовано (по ролям и этапам)
│   ├── API_CONTRACT.md        ← все эндпоинты API
│   ├── SECURITY.md            ← модель угроз и меры защиты
│   ├── DEPLOY.md              ← инструкция по деплою
│   ├── DEMO_SCRIPT.md         ← сценарий показа жюри на 3 минуты (RU + TJ)
│   ├── design/                ← макет «Некруз Резиденс» (7 экранов, HTML) — образец дизайна сайта
│   └── exam/                  ← разбор проекта по частям (таджикский), для защиты
├── backend/
│   ├── Sitora.sln
│   ├── src/
│   │   ├── Sitora.Domain/         ← ядро: сущности, DTO, интерфейсы, исключения
│   │   │   ├── Entities/          ← Apartment, AppUser, AuditLog, Booking, Building,
│   │   │   │                         ChatMessage, ConstructionStage, Customer, Deal,
│   │   │   │                         Document, EmailCode, ExchangeRate, Floor, Lead,
│   │   │   │                         Notification, Organization, Payment, PaymentPlan,
│   │   │   │                         RefreshToken, SmsCode, Worker (усто) + WorkerAttendance (явка),
│   │   │   │                         ConstructionMaterial (материалы квартиры), Wallet (демо-кошелёк покупателя)
│   │   │   ├── Enums/             ← ApartmentStatus, BookingStatus, DealStage,
│   │   │   │                         LeadStatus, Currency, UserRole
│   │   │   ├── DTOs/              ← запросы и ответы API
│   │   │   ├── Interfaces/        ← IBookingService, IDealService, IPaymentService,
│   │   │   │                         ISmsSender, INotificationSender, IFileStorage,
│   │   │   │                         IRateProvider, IPdfGenerator, IAuditService
│   │   │   └── Exceptions/        ← NotFoundException, ConflictException,
│   │   │                             ForbiddenException, BusinessRuleException,
│   │   │                             UnauthorizedException
│   │   ├── Sitora.Infrastructure/ ← реализация: база, сервисы, интеграции
│   │   │   ├── Data/
│   │   │   │   ├── AppDbContext.cs
│   │   │   │   ├── Configurations/ ← EF конфигурации сущностей
│   │   │   │   ├── Migrations/     ← миграции EF Core (56)
│   │   │   │   └── Seed/           ← сидер (Development-данные)
│   │   │   ├── Services/           ← вся бизнес-логика:
│   │   │   │   AuthService.cs      (675 строк: email OTP, SMS, JWT, refresh, lockout)
│   │   │   │   BookingService.cs   (бронь: partial unique index + FOR UPDATE)
│   │   │   │   CatalogService.cs   (дома, этажи, квартиры, импорт Excel)
│   │   │   │   ChatService.cs      (история, SignalR)
│   │   │   │   CrmService.cs       (пайплайн, конверсия лида)
│   │   │   │   DealService.cs      (сделки, скидки, отмена)
│   │   │   │   DocumentService.cs  (загрузка, подписанные ссылки)
│   │   │   │   ContractService.cs  (договор из шаблона: поля {{…}}, сумма прописью, номер по маске, PDF)
│   │   │   │   PaymentService.cs   (платежи, сторно, пересчёт по курсу)
│   │   │   │   StatementService.cs (акт сверки, PDF)
│   │   │   │   ...
│   │   │   ├── Integrations/       ← Telegram (TelegramNotifier, Bot API; TelegramGatewayClient — коды входа), SMS (заглушка),
│   │   │   │                          курс НБТ (NbtRateProvider, XML nbt.tj), QuestPDF, файлы (диск/S3)
│   │   │   ├── Jobs/               ← ExpireBookingsJob, UpdateRatesJob, PaymentReminderJob, OverduePaymentJob, BookingExpiryNoticeJob, DebtNoticeJob, ConstructionReportJob (Hangfire)
│   │   │   └── Security/           ← JwtTokenService, EncryptionService (AES-256-GCM)
│   │   └── Sitora.WebApi/          ← HTTP-слой
│   │       ├── Controllers/        ← 43 файла тонких контроллеров (принял DTO → сервис → ответ)
│   │       ├── Hubs/ChatHub.cs     ← SignalR: JoinDeal, SendMessage, messageReceived
│   │       ├── Middleware/         ← DomainExceptionHandler, SecurityHeadersMiddleware,
│   │       │                          ImpersonationAuditMiddleware
│   │       ├── Validators/         ← FluentValidation
│   │       └── Program.cs          ← точка входа, DI, пайплайн
│   ├── tests/
│   │   └── Sitora.Tests/           ← 519 тестов (PostgreSQL: SITORA_TEST_DB или Testcontainers), покрывают:
│   │                                  auth, catalog, chat, payments, sales, security
│   └── scripts/                    ← backup.sh/restore.sh, seed.sql (демо для прода; дома не ищет по имени), demo-consolidate.sql (сведение демо в Блок A, дек. 2026), check-seed-duplicate.sql, smoke.sh, load/ (k6),
│                                      gmail-token.mjs (refresh token Gmail), set-resend-key.ps1
└── frontend/                   ← vanilla JS без сборщика; сайт отдаёт сам API (wwwroot) и копия на Vercel
    ├── index.html, apartments.html, about.html, gallery.html, contact.html, privacy.html ← публичные страницы ЖК
    ├── tour.html                  ← 3D-тур Rich Tower (дизайн ChatGPT): блок → этаж → квартира, кинотур; данные — из API
    ├── login.html, register.html, accept-invite.html, cabinet.html, crm.html, platform.html, payment.html,
    │   404.html, offline.html     ← вход, кабинет, CRM, платформа, тестовый банк, ошибки
    ├── manifest.json, sw.js       ← PWA (Service Worker «сначала сеть»), robots.txt, sitemap.xml
    ├── img/gallery/               ← виды Душанбе с Wikimedia Commons (WebP 400/800/1200), авторы — CREDITS.md
    ├── img/renders/               ← кадры 3D-тура (tour-*, WebP 800/1600/2400), подпись «Визуализация 3D-модели»; tools/renders
    ├── img/rich/                  ← небо и модели 3D-тура (люди, машины), знак комплекса; авторы — CREDITS.md
    ├── data/                      ← context-<buildingId>.json — окружение дома из OpenStreetMap (ODbL, CREDITS.md); только при координатах
    ├── css/styles.css             ← токены (:root и [data-theme='dark']), все компоненты; новый дизайн — классы nr-*
    ├── css/rich.css               ← дизайн Rich Tower (ChatGPT) поверх styles.css на сайте; css/rich-tour.css — только tour.html
    └── js/
        ├── tanzimot-api-url.js        ← config: API_BASE ('/api/v1'; Vercel → Render), ORG_SLUG, CONTACT (без адреса — он из API), INSTALLMENT
        ├── i18n/ru.js, tg.js, en.js   ← тексты (по 2216 ключей); ru — на каждой странице и запасной
        ├── tarjumaho-ru-tg-en.js      ← S.t(), S.initLang()/S.setLang() (грузит tg/en по требованию), S.bus
        ├── komponentho-modal-toast-tabs.js ← h() DOM-builder, иконки, модалки, тосты
        ├── zaprosho-ba-backend.js     ← все вызовы API, токены (localStorage sitora.auth)
        ├── routing-va-navigatsiya.js  ← запуск страницы: шапка, тема, язык, мобильное меню, reveal
        ├── sahifai-asosi-script.js    ← публичный сайт: главная, каталог, калькулятор, контакты, футер
        ├── rich-tour-embed.js         ← тур внутри каталога: RT.mount / RT.unmount, фрейм /tour.html?embed=1 (единственный 3D сайта)
        ├── modeli-3d-bino-script.js   ← 3D-дом по контуру (Three.js r128 с cdnjs) — ТОЛЬКО для CRM (3D-помощник, прогресс стройки)
        │                                 (state().calm — сцена в покое; на программном WebGL неподвижная сцена не перерисовывается)
        ├── modeli-3d-kvartira-script.js ← квартира изнутри для 3D в CRM; в туре квартиру строит tools/tour-city/src/home.js
        ├── yordamchii-3d-script.js    ← CRM «3D-помощник» нового дома: материалы → Claude → таблица «проверьте вручную» → 3D-превью → «Сохранить»
        ├── pishrafti-3d-script.js     ← CRM «3D-прогресс стройки»: модель дома + заливка до общего процента (среднее по этапам), не по этажам
        ├── masolehho-crm-script.js    ← CRM «Материалы»: по этажам и квартирам, итоги, форма (вкладка «Стройки»; у бухгалтера — свой пункт)
        ├── hamyon-script.js           ← демо-кошелёк: вкладка кабинета «Кошелёк» и CRM «Кошельки»
        ├── planirovki-data.js         ← планировки: своя у каждой квартиры блока — генератор внутри её контура (S.plans.generate,
        │                                 на сервере тот же — PlanGenerator.cs, эталон plans-golden.json), типовые — для дома без блоков;
        │                                 блок-прямоугольник — коридорная секция 16 м (S.geom.section): комнаты прямоугольные, размеры
        │                                 в чистоте и пропорция 1 : 2,2 (checkV2 = PlanGenerator.CheckV2; docs/DECISIONS.md «Форма блоков — простая»)
        │                                 2–3 варианта раскладки позиции (S.plans.variants, стояки на месте), вариант квартиры —
        │                                 LayoutCode v1–v3 или по группе этажей 3–8/9–14/15+ (S.plans.layoutOf = PlanGenerator.LayoutOf)
        ├── galereya-script.js, dar-borai-mo-script.js ← /gallery (фото Душанбе + планировки), /about
        ├── eko-pasport-script.js   ← «зелёная» часть (S.eco): эко-паспорт, расходы на энергию, «Зелёный эффект», формы CRM
        ├── siyosati-mahfiyat-script.js ← /privacy: политика конфиденциальности (тексты privacy.*; сверять с кодом при изменениях)
        ├── kabineti-xaridor-script.js ← вход и кабинет покупателя
        ├── crm-script.js, panelho-crm-script.js ← CRM и её боковые панели
        ├── superadmin-platform-script.js ← раздел платформы (SuperAdmin)
        ├── pardoxt-script.js          ← payment.html (тестовый банк)
        ├── hujjatho-script.js         ← документы системы: «Данные покупателя», «Создать документ», условия документов,
        │                                 паспортные данные в кабинете, страница /verify/{код} (verify.html)
        ├── ui-premium.js              ← дизайн «Премиум»: S.ui (фильтры, KPI, герой, SVG-графики, лента); палитра — область .pm
        ├── kabineti-sohib-script.js   ← кабинет владельца: Обзор / Деньги / Продажи / Объекты (GET /dashboard/owner)
        ├── ai-assistent.js, pwa-sabt.js ← AI-ассистент (кабинет/CRM/платформа и публичный режим на страницах ЖК), регистрация Service Worker
        ├── offline-lang.js            ← язык offline.html без API (в прекэше Service Worker)
        ├── rich.js                    ← главная: знак комплекса, переключатель «День / Вечер / Ночь» (кадры тура), ссылки в 3D-тур
        ├── rich-tour-boot.js          ← tour.html: тексты tour.*, проверка WebGL, данные S.api, прогресс, ленивый бандл; хук window.RT
        ├── rich-site.js               ← участок 3D-тура из базы (RT.site): блоки по sitePosition и контурам с уступами, двор из sitePlan, квартиры этажа
        └── rich-tour.js               ← бандл тура ChatGPT (Three.js r180 внутри, без исходника; отформатирован prettier) —
                                          только tour.html; docs/DECISIONS.md «Rich Tower: дизайн ChatGPT…»
    └── tools/                  ← только разработка, НЕ публикуется (.vercelignore, .dockerignore):
        ├── serve-web.mjs          статик-сервер: node frontend/tools/serve-web.mjs 5500
        ├── namunavi-malumot-mock.js  старый demo-бэкенд; ни одна страница его не подключает (не публикуется)
        ├── check-contrast.js      проверка контраста WCAG AA
        ├── qr/                    QR-код сайта в SVG: cd frontend/tools/qr && npm ci && npm run build
        ├── renders/               кадры 3D-модели для сайта: serve-web на 5500, затем node frontend/tools/renders/render.mjs
        ├── blender/               чертежи и сцены квартир; lib/plan-record.mjs — запись плана и мебель (один источник с 3D-туром)
        ├── context/build.mjs      окружение дома из OSM: node frontend/tools/context/build.mjs --id <id> --lat .. --lon ..
        └── e2e/                   Playwright: cd frontend/tools/e2e && npm ci && npm test
```

## Frontend: правила
- **Дизайн** — по макету `docs/design/`: заголовки Cormorant Garamond (500), текст Onest (в Manrope нет таджикских ӣ ӯ ҳ қ ҷ ғ), надзаголовки `nr-kicker`.
  Цифры — обычные (`lnum`), не старинные. **Скругления — только токены** (решение владельца 29.11): `--r-sm` 8 px (мелкие
  кнопки-чипы и поля), `--r-md` 12 px (кнопки, поля ввода, списки), `--r-lg` 18 px (карточки, модалки, панели, картинки
  в карточках), `--r-pill` (чипы, бейджи, переключатели языка и темы); круги — 50 %. Кнопки: основная (`.btn`, `.btn.gold`,
  `nr-btn--primary`) — медный градиент `--btn-top` → `--btn-bottom` с бликом и тёплой тенью, подъём на hover, стрелка `→`
  на 4 px; контурная — «стекло» на тёмных секциях, рамка `--field-line` на светлых; `nr-btn` — заглавные, 52 px; фокус —
  медное кольцо со смещением 3 px; `prefers-reduced-motion` — без подъёма и сдвига.
- **CSP** `script-src 'self' https://cdnjs.cloudflare.com`: никаких inline-скриптов и `onclick=` в HTML; все `<script src>` с `defer` (тест `FrontendTests`).
- **Цвета — только токены**: `--ink/--ink-2/--muted` (текст), `--bg/--surface/--surface-2` (фоны), `--accent` (фон кнопок),
  `--accent-text` (медный текст и ссылки), `--accent-2` (градиенты), статусы `--good/--warn/--bad/--info` и их `-soft`.
  Полупрозрачность — `color-mix(in srgb, var(--accent) 20%, transparent)`. Хардкод цвета текста ломает тёмную тему.
- **Дизайн «Премиум»** (`docs/DECISIONS.md`): экраны в области `.pm` — свои значения токенов и `--plus` (деньги пришли,
  завершено), `--minus` (расход, просрочка), `--track`, `--line-accent`, `--surface-hero`, `--live`; цвет — только со смыслом,
  суммы прихода/расхода со знаком «+»/«−». Компоненты — `S.ui` (`js/ui-premium.js`), графики только на данных API.
- **Тёмные секции** на светлом сайте (класс `.nr-dark`: hero главной и «О проекте», «Всё, что важно при покупке»,
  калькулятор каталога, «История строительства», «Остались вопросы?», левая колонка входа и регистрации,
  карточка карты `.nr-map` (до клика «Показать карту»); ещё футер)
  переопределяют `--ink/--ink-2/--muted` локально — компоненты внутри сами светлые. Новую тёмную секцию добавлять в этот список.
- **Тёмная тема**: `[data-theme='dark']` меняет токены; рамки полей и кнопок-контуров — `--field-line` (контраст ≥ 3:1, WCAG 1.4.11); проверка — `frontend/tools/check-contrast.js` (0 текстов ниже AA в обеих темах).
- **Честные данные**: цифры, цены, свободные квартиры, удобства, условия рассрочки, ход стройки — только из API (в config
  чисел о доме нет); пустой API — карточка «Продажи скоро откроются». Ничего не выдумывать (даты, отзывы, фото, людей).
  Картинки дома — только кадры 3D-тура (`img/renders/tour-*`) с подписью «Визуализация 3D-модели, концепт»; иллюстраций на
  сайте нет (решение владельца 19.12, меняет 17.12). Город — только фото Душанбе (ниже). e2e-тест «no invented claims» ловит вернувшиеся выдумки
  (и на `/tour.html`: в туре цены, статусы и площади — только из API, без данных — «Продажи скоро откроются»).
  3D на сайте один — тур, внутри страниц (главная, каталог; `tourStage`), `/tour.html` — запасной адрес; r128 только в CRM. Планировки — типовые, мебель — пример;
  высота этажа не задана — 3,0 м с пометкой «оценка»; $ — по курсу НБТ с подписью «оценочно по курсу».
  Пометок «демо» на публичных страницах нет (решение владельца 29.11): признак `isDemo` в базе и API остаётся, его видно
  только в CRM (бейдж «Демо-данные» в «Обзоре», настройка «Данные демонстрационные»); демо-источник эко-цифр сайт не
  показывает. Подписи «Визуализация 3D-модели, концепт», «оценка», «оценочно по курсу» и текст политики — не пометки «демо», остаются.
- **Переводы**: новый ключ — во все три файла `js/i18n/*.js`.
- **Фото галереи** — только CC0 / общественное достояние / CC BY / CC BY-SA (без NC и ND), под каждым «Фото: автор, лицензия»
  со ссылкой на страницу файла, запись в `img/gallery/CREDITS.md`. Подпись начинается с «Душанбе, вид города». Подписи честные: это виды города, не здания комплекса.

## Роли
| Роль | Доступ |
|------|--------|
| Owner (владелец) | Всё в своей организации, включая пользователей, журнал (аудит) и настройки организации; раздел «Рабочие» («Усто» на tg) |
| ObjectAdmin (руководитель дома) | Всё в своём доме: каталог, продажи, деньги, сотрудники дома, «Рабочие». Журнал организации и её настройки (бренд, реквизиты, договоры) — только у владельца (`docs/DECISIONS.md`, аудит 03.12, п. 41) |
| Manager | Лиды, брони, сделки, клиенты, документы, чат |
| Accountant | Платежи, сторно, акты сверки, курсы, отчёты; материалы по этажам и дому (просмотр); кошельки покупателей (маска и баланс; ещё Owner и ObjectAdmin) |
| Content | Каталог (дома/этажи/квартиры), ход стройки, фото, материалы квартир |
| Customer | Только свои сделки, платежи, документы, чат; материалы своей квартиры без цен; свой демо-кошелёк |
| SuperAdmin | Платформа: организации, тарифы, пользователи всех организаций (мультиарендность) |
| Гость | Каталог (read-only) + отправка заявки |

## Бизнес-правила (нельзя нарушать)
- **Деньги** — только `decimal(18,2)` + код валюты (TJS или USD). Никогда `float/double`.
- **Платежи** — не удалять, только сторно (`ReversalOfId`). Сторно одно, сторно сторно нельзя.
- **Бронь** — одна активная на квартиру: partial unique index `IX_Bookings_ApartmentId_Active` + `SELECT FOR UPDATE` в транзакции. Двойная бронь → 409.
  Бронь с сайта (гость или покупатель, не сотрудник): одна активная на телефон (409) и не больше `Booking__GuestActivePerIp` (3)
  активных на IP (`Booking.ClientIp`, 429 `booking_ip_limit`); лимит формы `PublicForms` снят только для сотрудников.
- **3D-тур** — параметры дома (`Building.FacadeAzimuthDeg`, лифты, лестница, паркинг… — `PUT /buildings/{id}/tour`, руководители,
  AuditLog) и «Проверено» (`TourDataVerifiedAt`); окна квартиры и их стороны (`windows`, `windowSides`) и длина коридора
  (`tour.corridorLengthM`, оценка) только считаются — `BuildingTourMath` (`docs/DECISIONS.md`, «3D-тур: ответы покупателю»).
- **Живой город тура** — `frontend/js/rich-city.js` собран из `frontend/tools/tour-city` (`npm ci && npm run build`), руками не править. Модели —
  `frontend/img/rich/models/`: только CC0 или CC BY с подтверждённым авторством (не из игр), автор и ссылка — в `img/rich/CREDITS.md`;
  исходники в репозиторий не кладутся.
- **Статус квартиры** — меняют только `Book()`, `ReleaseBooking()`, `Sell()`, `SetOnRequest()` на сущности. Через PUT статус не меняется.
- **AuditLog** — любое изменение статуса, цены, платежа, документа пишется в той же транзакции.
- **Форма дома** — один источник: `Building.Footprint/Setbacks/Wings` → `PlanGenerator` (C#) = `geometriya-blok-script.js` + `planirovki-data.js` (JS), эталон `plans-golden.json`.
  «Проверка норм» (`NormCheck`, экран CRM `sanjishi-meyorho-script.js`, PDF) — пороги и источники только в `Sitora.Domain/Common/norms.json`;
  «соответствует нормам РТ» не писать, пометка «Концепт, не заключение экспертизы».
  Крылья (`Wings`) и подъезд квартиры не меняют площадь, номер, цену и статус; балкон — отдельной строкой, в площадь и цену не входит.
- **Права** — проверяются на сервере в каждом запросе. Чужая сделка → 404 (не 403).
- **Клиент/заявка «без дома»** (`HomeBuildingId`/`BuildingId` null) видны всем сотрудникам продаж организации (`ScopeSales`);
  дом проставляется бронью, заявкой по дому, сделкой и не перезаписывается; у клиента со сделкой дом задан всегда (`docs/DECISIONS.md`).
- **Секреты** — только из переменных окружения (`.env`). В Development — ещё из `dotnet user-secrets`. В репозиторий значения секретов не коммитить.
- **Ошибки** — текст на русском языке.
- **После каждой задачи** — обязательно `dotnet build` и `dotnet test`.

## API
- Префикс: `/api/v1`
- Формат ошибок: Problem Details (RFC 9457) с `code` (snake_case) и `traceId`; тексты и коды — `Sitora.WebApi/Errors/ErrorCatalog.cs`.
  Новая ошибка домена — строка в каталоге (ru, code, tg, en).
- Язык ответов и ошибок: по заголовку `Accept-Language` (ru, tg, en); en — только тексты (UI-культура), числа и даты — ru/tg
- Пагинация: `page` (от 1), `pageSize` (по умолчанию 20, макс 100); вне границ — тихо исправляется
- Публичный каталог кэшируется (Output Cache, 15–30 с); изменения каталога сбрасывают тег `catalog`
- AI-помощник гостя: `/public/{orgSlug}/ai/chat` и `/ai/status` — контекст ЖК только из базы (`EstateContext`, кэш 60 с,
  без клиентов и сделок; он же у покупателя в кабинете), вопрос ≤ 500, история 10, 429 `ai_public_busy` с контактами
- Все эндпоинты: `docs/API_CONTRACT.md`

## Auth-флоу
- **Сотрудники:** `POST /auth/login` (почта + пароль) → (если включена 2FA) `POST /auth/2fa/verify`
- **Покупатели:** почта + свой 6-значный код (PIN) — `POST /auth/customer/login`. PIN хранится как пароль Identity (хеш);
  правила — `PinAwarePasswordValidator` только для роли Customer (6 цифр, не одинаковые, не подряд), у сотрудников — прежние.
  Неверный PIN и чужая почта — одинаково 401 `invalid_pin` (`attemptsLeft`); 5 ошибок — 429 `pin_locked` на 15 мин.
  - Регистрация: `POST /auth/customer/register` (имя, почта, телефон, PIN) → код на почту → `POST /auth/customer/confirm` → токены
    (`/auth/customer/confirm/resend` — новый код). До подтверждения вход — 403 `email_not_confirmed`.
  - «Забыли код?»: `POST /auth/customer/pin/reset-request` → код на почту → `POST /auth/customer/pin/reset` (новый PIN, все
    refresh-токены отозваны). Покупатель, заведённый менеджером, при входе получает 409 `pin_not_set` и задаёт код так же.
  - Коды из почты: 6 цифр, 10 мин, 5 попыток, не чаще раза в минуту и 5 в час на почту и на IP.
  - По телефону — `/auth/sms/send` → `/auth/sms/verify`: код **в Telegram** (Telegram Gateway, `TelegramGatewayClient`) при
    `Telegram__Gateway__Token` — 6 цифр, 10 мин, 5 попыток, раз в минуту и 5 в час на номер и на IP, суточный лимит
    `Telegram__Gateway__DailyLimit` (503 `telegram_gateway_limit`), номер без Telegram — 422 `telegram_no_account`;
    без Gateway — SMS (только при `Auth__SmsLoginEnabled=true` и подключённом SMS-провайдере)
- **Какие способы работают:** `GET /auth/methods` → `{ pin, email, sms, demo, telegram }`; без почтового провайдера вне Development
  регистрация и «Забыли код?» → 503 `email_not_configured` (вход по PIN работает), без SMS-провайдера `/auth/sms/send` → 503 `sms_not_configured`
- **Токены:** access (JWT, 15 мин, claim `sid` — вход) + refresh (64 байта, SHA-256 в БД, ротация). Сессия скользящая:
  каждый refresh — ещё `Jwt__RefreshTokenDays` (30) дней; токен наследует вход (`SessionId`, дата входа, User-Agent).
  Повтор токена, заменённого ротацией, — отзыв всех сессий; отозванный выходом — просто 401.
  «Устройства»: `GET /auth/sessions`, `DELETE /auth/sessions/{id}`, `POST /auth/sessions/revoke-all`.
- **«Запомнить меня» на сайте:** `/login` и `/cabinet` с живой сессией сразу открывают кабинет, истёкший access обновляется
  тихо (`restore()` → 401 → `refresh()`, в режиме Cookie — без тела); форма входа помнит почту (`sitora.lastEmail`, не PIN),
  «Выйти» отзывает refresh этого устройства и забывает почту
- **Refresh-cookie:** `sitora_rt` (HttpOnly, SameSite=Strict, `Path=/api/v1/auth`), режим `Auth__RefreshCookie__Mode` = Dual|Cookie|Body:
  Vercel → Render — `Dual` (cookie третьей стороны Safari/iOS не шлёт), сайт и API на одном домене — `Cookie` (`docs/DECISIONS.md`)
- **Dev-режим:** код из письма (подтверждение, «Забыли код?») можно заменить на `123456` (только `IsDevelopment()`); почты задаются в user-secrets:
  `dotnet user-secrets set "Auth:DevFixedCodeEmails:0" "почта" --project src/Sitora.WebApi`

## Конфигурация (переменные окружения)
```
ConnectionStrings__DefaultConnection=...
Jwt__Key=...                    # ≥32 байта, base64
Encryption__Key=...             # 32 байта, base64 (для паспортных данных)
Telegram__BotToken=...
Telegram__ChatId=...
Telegram__BotUsername=...        # имя бота без @ — ссылка t.me/<бот>?start=<токен> для покупателей
Telegram__WebhookSecret=...      # секрет webhook /api/v1/telegram/webhook/{secret} и X-Telegram-Bot-Api-Secret-Token; пусто — 404
Telegram__Gateway__Token=        # Telegram Gateway: коды входа по телефону в Telegram (платно); пусто — канал выключен
Telegram__Gateway__DailyLimit=200   # отправок кодов в сутки на платформу; больше — 503 telegram_gateway_limit
Email__ApiUrl=                   # адрес API для ссылки «Отписаться» в письмах, если сайт на другом домене
Auth__DevFixedCodeForAnyEmail=true   # только Development
Hangfire__ServerEnabled=true
Email__Provider=Gmail             # Smtp | Resend | Gmail (Dev — коды только в лог разработки)
Email__Gmail__ClientId=... / Email__Gmail__ClientSecret=... / Email__Gmail__RefreshToken=...   # docs/DEPLOY.md, «Почта через Gmail API»
Storage__Provider=Local          # или S3 (MinIO, R2, B2, AWS): Storage__S3__Endpoint/Bucket/AccessKey/SecretKey/Region
Storage__RootPath=/app/storage
Sentry__Dsn=                     # пусто — ошибки никуда не отправляются
Health__Key=                     # ключ X-Health-Key для /health/ready снаружи
Maps__EmbedKey=                  # ключ Google Maps Embed API (публичный, ограничить в Google Cloud — docs/DEPLOY.md); пусто — на сайте только ссылки на карту
Auth__RefreshCookie__Mode=Dual
Auth__DemoPasswordLogin=false    # true — вход демо-покупателя (demo-buyer@binosoz.tj) паролем для жюри
SEED_DEMO_ACCOUNTS=false         # true + SEED_DEMO_BUYER_PASSWORD / SEED_DEMO_MANAGER_PASSWORD — демо-доступ (--migrate)
SEED_STAFF_<РОЛЬ>_EMAIL/_PASSWORD  # OBJECTADMIN|MANAGER|ACCOUNTANT|CONTENT — вход под каждой ролью (--migrate, пароль = секрет); docs/ROLES_LOGIN.md
Payments__MockEnabled=false      # true — тестовый банк вне Development (только на время показа; деньги не списываются)
Logging__File__Enabled=true      # файлы логов (только VPS; на Render — stdout)
Claude__ApiKey=                  # ключ Anthropic: AI-помощник в кабинете, CRM и на публичном сайте; пусто — помощника нет (сайт его не показывает)
Claude__PublicDailyLimit=300     # вопросов гостей к помощнику на сайте в сутки на организацию; на IP — RateLimiting__AiPublicPerMinute/PerDay (6/40)
Claude__Building3dDailyLimit=20   # разборов 3D-помощника (CRM, новый дом) в сутки на организацию; модель — Claude__Building3dModel (claude-sonnet-5-5)
Booking__GuestActivePerIp=3      # активных броней с сайта на один IP; 0 — без лимита
RateLimiting__VerifyPerMinute=30     # проверок документа по QR в минуту на IP
ForwardedHeaders__ClientIpHeader=  # заголовок с IP клиента от доверенного прокси (CF-Connecting-IP); пусто — X-Forwarded-For (docs/DECISIONS.md, A-15)
```

## Документы сделки (`OfficialDocumentService`, `docs/DECISIONS.md`)
- Все PDF — A4, поля 20 мм, шапка организации (логотип, название, реквизиты), внизу номер, «стр. 1 / 3» и QR → `/verify/{код}`.
- Документы системы: подтверждение брони (БР-, само при брони), уведомление о задолженности (ОГ-, Hangfire `debt-notices`
  через 7 дней просрочки, потом раз в 30), справка о полной оплате (СП-, после последнего платежа), акт приёма-передачи
  (СҚ-, когда у дома `CommissionedOn`), соглашение о расторжении (БК-, при отмене сделки с договором). Кнопки — CRM
  «Документы → Создать документ», бронь, кабинет.
- PR 2: счёт на оплату (ҲФ-, первый — сам после графика), доп. соглашение (ДС-, «было / стало» против `Document.Snapshot`),
  переуступка (ГҲ-, только Owner, без просрочки), уведомление о готовности (ТЙ-, при дате ввода дома; покупатель выбирает
  время приёмки — `Deal.AcceptanceAt`), табель (Т-, PDF и Excel, `Worker.DailyRate`), акт приёма материалов (М-,
  `ConstructionMaterial.Supplier`), отчёт о ходе стройки (ҲС-, кнопка и Hangfire `construction-reports` раз в квартал).
- Договор по практике Душанбе: вид `Equity` (ДДУ), в tg — «Иҷрокунанда» / «Ҳиссагузор», в ru — «Застройщик» / «Дольщик»
  (договорные документы); без разрешения на строительство (`/buildings/{id}/contract-info`) договор не создаётся;
  расторжение — отказ (14 %, возврат через 2 мес. после перепродажи) или неоплата (> 4 мес.); экспликация — у планировки.
- Реквизиты — только из настроек (`OrganizationRequisites`, нужны все, кроме БИК): нет — 422 `requisites_missing`.
  Покупатель — сторона (договор, справка, акт, расторжение): окно «Данные покупателя» (`/deals/{id}/buyer-identity`,
  `Customer.IdentityEncrypted`), нет данных — 422 `buyer_data_missing`. Условия (удержание, неустойка, сроки, язык) —
  `/owner/document-settings`; не заданы — документ не создаётся. Ничего не подставлять «по умолчанию».
- Номер — сквозной по организации, серии и году (`DocumentNumbering`); повтор — тот же номер, версия + 1, прежняя —
  `Replaced`; триггер — `TriggerKey` (ровно один документ). В таджикском: договорные документы — «Иҷрокунанда» / «Ҳиссагузор»,
  прочие и интерфейс — «сохтмончӣ» / «харидор»; «домсоз» — никогда.
- `/verify` — без персональных данных и сумм.

## Уведомления покупателю
- `BuyerNotifier` → таблица `BuyerMessages` (очередь и журнал: событие × канал, `DedupeKey` от дублей) → задача Hangfire
  `BuyerMessageJob` (повторы 1/5/15/60 мин, 5 попыток). В тестах очередь синхронная (`InlineBuyerMessageQueue`).
- Платежи (кабинет + Telegram + почта): за 3 дня, в день срока, 1-й день просрочки и через 6 дней после него, 10:00 Душанбе;
  «Напомнить сейчас» в CRM — не чаще раза в сутки на пункт (`/deals/{id}/reminders`, журнал там же).
- Только Telegram: бронь (создана, за 6 часов — `BookingExpiryNoticeJob`, снята), этап сделки, платёж принят, документ,
  сообщение менеджера вне сети. Без паспортных данных, файлов и текста чата; 403 «бот заблокирован» — отвязать.
- «Отправить в Telegram» из «Шаблонов» CRM — `POST /customers/{id}/telegram-message`: текст с {name}/{apt}/{amount} готовит
  сервер, очередь та же (`template_sent`), только покупателю с включённым Telegram; шаблон — раз в сутки, сотруднику — 50 в сутки.
- Демо-менеджер (`DemoAccountsSeeder.IsReadOnly`): сервер режет изменения (403 `demo_read_only`), `/auth/me` — `readOnly: true`,
  CRM прячет кнопки изменений (`S.api.isReadOnly()`).
- Каналы и галочки событий — покупатель в кабинете («Настройки», `/profile/notifications`); привязка —
  `/profile/telegram/link` → `t.me/<бот>?start=<токен 15 мин>` → webhook; `/stop` — отвязать; отписка от писем — ссылка в письме.
- Письма — от имени организации (`EmailMessage.FromName`), тексты — `BuyerTexts` (ru, tg, en).

## Что сейчас заглушки (нужно заменить перед продакшеном)
- **SMS** — `SmsSender`: в Development пишет код в лог, вне его ничего не отправляет. Вместо SMS — Telegram Gateway
  (`Telegram__Gateway__Token`); для номеров без Telegram нужен реальный SMS-провайдер.
- **Платёжный шлюз** — `MockPaymentGateway` (тестовый банк): Development или `Payments__MockEnabled=true`. Нужен банк (Alif, Корти Миллӣ).

Работают по-настоящему:
- **Telegram** — `TelegramNotifier` + `TelegramBotTransport` (Bot API): работает при заданных `Telegram__BotToken` и
  `Telegram__ChatId`; без токена — предупреждение в лог, заявка всё равно сохраняется.
- **Курс НБТ** — `NbtRateProvider` (XML nbt.tj): загружается задачей Hangfire `UpdateRatesJob` (04:00 и 06:00 UTC);
  ручной курс бухгалтера не перезаписывается.
- **Файлы** — `Storage__Provider=Local` (диск) или `S3`. На Render диск временный — нужен S3/R2 или Render Disk (см. `docs/DEPLOY.md`).

## Деплой
- Dev: `docker compose up -d` (PostgreSQL на порту 5433)
- Prod: `docker compose -f docker-compose.prod.yml up -d`
- Миграции: в Dev/Staging — при старте; в Prod — только `dotnet run --migrate`
- Подробно: `docs/DEPLOY.md`

## Что планируется (следующие шаги)
- Реальный SMS-провайдер (Tcell/Megafon Таджикистан)
- Онлайн-оплата (Alif, Корти Миллӣ)
