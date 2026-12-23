namespace Sitora.WebApi.Errors;

// Каталог текстов ошибок API: русский текст (как его бросает сервис или валидатор) → стабильный машиночитаемый code,
// таджикский и английский переводы. Сервисы пишут ошибки по-русски, как раньше; ответ получает code и, при
// Accept-Language: tg или en, перевод (R-09). Текст, которого здесь нет (с подставленными значениями, редкий), остаётся
// русским, а code берётся по типу исключения (not_found, conflict, business_rule…).
// Таджикские формулировки — литературный таджикский, кириллица; перед запуском их должен вычитать носитель языка.
public static class ErrorCatalog
{
    public record Entry(string Code, string Tg, string En);

    private static readonly Dictionary<string, Entry> Exact = new(StringComparer.Ordinal);
    // Тексты с подставленным хвостом («Неизвестная роль: X»): совпадение по началу, хвост переносится как есть.
    private static readonly List<(string Prefix, Entry Entry)> Prefixes = [];

    private static void E(string ru, string code, string tg, string en) => Exact[ru] = new Entry(code, tg, en);
    private static void P(string ruPrefix, string code, string tgPrefix, string enPrefix) => Prefixes.Add((ruPrefix, new Entry(code, tgPrefix, enPrefix)));

    public enum Language { Ru, Tg, En }

    public static bool TryFind(string? ru, out Entry entry, out string tgText)
    {
        entry = null!;
        tgText = string.Empty;
        if (string.IsNullOrEmpty(ru))
            return false;
        if (Exact.TryGetValue(ru, out var found))
        {
            entry = found;
            tgText = found.Tg;
            return true;
        }
        foreach (var (prefix, e) in Prefixes)
        {
            if (ru.StartsWith(prefix, StringComparison.Ordinal))
            {
                entry = e;
                tgText = e.Tg + ru[prefix.Length..];
                return true;
            }
        }
        return false;
    }

    public static string Translate(string ru, bool tajik) => Translate(ru, tajik ? Language.Tg : Language.Ru);

    // Перевод на язык ответа; текста нет в каталоге — русский.
    public static string Translate(string ru, Language language)
    {
        if (language == Language.Ru || !TryFind(ru, out var entry, out var tg))
            return ru;
        if (language == Language.Tg)
            return tg;
        var prefix = Prefixes.FirstOrDefault(p => ReferenceEquals(p.Entry, entry)).Prefix;
        return prefix is null ? entry.En : entry.En + ru[prefix.Length..];
    }

