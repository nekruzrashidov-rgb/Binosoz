using System.Globalization;
using Microsoft.EntityFrameworkCore;
using Sitora.Domain.Common;
using Sitora.Domain.DTOs.Documents;
using Sitora.Domain.Entities;
using Sitora.Domain.Enums;
using Sitora.Domain.Exceptions;
using Sitora.Infrastructure.Integrations;

namespace Sitora.Infrastructure.Services;

// Содержимое документов системы: что берётся из базы и как пишется по-русски и по-таджикски. В таджикском тексте —
// только «сохтмончӣ» (застройщик); покупатель — «саҳмгузор» в договорных документах (акт, расторжение), «харидор» — в прочих.
public partial class OfficialDocumentService
{
    // ---------- данные из базы ----------

    private record DealInfo(
        Guid DealId,
        Guid OrganizationId,
        Guid BuildingId,
        Guid CustomerId,
        Guid? CustomerUserId,
        string CustomerName,
        string CustomerPhone,
        DealStage Stage,
        Guid? BookingId,
        string? Block,
        ApartmentKind Kind,
        int Number,
        int Floor,
        int Rooms,
        decimal Area,
        string BuildingRu,
        string BuildingTg,
        string BuildingAddress,
        DateOnly? CommissionedOn,
        decimal FinalPrice,
        Currency Currency,
        string ManagerName,
        string? Code = null);

    private async Task<DealInfo> DealInfoAsync(Guid dealId, CancellationToken ct) =>
        await db.Deals.IgnoreQueryFilters().AsNoTracking().Where(d => d.Id == dealId)
            .Select(d => new DealInfo(d.Id, d.Apartment.Floor.Building.OrganizationId, d.Apartment.Floor.BuildingId, d.CustomerId,
                d.Customer.UserId, d.Customer.FullName, d.Customer.Phone, d.Stage, d.BookingId, d.Apartment.Floor.Building.BlockCode,
                d.Apartment.Kind, d.Apartment.Number, d.Apartment.Floor.Number, d.Apartment.Rooms, d.Apartment.Area,
                d.Apartment.Floor.Building.NameRu, d.Apartment.Floor.Building.NameTg, d.Apartment.Floor.Building.Address,
                d.Apartment.Floor.Building.CommissionedOn, d.Price - d.Discount, d.Currency, d.Manager.FullName, d.Apartment.Code))
            .FirstOrDefaultAsync(ct) ?? throw new NotFoundException("Сделка не найдена");

    private record BookingInfo(
        Guid BookingId,
        Guid OrganizationId,
        Guid BuildingId,
        Guid? DealId,
        Guid? CustomerUserId,
        string ClientName,
        string ClientPhone,
        BookingStatus Status,
        DateTime ExpiresAt,
        string? Block,
        ApartmentKind Kind,
        int Number,
        int Floor,
        int Rooms,
        decimal Area,
        string BuildingRu,
        string BuildingTg,
        string BuildingAddress,
        decimal Price,
        Currency Currency,
        string? OrgPhone,
        string? Code = null);

    private async Task<BookingInfo> BookingInfoAsync(Guid bookingId, CancellationToken ct)
    {
        var b = await db.Bookings.IgnoreQueryFilters().AsNoTracking().Where(x => x.Id == bookingId)
            .Select(x => new
            {
                x.Id, x.Apartment.Floor.Building.OrganizationId, x.Apartment.Floor.BuildingId,
                CustomerName = x.Customer != null ? x.Customer.FullName : null,
                CustomerPhone = x.Customer != null ? x.Customer.Phone : null,
                CustomerUserId = x.Customer != null ? x.Customer.UserId : null,
                LeadName = x.Lead != null ? x.Lead.Name : null,
                LeadPhone = x.Lead != null ? x.Lead.Phone : null,
                x.Status, x.ExpiresAt, x.Apartment.Floor.Building.BlockCode, x.Apartment.Kind, x.Apartment.Number,
                Floor = x.Apartment.Floor.Number, x.Apartment.Rooms, x.Apartment.Area, x.Apartment.Floor.Building.NameRu,
                x.Apartment.Floor.Building.NameTg, x.Apartment.Floor.Building.Address, x.Apartment.Price, x.Apartment.Currency,
                OrgPhone = x.Apartment.Floor.Building.Organization.Phone,
                x.Apartment.Code
            })
            .FirstOrDefaultAsync(ct) ?? throw new NotFoundException("Бронь не найдена");
        var dealId = await db.Deals.IgnoreQueryFilters().Where(d => d.BookingId == bookingId).Select(d => (Guid?)d.Id).FirstOrDefaultAsync(ct);
        return new BookingInfo(b.Id, b.OrganizationId, b.BuildingId, dealId, b.CustomerUserId, b.CustomerName ?? b.LeadName ?? "",
            b.CustomerPhone ?? b.LeadPhone ?? "", b.Status, b.ExpiresAt, b.BlockCode, b.Kind, b.Number, b.Floor, b.Rooms, b.Area,
            b.NameRu, b.NameTg, b.Address, b.Price, b.Currency, b.OrgPhone, b.Code);
    }

    private record ContractRef(string Number, DateOnly Date);

    // Действующий договор сделки (последняя версия), если он сформирован в системе.
    private async Task<ContractRef?> ContractRefAsync(Guid dealId, CancellationToken ct)
    {
        var c = await db.Documents.IgnoreQueryFilters().AsNoTracking()
            .Where(d => d.DealId == dealId && d.Type == DocumentType.Contract && d.ContractNumber != null)
            .OrderBy(d => d.Status == DocumentStatus.Valid ? 0 : 1).ThenByDescending(d => d.Version).ThenByDescending(d => d.CreatedAt)
            .Select(d => new { d.ContractNumber, d.DocumentDate, d.CreatedAt })
            .FirstOrDefaultAsync(ct);
        return c is null ? null : new ContractRef(c.ContractNumber!, c.DocumentDate ?? DushanbeTime.Today(c.CreatedAt));
    }

