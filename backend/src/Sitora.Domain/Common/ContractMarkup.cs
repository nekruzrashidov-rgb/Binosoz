using System.Text.RegularExpressions;

namespace Sitora.Domain.Common;

// Текст шаблона договора — простая разметка, из которой строятся и PDF, и (позже) DOCX:
//   «# Заголовок» — заголовок документа (по центру), «## Раздел» — заголовок раздела;
//   пустая строка — новый абзац, перевод строки внутри абзаца сохраняется;
//   «**жирный**» — выделение внутри строки;
//   «{{поле}}» — подстановка (ContractFields.All); «{{schedule.table}}» одной строкой — таблица графика платежей.
public static partial class ContractMarkup
{
    public const int MaxBodyLength = 50_000;
    public const string ScheduleTable = "schedule.table";

    [GeneratedRegex(@"\{\{\s*([a-zA-Z][a-zA-Z0-9]*(?:\.[a-zA-Z][a-zA-Z0-9]*)*)\s*\}\}")]
    private static partial Regex PlaceholderRegex();

    // Поля, которые встречаются в тексте (без повторов, в порядке появления).
    public static IReadOnlyList<string> Placeholders(string body) =>
        PlaceholderRegex().Matches(body).Select(m => m.Groups[1].Value).Distinct(StringComparer.Ordinal).ToList();

    // Поля текста, которых нет в каталоге.
    public static IReadOnlyList<string> UnknownPlaceholders(string body) =>
        Placeholders(body).Where(p => !ContractFields.Known.Contains(p)).ToList();

    // Разбор текста с подставленными значениями в блоки документа.
    public static IReadOnlyList<ContractBlock> Render(string body, IReadOnlyDictionary<string, string> values)
    {
        var blocks = new List<ContractBlock>();
        var paragraph = new List<string>();

        void Flush()
        {
            if (paragraph.Count == 0)
                return;
            blocks.Add(new ContractBlock(ContractBlockKind.Paragraph, Runs(Substitute(string.Join('\n', paragraph), values))));
            paragraph.Clear();
        }

        foreach (var raw in body.Replace("\r\n", "\n").Split('\n'))
        {
            var line = raw.TrimEnd();
            var trimmed = line.Trim();
            if (trimmed.Length == 0)
            {
                Flush();
                continue;
            }
            var only = PlaceholderRegex().Match(trimmed);
            if (only.Success && only.Length == trimmed.Length && only.Groups[1].Value == ScheduleTable)
            {
                Flush();
                blocks.Add(new ContractBlock(ContractBlockKind.ScheduleTable, []));
                continue;
            }
            if (trimmed.StartsWith("## ", StringComparison.Ordinal))
            {
                Flush();
                blocks.Add(new ContractBlock(ContractBlockKind.Section, Runs(Substitute(trimmed[3..].Trim(), values))));
                continue;
            }
            if (trimmed.StartsWith("# ", StringComparison.Ordinal))
            {
                Flush();
                blocks.Add(new ContractBlock(ContractBlockKind.Title, Runs(Substitute(trimmed[2..].Trim(), values))));
                continue;
            }
            paragraph.Add(line);
        }
        Flush();
        return blocks;
    }

    private static string Substitute(string text, IReadOnlyDictionary<string, string> values) =>
        PlaceholderRegex().Replace(text, m => values.TryGetValue(m.Groups[1].Value, out var v) ? v : "");

    // «**жирный**» → куски текста с признаком выделения; непарная «**» остаётся как есть.
    private static IReadOnlyList<ContractRun> Runs(string text)
    {
        var runs = new List<ContractRun>();
        var bold = false;
        var pos = 0;
        while (pos < text.Length)
        {
            var next = text.IndexOf("**", pos, StringComparison.Ordinal);
            if (next < 0 || (!bold && text.IndexOf("**", next + 2, StringComparison.Ordinal) < 0))
            {
                runs.Add(new ContractRun(text[pos..], bold));
                break;
            }
            if (next > pos)
                runs.Add(new ContractRun(text[pos..next], bold));
            bold = !bold;
            pos = next + 2;
        }
        return runs;
    }
}

public enum ContractBlockKind
{
    Title,
    Section,
    Paragraph,
    ScheduleTable
}

public record ContractRun(string Text, bool Bold);