    static ErrorCatalog()
    {
        // ---------- общие (по коду ответа) ----------
        E("Проверьте введённые данные", "validation_failed", "Маълумоти воридшударо санҷед", "Check the data you entered");
        E("Некорректный формат запроса", "malformed_request", "Формати дархост нодуруст аст", "Malformed request");
        E("Требуется вход", "unauthorized", "Ворид шудан лозим аст", "Sign-in required");
        E("Недостаточно прав", "forbidden", "Ҳуқуқи кофӣ нест", "Not enough rights");
        E("Доступ запрещён", "forbidden", "Дастрасӣ манъ аст", "Access denied");
        E("Не найдено", "not_found", "Ёфт нашуд", "Not found");
        E("Такого адреса нет", "route_not_found", "Чунин суроға вуҷуд надорад", "No such address");
        E("Объект не найден", "not_found", "Объект ёфт нашуд", "Object not found");
        E("Метод не поддерживается для этого адреса", "method_not_allowed", "Ин усул барои ин суроға дастгирӣ намешавад", "This method is not supported for this address");
        E("Метод не поддерживается", "method_not_allowed", "Усул дастгирӣ намешавад", "Method not supported");
        E("Конфликт", "conflict", "Ихтилоф", "Conflict");
        E("Слишком большой запрос", "payload_too_large", "Дархост хеле калон аст", "Request too large");
        E("Размер запроса превышает допустимый", "payload_too_large", "Андозаи дархост аз ҳадди иҷозатдодашуда зиёд аст", "The request size exceeds the limit");
        E("Неподдерживаемый тип содержимого", "unsupported_media_type", "Навъи мундариҷа дастгирӣ намешавад", "Unsupported content type");
        E("Отправьте данные в формате JSON", "unsupported_media_type", "Маълумотро дар формати JSON фиристед", "Send the data as JSON");
        E("Нарушено бизнес-правило", "business_rule", "Қоидаи корӣ вайрон шуд", "A business rule was violated");
        E("Неверный запрос", "bad_request", "Дархости нодуруст", "Bad request");
        E("Нужен тариф выше", "tariff_limit", "Тарифи баландтар лозим аст", "A higher tariff is needed");
        E("Слишком много запросов", "rate_limited", "Дархостҳо хеле зиёданд", "Too many requests");
        E("Слишком много запросов. Попробуйте позже", "rate_limited", "Дархостҳо хеле зиёданд. Баъдтар кӯшиш кунед", "Too many requests. Try again later");
        E("Сервис недоступен", "service_unavailable", "Хизматрасонӣ дастнорас аст", "Service unavailable");
        E("Демо-доступ: только просмотр и чат", "demo_read_only", "Дастрасии намоишӣ: танҳо дидан ва чат", "Demo access: viewing and chat only");
        // ---------- шаблон покупателю в Telegram (R-12) ----------
        E("Покупатель не подключил Telegram", "telegram_not_linked", "Харидор Telegram-ро пайваст накардааст", "The buyer has not connected Telegram");
        E("Выберите сделку: в шаблоне есть {apt} или {amount}", "template_needs_deal", "Аҳдро интихоб кунед: дар қолиб {apt} ё {amount} ҳаст", "Choose a deal: the template has {apt} or {amount}");
        E("У сделки нет неоплаченного платежа для {amount}", "template_no_amount", "Аҳд пардохти пардохтнашуда барои {amount} надорад", "The deal has no unpaid payment for {amount}");
        E("Этот шаблон уже отправлен покупателю сегодня", "template_too_soon", "Ин қолиб имрӯз аллакай ба харидор фиристода шуд", "This template has already been sent to the buyer today");
        E("Не больше 50 сообщений в Telegram в сутки", "template_daily_limit", "На зиёда аз 50 паём дар Telegram дар як шабонарӯз", "No more than 50 Telegram messages a day");
        // ---------- эко-паспорт дома и «зелёные» настройки ----------
        E("Тариф — от 0 до 100 TJS за кВт·ч", "invalid_tariff", "Тариф — аз 0 то 100 TJS барои 1 кВт·с", "Tariff — from 0 to 100 TJS per kWh");
        E("Потребление типового дома — от 0 до 2000 кВт·ч на м² в год", "invalid_baseline", "Истеъмоли бинои муқаррарӣ — аз 0 то 2000 кВт·с барои 1 м² дар як сол", "Consumption of a typical building — from 0 to 2000 kWh per m² a year");
        E("Укажите источник цифры типового дома", "source_required", "Манбаи рақами бинои муқаррариро нишон диҳед", "Give the source of the typical building figure");
        E("Источник — не длиннее 500 символов", "source_too_long", "Манбаъ — на зиёда аз 500 аломат", "Source — up to 500 characters");
        E("Коэффициент CO₂ — от 0 до 100 кг на кг бумаги", "invalid_co2_factor", "Зариби CO₂ — аз 0 то 100 кг барои 1 кг коғаз", "CO₂ factor — from 0 to 100 kg per kg of paper");
        E("Укажите источник коэффициента CO₂", "source_required", "Манбаи зариби CO₂-ро нишон диҳед", "Give the source of the CO₂ factor");
        E("Неизвестный класс энергоэффективности", "invalid_energy_class", "Синфи номаълуми самаранокии энергия", "Unknown energy efficiency class");
        E("Неизвестный тип отопления", "invalid_heating_type", "Навъи номаълуми гармидиҳӣ", "Unknown heating type");

        // ---------- удобства дома и условия рассрочки ----------
        E("Неизвестное удобство дома", "invalid_amenity", "Қулайии номаълуми бино", "Unknown building amenity");
        E("Укажите широту и долготу вместе", "location_pair_required", "Арз ва тӯли ҷуғрофиро якҷоя нишон диҳед", "Give latitude and longitude together");
        E("Широта — от -90 до 90", "invalid_latitude", "Арзи ҷуғрофӣ — аз -90 то 90", "Latitude — from -90 to 90");
        E("Долгота — от -180 до 180", "invalid_longitude", "Тӯли ҷуғрофӣ — аз -180 то 180", "Longitude — from -180 to 180");
        E("Высота этажа — от 2,4 до 6 м", "invalid_floor_height", "Баландии ошёна — аз 2,4 то 6 м", "Floor height — from 2.4 to 6 m");
        E("Первоначальный взнос — от 0 до 100%", "invalid_down_payment", "Пардохти аввалия — аз 0 то 100%", "Down payment — from 0 to 100%");
        E(Validators.Settings.SaveInstallmentSettingsRequestValidator.MonthsMessage, "invalid_installment_term",
            $"Мӯҳлати муҳлатдиҳӣ — аз 1 то {Sitora.Infrastructure.Services.PaymentScheduleCalculator.MaxMonths} моҳ",
            $"Installment term — from 1 to {Sitora.Infrastructure.Services.PaymentScheduleCalculator.MaxMonths} months");
        E("Утепление стен — не длиннее 200 символов", "eco_text_too_long", "Гармигузаронии деворҳо — на зиёда аз 200 аломат", "Wall insulation — up to 200 characters");
        E("Окна — не длиннее 200 символов", "eco_text_too_long", "Тирезаҳо — на зиёда аз 200 аломат", "Windows — up to 200 characters");
        E("Мощность солнечных панелей — от 0 до 100 000 кВт", "invalid_solar_power", "Иқтидори панелҳои офтобӣ — аз 0 то 100 000 кВт", "Solar panel power — from 0 to 100,000 kW");
        E("Площадь озеленения — от 0 до 10 000 000 м²", "invalid_green_area", "Масоҳати кабудизоркунӣ — аз 0 то 10 000 000 м²", "Green area — from 0 to 10,000,000 m²");
        E("Расчётное потребление — от 0 до 2000 кВт·ч на м² в год", "invalid_energy_use", "Истеъмоли ҳисобӣ — аз 0 то 2000 кВт·с барои 1 м² дар як сол", "Estimated consumption — from 0 to 2000 kWh per m² a year");
        E("Письма с кодами не отправляются: почтовый сервис не настроен", "email_not_configured", "Мактубҳо бо код фиристода намешаванд: хизматрасонии почта танзим нашудааст", "Code e-mails are not sent: the mail service is not set up");
        E("SMS с кодами пока не отправляются. Войдите по почте", "sms_not_configured", "SMS бо код ҳоло фиристода намешавад. Тавассути почта ворид шавед", "SMS codes are not sent yet. Sign in by e-mail");
        E("Внутренняя ошибка сервера", "internal_error", "Хатои дохилии сервер", "Internal server error");
        E("Произошла ошибка. Мы уже разбираемся; если повторится, сообщите номер ошибки (traceId)", "internal_error", "Хато рух дод. Мо аллакай онро меомӯзем; агар такрор шавад, рақами хаторо (traceId) хабар диҳед", "Something went wrong. We are looking into it; if it happens again, tell us the error number (traceId)");
        E("Ошибка", "error", "Хато", "Error");

        // ---------- вход и учётные записи ----------
        E("Неверная почта или пароль", "invalid_credentials", "Почтаи электронӣ ё парол нодуруст аст", "Wrong e-mail or password");
        E("Слишком много неудачных попыток входа, попробуйте позже", "login_locked", "Кӯшишҳои нобарори воридшавӣ хеле зиёданд, баъдтар кӯшиш кунед", "Too many failed sign-in attempts, try again later");
        E("Сессия истекла, войдите заново", "session_expired", "Ҷаласа ба охир расид, аз нав ворид шавед", "The session has expired, sign in again");
        E("Неверный или устаревший код", "invalid_code", "Рамз нодуруст ё кӯҳна аст", "Wrong or expired code");
        E("Время на подтверждение входа истекло, войдите заново", "challenge_expired", "Вақти тасдиқи воридшавӣ гузашт, аз нав ворид шавед", "The time to confirm the sign-in has run out, sign in again");
        E("Используйте вход по коду", "use_code_login", "Бо рамз ворид шавед", "Use sign-in by code");
        E("Сотрудники входят по паролю", "staff_use_password", "Кормандон бо парол ворид мешаванд", "Staff sign in with a password");
        E("Приглашение недействительно или уже использовано", "invitation_invalid", "Даъватнома беэътибор аст ё аллакай истифода шудааст", "The invitation is not valid or has already been used");
        E("Если почта принадлежит сотруднику, мы отправили на неё ссылку для смены пароля", "password_reset_sent", "Агар почта ба корманд тааллуқ дошта бошад, мо ба он пайванди иваз кардани паролро фиристодем", "If the e-mail belongs to a staff member, we have sent a link to change the password");
        E("Ссылка для смены пароля недействительна или устарела. Запросите новую", "reset_link_invalid", "Пайванди иваз кардани парол беэътибор ё кӯҳна аст. Пайванди навро дархост кунед", "The password change link is not valid or has expired. Request a new one");
        E("Неверный код из приложения", "invalid_totp", "Рамзи барнома нодуруст аст", "Wrong code from the app");
        E("Организация отключена. Обратитесь к владельцу платформы", "organization_disabled", "Ташкилот хомӯш карда шудааст. Ба соҳиби платформа муроҷиат кунед", "The organization is disabled. Contact the platform owner");
        E("Учётная запись заблокирована", "account_blocked", "Ҳисоб баста шудааст", "The account is blocked");
        E("Код уже отправлен. Запросить новый можно через минуту", "code_cooldown", "Рамз аллакай фиристода шуд. Рамзи навро пас аз як дақиқа дархост кардан мумкин аст", "The code has already been sent. You can request a new one in a minute");
        E("Слишком много запросов кода. Попробуйте позже", "code_rate_limited", "Дархостҳои рамз хеле зиёданд. Баъдтар кӯшиш кунед", "Too many code requests. Try again later");
        E("2FA не включена", "two_factor_disabled", "2FA фаъол нест", "2FA is not on");
        E("2FA уже включена", "two_factor_enabled", "2FA аллакай фаъол аст", "2FA is already on");
        E("2FA уже включена. Чтобы получить новый ключ, сначала отключите её", "two_factor_enabled", "2FA аллакай фаъол аст. Барои гирифтани калиди нав аввал онро хомӯш кунед", "2FA is already on. To get a new key, turn it off first");
        E("2FA — для сотрудников: покупатели входят по коду из почты", "two_factor_staff_only", "2FA барои кормандон аст: харидорон бо рамз аз почта ворид мешаванд", "2FA is for staff: buyers sign in with a code from e-mail");
        E("В режиме «войти как владелец» 2FA не настраивается", "two_factor_impersonation", "Дар реҷаи «ворид шудан ҳамчун соҳиб» 2FA танзим намешавад", "2FA cannot be set up in «sign in as owner» mode");
        E("Сначала получите ключ: GET /auth/2fa/setup", "two_factor_setup_required", "Аввал калидро гиред: GET /auth/2fa/setup", "Get the key first: GET /auth/2fa/setup");
        E("Задайте пароль: сотрудники входят по почте и паролю", "password_required", "Парол гузоред: кормандон бо почта ва парол ворид мешаванд", "Set a password: staff sign in with e-mail and password");
        E("Покупатели входят по коду из почты — пароль им не нужен", "customer_no_password", "Харидорон бо рамз аз почта ворид мешаванд — ба онҳо парол лозим нест", "Buyers sign in with a code from e-mail — they do not need a password");
        E("Пароль — не короче 8 символов", "password_too_short", "Парол бояд на камтар аз 8 аломат бошад", "Password — at least 8 characters");
        E("Пользователь заблокирован", "user_blocked", "Корбар баста шудааст", "The user is blocked");
        E("Нельзя заблокировать самого себя", "cannot_block_self", "Худро бастан мумкин нест", "You cannot block yourself");
        E("Суперадмина заблокировать нельзя", "cannot_block_superadmin", "Суперадминро бастан мумкин нест", "The super admin cannot be blocked");
        E("Нельзя войти под создателем платформы", "cannot_impersonate_owner", "Бо номи созандаи платформа ворид шудан мумкин нест", "You cannot sign in as the platform creator");
        E("Режим «войти как владелец» не включён", "impersonation_disabled", "Реҷаи «ворид шудан ҳамчун соҳиб» фаъол нест", "«Sign in as owner» mode is not on");
        E("Выберите организацию: войдите как её владелец", "organization_choice_required", "Ташкилотро интихоб кунед: ҳамчун соҳиби он ворид шавед", "Choose an organization: sign in as its owner");
        E("Приглашение уже принято", "invitation_accepted", "Даъватнома аллакай қабул шудааст", "The invitation has already been accepted");
        E("Приглашение не найдено", "invitation_not_found", "Даъватнома ёфт нашуд", "Invitation not found");
        E("У пользователя нет почты: новый пароль некуда отправить", "user_without_email", "Корбар почта надорад: пароли навро ба ҷое фиристодан мумкин нест", "The user has no e-mail: there is nowhere to send a new password");
        E("Пользователь с такой почтой уже есть", "email_taken", "Корбар бо ин почта аллакай вуҷуд дорад", "A user with this e-mail already exists");
        E("Эта почта принадлежит сотруднику. Войдите на вкладке «Сотрудник»", "email_is_staff", "Ин почта ба корманд тааллуқ дорад. Дар варақаи «Корманд» ворид шавед", "This e-mail belongs to a staff member. Sign in on the «Staff» tab");
        E("Пользователь не найден", "user_not_found", "Корбар ёфт нашуд", "User not found");
        E("Организация или пользователь не найдены", "not_found", "Ташкилот ё корбар ёфт нашуд", "Organization or user not found");
        E("Доступно только создателю платформы", "platform_owner_only", "Танҳо барои созандаи платформа дастрас аст", "Only the platform creator can do this");
        E("«Войти как» доступно только владельцу организации", "impersonation_owner_only", "«Ворид шудан ҳамчун» танҳо барои соҳиби ташкилот дастрас аст", "«Sign in as» is available only to the organization owner");
        E("Сначала вернитесь к своей учётной записи", "impersonation_nested", "Аввал ба ҳисоби худ баргардед", "Return to your own account first");
        E("Войти можно только как бухгалтер или админ объекта", "impersonation_role_not_allowed", "Танҳо ҳамчун муҳосиб ё админи объект ворид шудан мумкин аст", "You can sign in only as an accountant or a building admin");
        // ---------- вход покупателя по своему 6-значному коду ----------
        P("Неверная почта или код входа. Осталось попыток: ", "invalid_pin", "Почта ё рамзи воридшавӣ нодуруст аст. Кӯшишҳои боқимонда: ", "Wrong e-mail or sign-in code. Attempts left: ");
        P("Вход по коду временно заблокирован. Минут до разблокировки: ", "pin_locked", "Воридшавӣ бо рамз муваққатан баста шуд. Дақиқаҳо то кушодашавӣ: ", "Sign-in by code is temporarily blocked. Minutes until unblocked: ");
        E("Код входа ещё не задан. Нажмите «Забыли код?» — мы пришлём письмо, и вы зададите свой код", "pin_not_set", "Рамзи воридшавӣ ҳанӯз гузошта нашудааст. «Рамзро фаромӯш кардед?»-ро пахш кунед — мо мактуб мефиристем ва шумо рамзи худро мегузоред", "No sign-in code has been set yet. Press «Forgot the code?» — we will send an e-mail and you will set your own code");
        E("Эта почта уже есть в кабинете — задайте код входа через «Забыли код?»", "pin_not_set", "Ин почта аллакай дар кабинет ҳаст — рамзи воридшавиро тавассути «Рамзро фаромӯш кардед?» гузоред", "This e-mail is already in the cabinet — set a sign-in code via «Forgot the code?»");
        E("Почта уже зарегистрирована — войдите или восстановите код", "email_taken", "Почта аллакай ба қайд гирифта шудааст — ворид шавед ё рамзро барқарор кунед", "This e-mail is already registered — sign in or restore the code");
        E("Почта не подтверждена. Введите код из письма или запросите новый", "email_not_confirmed", "Почта тасдиқ нашудааст. Рамзи мактубро ворид кунед ё рамзи навро дархост кунед", "The e-mail is not confirmed. Enter the code from the e-mail or request a new one");
        E("Укажите имя (от 2 до 200 символов)", "name_required", "Номро нишон диҳед (аз 2 то 200 аломат)", "Enter a name (2 to 200 characters)");
        E("Код входа — ровно 6 цифр", "pin_format", "Рамзи воридшавӣ — маҳз 6 рақам", "The sign-in code is exactly 6 digits");
        E("Код слишком простой: не используйте одинаковые цифры", "pin_weak", "Рамз хеле содда аст: рақамҳои якхеларо истифода набаред", "The code is too simple: do not use the same digits");
        E("Код слишком простой: не используйте цифры подряд, как 123456 или 654321", "pin_weak", "Рамз хеле содда аст: рақамҳои пай дар паиро, ба монанди 123456 ё 654321, истифода набаред", "The code is too simple: do not use digits in a row, like 123456 or 654321");
        E("Укажите код входа сотрудника", "staff_code_required", "Рамзи воридшавии кормандро нишон диҳед", "Enter the employee's sign-in code");
        E("Код входа сотрудника — ровно 8 цифр или латинских букв", "staff_code_format", "Рамзи воридшавии корманд — маҳз 8 рақам ё ҳарфи лотинӣ", "The employee's sign-in code is exactly 8 digits or Latin letters");
        E("Код слишком простой: не используйте одинаковые символы", "staff_code_weak", "Рамз хеле содда аст: аломатҳои якхеларо истифода набаред", "The code is too simple: do not use the same characters");
        E("Код слишком простой: не используйте цифры подряд, как 12345678 или 87654321", "staff_code_weak", "Рамз хеле содда аст: рақамҳои пай дар паиро, ба монанди 12345678 ё 87654321, истифода набаред", "The code is too simple: do not use digits in a row, like 12345678 or 87654321");
        E("Придумайте код входа", "pin_required", "Рамзи воридшавиро фикр карда бароред", "Make up a sign-in code");
        E("Введите код входа", "pin_required", "Рамзи воридшавиро ворид кунед", "Enter the sign-in code");
        E("Введите код из письма", "code_required", "Рамзи мактубро ворид кунед", "Enter the code from the e-mail");
        P("Не удалось создать учётную запись покупателя: ", "customer_account_failed", "Сохтани ҳисоби харидор муяссар нашуд: ", "Could not create the buyer account: ");
        P(Sitora.Infrastructure.Services.CatalogService.NumberTakenInBuilding, "apartment_number_taken", "Ин рақам дар ин бино (блок) аллакай банд аст: ", "This number is already taken in this building (block): ");
        P("Неизвестная роль: ", "unknown_role", "Нақши номаълум: ", "Unknown role: ");
        P("Роль должна быть одной из: ", "invalid_role", "Нақш бояд яке аз инҳо бошад: ", "The role must be one of: ");

        // ---------- организации, тарифы, бренд ----------
        E("Организация не найдена", "organization_not_found", "Ташкилот ёфт нашуд", "Organization not found");
        E("Укажите организацию", "organization_required", "Ташкилотро нишон диҳед", "Specify the organization");
        E("Укажите застройщика (organization)", "organization_required", "Сохтмончиро нишон диҳед (organization)", "Specify the developer (organization)");
        E("Организация отключена", "organization_disabled", "Ташкилот хомӯш карда шудааст", "The organization is disabled");
        E("Организация с таким коротким именем уже есть", "slug_taken", "Ташкилот бо чунин номи кӯтоҳ аллакай вуҷуд дорад", "An organization with this short name already exists");
        E("Это короткое имя уже занято другой организацией", "slug_taken", "Ин номи кӯтоҳ аллакай аз ҷониби ташкилоти дигар банд аст", "This short name is already taken by another organization");
        E("Этот домен уже занят другой организацией", "domain_taken", "Ин домен аллакай аз ҷониби ташкилоти дигар банд аст", "This domain is already taken by another organization");
        E("Домен — например richtower.tj, без https:// и пути", "invalid_domain", "Домен — масалан richtower.tj, бе https:// ва роҳ", "Domain — for example richtower.tj, without https:// and a path");
        E("Поддомен платформы задаётся коротким именем, а не своим доменом", "invalid_domain", "Зердомени платформа бо номи кӯтоҳ муайян мешавад, на бо домени худ", "A platform subdomain is set by the short name, not by your own domain");
        E("Название организации — от 1 до 200 символов", "invalid_name", "Номи ташкилот — аз 1 то 200 аломат", "Organization name — from 1 to 200 characters");
        E("Максимум организаций — от 1 до 100 000", "invalid_limit", "Ҳадди аксари ташкилотҳо — аз 1 то 100 000", "Maximum organizations — from 1 to 100,000");
        E("Лимит — не меньше 1; пусто — без ограничения", "invalid_limit", "Ҳад — на камтар аз 1; холӣ — бе маҳдудият", "Limit — at least 1; empty — no limit");
        E("Укажите имя владельца", "owner_name_required", "Номи соҳибро нишон диҳед", "Enter the owner's name");
        E("Укажите имя и фамилию владельца", "owner_name_required", "Ном ва насаби соҳибро нишон диҳед", "Enter the owner's first and last name");
        E("Неверный адрес почты владельца", "invalid_email", "Суроғаи почтаи соҳиб нодуруст аст", "Wrong owner e-mail address");
        E("Неверный адрес почты для связи", "invalid_email", "Суроғаи почта барои тамос нодуруст аст", "Wrong contact e-mail address");
        E("Заявка с этой почты уже на рассмотрении. Мы свяжемся с вами", "application_pending", "Дархост аз ин почта аллакай дар баррасӣ аст. Мо бо шумо тамос мегирем", "An application from this e-mail is already under review. We will contact you");
        E("Заявка уже рассмотрена", "application_reviewed", "Дархост аллакай баррасӣ шудааст", "The application has already been reviewed");
        E("Заявка не найдена", "application_not_found", "Дархост ёфт нашуд", "Application not found");
        E("Тариф не найден", "tariff_not_found", "Тариф ёфт нашуд", "Tariff not found");
        E("Тариф с таким названием уже есть", "tariff_name_taken", "Тариф бо чунин ном аллакай вуҷуд дорад", "A tariff with this name already exists");
        E("Тариф отключён: назначить его нельзя", "tariff_disabled", "Тариф хомӯш аст: онро таъин кардан мумкин нест", "The tariff is disabled: it cannot be assigned");
        E("Название тарифа — от 1 до 50 символов", "invalid_name", "Номи тариф — аз 1 то 50 аломат", "Tariff name — from 1 to 50 characters");
        E("Цена тарифа — от 0 до 1 000 000 000", "invalid_price", "Нархи тариф — аз 0 то 1 000 000 000", "Tariff price — from 0 to 1,000,000,000");
        E("Дата окончания тарифа должна быть в будущем", "invalid_date", "Санаи анҷоми тариф бояд дар оянда бошад", "The tariff end date must be in the future");
        E("Сайт застройщика не найден", "site_not_found", "Сайти сохтмончӣ ёфт нашуд", "Developer site not found");
        E("Логотип не найден", "logo_not_found", "Логотип ёфт нашуд", "Logo not found");
        E("Цвет — в формате #RRGGBB, например #1f6feb", "invalid_color", "Ранг — дар формати #RRGGBB, масалан #1f6feb", "Colour — in the #RRGGBB format, for example #1f6feb");
        E("Неверный chat id Telegram", "invalid_telegram_chat", "chat id-и Telegram нодуруст аст", "Wrong Telegram chat id");

        // ---------- каталог ----------
        E("Дом не найден", "building_not_found", "Бино ёфт нашуд", "Building not found");
        // ---------- блоки ЖК на участке (контур, место, уступы, план участка) ----------
        E("Буква блока — от 1 до 4 латинских букв или цифр", "invalid_block_code", "Ҳарфи блок — аз 1 то 4 ҳарфи лотинӣ ё рақам", "The block code is 1 to 4 Latin letters or digits");
        E("Порядок блока — от 0 до 1000", "invalid_block_order", "Тартиби блок — аз 0 то 1000", "The block order is from 0 to 1000");
        E("Контур — от 3 до 64 вершин", "polygon_vertex_count", "Контур — аз 3 то 64 қулла", "An outline has 3 to 64 vertices");
        E("Точка контура — числа x и y (м, не дальше 1000 м) и необязательный радиус скругления 0–50 м", "polygon_invalid_point",
            "Нуқтаи контур — рақамҳои x ва y (м, на дуртар аз 1000 м) ва радиуси ихтиёрии гирдкунӣ 0–50 м",
            "An outline point is the numbers x and y (m, within 1000 m) and an optional corner radius of 0–50 m");
        E("Контур не должен пересекать сам себя", "polygon_self_intersection", "Контур набояд худашро бурад", "The outline must not cross itself");
        E("Площадь контура должна быть больше нуля", "polygon_zero_area", "Масоҳати контур бояд аз сифр зиёд бошад", "The outline's area must be greater than zero");
        E("Место блока на участке — не дальше 2000 м", "invalid_site_position", "Ҷои блок дар қитъа — на дуртар аз 2000 м", "The block's place on the site is within 2000 m");
        E("Поворот блока — от -360 до 360°", "invalid_block_rotation", "Гардиши блок — аз -360 то 360°", "The block's rotation is from -360 to 360°");
        E("Уступов — не больше 10", "too_many_setbacks", "Пиллаҳо — на зиёда аз 10", "No more than 10 setbacks");
        E("Уступ начинается со 2-го этажа или выше", "invalid_setback_floor", "Пилла аз ошёнаи 2-юм ё болотар сар мешавад", "A setback starts on floor 2 or higher");
        E("Глубина квартир уступа — от 4 до 14 м", "invalid_setback_depth", "Чуқурии манзилҳои пилла — аз 4 то 14 м", "The setback's apartment depth is 4 to 14 m");
        E("Уступ начинается выше последнего этажа", "setback_above_roof", "Пилла аз ошёнаи охирин болотар сар мешавад", "The setback starts above the top floor");
        E("Контур уступа выходит за контур блока", "setback_outside_block", "Контури пилла аз контури блок берун мебарояд", "The setback's outline goes beyond the block's outline");
        E("Блоки на участке пересекаются", "blocks_overlap", "Блокҳо дар қитъа ҳамдигарро мебуранд", "The blocks overlap on the site");
        P("Расстояние между блоками меньше допустимого: ", "blocks_too_close", "Масофаи байни блокҳо аз иҷозатдодашуда камтар аст: ",
            "The distance between the blocks is less than allowed: ");
        E("Дом изменён другим пользователем", "building_conflict", "Биноро корбари дигар тағйир дод", "The building was changed by another user");
        // ---------- планировки застройщика ----------
        E("Код планировки — от 1 до 32 латинских букв, цифр, дефисов", "invalid_layout_code", "Рамзи нақша — аз 1 то 32 ҳарфи лотинӣ, рақам, дефис", "The layout code is 1 to 32 Latin letters, digits, hyphens");
        E("Планировка — объект JSON с контуром и комнатами", "invalid_layout", "Нақша — объекти JSON бо контур ва ҳуҷраҳо", "A layout is a JSON object with an outline and rooms");
        E("Контур планировки — от 3 до 64 вершин, без самопересечений", "invalid_layout_outline", "Контури нақша — аз 3 то 64 қулла, бе бурриши худ", "The layout outline has 3 to 64 vertices and does not cross itself");
        E("В планировке — от 1 до 30 комнат", "invalid_layout_rooms", "Дар нақша — аз 1 то 30 ҳуҷра", "A layout has 1 to 30 rooms");
        E("Комната планировки — [название, многоугольник] без самопересечений, не меньше 0,5 м²", "invalid_layout_room", "Ҳуҷраи нақша — [ном, бисёркунҷа] бе бурриши худ, на камтар аз 0,5 м²", "A layout room is [name, polygon], not crossing itself, at least 0.5 m²");
        E("Комната планировки выходит за её контур", "layout_room_outside", "Ҳуҷраи нақша аз контури он берун мебарояд", "A layout room goes beyond its outline");
        E("Площадь комнат планировки — от 10 до 1 000 м²", "invalid_layout_area", "Масоҳати ҳуҷраҳои нақша — аз 10 то 1 000 м²", "The rooms of a layout total 10 to 1,000 m²");
        E("Балкон планировки — многоугольник без самопересечений", "invalid_layout_balcony", "Балкони нақша — бисёркунҷа бе бурриши худ", "The layout balcony is a polygon that does not cross itself");
        E("Планировка не найдена", "layout_not_found", "Нақша ёфт нашуд", "Layout not found");
        E("Блок с такой буквой уже есть", "block_code_taken", "Блок бо чунин ҳарф аллакай ҳаст", "A block with this code already exists");
        E("План участка изменён другим пользователем", "site_plan_conflict", "Нақшаи қитъаро корбари дигар тағйир дод", "The site plan was changed by another user");
        E("Зон участка — не больше 40", "too_many_site_zones", "Минтақаҳои қитъа — на зиёда аз 40", "No more than 40 site zones");
        E("Неизвестная зона участка", "unknown_site_zone", "Минтақаи номаълуми қитъа", "Unknown site zone");
        // ---------- цена за м² по этажам ----------
        E("Валюта — TJS или USD", "invalid_currency", "Асъор — TJS ё USD", "The currency is TJS or USD");
        E("Ступеней цены — не больше 20", "too_many_price_steps", "Зинаҳои нарх — на зиёда аз 20", "No more than 20 price steps");
        E("Этажи ступени — от 1 до 100", "invalid_price_step_floor", "Ошёнаҳои зина — аз 1 то 100", "The step's floors are from 1 to 100");
        E("Этаж «по» не может быть ниже этажа «с»", "price_step_reversed", "Ошёнаи «то» аз ошёнаи «аз» паст буда наметавонад", "The «to» floor cannot be below the «from» floor");
        E("Цена за м² — больше нуля и не больше 1 000 000", "invalid_price_per_m2", "Нархи 1 м² — аз сифр зиёд ва на бештар аз 1 000 000", "The price per m² is above zero and at most 1,000,000");
        E("Ступени цены не должны пересекаться по этажам", "price_steps_overlap", "Зинаҳои нарх набояд аз рӯи ошёна ҳамдигарро буранд", "Price steps must not overlap by floors");
        E("Цена машино-места — больше нуля и не больше 10 000 000", "invalid_parking_price", "Нархи ҷойи мошин — аз сифр зиёд ва на бештар аз 10 000 000", "The parking space price is above zero and at most 10,000,000");
        E("Цена должна быть больше нуля", "invalid_price", "Нарх бояд аз сифр зиёд бошад", "The price must be greater than zero");
        E("Сначала задайте цены по этажам", "price_rule_missing", "Аввал нархҳоро аз рӯи ошёна муайян кунед", "Set the prices by floor first");
        E("Правило цены изменено другим пользователем", "price_rule_conflict", "Қоидаи нархро корбари дигар тағйир дод", "The price rule was changed by another user");
        E("Этаж не найден", "floor_not_found", "Ошёна ёфт нашуд", "Floor not found");
        E("Квартира не найдена", "apartment_not_found", "Манзил ёфт нашуд", "Apartment not found");
        E("Чертёж этой квартиры ещё не готов", "plan_sheet_not_found", "Нақшаи ин хона ҳоло тайёр нест", "The drawing of this apartment is not ready yet");
        E("Альбом проекта ещё не собран", "album_not_found", "Албоми лоиҳа ҳоло тайёр нест", "The project album is not ready yet");
        E("План этажа не задан", "floor_plan_not_found", "Нақшаи ошёна муайян нашудааст", "The floor plan is not set");
        E("Пустой шаблон плана", "invalid_floor_plan", "Қолаби нақша холӣ аст", "Empty plan template");
        E("Шаблон должен начинаться с <svg>", "invalid_floor_plan", "Қолаб бояд бо <svg> оғоз шавад", "The template must start with <svg>");
        E("Площадь должна быть больше нуля", "invalid_area", "Масоҳат бояд аз сифр зиёд бошад", "The area must be greater than zero");
        E("Цена за м² должна быть больше нуля", "invalid_price", "Нарх барои м² бояд аз сифр зиёд бошад", "The price per m² must be greater than zero");
        E("Квартиру в текущем статусе нельзя продать", "apartment_not_sellable", "Манзилро дар ҳолати ҳозира фурӯхтан мумкин нест", "An apartment in its current status cannot be sold");
        E("Квартира уже продана", "apartment_sold", "Манзил аллакай фурӯхта шудааст", "The apartment has already been sold");
        E("Квартиры меняются позициями на плане. Загрузите изменение в два шага: сначала на свободные позиции", "plan_slot_swap", "Манзилҳо дар нақша ҷой иваз мекунанд. Тағйиротро дар ду қадам бор кунед: аввал ба ҷойҳои холӣ", "Apartments swap positions on the plan. Upload the change in two steps: first to free positions");
        E("Импорт доступен сотрудникам со всеми домами организации или с одним домом", "import_forbidden", "Воридот барои кормандоне дастрас аст, ки ба ҳамаи биноҳои ташкилот ё ба як бино дастрасӣ доранд", "Import is available to staff with all buildings of the organization or with one building");
        E("В файле нет строк с квартирами", "import_empty", "Дар файл сатрҳо бо манзилҳо нестанд", "The file has no apartment rows");
        E("Не удалось прочитать файл Excel", "invalid_file", "Хондани файли Excel муяссар нашуд", "Could not read the Excel file");
        E("Не удалось прочитать файл. Нужен файл Excel в формате .xlsx", "invalid_file", "Хондани файл муяссар нашуд. Файли Excel дар формати .xlsx лозим аст", "Could not read the file. An Excel file in .xlsx format is needed");
        E("Нужен файл Excel в формате .xlsx", "invalid_file", "Файли Excel дар формати .xlsx лозим аст", "An Excel file in .xlsx format is needed");
        E("Файл пустой", "invalid_file", "Файл холӣ аст", "The file is empty");
        E("Пока шёл импорт, такой телефон завели вручную. Загрузите файл ещё раз", "import_conflict", "Ҳангоми воридот ин рақами телефон дастӣ илова шуд. Файлро бори дигар бор кунед", "While the import was running, this phone was added by hand. Upload the file again");
        E("Этап стройки не найден", "stage_not_found", "Марҳилаи сохтмон ёфт нашуд", "Construction stage not found");
        E("Процент готовности должен быть от 0 до 100", "invalid_progress", "Фоизи омодагӣ бояд аз 0 то 100 бошад", "The completion percentage must be from 0 to 100");

        // ---------- рабочие (усто) и явка ----------
        E("Рабочий не найден", "worker_not_found", "Коргар ёфт нашуд", "Worker not found");
        E("Укажите имя рабочего", "worker_name_required", "Номи коргарро нишон диҳед", "Enter the worker's name");
        E("Имя рабочего — не длиннее 200 символов", "worker_name_too_long", "Номи коргар — на зиёда аз 200 аломат", "The worker's name must be at most 200 characters");
        E("Телефон — не длиннее 32 символов", "worker_phone_too_long", "Телефон — на зиёда аз 32 аломат", "The phone must be at most 32 characters");
        E("Специальность — не длиннее 100 символов", "worker_specialty_too_long", "Ихтисос — на зиёда аз 100 аломат", "The specialty must be at most 100 characters");
        E("Нельзя отметить явку на будущую дату", "attendance_future_date", "Ҳозиршавиро ба санаи оянда қайд кардан мумкин нест", "Attendance cannot be marked for a future date");
        E("Явку можно отметить не раньше чем за год", "attendance_too_old", "Ҳозиршавиро на пештар аз як сол қайд кардан мумкин аст", "Attendance can be marked at most a year back");
        E("Отметка: in — приход, out — уход", "attendance_invalid_mark", "Қайд: in — омадан, out — рафтан", "Mark: in — arrival, out — departure");
        E("Текущее время ставится только за сегодня. За другой день укажите время вручную", "attendance_now_only_today", "Вақти ҷорӣ танҳо барои имрӯз гузошта мешавад. Барои рӯзи дигар вақтро дастӣ нишон диҳед", "The current time is set only for today. For another day, enter the time by hand");
        E("Рабочий неактивен. Сначала верните его в список", "worker_inactive", "Коргар ғайрифаъол аст. Аввал ӯро ба рӯйхат баргардонед", "The worker is inactive. Return them to the list first");
        E("Сначала отметьте приход", "attendance_checkin_required", "Аввал омаданро қайд кунед", "Mark the arrival first");
        E("Время ухода раньше времени прихода", "attendance_checkout_before_checkin", "Вақти рафтан пеш аз вақти омадан аст", "The departure time is earlier than the arrival time");
        E("Примечание — не длиннее 500 символов", "attendance_note_too_long", "Эзоҳ — на зиёда аз 500 аломат", "The note must be at most 500 characters");
        E("Явка за этот день уже отмечена. Обновите страницу", "attendance_conflict", "Ҳозиршавӣ барои ин рӯз аллакай қайд шудааст. Саҳифаро нав кунед", "Attendance for this day is already marked. Refresh the page");
        P("Период — не больше ", "invalid_period", "Давра — на зиёда аз ", "The period is at most ");

        // ---------- стройматериалы ----------
        E("Материал не найден", "material_not_found", "Масолеҳ ёфт нашуд", "Material not found");
        E("Укажите название материала", "material_name_required", "Номи масолеҳро нишон диҳед", "Enter the material name");
        E("Название материала — не длиннее 200 символов", "material_name_too_long", "Номи масолеҳ — на зиёда аз 200 аломат", "The material name must be at most 200 characters");
        E("Неизвестная единица измерения", "material_unit_invalid", "Воҳиди ченак номаълум аст", "Unknown unit of measure");
        E("Количество — больше нуля и не больше 1 000 000", "material_quantity_invalid", "Миқдор — аз сифр зиёд ва на зиёда аз 1 000 000", "The quantity must be above zero and at most 1,000,000");
        E("Цена за единицу — от 0 до 1 000 000 000", "material_price_invalid", "Нархи воҳид — аз 0 то 1 000 000 000", "The unit price must be from 0 to 1,000,000,000");

        // ---------- кошелёк покупателя (демо) ----------
        E("Кошелёк не найден", "wallet_not_found", "Ҳамён ёфт нашуд", "Wallet not found");
        E("Код кошелька — ровно 4 цифры", "wallet_pin_format", "Рамзи ҳамён — маҳз 4 рақам", "The wallet code is exactly 4 digits");
        E("Код слишком простой: не используйте цифры подряд, как 1234 или 4321", "wallet_pin_weak", "Рамз хеле содда аст: рақамҳои пай дар паиро, ба монанди 1234 ё 4321, истифода набаред", "The code is too simple: do not use digits in a row, like 1234 or 4321");
        E("Сначала задайте код кошелька", "wallet_pin_not_set", "Аввал рамзи ҳамёнро гузоред", "Set the wallet code first");
        E("Код кошелька уже задан", "wallet_pin_already_set", "Рамзи ҳамён аллакай гузошта шудааст", "The wallet code has already been set");
        P("Неверный код кошелька. Осталось попыток: ", "wallet_pin_invalid", "Рамзи ҳамён нодуруст аст. Кӯшишҳои боқимонда: ", "Wrong wallet code. Attempts left: ");
        P("Кошелёк временно заблокирован. Минут до разблокировки: ", "wallet_pin_locked", "Ҳамён муваққатан баста шуд. Дақиқаҳо то кушодашавӣ: ", "The wallet is temporarily blocked. Minutes until unblocked: ");
        E("На кошельке недостаточно средств", "wallet_insufficient_funds", "Дар ҳамён маблағ кофӣ нест", "Not enough money in the wallet");
        E("Валюта договора не совпадает с валютой кошелька", "wallet_currency_mismatch", "Асъори шартнома бо асъори ҳамён мувофиқ нест", "The contract currency does not match the wallet currency");
        E("Оплата с кошелька не прошла. Средства возвращены на кошелёк", "wallet_payment_failed", "Пардохт аз ҳамён нагузашт. Маблағ ба ҳамён баргардонида шуд", "The wallet payment failed. The money was returned to the wallet");

        // ---------- заявки, клиенты, брони ----------
        E("Заявка принята. Мы свяжемся с вами в ближайшее время.", "lead_accepted", "Дархост қабул шуд. Мо ба наздикӣ бо шумо тамос мегирем.", "Request received. We will contact you shortly.");
        E("Клиент не найден", "customer_not_found", "Мизоҷ ёфт нашуд", "Customer not found");
        E("Клиент с таким телефоном уже есть у этого застройщика", "customer_phone_taken", "Мизоҷ бо чунин телефон аллакай дар ин сохтмончӣ ҳаст", "This developer already has a customer with this phone");
        E("Неверный период: дата «по» раньше даты «с» или период длиннее 3 лет", "invalid_period", "Давраи нодуруст: санаи «то» пеш аз санаи «аз» аст ё давра аз 3 сол зиёд аст", "Invalid period: the end date is before the start date or the period is longer than 3 years");
        E("Нет курса USD — суммы в долларах показать нельзя. Введите курс в разделе «Курс»", "usd_rate_missing", "Қурби USD нест — маблағҳоро бо доллар нишон додан мумкин нест. Қурбро дар бахши «Қурб» ворид кунед", "There is no USD rate — amounts in dollars cannot be shown. Enter the rate in «Rate»");
        E("Клиент и квартира принадлежат разным застройщикам", "organization_mismatch", "Мизоҷ ва манзил ба сохтмончиёни гуногун тааллуқ доранд", "The customer and the apartment belong to different developers");
        E("Укажите дом, в котором заводите клиента", "building_required", "Бинои мизоҷро нишон диҳед", "Specify the building in which you add the customer");
        E("Укажите дом или квартиру, к которой относится заявка", "building_required", "Бино ё манзилеро, ки дархост ба он дахл дорад, нишон диҳед", "Specify the building or apartment the lead is about");
        E("Ответственным можно назначить только активного менеджера этого застройщика", "invalid_manager", "Масъул танҳо менеҷери фаъоли ҳамин сохтмончӣ таъин шуда метавонад", "Only an active manager of this developer can be assigned");
        E("Бронь не найдена", "booking_not_found", "Брон ёфт нашуд", "Booking not found");
        E("Бронь уже не активна", "booking_inactive", "Брон дигар фаъол нест", "The booking is no longer active");
        E("Квартира забронирована другим покупателем", "apartment_already_booked", "Манзил аз ҷониби харидори дигар брон шудааст", "The apartment is booked by another buyer");
        E("Квартира уже забронирована или недоступна", "apartment_already_booked", "Манзил аллакай брон шудааст ё дастнорас аст", "The apartment is already booked or not available");
        E("На этот номер уже есть активная бронь. Чтобы забронировать другую квартиру, свяжитесь с менеджером", "booking_conflict", "Барои ин рақам аллакай брони фаъол ҳаст. Барои брон кардани манзили дигар бо менеҷер тамос гиред", "There is already an active booking for this number. To book another apartment, contact a manager");
        E("У вас уже есть активная бронь. Чтобы забронировать другую квартиру, свяжитесь с менеджером", "booking_conflict", "Шумо аллакай брони фаъол доред. Барои брон кардани манзили дигар бо менеҷер тамос гиред", "You already have an active booking. To book another apartment, contact a manager");
        E("У застройщика ещё нет домов на сайте — позвоните по телефону из кабинета", "no_buildings", "Сохтмончӣ ҳоло дар сомона бино надорад — ба рақами телефони кабинет занг занед", "The developer has no buildings on the site yet — call the phone number in your cabinet");
        E("Вы уже отправили 5 обращений за сутки — менеджер свяжется с вами", "cabinet_requests_limit", "Шумо дар як шабонарӯз аллакай 5 муроҷиат фиристодед — менеҷер бо шумо тамос мегирад", "You have already sent 5 requests today — a manager will contact you");
        E("Источник «Кабинет» — только у обращений из кабинета покупателя", "lead_source_cabinet", "Манбаи «Кабинет» — танҳо барои муроҷиатҳо аз кабинети харидор", "The «Cabinet» source is only for requests from the buyer's cabinet");
        E("Карточка покупателя не найдена", "customer_not_found", "Корти харидор ёфт нашуд", "The buyer's card was not found");
        E("С этого адреса уже есть несколько активных броней. Чтобы забронировать ещё, свяжитесь с менеджером", "booking_ip_limit", "Аз ин суроға аллакай якчанд брони фаъол ҳаст. Барои боз брон кардан бо менеҷер тамос гиред", "There are already several active bookings from this address. To book more, contact a manager");
        E("Бронировать на клиента может только менеджер", "manager_only", "Танҳо менеҷер метавонад барои мизоҷ брон кунад", "Only a manager can book for a customer");

        // ---------- ремонт на выбор (XONAI_MAN PR 4) ----------
        E(Sitora.Infrastructure.Services.RenovationService.MaterialNotFound, "material_not_found", "Масолеҳ ёфт нашуд", "Material not found");
        E(Sitora.Infrastructure.Services.RenovationService.VariantNotFound, "renovation_variant_not_found", "Варианти таъмир ёфт нашуд", "Renovation variant not found");
        E(Sitora.Infrastructure.Services.RenovationService.NoAreas, "renovation_no_areas", "Масоҳати ҳуҷраҳои ин манзилро ҳисоб кардан мумкин нест: бино контур надорад ё нақшаро сохтмончӣ додааст", "The room areas of this apartment cannot be counted: the building has no outline or the layout is the developer's");
        E(Sitora.Infrastructure.Services.RenovationService.NotYourApartment, "renovation_not_your_apartment", "Таъмир барои манзили аҳди шумо интихоб мешавад", "Renovation is chosen for the apartment of your deal");
        E(Sitora.Infrastructure.Services.RenovationService.NotSent, "renovation_not_sent", "Вариант ба сохтмончӣ фиристода нашудааст ё аллакай баррасӣ шудааст", "The variant was not sent to the developer or is already decided");
        E(Sitora.Infrastructure.Services.RenovationService.OnRequestLeft, "renovation_price_on_request", "Дар смета мавқеъҳои «нарх бо дархост» ҳастанд: пеш аз тасдиқ нархи масолеҳро нишон диҳед", "The estimate has «price on request» items: set the material prices before approving");
        E(Sitora.Infrastructure.Services.RenovationOrderService.OrderNotFound, "renovation_order_not_found", "Фармоиши таъмир ёфт нашуд", "Renovation order not found");
        E(Sitora.Infrastructure.Services.RenovationOrderService.OrderClosed, "renovation_order_closed", "Фармоиши таъмир баста аст: харидор қабул кардааст ё бо варианти нав иваз шудааст", "The renovation order is closed: accepted by the buyer or replaced by a new variant");
        E(Sitora.Infrastructure.Services.RenovationOrderService.NotAtAcceptance, "renovation_not_at_acceptance", "Қабулро вақте имзо кардан мумкин аст, ки сохтмончӣ таъмирро ба марҳилаи «Қабул» гузаронад", "The acceptance can be signed once the developer moves the renovation to the «Acceptance» stage");
        E(Sitora.Infrastructure.Services.CompanyService.ProjectNotFound, "company_project_not_found", "Объект ёфт нашуд", "Project not found");
        E(Sitora.Infrastructure.Services.RenovationService.InvalidColor, "invalid_color", "Ранг — дар шакли #RRGGBB", "Colour — in the #RRGGBB format");
        E("Такой комнаты в этой квартире нет", "room_not_found", "Дар ин манзил чунин ҳуҷра нест", "There is no such room in this apartment");
        E("Отправленный или согласованный вариант не меняется — сохраните новый", "renovation_variant_locked", "Варианти фиристода ё тасдиқшуда тағйир намеёбад — варианти нав нигоҳ доред", "A sent or approved variant does not change — save a new one");
        E("Отправленный или согласованный вариант удалить нельзя", "renovation_variant_locked", "Варианти фиристода ё тасдиқшударо нест кардан мумкин нест", "A sent or approved variant cannot be deleted");
        E("Вариант уже отправлен", "renovation_variant_sent", "Вариант аллакай фиристода шудааст", "The variant is already sent");
        E("Другой вариант уже ждёт решения застройщика", "renovation_pending", "Варианти дигар аллакай қарори сохтмончиро интизор аст", "Another variant is already waiting for the developer's decision");
        E("Сделка закрыта, ремонт добавить нельзя", "deal_closed", "Аҳд баста шудааст, таъмир илова кардан мумкин нест", "The deal is closed, renovation cannot be added");
        E("Сумма ремонта не может быть отрицательной", "invalid_renovation_price", "Маблағи таъмир манфӣ буда наметавонад", "The renovation sum cannot be negative");
        E("Цена материала не может быть отрицательной", "invalid_material_price", "Нархи масолеҳ манфӣ буда наметавонад", "The material price cannot be negative");
        E("Размер рисунка — от 0,01 до 10 м", "invalid_tile_size", "Андозаи нақш — аз 0,01 то 10 м", "The pattern size is 0.01 to 10 m");
        P("Название материала — от 1 до ", "invalid_material_name", "Номи масолеҳ — аз 1 то ", "The material name is 1 to ");
        E("Не больше 200 позиций в смете", "too_many_items", "На зиёда аз 200 мавқеъ дар смета", "No more than 200 items in the estimate");

        // ---------- классы квартир (KLASS_REMONT_RAQAM PR Б) ----------
        E(Sitora.Infrastructure.Services.ApartmentClassService.FloorsRequired, "floors_required", "Ошёнаҳои ҳамин биноро интихоб кунед", "Choose floors of this building");

        E("Доступно сотрудникам организации", "org_staff_only", "Барои кормандони ташкилот дастрас аст", "Available to the organization's staff");
        // ---------- отделка (XONAI_MAN PR 3) ----------
        E(Sitora.Infrastructure.Services.FinishLevelService.NotFound, "finish_level_not_found", "Сатҳи ороиш ёфт нашуд", "Finish level not found");
        E(Sitora.Infrastructure.Services.FinishLevelService.CodeTaken, "finish_level_code_taken", "Сатҳ бо чунин рамз дар ин бино аллакай ҳаст", "A level with this code already exists in this building");
        E(Sitora.Infrastructure.Services.FinishLevelService.InvalidCode, "invalid_finish_level_code", "Рамзи сатҳ — ҳарфҳои лотинӣ, рақамҳо, тире, то 32 аломат", "The level code is Latin letters, digits and hyphens, up to 32 characters");
        E(Sitora.Infrastructure.Services.DealService.FinishNotOfBuilding, "finish_level_not_available", "Ин сатҳи ороиш ба бинои манзил тааллуқ надорад ё аз фурӯш гирифта шудааст", "This finish level does not belong to the apartment's building or is withdrawn");
        E("Цена отделки не может быть отрицательной", "invalid_finish_price", "Нархи ороиш манфӣ буда наметавонад", "The finish price cannot be negative");
        E("Без уровня отделки цена отделки — ноль", "invalid_finish_price", "Бе сатҳи ороиш нархи ороиш — сифр", "Without a finish level the finish price is zero");
        E("Сделка закрыта, отделку менять нельзя", "deal_closed", "Аҳд баста шудааст, ороишро иваз кардан мумкин нест", "The deal is closed, the finish cannot be changed");
        E("Срок готовности — от 0 до 120 месяцев", "invalid_ready_months", "Мӯҳлати омодагӣ — аз 0 то 120 моҳ", "The ready time is 0 to 120 months");
        P("Название уровня — от 1 до ", "invalid_finish_level_name", "Номи сатҳ — аз 1 то ", "The level name is 1 to ");

        // ---------- блок проданных и смена квартиры (XONAI_MAN PR 1) ----------
        E(Sitora.Infrastructure.Services.BookingService.ApartmentClosed, "apartment_closed", "Манзил пардохт ё фурӯхта шуда, баста аст: онро брон ё интихоб кардан мумкин нест", "The apartment is paid for or sold and closed: it cannot be booked or chosen");
        E(Sitora.Infrastructure.Services.BrandService.UnitCodePrefixInvalid, "invalid_unit_code_prefix", "Префикси рамзҳои манзил — аз 2 то 4 ҳарфи лотинӣ, масалан RT", "The unit code prefix is 2–4 Latin letters, e.g. RT");
        E("Код квартиры постоянный и не меняется", "unit_code_permanent", "Рамзи манзил доимӣ аст ва тағйир намеёбад", "The unit code is permanent and does not change");
        E("Закрыть оплатой можно только забронированную или проданную квартиру", "apartment_not_held", "Танҳо манзили брон ё фурӯхташударо бо пардохт бастан мумкин аст", "Only a booked or sold apartment can be closed by a payment");
        E(Sitora.Infrastructure.Services.BookingService.StaffBookingLeadersOnly, "release_leaders_only", "Брони кормандро танҳо роҳбари бино (соҳиб ё роҳбари объект) бо нишон додани сабаб бекор мекунад", "A staff booking can be released only by the building's leader (owner or object admin) with a reason");
        E(Sitora.Infrastructure.Services.DealService.DealHoldLeadersOnly, "release_leaders_only", "Блокро аз аҳд (бекор кардан ё то брон баргардонидан) танҳо роҳбари бино (соҳиб ё роҳбари объект) гирифта метавонад", "Only the building's leader (owner or object admin) can release a deal's hold (cancel it or move it back before booking)");
        E(Sitora.Infrastructure.Services.DealService.ChangeLeadersOnly, "apartment_change_forbidden", "Манзилро танҳо роҳбари бино (соҳиб ё роҳбари объект) иваз карда метавонад", "Only the building's leader (owner or object admin) can change the apartment");
        E(Sitora.Infrastructure.Services.DealService.ChangeTargetBusy, "apartment_change_busy", "Манзили нав аллакай брон, фурӯхта ё дар ҳолати «бо дархост» аст", "The new apartment is already booked, sold or on request");
        E(Sitora.Infrastructure.Services.DealService.ChangeSameApartment, "apartment_change_same", "Манзили нав бо манзили пешина як аст", "The new apartment is the same as the old one");
        E(Sitora.Infrastructure.Services.DealService.ChangeClosedDeal, "apartment_change_closed", "Аҳд баста шудааст, манзилро иваз кардан мумкин нест", "The deal is closed, the apartment cannot be changed");
        E(Sitora.Infrastructure.Services.DealService.ChangeOtherDeveloper, "apartment_change_other_org", "Манзили нав ба сохтмончии дигар тааллуқ дорад", "The new apartment belongs to another developer");
        E(Sitora.Infrastructure.Services.DealService.ChangeRequestPending, "apartment_change_pending", "Барои ин аҳд аллакай дархости ивази манзил ҳаст, ки қарорро интизор аст", "This deal already has an apartment change request waiting for a decision");
        E(Sitora.Infrastructure.Services.DealService.ChangeDealMoved, "deal_conflict", "Аҳдро корбари дигар тағйир дод: кортро нав кунед ва такрор кунед", "The deal was changed by another user: refresh the card and try again");
        E(Sitora.Infrastructure.Services.DealService.ChangeRequestNotFound, "apartment_change_request_not_found", "Дархости ивази манзил ёфт нашуд", "Apartment change request not found");
        E("Заявка на смену квартиры уже рассмотрена", "apartment_change_decided", "Дархости ивази манзил аллакай баррасӣ шудааст", "The apartment change request has already been decided");
        E("Укажите причину смены квартиры", "reason_required", "Сабаби ивази манзилро нишон диҳед", "Give the reason for changing the apartment");
        E("Укажите новую квартиру", "apartment_required", "Манзили навро нишон диҳед", "Specify the new apartment");
        E("Скидка сделки больше цены новой квартиры: сначала измените скидку", "apartment_change_discount", "Тахфифи аҳд аз нархи манзили нав зиёд аст: аввал тахфифро тағйир диҳед", "The deal's discount is greater than the new apartment's price: change the discount first");
        E(Sitora.Infrastructure.Services.PaymentScheduleCalculator.OverpaidAfterChange, "apartment_change_overpaid", "Аз нархи манзили нав зиёдтар пардохт шудааст: аввал баргардониданро (сторно) расмӣ кунед, баъд манзилро иваз кунед", "More has been paid than the new apartment costs: make a refund (reversal) first, then change the apartment");

        // ---------- сделки, графики, платежи ----------
        E("Сделка не найдена", "deal_not_found", "Аҳд ёфт нашуд", "Deal not found");
        E("Сделка не найдена в этом доме", "deal_not_found", "Аҳд дар ин бино ёфт нашуд", "Deal not found in this building");
        E("У покупателя с кабинетом почту и телефон меняет он сам", "customer_login_owned", "Почта ва телефони харидори дорои кабинетро худи ӯ иваз мекунад", "A buyer with an account changes their email and phone themselves");
        E("Свою роль изменить нельзя", "own_role", "Нақши худро иваз кардан мумкин нест", "You cannot change your own role");
        E("Роль владельца не меняется", "owner_role", "Нақши соҳиб иваз намешавад", "The owner's role cannot be changed");
        E("Не удалось изменить роль", "role_change_failed", "Нақшро иваз кардан нашуд", "Could not change the role");
        E("Для статьи «Оплата покупателя» укажите сделку", "cash_deal_required", "Барои моддаи «Пардохти харидор» аҳдро нишон диҳед", "Select the deal for a «Buyer payment» entry");
        E("По этой квартире уже есть открытая сделка", "deal_exists", "Барои ин манзил аллакай аҳди кушода ҳаст", "There is already an open deal for this apartment");
        E("Сделка закрыта, этап менять нельзя", "deal_closed", "Аҳд баста шудааст, марҳиларо иваз кардан мумкин нест", "The deal is closed, the stage cannot be changed");
        E("Сделка отменена", "deal_cancelled", "Аҳд бекор шудааст", "The deal is cancelled");
        E("Сделка уже на этом этапе", "deal_same_stage", "Аҳд аллакай дар ҳамин марҳила аст", "The deal is already at this stage");
        E("Новую сделку нельзя создать сразу завершённой или отменённой", "invalid_stage", "Аҳди навро якбора анҷомёфта ё бекоршуда сохтан мумкин нест", "A new deal cannot be created completed or cancelled");
        E("Для возврата сделки на прошлый этап или отмены укажите причину", "reason_required", "Барои баргардонидани аҳд ба марҳилаи пешина ё бекор кардан сабабро нишон диҳед", "Give a reason to move the deal back or cancel it");
        E("Скидка должна быть не меньше нуля и меньше цены", "invalid_discount", "Тахфиф бояд на камтар аз сифр ва камтар аз нарх бошад", "The discount must be at least zero and less than the price");
        E("Укажите причину скидки", "discount_reason_required", "Сабаби тахфифро нишон диҳед", "Give the reason for the discount");
        E("Нет курса USD. Бухгалтер должен ввести курс, прежде чем оформлять сделку в долларах", "rate_missing", "Қурби USD нест. Пеш аз бастани аҳд бо доллар баҳисобгир бояд қурбро ворид кунад", "No USD rate. The accountant must enter the rate before a deal in dollars");
        E("График платежей ещё не составлен", "schedule_missing", "Ҷадвали пардохтҳо ҳанӯз тартиб дода нашудааст", "The payment schedule has not been made yet");
        E("Сначала составьте график платежей", "schedule_missing", "Аввал ҷадвали пардохтҳоро тартиб диҳед", "Make the payment schedule first");
        E("По сделке уже есть платежи, график менять нельзя", "schedule_locked", "Барои аҳд аллакай пардохтҳо ҳастанд, ҷадвалро иваз кардан мумкин нест", "The deal already has payments, the schedule cannot be changed");
        E("Первоначальный взнос должен быть от 0 до 100% (не включая 100)", "invalid_down_payment", "Пардохти аввал бояд аз 0 то 100% бошад (100 дохил нест)", "The down payment must be from 0 to 100% (100 not included)");
        E("Срок слишком большой для такой суммы", "invalid_term", "Мӯҳлат барои чунин маблағ хеле калон аст", "The term is too long for this amount");
        E("Сумма договора должна быть больше нуля", "invalid_amount", "Маблағи шартнома бояд аз сифр зиёд бошад", "The contract amount must be greater than zero");
        E("Сумма оплаты должна быть больше нуля", "invalid_amount", "Маблағи пардохт бояд аз сифр зиёд бошад", "The payment amount must be greater than zero");
        E("По сделке всё оплачено", "deal_paid", "Аҳд пурра пардохт шудааст", "Everything is paid for this deal");
        E("Дата оплаты не может быть в будущем", "invalid_date", "Санаи пардохт наметавонад дар оянда бошад", "The payment date cannot be in the future");
        E("Дата операции не может быть в будущем", "invalid_date", "Санаи амалиёт наметавонад дар оянда бошад", "The operation date cannot be in the future");
        E("Дата окончания периода раньше даты начала", "invalid_period", "Санаи анҷоми давра пеш аз санаи оғоз аст", "The period end date is before the start date");
        E("Платёж не найден", "payment_not_found", "Пардохт ёфт нашуд", "Payment not found");
        E("Платёж уже сторнирован", "payment_already_reversed", "Пардохт аллакай сторно шудааст", "The payment has already been reversed");
        E("Сторно нельзя сторнировать", "reversal_of_reversal", "Сторноро сторно кардан мумкин нест", "A reversal cannot be reversed");
        E("Платёж уже изменился, повторите запрос", "concurrency_conflict", "Пардохт аллакай тағйир ёфт, дархостро такрор кунед", "The payment has already changed, repeat the request");
        E("Операция уже сторнирована", "operation_already_reversed", "Амалиёт аллакай сторно шудааст", "The operation has already been reversed");
        E("Операция не найдена", "operation_not_found", "Амалиёт ёфт нашуд", "Operation not found");
        E("Онлайн-оплата не найдена", "online_payment_not_found", "Пардохти онлайн ёфт нашуд", "Online payment not found");
        E("Платёж не найден в платёжном шлюзе", "gateway_payment_not_found", "Пардохт дар дарвозаи пардохт ёфт нашуд", "Payment not found in the payment gateway");
        E("Платёж уже обработан банком", "payment_processed", "Пардохт аллакай аз ҷониби бонк коркард шудааст", "The payment has already been processed by the bank");
        E("Имитация оплаты доступна только с тестовым шлюзом", "not_found", "Тақлиди пардохт танҳо бо дарвозаи озмоишӣ дастрас аст", "Payment simulation is available only with the test gateway");
        E("Платёжный шлюз не найден", "gateway_not_found", "Дарвозаи пардохт ёфт нашуд", "Payment gateway not found");
        E("Курс ещё не задан", "rate_missing", "Қурб ҳанӯз муайян нашудааст", "The rate has not been set yet");
        E("Курс задаётся для иностранной валюты, сомони — базовая валюта", "invalid_currency", "Қурб барои асъори хориҷӣ муайян мешавад, сомонӣ — асъори асосӣ", "The rate is set for a foreign currency, the somoni is the base currency");
        E("Курс можно задать не дальше чем на завтра", "invalid_date", "Қурбро на дертар аз фардо муайян кардан мумкин аст", "The rate can be set no further than tomorrow");

        // ---------- документы, файлы, уведомления, отзывы, шаблоны, AI ----------
        E("Документ не найден", "document_not_found", "Ҳуҷҷат ёфт нашуд", "Document not found");
        E("Файл не найден", "file_not_found", "Файл ёфт нашуд", "File not found");
        E("Ссылка недействительна или устарела", "link_invalid", "Пайванд беэътибор ё кӯҳна аст", "The link is not valid or has expired");
        E("Документ должен быть изображением JPG, PNG, GIF, WebP или PDF", "invalid_file", "Ҳуҷҷат бояд тасвири JPG, PNG, GIF, WebP ё PDF бошад", "The document must be a JPG, PNG, GIF, WebP image or a PDF");
        E("Содержимое файла не соответствует его расширению", "invalid_file", "Мундариҷаи файл ба пасвандаш мувофиқ нест", "The file contents do not match its extension");
        E("Не удалось прочитать документ", "invalid_file", "Хондани ҳуҷҷат муяссар нашуд", "Could not read the document");
        E("Уведомление не найдено", "notification_not_found", "Огоҳинома ёфт нашуд", "Notification not found");
        E("Введите заголовок уведомления", "title_required", "Сарлавҳаи огоҳиномаро ворид кунед", "Enter the notification title");
        E("Введите текст уведомления", "text_required", "Матни огоҳиномаро ворид кунед", "Enter the notification text");
        E("Тип уведомления — информация, предупреждение или ошибка", "invalid_type", "Навъи огоҳинома — маълумот, огоҳӣ ё хато", "Notification type — info, warning or error");
        E("Отзыв не найден", "review_not_found", "Шарҳ ёфт нашуд", "Review not found");
        E("Вы уже оставили отзыв об этом доме", "review_exists", "Шумо аллакай дар бораи ин бино шарҳ гузоштаед", "You have already left a review of this building");
        E("Вы уже оставили отзыв об этом доме. Его можно изменить, пока он не опубликован", "review_exists", "Шумо аллакай дар бораи ин бино шарҳ гузоштаед. Онро то нашр иваз кардан мумкин аст", "You have already left a review of this building. It can be changed until it is published");
        E("Опубликованный отзыв изменить нельзя", "review_published", "Шарҳи нашршударо иваз кардан мумкин нест", "A published review cannot be changed");
        E("Оставить отзыв может только покупатель со сделкой в этом доме", "review_forbidden", "Шарҳро танҳо харидоре гузошта метавонад, ки дар ин бино аҳд дорад", "Only a buyer with a deal in this building can leave a review");
        E("Оценка — от 1 до 5", "invalid_rating", "Баҳо — аз 1 то 5", "Rating — from 1 to 5");
        E("Ответ — от 1 до 2000 символов", "invalid_text", "Ҷавоб — аз 1 то 2000 аломат", "Reply — from 1 to 2000 characters");
        E("Шаблон не найден", "template_not_found", "Қолаб ёфт нашуд", "Template not found");
        E("Шаблон с таким названием уже есть", "template_name_taken", "Қолаб бо чунин ном аллакай вуҷуд дорад", "A template with this name already exists");
        // ---------- договоры из шаблонов ----------
        E("Шаблон договора не найден", "contract_template_not_found", "Қолаби шартнома ёфт нашуд", "Contract template not found");
        E("Неизвестный вид договора", "invalid_contract_kind", "Намуди шартнома номаълум аст", "Unknown contract kind");
        E("Язык шаблона — ru или tg", "invalid_language", "Забони қолаб — ru ё tg", "Template language — ru or tg");
        E("Текст шаблона договора пуст", "contract_body_required", "Матни қолаби шартнома холӣ аст", "The contract template text is empty");
        E("Текст шаблона договора — не длиннее 50 000 символов", "contract_body_too_long", "Матни қолаби шартнома — на дарозтар аз 50 000 аломат", "Contract template text — up to 50,000 characters");
        P("Неизвестное поле в шаблоне: ", "contract_unknown_field", "Майдони номаълум дар қолаб: ", "Unknown field in the template: ");
        E("Маска номера — не длиннее 64 символов", "invalid_number_mask", "Ниқоби рақам — на дарозтар аз 64 аломат", "Number mask — up to 64 characters");
        E("Маска номера: допустимы {yyyy}, {yy} и {0001}", "invalid_number_mask", "Ниқоби рақам: {yyyy}, {yy} ва {0001} иҷозат дода мешаванд", "Number mask: {yyyy}, {yy} and {0001} are allowed");
        E("В маске номера нужен один порядковый номер, например {0001}", "invalid_number_mask", "Дар ниқоби рақам як рақами тартибӣ лозим аст, масалан {0001}", "The number mask needs one sequence number, e.g. {0001}");
        P("Не заполнены данные для договора: ", "contract_fields_missing", "Маълумот барои шартнома пур нашудааст: ", "Data for the contract is missing: ");
        // ---------- документы системы, данные покупателя, условия документов ----------
        E("Условия сделки не менялись — доп. соглашение не нужно", "annex_no_changes", "Шартҳои аҳд тағйир наёфтаанд — созишномаи иловагӣ лозим нест", "The deal terms have not changed — no annex is needed");
        E("Доп. соглашение — только к договору, сформированному в системе", "annex_needs_contract", "Созишномаи иловагӣ — танҳо ба шартномае, ки дар система таҳия шудааст", "An annex is only for a contract formed in the system");
        E("Платёж графика не найден", "schedule_item_not_found", "Пардохти ҷадвал ёфт нашуд", "Schedule payment not found");
        E("Все платежи графика оплачены", "schedule_paid", "Ҳамаи пардохтҳои ҷадвал пардохт шудаанд", "All schedule payments are paid");
        E("Этот платёж уже оплачен", "schedule_item_paid", "Ин пардохт аллакай пардохт шудааст", "This payment is already paid");
        E("Переуступка — только по действующей сделке", "assignment_closed_deal", "Гузариши ҳуқуқ — танҳо аз рӯи аҳди амалкунанда", "Assignment is only for an active deal");
        E("Переуступка — только по сделке с договором, сформированным в системе", "assignment_needs_contract", "Гузариши ҳуқуқ — танҳо аз рӯи аҳд бо шартномае, ки дар система таҳия шудааст", "Assignment is only for a deal with a contract formed in the system");
        E("Переуступка невозможна: по сделке есть просрочка", "assignment_overdue", "Гузариши ҳуқуқ ғайриимкон аст: аз рӯи аҳд қарзи мӯҳлаташ гузашта ҳаст", "Assignment is impossible: the deal has an overdue payment");
        E("Новый покупатель совпадает с прежним", "assignment_same_buyer", "Харидори нав бо харидори пешина як аст", "The new buyer is the same as the current one");
        E("Время приёмки — в ближайшие 90 дней", "invalid_acceptance_time", "Вақти қабул — дар 90 рӯзи наздик", "The acceptance time must be within the next 90 days");
        E("Приёмка — с понедельника по субботу, с 9:00 до 18:00", "invalid_acceptance_time", "Қабул — аз душанбе то шанбе, аз соати 9:00 то 18:00", "Acceptance is Monday to Saturday, 9:00 to 18:00");
        E("Месяц табеля — в виде 2026-11", "invalid_month", "Моҳи табел — дар шакли 2026-11", "Timesheet month — as 2026-11");
        E("Табель — за прошедший или текущий месяц", "invalid_month", "Табел — барои моҳи гузашта ё ҷорӣ", "The timesheet is for a past or the current month");
        E("В доме нет рабочих — табель пуст", "timesheet_empty", "Дар бино коргар нест — табел холӣ аст", "There are no workers in the building — the timesheet is empty");
        E("У дома нет этапов стройки — отчёт пуст", "progress_empty", "Бино марҳилаҳои сохтмон надорад — ҳисобот холӣ аст", "The building has no construction stages — the report is empty");
        E("Ставка за день — от 0 до 100 000 сомони", "invalid_daily_rate", "Музди рӯз — аз 0 то 100 000 сомонӣ", "Daily rate — from 0 to 100,000 somoni");
        E("Поставщик — не длиннее 200 символов", "supplier_too_long", "Таъминкунанда — на дарозтар аз 200 аломат", "Supplier — up to 200 characters");
        P("Односторонний отказ — только при просрочке больше ", "termination_overdue_too_short", "Бекоркунии яктарафа — танҳо ҳангоми қарзи мӯҳлатгузашта зиёда аз ", "Unilateral termination only when overdue for more than ");
        P("Неизвестный пункт состояния при передаче: ", "invalid_handover_item", "Банди номаълуми ҳолат ҳангоми супурдан: ", "Unknown handover item: ");
        E("Дата разрешения не может быть в будущем", "invalid_permit_date", "Санаи иҷозатнома наметавонад дар оянда бошад", "The permit date cannot be in the future");
        E("Номер разрешения — не длиннее 64 символов", "permit_too_long", "Рақами иҷозатнома — на дарозтар аз 64 аломат", "Permit number — up to 64 characters");
        E("Кем выдано разрешение — не длиннее 300 символов", "permit_too_long", "Аз ҷониби кӣ дода шудааст — на дарозтар аз 300 аломат", "Permit issuer — up to 300 characters");
        E("Описание объекта — не длиннее 2000 символов", "description_too_long", "Тавсифи объект — на дарозтар аз 2000 аломат", "Object description — up to 2000 characters");
        E("Описание объекта (tg) — не длиннее 2000 символов", "description_too_long", "Тавсифи объект (tg) — на дарозтар аз 2000 аломат", "Object description (tg) — up to 2000 characters");
        E("Экспликация — не больше 30 помещений", "explication_too_long", "Экспликатсия — на зиёда аз 30 ҳуҷра", "Explication — up to 30 rooms");
        E("Название помещения — от 1 до 60 символов", "invalid_room_name", "Номи ҳуҷра — аз 1 то 60 аломат", "Room name — from 1 to 60 characters");
        E("Площадь помещения — больше 0 и не больше 500 м²", "invalid_room_area", "Масоҳати ҳуҷра — аз 0 зиёд ва на зиёда аз 500 м²", "Room area — more than 0 and up to 500 m²");
        P("Срок возврата, месяцев — от ", "invalid_document_terms", "Мӯҳлати баргардонидан, моҳ — аз ", "Refund term, months — from ");
        P("Просрочка для расторжения, месяцев — от ", "invalid_document_terms", "Қарзи мӯҳлатгузашта барои бекоркунӣ, моҳ — аз ", "Overdue for termination, months — from ");
        P("Заполните реквизиты организации: ", "requisites_missing", "Маълумоти бонкии ташкилотро пур кунед: ", "Fill in the organization's details: ");
        P("Заполните данные покупателя для документа: ", "buyer_data_missing", "Маълумоти харидорро барои ҳуҷҷат пур кунед: ", "Fill in the buyer's details for the document: ");
        P("Заполните данные покупателя: ", "buyer_data_missing", "Маълумоти харидорро пур кунед: ", "Fill in the buyer's details: ");
        P("Заполните условия документов: ", "document_settings_missing", "Шартҳои ҳуҷҷатҳоро пур кунед: ", "Fill in the document terms: ");
        E("Сделка оплачена не полностью", "deal_not_paid", "Аҳд пурра пардохт нашудааст", "The deal is not fully paid");
        E("Просроченной задолженности нет", "no_overdue_debt", "Қарзи мӯҳлаташ гузашта нест", "There is no overdue debt");
        E("Дом ещё не введён в эксплуатацию: укажите дату ввода в карточке дома", "building_not_commissioned", "Бино ҳанӯз ба истифода дода нашудааст: санаи ба истифода доданро дар корти бино нишон диҳед", "The building is not commissioned yet: set the date in the building card");
        E("Акт приёма-передачи — только по сделке с договором", "acceptance_needs_contract", "Санади қабул-супурдан — танҳо аз рӯи аҳд бо шартнома", "The acceptance act is only for a deal with a contract");
        E("Укажите фактическую площадь по обмеру", "acceptance_area_required", "Масоҳати воқеиро аз рӯи ченкунӣ нишон диҳед", "Enter the measured area");
        E("Проверьте число ключей", "invalid_keys_count", "Шумораи калидҳоро санҷед", "Check the number of keys");
        E("Соглашение о расторжении — только по отменённой сделке", "termination_needs_cancel", "Созишномаи бекоркунӣ — танҳо аз рӯи аҳди бекоршуда", "The termination agreement is only for a cancelled deal");
        E("По сделке не было договора — расторгать нечего", "termination_no_contract", "Аз рӯи аҳд шартнома набуд — бекор кардан чизе нест", "There was no contract for the deal — nothing to terminate");
        E("У сделки нет брони", "deal_has_no_booking", "Аҳд бронь надорад", "The deal has no booking");
        E("Этот документ так не создаётся", "document_type_not_generated", "Ин ҳуҷҷат ин тавр таҳия намешавад", "This document is not created this way");
        E("Проверьте дату рождения", "invalid_birth_date", "Санаи таваллудро санҷед", "Check the date of birth");
        E("Проверьте дату выдачи паспорта", "invalid_passport_date", "Санаи додани шиносномаро санҷед", "Check the passport issue date");
        E("У покупателя нет входа в кабинет — заполните данные вместе с ним", "buyer_has_no_account", "Харидор ба кабинет даромадгоҳ надорад — маълумотро якҷоя бо ӯ пур кунед", "The buyer has no cabinet sign-in — fill in the details together");
        E("Карточки покупателя пока нет: она появится после брони или сделки", "buyer_card_missing", "Корти харидор ҳанӯз нест: он пас аз бронь ё аҳд пайдо мешавад", "There is no buyer card yet: it appears after a booking or a deal");
        E("Дата ввода в эксплуатацию не может быть в будущем", "invalid_commissioning_date", "Санаи ба истифода додан наметавонад дар оянда бошад", "The commissioning date cannot be in the future");
        E("Язык документов — ru или tg", "invalid_language", "Забони ҳуҷҷатҳо — ru ё tg", "Document language — ru or tg");
        E("РЯМ — не длиннее 32 символов", "requisites_too_long", "РЯМ — на дарозтар аз 32 аломат", "Registry number — up to 32 characters");
        E("Должность руководителя — не длиннее 120 символов", "requisites_too_long", "Вазифаи роҳбар — на дарозтар аз 120 аломат", "Director's position — up to 120 characters");
        P("Удержание при расторжении, % — от ", "invalid_document_terms", "Нигоҳдорӣ ҳангоми бекоркунӣ, % — аз ", "Retention on termination, % — from ");
        P("Неустойка в день, % — от ", "invalid_document_terms", "Ҷарима дар як рӯз, % — аз ", "Penalty per day, % — from ");
        P("Потолок неустойки, % — от ", "invalid_document_terms", "Ҳадди ниҳоии ҷарима, % — аз ", "Penalty cap, % — from ");
        P("Срок брони, часов — от ", "invalid_document_terms", "Мӯҳлати бронь, соат — аз ", "Booking term, hours — from ");
        P("Срок возврата, дней — от ", "invalid_document_terms", "Мӯҳлати баргардонидан, рӯз — аз ", "Refund term, days — from ");
        P("Срок приёмки, дней — от ", "invalid_document_terms", "Мӯҳлати қабул, рӯз — аз ", "Acceptance term, days — from ");
        E("Юридическое название — не длиннее 300 символов", "requisites_too_long", "Номи ҳуқуқӣ — на дарозтар аз 300 аломат", "Legal name — up to 300 characters");
        E("ИНН — не длиннее 32 символов", "requisites_too_long", "РМА — на дарозтар аз 32 аломат", "Tax ID — up to 32 characters");
        E("Банк — не длиннее 200 символов", "requisites_too_long", "Бонк — на дарозтар аз 200 аломат", "Bank — up to 200 characters");
        E("Расчётный счёт — не длиннее 64 символов", "requisites_too_long", "Суратҳисоб — на дарозтар аз 64 аломат", "Bank account — up to 64 characters");
        E("БИК — не длиннее 32 символов", "requisites_too_long", "БИК — на дарозтар аз 32 аломат", "BIC — up to 32 characters");
        E("Руководитель — не длиннее 200 символов", "requisites_too_long", "Роҳбар — на дарозтар аз 200 аломат", "Director — up to 200 characters");
        E("Юридический адрес — не длиннее 300 символов", "requisites_too_long", "Суроғаи ҳуқуқӣ — на дарозтар аз 300 аломат", "Legal address — up to 300 characters");
        E("Название шаблона — от 1 до 120 символов", "invalid_name", "Номи қолаб — аз 1 то 120 аломат", "Template name — from 1 to 120 characters");
        E("Текст шаблона — от 1 до 1000 символов", "invalid_text", "Матни қолаб — аз 1 то 1000 аломат", "Template text — from 1 to 1000 characters");
        E("Тип шаблона — платёж, бронь или приветствие", "invalid_type", "Навъи қолаб — пардохт, брон ё табрик", "Template type — payment, booking or greeting");
        E("Название — от 1 до 200 символов", "invalid_name", "Ном — аз 1 то 200 аломат", "Name — from 1 to 200 characters");
        E("Напишите вопрос", "question_required", "Саволро нависед", "Write a question");
        E("AI не прислал ответ, попробуйте ещё раз", "ai_no_answer", "AI ҷавоб нафиристод, бори дигар кӯшиш кунед", "The AI did not send an answer, try again");
        E("AI помощник не настроен", "ai_not_configured", "Ёрдамчии AI танзим нашудааст", "The AI assistant is not set up");
        E("Помощник сейчас занят, напишите менеджеру", "ai_public_busy", "Ёрдамчӣ ҳоло банд аст, ба менеҷер нависед", "The assistant is busy now, write to a manager");

        // ---------- уведомления покупателю: Telegram, напоминания о платежах, устройства ----------
        E("Бот Telegram не настроен: уведомления в Telegram пока недоступны", "telegram_not_configured", "Боти Telegram танзим нашудааст: огоҳиҳо дар Telegram ҳоло дастрас нестанд", "The Telegram bot is not set up: Telegram notifications are not available yet");
        E("Напоминание по этому платежу уже отправляли сегодня. Следующее — через сутки после прошлого", "reminder_too_soon", "Ёдраскунӣ барои ин пардохт имрӯз аллакай фиристода шуд. Навбатӣ — пас аз як шабонарӯз", "A reminder for this payment was already sent today. The next one — a day after the last");
        E("Этот платёж уже оплачен или его нет в графике", "reminder_item_paid", "Ин пардохт аллакай пардохт шудааст ё дар ҷадвал нест", "This payment is already paid or is not in the schedule");
        E("У покупателя нет входа в кабинет: напоминание некуда отправить", "reminder_no_cabinet", "Харидор ба кабинет ворид нашудааст: ёдраскуниро фиристодан ҷое нест", "The buyer has no cabinet sign-in: there is nowhere to send the reminder");
        E("Вход не найден или уже закрыт", "session_not_found", "Воридшавӣ ёфт нашуд ё аллакай баста шудааст", "Session not found or already closed");
        E("На этот номер нет Telegram — войдите по почте", "telegram_no_account", "Дар ин рақам Telegram нест — бо почта ворид шавед", "This number has no Telegram — sign in by e-mail");
        E("Коды в Telegram на сегодня закончились. Войдите по почте", "telegram_gateway_limit", "Рамзҳо дар Telegram барои имрӯз тамом шуданд. Бо почта ворид шавед", "Telegram codes have run out for today. Sign in by e-mail");
        E("Telegram не принял код. Попробуйте позже или войдите по почте", "telegram_gateway_failed", "Telegram рамзро қабул накард. Баъдтар кӯшиш кунед ё бо почта ворид шавед", "Telegram did not accept the code. Try later or sign in by e-mail");
        E("Вопрос — не длиннее 500 символов", "ai_question_too_long", "Савол — на дарозтар аз 500 аломат", "Question — up to 500 characters");
        E("AI помощник временно недоступен, попробуйте позже", "ai_unavailable", "Ёрдамчии AI муваққатан дастнорас аст, баъдтар кӯшиш кунед", "The AI assistant is temporarily unavailable, try later");
        E("Проверка документов ИИ не настроена", "ai_not_configured", "Санҷиши ҳуҷҷатҳо бо ИИ танзим нашудааст", "AI document check is not set up");
        E("Проверка документов ИИ временно недоступна, попробуйте позже", "ai_unavailable", "Санҷиши ҳуҷҷатҳо бо ИИ муваққатан дастнорас аст, баъдтар кӯшиш кунед", "AI document check is temporarily unavailable, try later");
        // ---------- 3D-помощник нового дома ----------
        E("3D-помощник не настроен: нет ключа Claude", "assistant3d_not_configured", "Ёрдамчии 3D танзим нашудааст: калиди Claude нест", "The 3D assistant is not set up: no Claude key");
        E("3D-помощник временно недоступен, попробуйте позже", "assistant3d_unavailable", "Ёрдамчии 3D муваққатан дастнорас аст, баъдтар кӯшиш кунед", "The 3D assistant is temporarily unavailable, try later");
        E("Добавьте план, фото фасада или описание дома", "assistant3d_empty", "Нақша, акси намо ё тавсифи биноро илова кунед", "Add a plan, a facade photo or a description of the building");
        E("Не больше 5 файлов за раз", "assistant3d_too_many_files", "На зиёда аз 5 файл дар як вақт", "No more than 5 files at a time");
        E("Описание — не длиннее 2000 символов", "assistant3d_description_too_long", "Тавсиф — на дарозтар аз 2000 аломат", "Description — up to 2000 characters");
        E("Файлы — изображения JPG, PNG, GIF, WebP или PDF", "assistant3d_file_type", "Файлҳо — тасвирҳои JPG, PNG, GIF, WebP ё PDF", "Files — JPG, PNG, GIF, WebP images or PDF");
        E("Изображение — не больше 5 МБ, PDF — не больше 10 МБ", "assistant3d_file_too_large", "Тасвир — на зиёда аз 5 МБ, PDF — на зиёда аз 10 МБ", "Image — up to 5 MB, PDF — up to 10 MB");
        E("Все файлы вместе — не больше 20 МБ", "assistant3d_files_too_large", "Ҳамаи файлҳо якҷоя — на зиёда аз 20 МБ", "All files together — up to 20 MB");
        P("Лимит 3D-помощника на сегодня исчерпан", "assistant3d_daily_limit", "Ҳадди имрӯзаи ёрдамчии 3D тамом шуд", "Today's 3D assistant limit is used up");
        E("Проверьте данные и подтвердите сохранение", "assistant3d_not_confirmed", "Маълумотро санҷед ва нигоҳ доштанро тасдиқ кунед", "Check the data and confirm saving");
        E("В доме уже есть квартиры: 3D-помощник заполняет только новый дом", "assistant3d_building_not_empty", "Дар бино аллакай хонаҳо ҳастанд: ёрдамчии 3D танҳо бинои навро пур мекунад", "The building already has apartments: the 3D assistant fills only a new building");
        E("Этажей — от 1 до 60", "assistant3d_floors_range", "Ошёнаҳо — аз 1 то 60", "Floors — from 1 to 60");
        E("Первый жилой этаж — от 1 до 5 и не выше последнего", "assistant3d_first_floor_range", "Ошёнаи якуми истиқоматӣ — аз 1 то 5 ва на баландтар аз охирин", "First residential floor — from 1 to 5 and not above the last one");
        E("Высота этажа — от 2,5 до 4,5 м", "assistant3d_floor_height_range", "Баландии ошёна — аз 2,5 то 4,5 м", "Floor height — from 2.5 to 4.5 m");
        E("Укажите цену за м²", "assistant3d_price_required", "Нархи як м²-ро нишон диҳед", "Enter the price per m²");
        E("Квартир на этаже — от 1 до 20", "assistant3d_apartments_range", "Хонаҳо дар ошёна — аз 1 то 20", "Apartments per floor — from 1 to 20");
        E("Позиции квартир на этаже повторяются", "assistant3d_slots_repeat", "Мавқеъҳои хонаҳо дар ошёна такрор мешаванд", "Apartment positions on the floor repeat");
        E("Комнат — от 0 (студия) до 6", "assistant3d_rooms_range", "Ҳуҷраҳо — аз 0 (студия) то 6", "Rooms — from 0 (studio) to 6");
        E("Площадь квартиры — от 15 до 400 м²", "assistant3d_area_range", "Масоҳати хона — аз 15 то 400 м²", "Apartment area — from 15 to 400 m²");
        E("Отчёт не найден", "report_not_found", "Ҳисобот ёфт нашуд", "Report not found");
        E("Админу объекта назначается ровно один дом", "object_admin_one_building", "Ба админи объект маҳз як бино таъин мешавад", "A building admin is given exactly one building");
        E("Владельцу доступны все дома организации", "owner_all_buildings", "Ба соҳиб ҳамаи биноҳои ташкилот дастрасанд", "The owner has access to all buildings of the organization");
        E("Админ объекта назначает сотрудников только в свой дом", "object_admin_scope", "Админи объект кормандонро танҳо ба бинои худ таъин мекунад", "A building admin assigns staff only to their own building");
        E("Админ объекта управляет только сотрудниками своего дома", "object_admin_scope", "Админи объект танҳо кормандони бинои худро идора мекунад", "A building admin manages only the staff of their own building");
        E("Имя — от 1 до 200 символов", "invalid_name", "Ном — аз 1 то 200 аломат", "The name must be 1 to 200 characters");
        E("Неверный адрес почты", "invalid_email", "Суроғаи почта нодуруст аст", "Wrong e-mail address");
        E("Неверный номер телефона", "invalid_phone", "Рақами телефон нодуруст аст", "Wrong phone number");
        E("Укажите имя и фамилию (вместе до 200 символов)", "name_required", "Ном ва насабро нишон диҳед (якҷоя то 200 аломат)", "Enter first and last name (up to 200 characters together)");

        // ---------- валидаторы (FluentValidation) ----------
        E("Заполните обязательное поле", "validation_failed", "Майдони ҳатмиро пур кунед", "Fill in the required field");
        P("Заполните поле ", "validation_failed", "Майдонро пур кунед: ", "Fill in the field ");
        E("Укажите имя", "name_required", "Номро нишон диҳед", "Enter a name");
        E("Имя — от 2 до 200 символов", "invalid_name", "Ном — аз 2 то 200 аломат", "Name — from 2 to 200 characters");
        E("Неверный номер телефона, пример: +992 90 123 45 67", "invalid_phone", "Рақами телефон нодуруст аст, масалан: +992 90 123 45 67", "Wrong phone number, example: +992 90 123 45 67");
        E("Укажите почту", "email_required", "Почтаро нишон диҳед", "Enter an e-mail");
        E("Неверный формат почты", "invalid_email", "Формати почта нодуруст аст", "Wrong e-mail format");
        E("Укажите пароль", "password_required", "Паролро нишон диҳед", "Enter a password");
        E("Код состоит из 6 цифр", "invalid_code", "Рамз аз 6 рақам иборат аст", "The code is 6 digits");
        E("Укажите код из SMS", "code_required", "Рамзро аз SMS нишон диҳед", "Enter the code from the SMS");
        E("Укажите refresh-токен", "refresh_token_required", "Refresh-токенро нишон диҳед", "Give the refresh token");
        E("Комментарий — не длиннее 1000 символов", "comment_too_long", "Шарҳ — на дарозтар аз 1000 аломат", "Comment — up to 1000 characters");
        E("Укажите ФИО", "full_name_required", "Ному насабро нишон диҳед", "Enter the full name");
        E("Укажите адрес", "address_required", "Суроғаро нишон диҳед", "Enter the address");
        E("Укажите дом", "building_required", "Биноро нишон диҳед", "Specify the building");
        E("Укажите этаж", "floor_required", "Ошёнаро нишон диҳед", "Specify the floor");
        E("Укажите квартиру", "apartment_required", "Манзилро нишон диҳед", "Specify the apartment");
        E("Укажите клиента", "customer_required", "Мизоҷро нишон диҳед", "Specify the customer");
        E("Укажите роль", "role_required", "Нақшро нишон диҳед", "Specify the role");
        E("Укажите короткое имя организации", "slug_required", "Номи кӯтоҳи ташкилотро нишон диҳед", "Enter the short name of the organization");
        E("Укажите название на русском", "name_ru_required", "Номро бо забони русӣ нишон диҳед", "Enter the name in Russian");
        E("Укажите название на таджикском", "name_tg_required", "Номро бо забони тоҷикӣ нишон диҳед", "Enter the name in Tajik");
        E("Укажите название этапа", "stage_name_required", "Номи марҳиларо нишон диҳед", "Enter the stage name");
        E("Описание на русском не длиннее 4000 символов", "description_too_long", "Тавсиф бо забони русӣ на дарозтар аз 4000 аломат", "Description in Russian — up to 4000 characters");
        E("Описание на таджикском не длиннее 4000 символов", "description_too_long", "Тавсиф бо забони тоҷикӣ на дарозтар аз 4000 аломат", "Description in Tajik — up to 4000 characters");
        E("Этажность должна быть от 1 до 100", "invalid_floors_count", "Шумораи ошёнаҳо бояд аз 1 то 100 бошад", "The number of floors must be from 1 to 100");
        E("Номер этажа должен быть от -5 до 100", "invalid_floor_number", "Рақами ошёна бояд аз -5 то 100 бошад", "The floor number must be from -5 to 100");
        E("Номер квартиры должен быть от 1 до 99999", "invalid_apartment_number", "Рақами манзил бояд аз 1 то 99999 бошад", "The apartment number must be from 1 to 99999");
        E("Комнат должно быть от 0 (студия) до 10", "invalid_rooms", "Шумораи ҳуҷраҳо бояд аз 0 (студия) то 10 бошад", "Rooms must be from 0 (studio) to 10");
        E("Год сдачи — от 2000 до 2100", "invalid_year", "Соли супоридан — аз 2000 то 2100", "Completion year — from 2000 to 2100");
        E("Квартир в доме — от 1 до 5000", "invalid_apartments_count", "Манзилҳо дар бино — аз 1 то 5000", "Apartments in the building — from 1 to 5000");
        E("Ссылка на 3D-модель должна быть полным адресом http(s)", "invalid_url", "Пайванд ба модели 3D бояд суроғаи пурраи http(s) бошад", "The 3D model link must be a full http(s) address");
        E("Название компании — от 2 до 200 символов", "invalid_name", "Номи ширкат — аз 2 то 200 аломат", "Company name — from 2 to 200 characters");
        E("Напишите сообщение", "message_required", "Паёмро нависед", "Write a message");
        E("Скидка не может быть отрицательной", "invalid_discount", "Тахфиф манфӣ буда наметавонад", "The discount cannot be negative");
        E("Для отмены сделки укажите причину", "reason_required", "Барои бекор кардани аҳд сабабро нишон диҳед", "Give the reason to cancel the deal");
        E("Укажите причину отказа", "reason_required", "Сабаби радкуниро нишон диҳед", "Give the reason for the refusal");
        E("Укажите причину отмены брони", "reason_required", "Сабаби бекор кардани бронро нишон диҳед", "Give the reason to cancel the booking");
        E("Укажите причину сторно", "reason_required", "Сабаби сторноро нишон диҳед", "Give the reason for the reversal");
        E("Укажите основание операции", "reason_required", "Асоси амалиётро нишон диҳед", "Give the basis of the operation");
        E("Сумма должна быть больше нуля", "invalid_amount", "Маблағ бояд аз сифр зиёд бошад", "The amount must be greater than zero");
        E("Сумма платежа должна быть больше нуля", "invalid_amount", "Маблағи пардохт бояд аз сифр зиёд бошад", "The payment amount must be greater than zero");
        E("Сумма — не больше двух знаков после запятой", "invalid_amount", "Маблағ — на зиёда аз ду рақам пас аз вергул", "Amount — no more than two digits after the point");
        E("Слишком большая сумма", "invalid_amount", "Маблағ хеле калон аст", "The amount is too large");
        E("Курс задаётся только для USD", "invalid_currency", "Қурб танҳо барои USD муайян мешавад", "The rate is set only for USD");
        E("Укажите дату курса", "date_required", "Санаи қурбро нишон диҳед", "Enter the rate date");
        E("Укажите дату начала графика", "date_required", "Санаи оғози ҷадвалро нишон диҳед", "Enter the schedule start date");
        E("Укажите дату операции", "date_required", "Санаи амалиётро нишон диҳед", "Enter the operation date");
        E("Укажите дату оплаты", "date_required", "Санаи пардохтро нишон диҳед", "Enter the payment date");
    }
}
