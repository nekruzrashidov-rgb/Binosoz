# Аудит фронта по ролям (20–21.12.2026)

Только отчёт: в этом PR ничего не исправлено. Проверены `main` на коммите `fc86c90`, 9 ролей и отдельно застройщик без
продаж (пустые состояния).

## Итог

| Роль | 🔴 | 🟠 | 🟡 | Всего |
| --- | --- | --- | --- | --- |
| Гость | 2 | 10 | 8 | 20 |
| Покупатель с договором | 3 | 4 | 4 | 11 |
| Покупатель без сделок | 1 | 1 | 1 | 3 |
| Менеджер | 2 | 9 | 5 | 16 |
| Бухгалтер | 0 | 5 | 3 | 8 |
| Контент-менеджер | 0 | 3 | 3 | 6 |
| Руководитель дома | 1 | 4 | 1 | 6 |
| Владелец | 0 | 6 | 3 | 9 |
| Суперадмин | 0 | 5 | 2 | 7 |
| Демо-менеджер (только просмотр) | 1 | 2 | 0 | 3 |
| Пустые состояния (застройщик без продаж) | 0 | 1 | 2 | 3 |
| **Итого** | **10** | **50** | **32** | **92** |

🔴 ломает работу или выглядит сломанным · 🟠 заметно некрасиво или мешает · 🟡 мелочь.

Одна и та же причина у разных ролей посчитана у каждой, потому что экраны чинятся и проверяются по ролям.

### Самое важное

1. **Руководитель дома:** ссылка «Материалы →» в «Обзоре» открывает пустую страницу с ошибкой в консоли.
2. **Покупатель:** в светлой теме номер квартиры и процент оплаты почти не видны: тёмно-зелёные на тёмно-синем.
3. **Покупатель на телефоне:** в «Предстоящих платежах» видны только даты, суммы за краем экрана.
4. **Менеджер, демо-менеджер, покупатель в тёмной теме:** статус «Показ», подстановки в шаблонах и метка «Новый» — пустые
   светлые плашки.
5. **Гость:** в 3D-туре на телефоне по-таджикски кнопки верхнего меню наезжают друг на друга.
6. **Гость:** если анимация появления не запустилась, семь страниц сайта и кабинет остаются пустыми.

### Общие причины

Большая часть находок сводится к восьми местам в коде:

| Причина | Где видно | Где в коде |
| --- | --- | --- |
| Таблицы на телефоне получают ширину 540 px и прокручиваются вбок без подсказки | покупатель и все сотрудники | `styles.css:1579–1580` |
| В тёмной теме `rich.css` задаёт не все токены: нет `--gold-soft`, `--modal-bg` | статусы, шаблоны, окна, метка «Новый» | `rich.css:5`, `styles.css:114`, `:133` |
| Тёмная шапка кабинета не входит в список тёмных секций | цифры покупателя | `rich.css:5`, `styles.css:2074` |
| Georgia стоит раньше Cormorant, но таджикских букв в ней нет | все заголовки на tg | `rich.css:3` |
| Область `.pm` осталась в прежней кремово-медной палитре | обзоры владельца, руководителя, бухгалтера, платформы | `styles.css`, `.pm` |
| `verify.html` не подключает `rich.css` | проверка документа по QR | `verify.html` |
| Основное действие стоит в последнем столбце широкой таблицы | «Заявки», «Рабочие», «Застройщики», «Пользователи» | `crm-script.js`, `superadmin-platform-script.js` |
| `.page-in` прячет содержимое до конца анимации | публичные страницы, кабинет | `styles.css:441` |

## Предложенный порядок PR

По одному, каждый от свежего `main`. Сначала общее, чтобы не чинить одно и то же в каждой роли.

| № | PR | Что входит | Закрывает |
| --- | --- | --- | --- |
| 1 | Токены и тёмная тема | `--gold-soft`, `--modal-bg`, тёмная шапка кабинета, `verify.html`, шрифт таджикских заголовков, запасной вид без анимации | почти все 🔴 по цвету |
| 2 | Покупатель | суммы в «Предстоящих платежах», вкладки, «Ход стройки», шапка | 🔴 покупателя |
| 3 | Руководитель дома и владелец | «Материалы →», «Явка», «Журнал» понятными словами, подписи графиков | 🔴 руководителя |
| 4 | Таблицы CRM на телефоне | карточки вместо широких таблиц, действия всегда на виду, суммы без переносов | 🟠 менеджера, бухгалтера, контента, платформы |
| 5 | Гость: каталог и главная | карточки планировок, план этажа, фильтры, меню тура, кнопка AI, экран без связи | 🟠 гостя |
| 6 | Бухгалтер | «К оплате» → «Сумма», знак и цвет ожидаемых платежей, формат чисел, окно сторно | 🟠 и 🟡 бухгалтера |
| 7 | Один вид «Обзоров» | перевести область `.pm` на сине-бирюзовые токены сайта (решение владельца 21.12) | 🟠 во всех обзорах |
| 8 | Контент и платформа | пустота в «Планировках», логотипы, двойное меню, подписи полей | остальное |

Решение владельца 21.12: «Обзоры» — в сине-бирюзовой палитре сайта, кремово-медный «Премиум» не остаётся. Смысл цветов
«Премиум» сохраняется: зелёный «+» — деньги пришли, красный «−» — расход и просрочка.

## Как проверено

- Свой стенд: отдельная база, порт 5731, данные из dev-сидера и `audit/seed.mjs`. Почта, Telegram и SMS выключены. На проде
  ничего не открывали и не меняли.
- 244 экрана и окна, у каждого 4 варианта (desktop 1440×900 светлая и тёмная, телефон 390×844 ru и tg), плюс по одному экрану
  на роль на английском. Окна скрипт нашёл сам, нажимая кнопки каждого раздела; запросы на изменение он не пропускал к API.