    private record ItemState(Guid Id, DateOnly DueDate, ScheduleItemKind Kind, decimal Due, decimal Paid);

    private record MoneyState(decimal Total, decimal Paid, IReadOnlyList<ItemState> Items,
        IReadOnlyList<(DateOnly Date, decimal Amount, Currency Currency, decimal InDeal)> Payments);

    private async Task<MoneyState> MoneyStateAsync(DealInfo deal, CancellationToken ct)
    {
        var items = await db.PaymentScheduleItems.IgnoreQueryFilters().AsNoTracking().Where(i => i.Plan.DealId == deal.DealId)
            .OrderBy(i => i.DueDate).ThenBy(i => i.Kind)
            .Select(i => new ItemState(i.Id, i.DueDate, i.Kind, i.AmountDue, i.AmountPaid)).ToListAsync(ct);
        var payments = (await db.Payments.IgnoreQueryFilters().AsNoTracking().Where(p => p.DealId == deal.DealId)
                .OrderBy(p => p.PaidAt).ThenBy(p => p.CreatedAt)
                .Select(p => new { p.PaidAt, p.Amount, p.Currency, p.AmountInDealCurrency }).ToListAsync(ct))
            .Select(p => (p.PaidAt, p.Amount, p.Currency, p.AmountInDealCurrency)).ToList();
        return new MoneyState(items.Sum(i => i.Due), payments.Sum(p => p.AmountInDealCurrency), items, payments);
    }

    // Неустойка по условиям организации: % в день от просроченной суммы, не больше потолка (% от неё же).
    private static decimal Penalty(decimal left, int days, OrganizationDocumentSettings s)
    {
        if (left <= 0 || days <= 0 || s.PenaltyDailyPct is not { } daily)
            return 0;
        var penalty = left * daily / 100m * days;
        if (s.PenaltyCapPct is { } cap)
            penalty = Math.Min(penalty, left * cap / 100m);
        return Math.Round(penalty, 2, MidpointRounding.AwayFromZero);
    }

    private static void RequireSettings(OrganizationDocumentSettings s, params (bool Missing, string Label)[] checks)
    {
        var missing = checks.Where(c => c.Missing).Select(c => c.Label).ToList();
        if (missing.Count > 0)
        {
            var error = new BusinessRuleException(SettingsMissingPrefix + string.Join(", ", missing));
            error.Extensions["settings"] = "/crm#contracts";
            throw error;
        }
    }

    // ---------- суммы ----------

    private static readonly NumberFormatInfo Num = new() { NumberGroupSeparator = " ", NumberDecimalSeparator = "," };

    private static string CurrencyName(Currency c, bool tg) => (c, tg) switch
    {
        (Currency.TJS, true) => "сомонӣ",
        (Currency.TJS, false) => "сомони",
        (_, true) => "доллари ИМА",
        _ => "долл. США"
    };

    private static string Money(decimal amount, Currency c, Ctx ctx) => QuestPdfGenerator.Money(amount) + " " + CurrencyName(c, ctx.Tg);

    // Сумма в валюте сделки, при долларах — ещё в сомони по курсу НБТ на дату документа (если курс загружен);
    // words — прописью (денежные документы).
    private async Task<string> AmountAsync(decimal amount, Currency currency, Ctx ctx, bool words, CancellationToken ct)
    {
        var text = Money(amount, currency, ctx);
        if (currency != Currency.TJS)
        {
            var rate = await rates.GetRateOnAsync(currency, ctx.Date, ctx.Org.Id, ct);
            if (rate is { } r)
                text += ctx.T($" (≈ {Money(Math.Round(amount * r, 2, MidpointRounding.AwayFromZero), Currency.TJS, ctx)} по курсу НБТ {r.ToString("0.0000", Num)} на {ctx.Date:dd.MM.yyyy})",
                              $" (≈ {Money(Math.Round(amount * r, 2, MidpointRounding.AwayFromZero), Currency.TJS, ctx)} аз рӯи қурби БМТ {r.ToString("0.0000", Num)} ба {ctx.Date:dd.MM.yyyy})");
        }
        if (words)
            text += " — " + MoneyInWords.Format(amount, currency, ctx.Lang);
        return text;
    }

    // Помещение в документах: «Блок A, кв. 61 (код RT-A-12-05)» — постоянный код квартиры во всех документах сделки.
    private static string Unit(string? block, ApartmentKind kind, int number, string lang, string? code = null) =>
        UnitNames.Full(block, kind, number, lang) + (string.IsNullOrEmpty(code) ? "" : $" ({(lang == "tg" ? "рамз" : "код")} {code})");

    private static string BuildingName(string ru, string tg, Ctx ctx) => ctx.Tg && !string.IsNullOrWhiteSpace(tg) ? tg : ru;

    private static string Rooms(int rooms, Ctx ctx) => rooms == 0 ? ctx.T("студия", "студия") : rooms.ToString(CultureInfo.InvariantCulture);

    private static string Area(decimal area) => area.ToString("0.##", Num) + " м²";

    private static DocSignature Developer(Ctx ctx) =>
        new(ctx.T("Застройщик", "Сохтмончӣ"), ctx.Org.Requisites.DirectorPosition, ctx.Org.Requisites.Director!, Stamp: true);