public record ContractBlock(ContractBlockKind Kind, IReadOnlyList<ContractRun> Runs)
{
    public string Text => string.Concat(Runs.Select(r => r.Text));
}

// Поля-подстановки шаблонов договоров: ключ, подпись (ru, tg, en) и обязательно ли значение, если поле есть в тексте.
public static class ContractFields
{
    public record Field(string Key, string Ru, string Tg, string En);

    public static readonly IReadOnlyList<Field> All =
    [
        new("contract.number", "Номер договора", "Рақами шартнома", "Contract number"),
        new("contract.date", "Дата договора", "Санаи шартнома", "Contract date"),
        new("today", "Сегодняшняя дата", "Санаи имрӯза", "Today's date"),
        new("buyer.fullName", "Покупатель: ФИО", "Харидор: ному насаб", "Buyer: full name"),
        new("buyer.passport", "Покупатель: паспорт", "Харидор: шиноснома", "Buyer: passport"),
        new("buyer.phone", "Покупатель: телефон", "Харидор: телефон", "Buyer: phone"),
        new("buyer.email", "Покупатель: почта", "Харидор: почта", "Buyer: e-mail"),
        new("buyer.birthDate", "Покупатель: дата рождения", "Саҳмгузор: санаи таваллуд", "Buyer: date of birth"),
        new("buyer.address", "Покупатель: адрес регистрации", "Саҳмгузор: суроғаи бақайдгирӣ", "Buyer: registration address"),
        new("buyer.identity", "Данные покупателя (паспорт полностью, дата рождения, адрес)", "Маълумоти саҳмгузор (шиноснома, санаи таваллуд, суроға)", "Buyer details (passport, date of birth, address)"),
        new("apartment.block", "Блок", "Блок", "Block"),
        new("apartment.number", "Номер помещения (A-45)", "Рақами бино (A-45)", "Unit number (A-45)"),
        new("apartment.full", "Помещение полностью (Блок A, кв. 45, код RT-A-12-05)", "Бино пурра (Блоки A, хонаи 45, рамз RT-A-12-05)", "Unit in full (Block A, apt. 45, code RT-A-12-05)"),
        new("apartment.code", "Постоянный код квартиры (RT-A-12-05)", "Рамзи доимии манзил (RT-A-12-05)", "Permanent unit code (RT-A-12-05)"),
        new("apartment.floor", "Этаж", "Ошёна", "Floor"),
        new("apartment.rooms", "Комнат", "Ҳуҷраҳо", "Rooms"),
        new("apartment.area", "Площадь, м²", "Масоҳат, м²", "Area, m²"),
        new("building.name", "Дом / ЖК", "Бино / маҷмаа", "Building / complex"),
        new("building.address", "Адрес дома", "Суроғаи бино", "Building address"),
        new("deal.price", "Цена по договору", "Нархи шартнома", "Contract price"),
        new("finish.line", "Отделка в цене (строка; без отделки — пусто)", "Ороиш дар нарх (сатр; бе ороиш — холӣ)", "Finish in the price (a line; empty without finish)"),
        new("finish.name", "Уровень отделки", "Сатҳи ороиш", "Finish level"),
        new("finish.price", "Цена отделки", "Нархи ороиш", "Finish price"),
        new("finish.includes", "Что входит в отделку", "Ба ороиш чӣ дохил аст", "What the finish includes"),
        new("deal.priceInWords", "Цена прописью", "Нарх бо ҳарф", "Price in words"),
        new("deal.basePrice", "Цена без скидки", "Нарх бе тахфиф", "Price before discount"),
        new("deal.discount", "Скидка", "Тахфиф", "Discount"),
        new("deal.currency", "Валюта", "Асъор", "Currency"),
        new("schedule.table", "Таблица графика платежей", "Ҷадвали пардохтҳо", "Payment schedule table"),
        new("schedule.downPayment", "Первоначальный взнос", "Пардохти аввалия", "Down payment"),
        new("schedule.months", "Срок рассрочки, мес.", "Мӯҳлати насия, моҳ", "Instalment term, months"),
        new("org.name", "Организация: название", "Ташкилот: ном", "Organization: name"),
        new("org.legalName", "Организация: юридическое название", "Ташкилот: номи ҳуқуқӣ", "Organization: legal name"),
        new("org.inn", "Организация: ИНН", "Ташкилот: РМА", "Organization: tax ID"),
        new("org.bankName", "Организация: банк", "Ташкилот: бонк", "Organization: bank"),
        new("org.bankAccount", "Организация: расчётный счёт", "Ташкилот: суратҳисоб", "Organization: bank account"),
        new("org.bik", "Организация: БИК", "Ташкилот: БИК", "Organization: BIC"),
        new("org.director", "Организация: руководитель", "Ташкилот: роҳбар", "Organization: director"),
        new("org.legalAddress", "Организация: юридический адрес", "Ташкилот: суроғаи ҳуқуқӣ", "Organization: legal address"),
        new("org.phone", "Организация: телефон", "Ташкилот: телефон", "Organization: phone"),
        new("org.requisites", "Реквизиты организации (блок)", "Деталҳои ташкилот (блок)", "Organization details (block)"),
        new("org.rym", "Организация: РЯМ", "Ташкилот: РЯМ", "Organization: state registry number"),
        new("org.directorPosition", "Организация: должность руководителя", "Ташкилот: вазифаи роҳбар", "Organization: director's position"),
        new("terms.retentionPct", "Удержание при расторжении, %", "Нигоҳдорӣ ҳангоми бекоркунӣ, %", "Retention on termination, %"),
        new("terms.penaltyDailyPct", "Неустойка в день, %", "Ҷарима дар як рӯз, %", "Penalty per day, %"),
        new("terms.penaltyCapPct", "Потолок неустойки, %", "Ҳадди ниҳоии ҷарима, %", "Penalty cap, %"),
        new("terms.refundMonths", "Возврат после продажи квартиры, месяцев", "Баргардонидан пас аз фурӯши хона, моҳ", "Refund after resale, months"),
        new("terms.overdueMonths", "Просрочка для одностороннего расторжения, месяцев", "Қарзи мӯҳлатгузашта барои бекоркунии яктарафа, моҳ", "Overdue for unilateral termination, months"),
        new("building.permit", "Разрешение на строительство (№, дата, кем выдано)", "Иҷозатномаи сохтмон (№, сана, аз ҷониби кӣ)", "Building permit (No., date, issuer)"),
        new("building.description", "Описание объекта (корпуса, этажность, нижние этажи)", "Тавсифи объект (биноҳо, ошёнаҳо, ошёнаҳои поён)", "Object description"),
        new("building.floors", "Этажей в доме", "Ошёнаҳои бино", "Floors"),
        new("building.handover", "Состояние квартиры при передаче", "Ҳолати хона ҳангоми супурдан", "Apartment condition at handover"),
        new("apartment.areaInWords", "Площадь прописью", "Масоҳат бо ҳарф", "Area in words"),
        new("deal.rate", "Курс НБТ, сомони за 1 $", "Қурби БМТ, сомонӣ барои 1 $", "NBT rate, TJS per USD"),
        new("deal.priceUsd", "Цена в долларах США", "Нарх бо доллари ИМА", "Price in USD"),
        new("deal.priceUsdInWords", "Цена в долларах прописью", "Нарх бо доллар бо ҳарф", "Price in USD in words"),
        new("deal.priceTjs", "Цена в сомони", "Нарх бо сомонӣ", "Price in TJS"),
        new("deal.priceTjsInWords", "Цена в сомони прописью", "Нарх бо сомонӣ бо ҳарф", "Price in TJS in words"),
        new("terms.acceptanceDays", "Срок приёмки помещения, дней", "Мӯҳлати қабули манзил, рӯз", "Acceptance term, days"),
        new("terms.bookingHours", "Срок брони, часов", "Мӯҳлати бронь, соат", "Booking term, hours"),
    ];

    public static readonly IReadOnlySet<string> Known = All.Select(f => f.Key).ToHashSet(StringComparer.Ordinal);

    // Поля, которые могут быть пустыми и не мешают сформировать договор.
    public static readonly IReadOnlySet<string> Optional = new HashSet<string>(StringComparer.Ordinal)
    {
        "buyer.email", "apartment.block", "deal.discount", "deal.basePrice", "org.phone", "building.address",
        // отделка (XONAI_MAN PR 3) и код квартиры (KLASS_REMONT_RAQAM PR А): без выбора или без кода — пусто
        "finish.line", "finish.name", "finish.price", "finish.includes", "apartment.code"
    };

    public static Field? Find(string key) => All.FirstOrDefault(f => f.Key == key);
}