- Каждая 🔴 и 🟠 подтверждена глазами на снимке. Снимки сотрудников сняты во всю высоту страницы, поэтому нижняя панель и
  кнопка AI стоят в самом низу.
- В репозиторий вошли светлые снимки на русском и все, на которые ссылается отчёт. Остальные варианты делает
  `npm run audit`. Экраны с ключом двухфакторной защиты и кодами сотрудников не опубликованы.

```powershell
cd frontend/tools/e2e
npm ci
node audit/stand.mjs
```

Во втором окне, из той же папки: `node audit/seed.mjs` (один раз), затем `npm run audit` или
`npm run audit -- --role=owner --screen=audit`.

## Гость

| Экран | Вариант | Проблема | Важность | Скриншот | Где в коде |
| --- | --- | --- | --- | --- | --- |
| /gallery, /about, /contact, /privacy, /verify, /accept-invite, 404; кабинет покупателя | desktop, анимация не запустилась | Под шапкой пусто: всё содержимое прозрачно, пока не началась анимация появления. Проверено с остановленной анимацией, через 8 секунд ничего не изменилось. Так бывает в фоновой вкладке; ревьюер видел на проде бледную /gallery. Запасного вида нет. | 🔴 | [1](screens/audit/guest/frozen-gallery.webp), [2](screens/audit/guest/frozen-about.webp), [3](screens/audit/guest/frozen-cabinet.webp) | `styles.css:441` (`.page-in … both`), исключения только у `.nr-home`, `.nr-cat` (`:3170`) и CRM (`:445`) |
| /tour — верхнее меню | mobile, tg | Кнопки меню тура сжаты в одну строку и наезжают друг на друга: «ҳавлӣ баромадан Даромадгоҳ Пентҳаус…» не прочитать. На ru они стоят вплотную. Меню не прокручивается и не переносится. | 🔴 | [1](screens/audit/guest/tur-mobile-light-tg.webp), [2](screens/audit/guest/tur-mobile-light-ru.webp) | `rich-tour.css:25` (`@media max-width:730px`, `.bar`) |
| /verify/{код} | desktop и mobile, обе темы | Страница осталась в старом медно-кремовом дизайне: другой логотип, коричневый подвал, медная кнопка «Войти». Её открывают по QR с документа чужие люди, и она похожа на другой сайт. | 🟠 | [1](screens/audit/guest/proverka-dokumenta-desktop-light-ru.webp), [2](screens/audit/guest/proverka-net-koda-desktop-light-ru.webp), [3](screens/audit/guest/proverka-dokumenta-desktop-dark-ru.webp) | `verify.html` — единственная страница без `<link … /css/rich.css>` |
| / и /apartments — «Выберите свою планировку» | desktop | Заголовки карточек рвутся: «1- / комнатная», «4- / комнатная» (30 px в узкой карточке). Пятая карточка остаётся одна во втором ряду. | 🟠 | [1](screens/audit/guest/glavnaya-desktop-light-ru.webp), [2](screens/audit/guest/kvartiry-desktop-light-ru.webp) | `styles.css:2772` (`.nr-layouts`), `:2785` (`.nr-layout-top`) |
| /apartments — заголовок этажа | desktop и mobile | Надзаголовок «БЛОК А · ВЫБРАННЫЙ ЭТАЖ» обрезан слева, видно «ЛОК А». Ревьюер видел это на телефоне, на desktop то же самое: скруглённый угол панели без отступа срезает первую букву. | 🟠 | [1](screens/audit/guest/kvartiry-kartochka-desktop-light-ru.webp), [2](screens/audit/guest/kvartiry-kartochka-mobile-light-ru.webp) | `rich.css` — `.nr-floorpanel{overflow-y:auto}` вместе со скруглением; `styles.css:2967` (нет `padding`) |
| /apartments — план этажа | desktop и mobile | Номера квартир стоят не внутри своих квартир: 155 попал на лифты, 153 — в коридор, 154 и 156 — на линии стен. | 🟠 | [1](screens/audit/guest/kvartiry-kartochka-desktop-light-ru.webp) | `sahifai-asosi-script.js:1411` (`drawBlockFloor`: подпись в среднем вершин, у Г-образной квартиры это вне контура) |
| /apartments — «Подберите квартиру» | desktop и mobile | Два ряда фильтров прилипли к заголовку и друг к другу, отступа нет совсем. На телефоне «Паркинг» и «Все блоки» касаются. | 🟠 | [1](screens/audit/guest/kvartiry-desktop-light-ru.webp), [2](screens/audit/guest/kvartiry-mobile-light-ru.webp) | `styles.css:2973` (`.nr-pills`) |
| /apartments без связи с API | desktop и mobile | Десятки секунд вместо каталога пустые цветные полосы и «Загружаем дом…». Рядом небольшая строка «Сервер просыпается…». Нет заготовок карточек и сообщения с телефоном, хотя на главной такая карточка есть. | 🟠 | [1](screens/audit/guest/sostoyanie-net-api-kvartiry-desktop-light-ru.webp), [2](screens/audit/guest/sostoyanie-zagruzka-kvartiry-desktop-light-ru.webp) | `sahifai-asosi-script.js` (каталог), `zaprosho-ba-backend.js` (повторы до 90 с) |
| Все страницы на таджикском | tg | Буквы ҳ, ӣ, ӯ, қ, ғ, ҷ в заголовках рисует другой шрифт: они тоньше и мельче соседних («Сохтмончӣ», «Ҳамёнҳо», «Саволҳои зуд-зуд»). В Georgia этих букв нет, подставляется Cormorant. | 🟠 | [1](screens/audit/guest/registraciya-mobile-light-tg.webp), [2](screens/audit/guest/kontakty-mobile-light-tg.webp), [3](screens/audit/guest/o-proekte-mobile-light-tg.webp) | `rich.css:3` (`--display: Georgia, "Cormorant Garamond"…`) |
| /contact, /, /apartments | mobile | Круглая кнопка AI (52 px) ложится на часы работы, кнопку «Копировать», поля формы и цифры в герое. Отступа под неё нет. | 🟠 | [1](screens/audit/guest/extra-kontakty-ekran-mobile.webp), [2](screens/audit/guest/glavnaya-mobile-light-ru.webp) | `ai-assistent.js:20`, `.ai-fab` |
| /register | desktop | Заголовок «Заявка на подключение» касается первого поля «Название компании». | 🟠 | [1](screens/audit/guest/registraciya-desktop-light-ru.webp) | `styles.css:3152` (`.nr .reg-card`), `:1151` |
| /, /apartments — тёмная тема | desktop, тёмная | Планировки — чёрно-коричневые прямоугольники в белых рамках на синей карточке, подвал почти чёрный, калькулятор коричневый. Остались цвета прежней палитры. | 🟠 | [1](screens/audit/guest/kvartiry-desktop-dark-ru.webp), [2](screens/audit/guest/glavnaya-desktop-dark-ru.webp) | `rich.css` — тёмный блок не задаёт всех токенов; `drawFloorPlan`, `.nr-layout-pic` |
| /apartments — калькулятор | светлая | Коричневый калькулятор в тёмно-синей секции, рядом с ним на главной калькулятор белый. | 🟡 | [1](screens/audit/guest/kvartiry-desktop-light-ru.webp) | `styles.css:3008` (`.nr-calc--dark` → `--ink-night`) |
| / — герой | desktop и mobile | Строка «Rich Tower — 3 блока» мелким шрифтом с засечками под абзацем выглядит случайной. То же на /about. | 🟡 | [1](screens/audit/guest/glavnaya-desktop-light-ru.webp), [2](screens/audit/guest/o-proekte-desktop-light-ru.webp) | `sahifai-asosi-script.js:840` (`.nr-hero-blocks`) |
| / — герой | mobile | «День / Вечер / Ночь» высотой 30 px, «Войти в 3D» и «Кинотур» — 43 px (нужно 44). Третья цифра «337 свободно» переносится одна на вторую строку. | 🟡 | [1](screens/audit/guest/glavnaya-mobile-light-ru.webp) | `rich.css` (`.rt-scenes button`) |
| Мобильное меню | mobile | Меню на чёрно-коричневом фоне с медным пунктом, а сайт сине-бирюзовый. Телефон внизу меню высотой 26 px. | 🟡 | [1](screens/audit/guest/menyu-mobile-light-ru.webp) | `styles.css:1532` (`.mob-overlay`) |
| Подвал всех страниц | desktop и mobile | Два одинаковых значка здания рядом с «Войти в личный кабинет»: по картинке не понять, куда ведут (Telegram и WhatsApp). | 🟡 | [1](screens/audit/guest/glavnaya-desktop-light-ru.webp), [2](screens/audit/guest/kontakty-desktop-light-ru.webp) | `sahifai-asosi-script.js:252` (`.foot-social`), правило `.foot-brand svg` |
| /gallery | desktop и mobile | Подпись автора фото сдвинута влево относительно названия. В просмотре снимка стрелки «‹ ›» почти не видны, у картинки и крестика острые углы. | 🟡 | [1](screens/audit/guest/galereya-desktop-light-ru.webp), [2](screens/audit/guest/galereya-prosmotr-desktop-light-ru.webp) | `styles.css`, `.galpg-card`, `.lightbox` |
| /about — удобства | desktop | Седьмая карточка «Магазины на нижних этажах» одна в ряду, блок почти касается тёмной секции ниже. | 🟡 | [1](screens/audit/guest/o-proekte-desktop-light-ru.webp) | `.nr-amen-card` |
| /login, AI-помощник, крошки | mobile | Мелкие цели касания: глазок пароля 34×34, подсказки помощника 30 px, «Главная» в крошках 24 px. | 🟡 | [1](screens/audit/guest/vhod-sotrudnik-mobile-light-ru.webp), [2](screens/audit/guest/ai-pomoshchnik-mobile-light-ru.webp) | `.pass-eye`, `.ai-chip`, `.crumbs a` |