    private static string DeveloperLine(Ctx ctx)
    {
        var r = ctx.Org.Requisites;
        return ctx.T(
            $"{r.LegalName} (ИНН {r.Inn}, РЯМ {r.Rym}, {r.LegalAddress}), в лице руководителя — {Lower(r.DirectorPosition)} {r.Director}",
            $"{r.LegalName} (РМА {r.Inn}, РЯМ {r.Rym}, {r.LegalAddress}), дар шахси роҳбар — {Lower(r.DirectorPosition)} {r.Director}");
    }

    private static string BuyerLine(BuyerIdentityDto i, Ctx ctx) =>
        ctx.T($"{i.FullName}, {i.BirthDate:dd.MM.yyyy} г. р., паспорт {BuyerIdentityService.PassportLine(i, "ru")}, зарегистрирован(а) по адресу: {i.RegistrationAddress}, тел. {i.Phone}",
              $"{i.FullName}, соли таваллуд {i.BirthDate:dd.MM.yyyy}, шиноснома {BuyerIdentityService.PassportLine(i, "tg")}, суроғаи бақайдгирӣ: {i.RegistrationAddress}, тел. {i.Phone}");

    private static DocField F(string label, string value) => new(label, value);

    // «Директор» посреди фразы — со строчной (аббревиатуры вроде «ГИП» не трогаем).
    private static string Lower(string? s) =>
        string.IsNullOrEmpty(s) || (s.Length > 1 && char.IsUpper(s[1])) ? s ?? "" : char.ToLowerInvariant(s[0]) + s[1..];

    // «по договору № ДР-2026-0002 от 08.12.2026» / «по сделке» (договора, сформированного в системе, нет).
    private static string ByContract(ContractRef? c, Ctx ctx) =>
        c is null ? ctx.T("по сделке", "аз рӯи аҳд")
                  : ctx.T($"по договору № {c.Number} от {c.Date:dd.MM.yyyy}", $"аз рӯи шартномаи № {c.Number} аз {c.Date:dd.MM.yyyy}");

    private static string ContractLine(ContractRef? c, Ctx ctx) =>
        c is null ? ctx.T("договор в системе не сформирован", "шартнома дар система таҳия нашудааст")
                  : ctx.T($"№ {c.Number} от {c.Date:dd.MM.yyyy}", $"№ {c.Number} аз {c.Date:dd.MM.yyyy}");

    // ---------- подтверждение брони (БР-) ----------

    private Built BuildBooking(Ctx ctx, BookingInfo b, string? manager)
    {
        var until = DushanbeTime.ToLocal(b.ExpiresAt).ToString("dd.MM.yyyy HH:mm", CultureInfo.InvariantCulture);
        var blocks = new List<OfficialBlock>
        {
            OfficialBlock.Paragraph(ctx.T(
                $"{ctx.Org.Requisites.LegalName} подтверждает бронирование помещения за покупателем на условиях, указанных ниже.",
                $"{ctx.Org.Requisites.LegalName} бронкунии биноро барои харидор бо шартҳои зерин тасдиқ мекунад.")),
            OfficialBlock.Heading(ctx.T("Покупатель", "Харидор")),
            OfficialBlock.List(F(ctx.T("ФИО", "Ному насаб"), b.ClientName), F(ctx.T("Телефон", "Телефон"), b.ClientPhone)),
            OfficialBlock.Heading(ctx.T("Объект", "Объект")),
            OfficialBlock.List(
                F(ctx.T("Дом", "Бино"), BuildingName(b.BuildingRu, b.BuildingTg, ctx)),
                F(ctx.T("Адрес", "Суроға"), b.BuildingAddress),
                F(ctx.T("Помещение", "Бино (хона)"), Unit(b.Block, b.Kind, b.Number, ctx.Lang, b.Code)),
                F(ctx.T("Этаж", "Ошёна"), b.Floor.ToString(CultureInfo.InvariantCulture)),
                F(ctx.T("Комнат", "Ҳуҷраҳо"), Rooms(b.Rooms, ctx)),
                F(ctx.T("Площадь", "Масоҳат"), Area(b.Area)),
                F(ctx.T("Цена по каталогу", "Нархи каталог"), Money(b.Price, b.Currency, ctx))),
            OfficialBlock.Total(ctx.T($"Бронь действует до {until} (время Душанбе)", $"Бронь то {until} (вақти Душанбе) амал мекунад")),
            OfficialBlock.List(F(ctx.T("Менеджер", "Менеҷер"),
                manager ?? ctx.T("назначается отделом продаж", "аз ҷониби шӯъбаи фурӯш таъин мешавад")),
                F(ctx.T("Телефон отдела продаж", "Телефони шӯъбаи фурӯш"), string.IsNullOrWhiteSpace(b.OrgPhone) ? "—" : b.OrgPhone)),
            OfficialBlock.Heading(ctx.T("Что делать дальше", "Қадамҳои минбаъда")),
            OfficialBlock.Paragraph(ctx.T(
                "1. До окончания брони свяжитесь с менеджером и согласуйте дату подписания договора.\n" +
                "2. Возьмите паспорт: данные покупателя вносятся в договор точно как в паспорте.\n" +
                "3. Цена фиксируется договором; до его подписания действует цена по каталогу на дату договора.\n" +
                "4. Если бронь не продлена и договор не подписан до указанного срока, помещение возвращается в продажу.",
                "1. То анҷоми мӯҳлати бронь бо менеҷер тамос гиред ва санаи имзои шартномаро мувофиқа кунед.\n" +
                "2. Шиносномаро гиред: маълумоти харидор ба шартнома айнан мисли шиноснома ворид мешавад.\n" +
                "3. Нарх бо шартнома муқаррар мешавад; то имзои он нархи каталог дар санаи шартнома амал мекунад.\n" +
                "4. Агар бронь дароз карда нашавад ва шартнома то мӯҳлати зикршуда имзо нашавад, бино ба фурӯш бармегардад.")),
            OfficialBlock.Note(ctx.T("Подтверждение брони не является договором купли-продажи и не порождает обязательств по оплате.",
                "Тасдиқи бронь шартномаи хариду фурӯш нест ва ӯҳдадории пардохтро ба миён намеоварад."))
        };
        return new Built(ctx.T("ПОДТВЕРЖДЕНИЕ БРОНИ", "ТАСДИҚИ БРОНЬ"), blocks, [Developer(ctx)]);
    }