## Покупатель с договором

| Экран | Вариант | Проблема | Важность | Скриншот | Где в коде |
| --- | --- | --- | --- | --- | --- |
| Кабинет, шапка «Здравствуйте» | desktop и mobile, светлая | «№ 2008» и «32%» тёмно-зелёные на тёмно-синем и почти не видны. Это главные цифры покупателя. На «Моей карте оплаты» так же пропадают «RICH TOWER» и «32% оплачено». | 🔴 | [1](screens/audit/customer/apt-desktop-light-ru.webp), [2](screens/audit/customer/pay-mobile-light-ru.webp) | `styles.css:2074` (`.cab-stat-val`), `:1794`, `:1799` — `--accent-text` на тёмном фоне; секции нет в списке тёмных в `rich.css:5` |
| «Платежи» → «Предстоящие платежи» | mobile, ru и tg | Видны только даты. Столбец «Сумма» уехал за правый край (таблица 540 px в окне 316 px), подсказки о прокрутке нет. Покупатель с телефона не видит, сколько платить. | 🔴 | [1](screens/audit/customer/extra-platezhi-ekran-mobile.webp), [2](screens/audit/customer/pay-mobile-light-tg.webp) | `styles.css:1580` (`min-width: 540px` для всех `.tbl` на телефоне) |
| «Документы» | desktop и mobile, тёмная | Метка «Новый»: светло-жёлтый текст на светлом фоне, контраст 1,19 при норме 4,5. Не читается. | 🔴 | [1](screens/audit/customer/docs-desktop-dark-ru.webp) | `styles.css:1471` (`--gold-soft` не переопределён в тёмной теме) |
| Шапка кабинета, «Просроченный платёж» | desktop и mobile | Рамка внутри рамки: вокруг суммы второй овал, строка «Следующий: …» касается его краёв. | 🟠 | [1](screens/audit/customer/apt-desktop-light-ru.webp), [2](screens/audit/customer/apt-mobile-light-ru.webp) | `rich.css:86` (`.cab-next` получил рамку и скругление карточки) |
| Вкладки кабинета | desktop | Девятая вкладка «Настройки» одна на второй строке. Если её выбрать, она растягивается зелёной полосой на всю ширину. | 🟠 | [1](screens/audit/customer/settings-desktop-light-ru.webp), [2](screens/audit/customer/apt-desktop-light-ru.webp) | `styles.css:3413` (`.cab-tabs{flex-wrap:wrap}`) |
| «Ход стройки» | desktop и mobile | «Кладка стен» (40 %) и «Инженерные сети» (15 %) подписаны «впереди», хотя уже идут. На сайте у этих же этапов видны проценты. | 🟠 | [1](screens/audit/customer/build-desktop-light-ru.webp) | `kabineti-xaridor-script.js:886` («сейчас» получает только первый незаконченный этап) |
| «Документы» | mobile | Круглая кнопка AI закрывает «Скачать» у второго документа. | 🟠 | [1](screens/audit/customer/extra-dokumenty-ekran-mobile.webp) | `.ai-fab` над нижней панелью |
| Тестовый банк | обе темы | Коричневая карта и звезда «BINOSOZ» вместо вида кабинета: покупатель уходит с сине-бирюзовой страницы на коричневую. | 🟡 | [1](screens/audit/customer/test-bank-desktop-light-ru.webp), [2](screens/audit/customer/test-bank-desktop-dark-ru.webp) | `pardoxt-script.js`, `.pay-card` |
| Вся шапка | mobile | Логотипа и названия нет, переключателя языка тоже (он только в меню). Кнопки 34×34. | 🟡 | [1](screens/audit/customer/apt-mobile-light-ru.webp) | `routing-va-navigatsiya.js` (`drawHeader`), `.icon-btn` |
| «Квартира» | desktop и mobile | Строка «Менеджер: …» прижата к кнопкам, отступа нет. | 🟡 | [1](screens/audit/customer/apt-desktop-light-ru.webp) | `kabineti-xaridor-script.js` (`aptTab`) |
| Вкладки, документы, материалы | desktop и mobile | Цветные эмодзи вместо значков сайта; у каждого материала один и тот же красный чемоданчик. | 🟡 | [1](screens/audit/customer/mat-desktop-light-ru.webp) | `kabineti-xaridor-script.js:449` |

## Покупатель без сделок

| Экран | Вариант | Проблема | Важность | Скриншот | Где в коде |
| --- | --- | --- | --- | --- | --- |
| Кабинет, шапка «Здравствуйте» | desktop и mobile, светлая | «не выбрана», «0 %» и «появится после договора» тёмно-зелёные на тёмно-синем и почти не видны. | 🔴 | [1](screens/audit/customer-bez-sdelok/apt-desktop-light-ru.webp), [2](screens/audit/customer-bez-sdelok/apt-mobile-light-ru.webp) | `styles.css:2074` (та же причина, что у покупателя с договором) |
| «Ход стройки» | desktop и mobile | «Кровля: впереди · 20 декабря 2026» читается как срок этапа, а это дата последнего обновления. Обещание, которого застройщик не давал. | 🟠 | [1](screens/audit/customer-bez-sdelok/build-mobile-light-ru.webp), [2](screens/audit/customer-bez-sdelok/build-desktop-light-ru.webp) | `kabineti-xaridor-script.js:665` |
| Все вкладки | mobile | Шапка и «Как купить квартиру» занимают весь первый экран, содержимое вкладки начинается ниже. | 🟡 | [1](screens/audit/customer-bez-sdelok/docs-mobile-light-ru.webp) | `kabineti-xaridor-script.js:577` |

## Менеджер