    // ---------- уведомление о задолженности (ОГ-) ----------

    private async Task<DocumentResponse?> DebtNoticeAsync(DealInfo deal, string? lang, string? trigger, CancellationToken ct)
    {
        var org = await db.Organizations.IgnoreQueryFilters().AsNoTracking().SingleAsync(o => o.Id == deal.OrganizationId, ct);
        RequireSettings(org.Documents,
            (org.Documents.PenaltyDailyPct is null, "неустойка в день, %"),
            (org.Documents.PenaltyCapPct is null, "потолок неустойки, %"));
        var money = await MoneyStateAsync(deal, ct);
        var today = Today;
        var overdue = money.Items.Where(i => i.DueDate < today && i.Due > i.Paid).ToList();
        if (overdue.Count == 0)
            return null;
        var oldest = overdue[0];
        var contract = await ContractRefAsync(deal.DealId, ct);
        // Серия — по первому просроченному платежу: повтор (вручную или через 30 дней) — новая версия того же уведомления.
        var series = $"debt:{oldest.Id:N}";

        return (await CreateAsync(new Spec(DocumentType.DebtNotice, deal.OrganizationId, deal.BuildingId, deal.DealId, null, lang, series, trigger,
            null, deal.CustomerUserId, async (ctx, _, c) =>
            {
                var rows = new List<IReadOnlyList<string>>();
                decimal debt = 0, penalty = 0;
                var n = 1;
                foreach (var i in overdue)
                {
                    var left = i.Due - i.Paid;
                    var days = ctx.Date.DayNumber - i.DueDate.DayNumber;
                    var p = Penalty(left, days, org.Documents);
                    debt += left;
                    penalty += p;
                    rows.Add([(n++).ToString(CultureInfo.InvariantCulture), i.DueDate.ToString("dd.MM.yyyy"), QuestPdfGenerator.Money(i.Due),
                        QuestPdfGenerator.Money(i.Paid), QuestPdfGenerator.Money(left), days.ToString(CultureInfo.InvariantCulture), QuestPdfGenerator.Money(p)]);
                }
                var cur = deal.Currency.ToString();
                var blocks = new List<OfficialBlock>
                {
                    OfficialBlock.List(
                        F(ctx.T("Кому", "Ба"), deal.CustomerName + ", тел. " + deal.CustomerPhone),
                        F(ctx.T("Объект", "Объект"), $"{BuildingName(deal.BuildingRu, deal.BuildingTg, ctx)}, {Unit(deal.Block, deal.Kind, deal.Number, ctx.Lang, deal.Code)}"),
                        F(ctx.T("Договор", "Шартнома"), ContractLine(contract, ctx))),
                    OfficialBlock.Paragraph(ctx.T(
                        $"Уведомляем, что по состоянию на {ctx.Date:dd.MM.yyyy} по графику платежей образовалась просроченная задолженность. " +
                        $"Первый неоплаченный платёж — со сроком {oldest.DueDate:dd.MM.yyyy}.",
                        $"Огоҳ менамоем, ки то {ctx.Date:dd.MM.yyyy} аз рӯи ҷадвали пардохтҳо қарзи мӯҳлаташ гузашта ба вуҷуд омадааст. " +
                        $"Аввалин пардохти напардохташуда — бо мӯҳлати {oldest.DueDate:dd.MM.yyyy}.")),
                    OfficialBlock.Table(ctx.Tg
                            ? ["№", "Мӯҳлат", $"Бояд, {cur}", $"Пардохт, {cur}", $"Қарз, {cur}", "Рӯз", $"Ҷарима, {cur}"]
                            : ["№", "Срок", $"К оплате, {cur}", $"Оплачено, {cur}", $"Долг, {cur}", "Дней", $"Неустойка, {cur}"],
                        rows, 2, 3, 4, 5, 6),
                    OfficialBlock.List(
                        F(ctx.T("Просроченный долг", "Қарзи мӯҳлаташ гузашта"), await AmountAsync(debt, deal.Currency, ctx, true, c)),
                        F(ctx.T("Неустойка", "Ҷарима (неустойка)"), await AmountAsync(penalty, deal.Currency, ctx, true, c))),
                    OfficialBlock.Total(ctx.T("Итого к оплате: ", "Ҳамагӣ бояд пардохт шавад: ") + await AmountAsync(debt + penalty, deal.Currency, ctx, false, c)),
                    OfficialBlock.Note(ctx.T(
                        $"Неустойка — {org.Documents.PenaltyDailyPct!.Value.ToString("0.##", Num)}% от просроченной суммы за каждый день, не более {org.Documents.PenaltyCapPct!.Value.ToString("0.##", Num)}% от неё; начисляется до дня оплаты.",
                        $"Ҷарима — {org.Documents.PenaltyDailyPct!.Value.ToString("0.##", Num)}% аз маблағи мӯҳлаташ гузашта барои ҳар рӯз, на зиёда аз {org.Documents.PenaltyCapPct!.Value.ToString("0.##", Num)}%; то рӯзи пардохт ҳисоб карда мешавад.")),
                    OfficialBlock.Note(ctx.T(
                        $"При просрочке больше {org.Documents.OverdueMonths} мес. Застройщик вправе расторгнуть договор в одностороннем порядке (п. 9.2 договора долевого участия).",
                        $"Ҳангоми қарзи мӯҳлатгузашта зиёда аз {org.Documents.OverdueMonths} моҳ Иҷрокунанда ҳақ дорад шартномаро яктарафа бекор кунад (б. 9.2 шартномаи ҳиссагузорӣ).")),
                    OfficialBlock.Paragraph(ctx.T(
                        "Просим погасить задолженность. Оплатить можно в личном кабинете или в отделе продаж. Если оплата уже произведена, сообщите об этом менеджеру — уведомление будет отозвано.",
                        "Хоҳиш менамоем, ки қарзро пардохт намоед. Пардохтро дар кабинети шахсӣ ё дар шӯъбаи фурӯш анҷом додан мумкин аст. Агар пардохт аллакай анҷом ёфта бошад, ба менеҷер хабар диҳед — огоҳинома бозхонда мешавад."))
                };
                return new Built(ctx.T("УВЕДОМЛЕНИЕ О ЗАДОЛЖЕННОСТИ", "ОГОҲИНОМАИ ҚАРЗ"), blocks, [Developer(ctx)]);
            }), ct)).Document;
    }

    // ---------- справка о полной оплате (СП-) ----------

    private async Task<DocumentResponse> PaymentCertificateAsync(DealInfo deal, string? lang, string? trigger, CancellationToken ct)
    {
        var money = await MoneyStateAsync(deal, ct);
        if (money.Total <= 0 || money.Paid < money.Total)
            throw new BusinessRuleException("Сделка оплачена не полностью");
        var contract = await ContractRefAsync(deal.DealId, ct);
        return (await CreateAsync(new Spec(DocumentType.PaymentCertificate, deal.OrganizationId, deal.BuildingId, deal.DealId, null, lang,
            $"paid:{deal.DealId:N}", trigger, deal.CustomerId, deal.CustomerUserId, async (ctx, buyer, c) =>
            {
                var rows = money.Payments.Select((p, n) => (IReadOnlyList<string>)
                [
                    (n + 1).ToString(CultureInfo.InvariantCulture), p.Date.ToString("dd.MM.yyyy"),
                    QuestPdfGenerator.Money(p.Amount) + " " + p.Currency, QuestPdfGenerator.Money(p.InDeal)
                ]).ToList();
                var last = money.Payments.Count > 0 ? money.Payments[^1].Date : ctx.Date;
                var blocks = new List<OfficialBlock>
                {
                    OfficialBlock.Paragraph(ctx.T(
                        $"{DeveloperLine(ctx)}, настоящим подтверждает, что покупатель {BuyerLine(buyer!, ctx)}, " +
                        $"полностью оплатил(а) стоимость помещения {Unit(deal.Block, deal.Kind, deal.Number, "ru", deal.Code)} " +
                        $"({BuildingName(deal.BuildingRu, deal.BuildingTg, ctx)}, {deal.BuildingAddress}, этаж {deal.Floor}, площадь {Area(deal.Area)}) " +
                        $"{ByContract(contract, ctx)}.",
                        $"{DeveloperLine(ctx)}, бо ин тасдиқ менамояд, ки харидор {BuyerLine(buyer!, ctx)}, " +
                        $"арзиши бино {Unit(deal.Block, deal.Kind, deal.Number, "tg", deal.Code)} " +
                        $"({BuildingName(deal.BuildingRu, deal.BuildingTg, ctx)}, {deal.BuildingAddress}, ошёнаи {deal.Floor}, масоҳати {Area(deal.Area)}) " +
                        $"-ро {ByContract(contract, ctx)} пурра пардохт кардааст.")),
                    OfficialBlock.List(
                        F(ctx.T("Цена по договору", "Нархи шартнома"), await AmountAsync(money.Total, deal.Currency, ctx, true, c)),
                        F(ctx.T("Оплачено", "Пардохт шуд"), await AmountAsync(money.Paid, deal.Currency, ctx, true, c)),
                        F(ctx.T("Дата последнего платежа", "Санаи пардохти охирин"), last.ToString("dd.MM.yyyy"))),
                    OfficialBlock.Heading(ctx.T("Платежи", "Пардохтҳо")),
                    OfficialBlock.Table(ctx.Tg ? ["№", "Сана", "Маблағ", $"Бо асъори шартнома, {deal.Currency}"] : ["№", "Дата", "Сумма", $"В валюте договора, {deal.Currency}"],
                        rows, 2, 3),
                    OfficialBlock.Total(ctx.T("Задолженности по договору нет.", "Аз рӯи шартнома қарз нест.")),
                    OfficialBlock.Note(ctx.T("Справка выдана для предъявления по месту требования.", "Справка барои пешниҳод ба ҷои талабот дода шуд."))
                };
                return new Built(ctx.T("СПРАВКА О ПОЛНОЙ ОПЛАТЕ", "СПРАВКАИ ПАРДОХТИ ПУРРА"), blocks, [Developer(ctx)]);
            }), ct)).Document;
    }

    // ---------- акт приёма-передачи (СҚ-) ----------

    private async Task<GeneratedDocumentResponse> AcceptanceActAsync(DealInfo deal, string? lang, AcceptanceActRequest? input, CancellationToken ct)
    {
        if (deal.CommissionedOn is not { } commissioned || commissioned > Today)
            throw new BusinessRuleException("Дом ещё не введён в эксплуатацию: укажите дату ввода в карточке дома");
        if (deal.Stage is DealStage.Cancelled or < DealStage.Contract)
            throw new BusinessRuleException("Акт приёма-передачи — только по сделке с договором");
        if (input is null || input.ActualArea is <= 0 or > 10000)
            throw new BusinessRuleException("Укажите фактическую площадь по обмеру");
        if (input.KeysCount is < 0 or > 50)
            throw new BusinessRuleException("Проверьте число ключей");
        static string? Clip(string? v, int max) => string.IsNullOrWhiteSpace(v) ? null : v.Trim().Length > max ? v.Trim()[..max] : v.Trim();
        var electricity = Clip(input.ElectricityMeter, 40);
        var cold = Clip(input.ColdWaterMeter, 40);
        var hot = Clip(input.HotWaterMeter, 40);
        var gas = Clip(input.GasMeter, 40);
        var remarks = Clip(input.Remarks, 2000);
        var diff = Math.Round(input.ActualArea - deal.Area, 2);
        var contract = await ContractRefAsync(deal.DealId, ct);
        var actTerms = await TermsAsync(db, deal.DealId, ct) with { Area = input.ActualArea };
        var created = await CreateAsync(new Spec(DocumentType.AcceptanceAct, deal.OrganizationId, deal.BuildingId, deal.DealId, null, lang,
            $"accept:{deal.DealId:N}", null, deal.CustomerId, deal.CustomerUserId, (ctx, buyer, _) =>
            {
                var meters = new List<DocField>();
                if (electricity is not null) meters.Add(F(ctx.T("Электроэнергия", "Барқ"), electricity));
                if (cold is not null) meters.Add(F(ctx.T("Холодная вода", "Оби хунук"), cold));
                if (hot is not null) meters.Add(F(ctx.T("Горячая вода", "Оби гарм"), hot));
                if (gas is not null) meters.Add(F(ctx.T("Газ", "Газ"), gas));
                var blocks = new List<OfficialBlock>
                {
                    OfficialBlock.Paragraph(ctx.T(
                        $"{DeveloperLine(ctx)}, именуемое «Застройщик», с одной стороны, и {BuyerLine(buyer!, ctx)}, именуемый(ая) «Дольщик», с другой стороны, " +
                        $"составили настоящий акт о том, что {(contract is null ? "по сделке" : "во исполнение договора " + ContractLine(contract, ctx))} Застройщик передал, а Дольщик принял помещение:",
                        $"{DeveloperLine(ctx)}, ки минбаъд «Иҷрокунанда» номида мешавад, аз як тараф, ва {BuyerLine(buyer!, ctx)}, ки минбаъд «Ҳиссагузор» номида мешавад, аз тарафи дигар, " +
                        $"ин санадро тартиб доданд, ки {(contract is null ? "аз рӯи аҳд" : "дар иҷрои шартномаи " + ContractLine(contract, ctx))} Иҷрокунанда супурд ва Ҳиссагузор бинои зеринро қабул кард:")),
                    OfficialBlock.List(
                        F(ctx.T("Дом", "Бино"), $"{BuildingName(deal.BuildingRu, deal.BuildingTg, ctx)}, {deal.BuildingAddress}"),
                        F(ctx.T("Помещение", "Бино (хона)"), Unit(deal.Block, deal.Kind, deal.Number, ctx.Lang, deal.Code)),
                        F(ctx.T("Этаж / комнат", "Ошёна / ҳуҷраҳо"), $"{deal.Floor} / {Rooms(deal.Rooms, ctx)}"),
                        F(ctx.T("Площадь по договору", "Масоҳат аз рӯи шартнома"), Area(deal.Area)),
                        F(ctx.T("Площадь по обмеру", "Масоҳат аз рӯи ченкунӣ"), Area(input.ActualArea)),
                        F(ctx.T("Дом введён в эксплуатацию", "Бино ба истифода дода шуд"), commissioned.ToString("dd.MM.yyyy")),
                        F(ctx.T("Передано ключей", "Калидҳо супурда шуд"), input.KeysCount.ToString(CultureInfo.InvariantCulture))),
                };
                if (diff != 0)
                    blocks.Add(OfficialBlock.Note(ctx.T(
                        $"Фактическая площадь отличается от договорной на {(diff > 0 ? "+" : "−")}{Math.Abs(diff).ToString("0.##", Num)} м²; расчёт по разнице оформляется дополнительным соглашением.",
                        $"Масоҳати воқеӣ аз масоҳати шартномавӣ {(diff > 0 ? "+" : "−")}{Math.Abs(diff).ToString("0.##", Num)} м² фарқ дорад; ҳисоб аз рӯи фарқият бо созишномаи иловагӣ ба расмият дароварда мешавад.")));
                blocks.Add(OfficialBlock.Heading(ctx.T("Показания счётчиков", "Нишондоди ҳисобкунакҳо")));
                blocks.Add(meters.Count > 0 ? OfficialBlock.List(meters) : OfficialBlock.Paragraph(ctx.T("Не указаны.", "Нишон дода нашудаанд.")));
                blocks.Add(OfficialBlock.Heading(ctx.T("Замечания Дольщика", "Эродҳои Ҳиссагузор")));
                blocks.Add(OfficialBlock.Paragraph(remarks ?? ctx.T("Замечаний к состоянию помещения нет.", "Ба ҳолати бино эрод нест.")));
                blocks.Add(OfficialBlock.Paragraph(ctx.T(
                    "С момента подписания акта риск случайной гибели помещения и бремя его содержания (коммунальные платежи по показаниям счётчиков выше) переходят к Дольщику." +
                    (remarks is not null ? " Указанные замечания Застройщик устраняет за свой счёт." : ""),
                    "Аз лаҳзаи имзои санад хатари нобудшавии тасодуфии бино ва бори нигоҳдории он (пардохтҳои коммуналӣ аз рӯи нишондоди болоии ҳисобкунакҳо) ба Ҳиссагузор мегузарад." +
                    (remarks is not null ? " Эродҳои зикршударо Иҷрокунанда аз ҳисоби худ бартараф мекунад." : ""))));
                blocks.Add(OfficialBlock.Paragraph(ctx.T(
                    "Акт — основание для оформления права собственности Дольщика: Застройщик готовит документы для государственных органов. Акт составлен в двух экземплярах, по одному для каждой стороны.",
                    "Санад асос барои ба расмият даровардани ҳуқуқи моликияти Ҳиссагузор мебошад: Иҷрокунанда ҳуҷҷатҳоро барои мақомоти давлатӣ омода мекунад. Санад дар ду нусха, барои ҳар як тараф як нусхагӣ, тартиб дода шуд.")));
                var hint = diff != 0
                    ? ctx.T($"Площадь по обмеру отличается от договора на {diff.ToString("+0.##;−0.##", Num)} м² — оформите дополнительное соглашение.",
                            $"Масоҳат аз шартнома {diff.ToString("+0.##;−0.##", Num)} м² фарқ дорад — созишномаи иловагӣ тартиб диҳед.")
                    : null;
                return Task.FromResult(new Built(ctx.T("АКТ ПРИЁМА-ПЕРЕДАЧИ ПОМЕЩЕНИЯ", "САНАДИ ҚАБУЛ-СУПУРДАНИ БИНО"), blocks,
                    [Developer(ctx) with { Party = ctx.T("Застройщик", "Иҷрокунанда") }, new DocSignature(ctx.T("Дольщик", "Ҳиссагузор"), null, buyer!.FullName!, Stamp: false)], hint, Serialize(actTerms)));
            }), ct);
        return new GeneratedDocumentResponse(created.Document, created.Hint);
    }

    // ---------- соглашение о расторжении (БК-) ----------

    // Два основания (договор долевого участия, раздел 9): отказ дольщика — удержание % от внесённого (по умолчанию 14%),
    // остаток — через N месяцев после продажи помещения новому покупателю (по умолчанию 2); неоплата — застройщик
    // расторгает в одностороннем порядке, когда просрочка больше N месяцев (по умолчанию 4). Неустойка — если задана.
    private async Task<DocumentResponse> TerminationAsync(DealInfo deal, string? lang, string? trigger, CancellationToken ct, bool? nonPayment = null)
    {
        if (deal.Stage != DealStage.Cancelled)
            throw new BusinessRuleException("Соглашение о расторжении — только по отменённой сделке");
        var contract = await ContractRefAsync(deal.DealId, ct)
                       ?? throw new BusinessRuleException("По сделке не было договора — расторгать нечего");
        var org = await db.Organizations.IgnoreQueryFilters().AsNoTracking().SingleAsync(o => o.Id == deal.OrganizationId, ct);
        var s = org.Documents;
        var money = await MoneyStateAsync(deal, ct);
        var today = Today;
        var overdueItems = money.Items.Where(i => i.DueDate < today && i.Due > i.Paid).ToList();
        var overdueSince = overdueItems.Count > 0 ? overdueItems.Min(i => i.DueDate) : (DateOnly?)null;
        var overLimit = overdueSince is { } since && since.AddMonths(s.OverdueMonths) < today;
        // Автоматически (отмена сделки): основание — неоплата, если просрочка больше N месяцев, иначе отказ дольщика.
        var byNonPayment = nonPayment ?? overLimit;
        if (byNonPayment && !overLimit)
            throw new BusinessRuleException($"Односторонний отказ — только при просрочке больше {s.OverdueMonths} мес.");
        var penalty = overdueItems.Sum(i => Penalty(i.Due - i.Paid, today.DayNumber - i.DueDate.DayNumber, s));
        var paid = Math.Max(0, money.Paid);
        var retention = Math.Round(paid * s.RetentionPct / 100m, 2, MidpointRounding.AwayFromZero);
        var refund = Math.Max(0, paid - retention - penalty);
        var months = s.RefundMonths;

        return (await CreateAsync(new Spec(DocumentType.Termination, deal.OrganizationId, deal.BuildingId, deal.DealId, null, lang,
            $"cancel:{deal.DealId:N}", trigger, deal.CustomerId, deal.CustomerUserId, async (ctx, buyer, c) =>
            {
                var cur = deal.Currency.ToString();
                var pct = s.RetentionPct.ToString("0.##", Num);
                var blocks = new List<OfficialBlock>
                {
                    OfficialBlock.Paragraph(byNonPayment
                        ? ctx.T($"{DeveloperLine(ctx)}, именуемое «Застройщик», уведомляет {BuyerLine(buyer!, ctx)}, именуемого(ую) «Дольщик», об одностороннем расторжении договора {ContractLine(contract, ctx)}.",
                                $"{DeveloperLine(ctx)}, ки «Иҷрокунанда» номида мешавад, {BuyerLine(buyer!, ctx)}-ро, ки «Ҳиссагузор» номида мешавад, дар бораи бекор кардани яктарафаи шартномаи {ContractLine(contract, ctx)} огоҳ менамояд.")
                        : ctx.T($"{DeveloperLine(ctx)}, именуемое «Застройщик», и {BuyerLine(buyer!, ctx)}, именуемый(ая) «Дольщик», заключили настоящее соглашение о нижеследующем.",
                                $"{DeveloperLine(ctx)}, ки «Иҷрокунанда» номида мешавад, ва {BuyerLine(buyer!, ctx)}, ки «Ҳиссагузор» номида мешавад, ин созишномаро дар бораи зайл бастанд.")),
                    OfficialBlock.Heading(ctx.T("1. Основание", "1. Асос")),
                    OfficialBlock.Paragraph(byNonPayment
                        ? ctx.T($"Дольщик не вносит платежи по графику с {overdueSince:dd.MM.yyyy} — больше {s.OverdueMonths} мес. По договору (раздел «Расторжение», неоплата) Застройщик вправе расторгнуть его в одностороннем порядке.",
                                $"Ҳиссагузор аз {overdueSince:dd.MM.yyyy} пардохтҳоро аз рӯи ҷадвал пардохт намекунад — зиёда аз {s.OverdueMonths} моҳ. Тибқи шартнома (бахши «Бекоркунӣ», пардохт накардан) Иҷрокунанда ҳақ дорад онро яктарафа бекор кунад.")
                        : ctx.T("Дольщик отказался от исполнения договора по собственной инициативе.", "Ҳиссагузор бо ташаббуси худ аз иҷрои шартнома даст кашид.")),
                    OfficialBlock.Paragraph(ctx.T(
                        $"Договор {ContractLine(contract, ctx)} в отношении помещения {Unit(deal.Block, deal.Kind, deal.Number, "ru", deal.Code)}, {BuildingName(deal.BuildingRu, deal.BuildingTg, ctx)}, {deal.BuildingAddress}, площадь {Area(deal.Area)} прекращается. Помещение остаётся у Застройщика и возвращается в продажу.",
                        $"Шартномаи {ContractLine(contract, ctx)} нисбат ба бинои {Unit(deal.Block, deal.Kind, deal.Number, "tg", deal.Code)}, {BuildingName(deal.BuildingRu, deal.BuildingTg, ctx)}, {deal.BuildingAddress}, масоҳати {Area(deal.Area)} қатъ мегардад. Бино дар ихтиёри Иҷрокунанда мемонад ва ба фурӯш бармегардад.")),
                    OfficialBlock.Heading(ctx.T("2. Расчёт возврата", "2. Ҳисоби баргардонидан")),
                    OfficialBlock.Table(ctx.Tg ? ["Модда", $"Маблағ, {cur}"] : ["Статья", $"Сумма, {cur}"],
                    [
                        [ctx.T("Внесено Дольщиком", "Ҳиссагузор пардохт кардааст"), QuestPdfGenerator.Money(paid)],
                        [ctx.T($"Удержание {pct}% от внесённой суммы", $"Нигоҳдорӣ {pct}% аз маблағи пардохтшуда"), "− " + QuestPdfGenerator.Money(retention)],
                        [ctx.T("Неустойка за просрочку платежей", "Ҷарима барои дер пардохт"), "− " + QuestPdfGenerator.Money(penalty)],
                        [ctx.T("К возврату", "Бояд баргардонида шавад"), QuestPdfGenerator.Money(refund)]
                    ], 1),
                    OfficialBlock.Total(ctx.T("К возврату Дольщику: ", "Ба Ҳиссагузор баргардонида мешавад: ") + await AmountAsync(refund, deal.Currency, ctx, true, c)),
                    OfficialBlock.Paragraph(ctx.T(
                        $"Застройщик возвращает эту сумму в течение {months} мес. после продажи помещения новому покупателю — на счёт или наличными по заявлению Дольщика. О продаже Дольщик узнаёт в личном кабинете.",
                        $"Иҷрокунанда ин маблағро дар давоми {months} моҳ пас аз фурӯши бино ба харидори нав — ба суратҳисоб ё бо пули нақд тибқи аризаи Ҳиссагузор бармегардонад. Дар бораи фурӯш Ҳиссагузор дар кабинети шахсӣ хабар меёбад.")),
                    OfficialBlock.Heading(ctx.T("3. Прочие условия", "3. Шартҳои дигар")),
                    OfficialBlock.Paragraph(ctx.T(
                        "После возврата суммы стороны не имеют друг к другу претензий по расторгнутому договору. Документ составлен в двух экземплярах.",
                        "Пас аз баргардонидани маблағ тарафҳо аз рӯи шартномаи бекоршуда ба ҳамдигар даъво надоранд. Ҳуҷҷат дар ду нусха тартиб дода шудааст."))
                };
                var developer = Developer(ctx) with { Party = ctx.T("Застройщик", "Иҷрокунанда") };
                return new Built(byNonPayment
                        ? ctx.T("УВЕДОМЛЕНИЕ ОБ ОДНОСТОРОННЕМ РАСТОРЖЕНИИ ДОГОВОРА", "ОГОҲИНОМА ДАР БОРАИ БЕКОРКУНИИ ЯКТАРАФАИ ШАРТНОМА")
                        : ctx.T("СОГЛАШЕНИЕ О РАСТОРЖЕНИИ ДОГОВОРА", "СОЗИШНОМАИ БЕКОРКУНИИ ШАРТНОМА"), blocks,
                    byNonPayment ? [developer] : [developer, new DocSignature(ctx.T("Дольщик", "Ҳиссагузор"), null, buyer!.FullName!, Stamp: false)]);
            }), ct)).Document;
    }
}