| Экран | Вариант | Проблема | Важность | Скриншот | Где в коде |
| --- | --- | --- | --- | --- | --- |
| «Сделки», «Обзор» — статус «Показ» | desktop и mobile, тёмная | Статус «Показ» — пустая светлая плашка: текст не виден (контраст 1,19). | 🔴 | [1](screens/audit/manager/deals-desktop-dark-ru.webp), [2](screens/audit/manager/dashboard-desktop-dark-ru.webp) | `styles.css:303` (`.chip.Showing`); в тёмном блоке `rich.css:5` есть `--gold`, но нет `--gold-soft` |
| «Шаблоны» | desktop и mobile, тёмная | Подстановки {name}, {amount}, {apt} превратились в пустые белые пятна. Текст шаблона не прочитать. | 🔴 | [1](screens/audit/manager/templates-desktop-dark-ru.webp) | `styles.css:1761` (та же причина) |
| «Заявки» | desktop 1440 | «Позвонить» срезана краем таблицы, «Написать» не видно совсем. Даты, имена и дом переносятся на две строки. | 🟠 | [1](screens/audit/manager/leads-desktop-light-ru.webp) | `crm-script.js` (`leads`), `styles.css:448` |
| «Воронка» | desktop 1440 | Колонка «Оплата» обрезана, «Завершена» не видна. Подсказки, что доску можно прокрутить, нет. | 🟠 | [1](screens/audit/manager/pipeline-desktop-light-ru.webp) | `styles.css:497` (`.kanban`, колонка от 240 px) |
| «Сделки», «Клиенты», «Заявки», «Отзывы» | mobile | Таблицы обрезаны справа: в сделках не видно статуса и цены, в отзывах текст стоит по слову в строке. Карточек для телефона нет. | 🟠 | [1](screens/audit/manager/deals-mobile-light-ru.webp), [2](screens/audit/manager/reviews-mobile-light-ru.webp), [3](screens/audit/manager/clients-mobile-light-ru.webp) | `styles.css:1579–1580` |
| Сделка → «График» | mobile | Сумма разбита на три строки: «11 / 655 / TJS». Статус и «Оплачено» за краем. | 🟠 | [1](screens/audit/manager/deals--grafik-mobile-light-ru.webp) | `panelho-crm-script.js:75`, у чисел нет `white-space: nowrap` |
| Сделка → «Документы» | desktop | «Открыть» вплотную к срезу таблицы, имя файла разбито на три строки. | 🟠 | [1](screens/audit/manager/deals--dokumenty-desktop-light-ru.webp) | `panelho-crm-script.js` |
| «Объекты» → дом | mobile | «1- / комн.» переносится в каждой строке, цены и статуса не видно. | 🟠 | [1](screens/audit/manager/objects--rich-tower-mobile-light-ru.webp) | `crm-script.js` (список квартир) |
| Все окна и боковая панель | desktop и mobile, тёмная | Окна коричневые, а карточки в них и вся CRM синие. Основная кнопка медно-розовая, выбранный фильтр жёлтый. | 🟠 | [1](screens/audit/manager/deals--grafik-desktop-dark-ru.webp), [2](screens/audit/manager/deals--sozdat-dokument-desktop-dark-ru.webp) | `styles.css:114`, `:133` (`--modal-bg: #1f1b18`) |
| «Обзор» | mobile | В воронке подпись «Завершены · 0 (0%)» шире своего блока и обрезана. Под «Сэкономлено бумаги» подписи месяцев мельче, чем можно прочитать. | 🟠 | [1](screens/audit/manager/dashboard-mobile-light-ru.webp) | `crm-script.js:1622` (`drawFunnel`) |
| Сделка → «График» | светлая | Оплаченные строки бледные: контраст 3,66 у сумм и 2,24 у «Оплачен». | 🟠 | [1](screens/audit/manager/deals--grafik-desktop-light-ru.webp) | `styles.css:460` (`.tbl tr.dim td {opacity:.55}`) |
| Вся CRM | desktop | Шапка выровнена по центру, а меню и содержимое — от левого края: логотип стоит не над меню. | 🟡 | [1](screens/audit/manager/deals-desktop-light-ru.webp) | `.top-in` и `.ws-crm` |
| «Обзор», «Статистика» | desktop и mobile | «Курс доллара: 9.3 TJS», «31.9%» с точкой, в других местах запятая («9,3»). | 🟡 | [1](screens/audit/manager/dashboard-desktop-light-ru.webp), [2](screens/audit/manager/objects--statistika-desktop-light-ru.webp) | `crm-script.js:229` |
| «План» | desktop и mobile | Квартиры ярко-красные и ярко-зелёные, не цвета статусов CRM. | 🟡 | [1](screens/audit/manager/plan-desktop-light-ru.webp) | `styles.css:226` |
| Вся CRM | mobile | Кнопки шапки 34×34, фильтры 38 px, пункты бокового меню 32 px (нужно 44). | 🟡 | [1](screens/audit/manager/menyu-mobile-light-ru.webp) | `.icon-btn`, `.pill`, `.side-list button` |
| Окна «Ответить», «Шаблон» | desktop и mobile | Большие поля без подписи для экранного диктора. | 🟡 | [1](screens/audit/manager/reviews--otvetit-desktop-light-ru.webp) | `S.field` не связывает `label` с `textarea` |

## Бухгалтер

| Экран | Вариант | Проблема | Важность | Скриншот | Где в коде |
| --- | --- | --- | --- | --- | --- |
| «Задолженность» | mobile | Не видно самого долга: столбцы «Просрочка», «Дней», «Остаток» за краем. Остаются имя, телефон и квартира. | 🟠 | [1](screens/audit/accountant/debts-mobile-light-tg.webp), [2](screens/audit/accountant/debts-mobile-light-ru.webp) | `styles.css:1580` |
| «Обзор» → «Ближайшие платежи» | desktop и mobile | Просроченные платежи идут зелёным со знаком «+», как уже полученные: «+ 233 100 TJS · просрочено». По правилам «Премиум» зелёный плюс — деньги пришли. | 🟠 | [1](screens/audit/accountant/accOverview-desktop-light-ru.webp) | `kabineti-sohib-script.js:234`, `ui-premium.js:92` (`feed`) |
| «Обзор» | обе темы | Кремово-медный блок внутри бирюзовой CRM, в тёмной теме чёрно-коричневый на синем. Похоже на два разных приложения. | 🟠 | [1](screens/audit/accountant/accOverview-desktop-light-ru.webp), [2](screens/audit/accountant/accOverview-desktop-dark-ru.webp) | область `.pm` в `styles.css` со своими значениями токенов |
| «Поступления», «Касса», «Новый платёж» | desktop и mobile | Сумма везде названа «К оплате» («Бояд пардохт шавад»): у полученного платежа, у расхода кассы и в форме новой операции. | 🟠 | [1](screens/audit/accountant/payments-desktop-light-ru.webp), [2](screens/audit/accountant/cash-desktop-light-ru.webp), [3](screens/audit/accountant/cash--dobavit-operaciyu-desktop-light-ru.webp) | `i18n/ru.js:591` (`pay.amount`), тот же ключ в tg и en |
| «Поступления», «Касса», «Материалы» | mobile | Суммы и кнопки «Квитанция», «Сторно» за правым краем. | 🟠 | [1](screens/audit/accountant/cash-mobile-light-ru.webp), [2](screens/audit/accountant/payments-mobile-light-ru.webp), [3](screens/audit/accountant/materials-mobile-light-ru.webp) | `styles.css:1580` |
| «Касса» | desktop и mobile | Минус дефисом: «-37 501,50 TJS», в «Обзоре» — «− 75 003». Дробная часть то «7 032,5», то «37 501,50», курс «9.3». | 🟡 | [1](screens/audit/accountant/cash-desktop-light-ru.webp), [2](screens/audit/accountant/materials-desktop-light-ru.webp), [3](screens/audit/accountant/rate-desktop-light-ru.webp) | `S.fmt.money`, `crm-script.js` (`cash`, `rate`) |
| Сторно (касса, платёж) | desktop и mobile | Окно отмены денег подтверждает зелёная кнопка «Готово». Нет суммы и слова «Сторнировать». | 🟡 | [1](screens/audit/accountant/cash--storno-desktop-light-ru.webp), [2](screens/audit/accountant/chats--storno-desktop-light-ru.webp) | `komponentho-modal-toast-tabs.js:360` |
| «Касса», «Поступления» | desktop и mobile | Две разные зелёные основные кнопки рядом: «Показать» с переходом цвета, «Добавить операцию» ровная. | 🟡 | [1](screens/audit/accountant/cash-desktop-light-ru.webp) | `.btn` и `.btn.gold` |

## Контент-менеджер

| Экран | Вариант | Проблема | Важность | Скриншот | Где в коде |
| --- | --- | --- | --- | --- | --- |
| «Каталог» → «Планировки застройщика» | desktop | Под полем JSON пустое белое место высотой около 800 px: незаполненный предпросмотр растянут на всю ширину карточки. Форму ниже легко не найти. | 🟠 | [1](screens/audit/content/catalog-desktop-light-ru.webp) | `blok-shakl-crm-script.js:192` (`canvas.lay-preview` 360×240 растянут) |
| «Каталог» | desktop и mobile | Контуры, уступы и планировки вводятся сырым JSON («[[x, y], …]»). Контент-менеджер без программиста это не заполнит. | 🟠 | [1](screens/audit/content/catalog-desktop-light-ru.webp) | `blok-shakl-crm-script.js` |
| «Каталог» → квартиры этажа, «Стройка» | mobile | Справа обрезаны «Изменить» и проценты; «1- / комн.» переносится. | 🟠 | [1](screens/audit/content/catalog-mobile-light-ru.webp), [2](screens/audit/content/construction-mobile-light-ru.webp) | `styles.css:1580` |
| «Каталог» | desktop и mobile | Очень длинная страница: 9 форм с отдельными «Сохранить», списка квартир не видно без долгой прокрутки. | 🟡 | [1](screens/audit/content/catalog-desktop-light-ru.webp) | `crm-script.js:851` |
| «Каталог» → «Показывать дом на сайте» | desktop и mobile | Галочка серая и не нажимается, почему — не сказано (меняют только руководители). | 🟡 | [1](screens/audit/content/catalog-desktop-light-ru.webp) | `crm-script.js` (`pubCard`) |
| «Материал», «Этап», «3D-помощник» | desktop и mobile | Выбор файла — кнопка браузера, не в стиле сайта и на языке браузера. | 🟡 | [1](screens/audit/content/construction--dobavit-material-desktop-light-ru.webp) | `input[type=file]` |

## Руководитель дома

| Экран | Вариант | Проблема | Важность | Скриншот | Где в коде |
| --- | --- | --- | --- | --- | --- |
| «Обзор» → «Материалы →» | desktop и mobile | Ссылка ломает раздел: страница становится пустой, в консоли «Cannot read properties of undefined (reading 'label')». Такого пункта в меню этой роли нет, материалы у неё внутри «Стройки». | 🔴 | [1](screens/audit/objectadmin/adminOverview--materialy-desktop-light-ru.webp), [2](screens/audit/objectadmin/adminOverview--materialy-mobile-light-ru.webp) | `kabineti-sohib-script.js:199` (`go('materials')`), `crm-script.js` (`materials` добавляется только при `!has('Content')`) |
| «Рабочие» → «Явка» | desktop 1440 | Столбец «Сегодня» с кнопкой «Пришёл» срезан справа. Это главное действие раздела, а видны прошлые дни. | 🟠 | [1](screens/audit/objectadmin/workers-desktop-light-ru.webp) | `crm-script.js:945–1000` |
| «Рабочие» → «Явка» | mobile | Имя занимает почти весь экран, от дат виден край первой. До «Сегодня» нужно прокрутить всю таблицу. | 🟠 | [1](screens/audit/objectadmin/workers-mobile-light-ru.webp) | `styles.css` (`.wk-*`), `:1580` |
| «Обзор» | обе темы | Тот же кремово-медный блок внутри бирюзовой CRM, что у бухгалтера. | 🟠 | [1](screens/audit/objectadmin/adminOverview-desktop-light-ru.webp) | область `.pm` |
| «Каталог» | desktop | Та же пустота около 800 px в «Планировках застройщика». | 🟠 | [1](screens/audit/objectadmin/catalog-desktop-light-ru.webp) | `blok-shakl-crm-script.js:192` |
| «Данные для договора» | desktop и mobile | Поля описания объекта без подписи для экранного диктора. | 🟡 | [1](screens/audit/objectadmin/catalog--dannye-dlya-dogovora-desktop-light-ru.webp) | `hujjatho-script.js:309` |

## Владелец

| Экран | Вариант | Проблема | Важность | Скриншот | Где в коде |
| --- | --- | --- | --- | --- | --- |
| «Обзор», «Деньги», «Продажи», «Объекты» | обе темы | Кремово-медные страницы в бирюзовой CRM, в тёмной теме чёрно-коричневые на синем. Владелец видит этот разрыв на каждом шаге. | 🟠 | [1](screens/audit/owner/ownOverview-desktop-light-ru.webp), [2](screens/audit/owner/ownMoney-desktop-dark-ru.webp) | область `.pm` в `styles.css` |
| «Деньги» → «Ближайшие платежи» | desktop и mobile | Просроченное и ещё не полученное показано зелёным «+». | 🟠 | [1](screens/audit/owner/ownMoney-desktop-light-ru.webp) | `kabineti-sohib-script.js:121` |
| «Деньги», «Продажи» — графики | mobile | Названия месяцев слились: «янвфевр март», «майиюньиюль». Подпись «23 тыс.» перечёркнута линией, на desktop тоже. | 🟠 | [1](screens/audit/owner/ownMoney-mobile-light-ru.webp), [2](screens/audit/owner/ownSales-mobile-light-ru.webp) | `ui-premium.js` (столбцы и подписи) |
| «Журнал» | desktop и mobile | Видны внутренние имена: «Card», «Balance: 50000», «name: …; type: welcome», «ContractInfoChanged», «WorkerAttendance #…», номера записей. Владелец этого не поймёт. | 🟠 | [1](screens/audit/owner/audit-desktop-light-ru.webp) | `komponentho-modal-toast-tabs.js:420–440`, нет ключей `audit.f.*`, `audit.v.*` |
| «Журнал», «Сотрудники» | mobile | Из пяти столбцов видно три: что изменено и роль с кнопками за краем. | 🟠 | [1](screens/audit/owner/audit-mobile-light-ru.webp), [2](screens/audit/owner/users-mobile-light-ru.webp) | `styles.css:1580` |
| «Рабочие» | desktop и mobile | Столбец «Сегодня» срезан, как у руководителя дома. | 🟠 | [1](screens/audit/owner/workers-desktop-light-ru.webp), [2](screens/audit/owner/workers-mobile-light-ru.webp) | `crm-script.js:945–1000` |
| «Объекты» | desktop | Блок C один во втором ряду, рядом пустое место. | 🟡 | [1](screens/audit/owner/ownObjects-desktop-light-ru.webp) | `.pm-grid` |
| «Настройки» | desktop | «Логотип» и «Тариф» сбоку, под ними пустая колонка. «Удалить» логотип активна, когда логотипа нет. | 🟡 | [1](screens/audit/owner/settings-desktop-light-ru.webp) | `crm-script.js` (`settings`) |
| «Договоры» → шаблон | desktop и mobile | Поле текста договора без подписи для экранного диктора. | 🟡 | [1](screens/audit/owner/contracts--izmenit-desktop-light-ru.webp) | `crm-script.js:479` |

## Суперадмин

| Экран | Вариант | Проблема | Важность | Скриншот | Где в коде |
| --- | --- | --- | --- | --- | --- |
| «Застройщики» — логотип | светлая | Вместо логотипа пустой бледный квадрат: белые буквы на светло-сером, контраст 1,15. | 🟠 | [1](screens/audit/superadmin/orgs-desktop-light-ru.webp) | `superadmin-platform-script.js:93`, `styles.css:1311` (`.org-logo` перекрывает фон `.avatar`) |
| «Застройщики», «Пользователи» | desktop 1440 | Последняя кнопка срезана: «Приостановить» видна одной буквой, «Сбросить пароль» обрезан. | 🟠 | [1](screens/audit/superadmin/orgs-desktop-light-ru.webp), [2](screens/audit/superadmin/users-desktop-light-ru.webp) | `superadmin-platform-script.js`, `styles.css:448` |
| «Застройщики», «Пользователи», «Заявки», «Активность» | mobile | Действия и статусы за краем таблицы. Заявку нельзя одобрить, не прокрутив таблицу вбок. | 🟠 | [1](screens/audit/superadmin/apps-mobile-light-ru.webp), [2](screens/audit/superadmin/users-mobile-light-ru.webp) | `styles.css:1580` |
| Вся платформа | mobile | Два меню сразу: полоса вкладок, обрезанная на третьей, и кнопка разделов. Активная вкладка часто за краем («Уведомления», «Тарифы»). | 🟠 | [1](screens/audit/superadmin/notify-mobile-light-ru.webp), [2](screens/audit/superadmin/tariffs-mobile-light-ru.webp) | `panelho-crm-script.js:28` (`.tabs.mobile-only`) |
| «Обзор» | обе темы | Кремово-медный блок, как у владельца. | 🟠 | [1](screens/audit/superadmin/dashboard-desktop-light-ru.webp) | область `.pm` |
| «Обзор» без API | desktop и mobile | Ошибка — узкая красная строка, в CRM — крупная карточка с кнопкой «Обновить». Кнопки повтора здесь нет. | 🟡 | [1](screens/audit/superadmin/sostoyanie-net-api-desktop-light-ru.webp) | `superadmin-platform-script.js:43` |
| «Пользователи», «Безопасность», «Тариф», «Уведомления» | desktop и mobile | Фильтры роли и организации, QR-код и поля текста без подписи для экранного диктора. | 🟡 | [1](screens/audit/superadmin/users-desktop-light-ru.webp) | `superadmin-platform-script.js:127–128`, `:279` |

## Демо-менеджер (только просмотр)

| Экран | Вариант | Проблема | Важность | Скриншот | Где в коде |
| --- | --- | --- | --- | --- | --- |
| «Сделки», «Обзор», «Шаблоны» | тёмная | Те же невидимые «Показ» и подстановки шаблонов, что у менеджера. Под этим входом смотрит жюри. | 🔴 | [1](screens/audit/demo-manager/deals-desktop-dark-ru.webp), [2](screens/audit/demo-manager/templates-desktop-dark-ru.webp) | `styles.css:303`, `:1761` |
| «Заявки», «Воронка» | desktop 1440 | Те же срезанные кнопки и колонка «Оплата». | 🟠 | [1](screens/audit/demo-manager/leads-desktop-light-ru.webp), [2](screens/audit/demo-manager/pipeline-desktop-light-ru.webp) | см. «Менеджер» |
| «Сделки», «Клиенты» | mobile | Те же обрезанные таблицы. | 🟠 | [1](screens/audit/demo-manager/deals-mobile-light-ru.webp), [2](screens/audit/demo-manager/clients-mobile-light-ru.webp) | `styles.css:1580` |

## Пустые состояния (застройщик без продаж)

| Экран | Вариант | Проблема | Важность | Скриншот | Где в коде |
| --- | --- | --- | --- | --- | --- |
| «Каталог» | desktop | Та же пустота в «Планировках застройщика». | 🟠 | [1](screens/audit/pustye-sostoyaniya/catalog-desktop-light-ru.webp) | `blok-shakl-crm-script.js:192` |
| «Шаблоны», «Договоры» и остальные разделы | desktop и mobile | Пустые разделы оформлены по-разному: где-то значок с текстом, где-то только строка в карточке. | 🟡 | [1](screens/audit/pustye-sostoyaniya/templates-desktop-light-ru.webp), [2](screens/audit/pustye-sostoyaniya/leads-desktop-light-ru.webp) | `S.empty` и обычный текст |
| «План» | desktop и mobile | Схема квартир вложена в картинку (`role="img"`), поэтому с диктором квартиру не выбрать. | 🟡 | [1](screens/audit/pustye-sostoyaniya/plan-desktop-light-ru.webp) | `svg.fp-scheme` |

## Что показали автоматические проверки

| № | Проверка | Результат |
| --- | --- | --- |
| 1 | Прокрутка вбок, элементы за краем | Страницы целиком вбок не прокручиваются нигде. Прокручиваются таблицы внутри себя: см. 🟠 выше |
| 2 | Картинки, имена кнопок и ссылок | Сломанных картинок и кнопок без имени нет. Без подписи остались большие поля в нескольких окнах, 2 фильтра платформы и QR-код |
| 3 | Ключи перевода, `undefined`, `null`, `NaN` | На экранах нет. Есть внутренние имена в «Журнале» |
| 4 | Текст не помещается, наезжает, рвётся | Планировки, план этажа, меню тура, подписи графиков, суммы в «Графике» |
| 5 | Контраст WCAG AA (axe-core, обе темы) | Ниже нормы: «Показ», `{name}`, «Новый» (1,19), логотипы платформы (1,15), оплаченные строки (2,24–3,66). Шапку кабинета axe не измеряет из-за градиента, её нашли глазами |
| 6 | Цвета, скругления, шрифты не из токенов | В `css` около 100 цветов вписаны напрямую вне токенов (без 3D-тура), в `rich.css` скругления 13, 14, 20–22, 24, 30 и 32 px вместо 8, 12 и 18, в `payment.html` шрифт Inter. Georgia в заголовках — записанное решение (`docs/DECISIONS.md`) |
| 7 | Касание меньше 44 px | Шапка CRM и кабинета 34×34, фильтры 38, меню CRM 32, «День / Вечер / Ночь» 30 |
| 8 | Ошибки консоли и сети | Одна ошибка: «Материалы →» у руководителя дома. Ответы 404 — только ожидаемые (нет страницы, неверное приглашение) |
| 9 | Таджикские буквы тем же шрифтом | Основной текст — да (Onest). Заголовки — нет, на всех страницах. На `offline.html` одна буква рисуется Times New Roman |
| 10 | Содержимое без анимации | Пусто без анимации: `/gallery`, `/about`, `/contact`, `/privacy`, `/verify`, `/accept-invite`, 404, кабинет на desktop (от 58 до 100 % текста). В порядке: `/apartments`, вход, `/register`, CRM, платформа. На главной не видно 30 %, это блоки ниже первого экрана |
| 11 | Кнопка AI закрывает кнопки | На телефоне публичные страницы и «Документы» покупателя. В CRM кнопки нет, помощник стоит в меню |
| 12 | Формат чисел и дат | Точка вместо запятой в курсе и процентах, дефис вместо минуса в «Кассе», разное число знаков после запятой |

Также по чек-листу web-design-guidelines: `.fp-apt:focus` убирает рамку фокуса у квартиры на плане (`styles.css:227`), а поля
«Комментарий» и «Текст» не связаны с подписью. `transition: all` не используется, `prefers-reduced-motion` учтён.

### Проверено, замечаний нет

- **Демо-менеджер:** кнопок создания, изменения, удаления и отправки нет ни в одном разделе, полоса «Демо-доступ: только просмотр
  и чат» есть везде, бейдж «Демо-данные» виден в «Обзоре».
- **Нет связи и загрузка:** в CRM и кабинете есть карточка «Нет связи с сервером» с кнопкой и заготовки на время загрузки.
- **Пустые разделы:** везде есть понятный текст, пустых экранов нет.

### Отброшено как ложное

- «Наезд» ответов в закрытых вопросах на /contact: текст спрятан, на экране его нет.
- «Обрезанные» пункты бокового меню на телефоне: меню в этот момент выезжало.
- `sitora.lang` и похожие слова в политике конфиденциальности: так и задумано, это названия записей в браузере.
- Пустой QR-код в подвале на части снимков: картинка грузится при прокрутке.
- Длинный список «Устройств»: это входы самого скрипта.

## Что проверить не удалось

- **Карта на /contact** после «Показать карту»: на стенде нет ключа Google Maps.
- **Ответы AI-помощника, разбор чека и 3D-помощник**: ключ Claude на стенде поддельный, проверены только окна.
- **Импорт Excel**: открыто окно выбора файла, сам файл не загружался.
- **Фото стройки и материалов, загруженный логотип**: на стенде их нет.
- **Уведомления Telegram**: бот на стенде выключен.
- **Принятие приглашения с верным токеном**: он приходит письмом, проверено состояние «ссылка недействительна».
- **Настоящие телефоны и Safari**: всё снято в Chromium с размером телефона.
- **Квартира внутри 3D-тура**: не входила в задачу, для неё отдельный промпт.
