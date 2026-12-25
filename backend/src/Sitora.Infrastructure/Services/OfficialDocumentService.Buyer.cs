using System.Globalization;
using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using Sitora.Domain.Common;
using Sitora.Domain.DTOs.Documents;
using Sitora.Domain.Entities;
using Sitora.Domain.Enums;
using Sitora.Domain.Exceptions;
using Sitora.Infrastructure.Data;
using Sitora.Infrastructure.Integrations;

namespace Sitora.Infrastructure.Services;

// PR 2, документы покупателя: счёт на оплату (ҲФ-), дополнительное соглашение (ДС-), договор уступки (ГҲ-), уведомление
// о готовности (ТЙ-) и время приёмки, которое покупатель выбирает в кабинете.
public partial class OfficialDocumentService
{
    // ---------- снимок условий сделки («было / стало») ----------

    public record TermsRow(DateOnly Date, ScheduleItemKind Kind, decimal Amount);

    // Unit — квартира сделки («A-61»): смена квартиры попадает в ДС- строкой «Квартира: было / стало». В снимках до этого поля
    // его нет (null) — тогда квартира не сравнивается.
    public record DealTerms(decimal FinalPrice, Currency Currency, decimal Area, int? CompletionYear, IReadOnlyList<TermsRow> Schedule,
        string? Unit = null, string? Finish = null, decimal FinishPrice = 0);

    // Условия сделки сейчас: цена, площадь (по последнему акту приёма-передачи, если он есть), год сдачи дома, график.
    public static async Task<DealTerms> TermsAsync(AppDbContext db, Guid dealId, CancellationToken ct)
    {
        var d = await db.Deals.IgnoreQueryFilters().AsNoTracking().Where(x => x.Id == dealId)
            .Select(x => new { FinalPrice = x.Price - x.Discount, x.Currency, x.Apartment.Area, x.Apartment.Floor.Building.CompletionYear,
                x.Apartment.Floor.Building.BlockCode, x.Apartment.Kind, x.Apartment.Number, x.ApartmentId, x.FinishName, x.FinishPrice })
            .SingleAsync(ct);
        var schedule = await db.PaymentScheduleItems.IgnoreQueryFilters().AsNoTracking().Where(i => i.Plan.DealId == dealId)
            .OrderBy(i => i.DueDate).ThenBy(i => i.Kind).Select(i => new TermsRow(i.DueDate, i.Kind, i.AmountDue)).ToListAsync(ct);
        var actSnapshot = await db.Documents.IgnoreQueryFilters().AsNoTracking()
            .Where(x => x.DealId == dealId && x.Type == DocumentType.AcceptanceAct && x.Status == DocumentStatus.Valid && x.Snapshot != null)
            .OrderByDescending(x => x.CreatedAt).Select(x => x.Snapshot).FirstOrDefaultAsync(ct);
        var area = actSnapshot is null ? d.Area : Parse(actSnapshot)?.Area ?? d.Area;
        return new DealTerms(d.FinalPrice, d.Currency, area, d.CompletionYear, schedule, UnitNames.Short(d.BlockCode, d.Kind, d.Number),
            d.FinishName, d.FinishPrice);
    }

    public static string Serialize(DealTerms terms) => JsonSerializer.Serialize(terms);

    private static DealTerms? Parse(string? json)
    {
        if (string.IsNullOrWhiteSpace(json))
            return null;
        try { return JsonSerializer.Deserialize<DealTerms>(json); }
        catch (JsonException) { return null; }
    }

    // Последний договор или доп. соглашение сделки со снимком условий — «было».
    private async Task<(DealTerms Terms, string Number, DateOnly Date)?> LastAgreedAsync(Guid dealId, CancellationToken ct)
    {
        var doc = await db.Documents.IgnoreQueryFilters().AsNoTracking()
            .Where(x => x.DealId == dealId && (x.Type == DocumentType.Contract || x.Type == DocumentType.Annex)
                        && x.Status == DocumentStatus.Valid && x.Snapshot != null)
            .OrderByDescending(x => x.CreatedAt)
            .Select(x => new { x.Snapshot, x.ContractNumber, x.DocumentDate, x.CreatedAt }).FirstOrDefaultAsync(ct);
        if (doc is null || Parse(doc.Snapshot) is not { } terms)
            return null;
        return (terms, doc.ContractNumber ?? "", doc.DocumentDate ?? DushanbeTime.Today(doc.CreatedAt));
    }

    // ---------- счёт на оплату (ҲФ-) ----------

    // По платежу графика (кнопка; null — ближайший неоплаченный). Первый — сам после составления графика.
    private async Task<DocumentResponse> InvoiceAsync(DealInfo deal, Guid? itemId, string? lang, string? trigger, bool reuse, CancellationToken ct)
    {
        var items = await db.PaymentScheduleItems.IgnoreQueryFilters().AsNoTracking().Where(i => i.Plan.DealId == deal.DealId)
            .OrderBy(i => i.DueDate).ThenBy(i => i.Kind).Select(i => new { i.Id, i.DueDate, i.Kind, i.AmountDue, i.AmountPaid }).ToListAsync(ct);
        if (items.Count == 0)
            throw new BusinessRuleException("График платежей ещё не составлен");
        var item = itemId is { } id ? items.FirstOrDefault(i => i.Id == id) ?? throw new NotFoundException("Платёж графика не найден")
                                    : items.FirstOrDefault(i => i.AmountDue > i.AmountPaid) ?? throw new BusinessRuleException("Все платежи графика оплачены");
        var left = item.AmountDue - item.AmountPaid;
        if (left <= 0)
            throw new BusinessRuleException("Этот платёж уже оплачен");
        var series = $"invoice:{item.Id:N}";
        if (reuse && await LatestValidAsync(deal.OrganizationId, series, ct) is { } ready)
            return ready;
        var no = items.FindIndex(i => i.Id == item.Id) + 1;
        var contract = await ContractRefAsync(deal.DealId, ct);

        return (await CreateAsync(new Spec(DocumentType.Invoice, deal.OrganizationId, deal.BuildingId, deal.DealId, null, lang, series, trigger,
            null, deal.CustomerUserId, async (ctx, _, c) =>
            {
                var r = ctx.Org.Requisites;
                var purpose = ctx.T($"Оплата по {(contract is null ? "сделке" : "договору № " + contract.Number)}, платёж № {no} по графику, {Unit(deal.Block, deal.Kind, deal.Number, "ru")}",
                                    $"Пардохт аз рӯи {(contract is null ? "аҳд" : "шартномаи № " + contract.Number)}, пардохти № {no} аз рӯи ҷадвал, {Unit(deal.Block, deal.Kind, deal.Number, "tg")}");
                var blocks = new List<OfficialBlock>
                {
                    OfficialBlock.Heading(ctx.T("Получатель", "Гиранда")),
                    OfficialBlock.List(
                        F(ctx.T("Наименование", "Ном"), r.LegalName!),
                        F(ctx.T("ИНН / РЯМ", "РМА / РЯМ"), $"{r.Inn} / {r.Rym}"),
                        F(ctx.T("Банк", "Бонк"), r.BankName!),
                        F(ctx.T("Расчётный счёт", "Суратҳисоб"), r.BankAccount!)),
                    OfficialBlock.Heading(ctx.T("Плательщик", "Пардохткунанда")),
                    OfficialBlock.List(F(ctx.T("Покупатель", "Харидор"), deal.CustomerName + ", тел. " + deal.CustomerPhone),
                        F(ctx.T("Объект", "Объект"), $"{BuildingName(deal.BuildingRu, deal.BuildingTg, ctx)}, {Unit(deal.Block, deal.Kind, deal.Number, ctx.Lang)}")),
                    OfficialBlock.Table(ctx.Tg ? ["№", "Таъинот", "Мӯҳлат", $"Маблағ, {deal.Currency}"] : ["№", "Назначение", "Срок", $"Сумма, {deal.Currency}"],
                        [[no.ToString(CultureInfo.InvariantCulture), purpose, item.DueDate.ToString("dd.MM.yyyy"), QuestPdfGenerator.Money(left)]], 3),
                    OfficialBlock.Total(ctx.T("К оплате: ", "Бояд пардохт шавад: ") + await AmountAsync(left, deal.Currency, ctx, true, c)),
                    OfficialBlock.Paragraph(ctx.T(
                        $"Оплатить до {item.DueDate:dd.MM.yyyy}. В назначении платежа укажите номер счёта № {ctx.Number}. Оплата в другой валюте пересчитывается по курсу НБТ на день платежа.",
                        $"То {item.DueDate:dd.MM.yyyy} пардохт кунед. Дар таъиноти пардохт рақами ҳисоб-фактураи № {ctx.Number}-ро нишон диҳед. Пардохт бо асъори дигар аз рӯи қурби БМТ дар рӯзи пардохт ҳисоб карда мешавад."))
                };
                return new Built(ctx.T("СЧЁТ НА ОПЛАТУ", "ҲИСОБ-ФАКТУРА"), blocks, [Developer(ctx)]);
            }), ct)).Document;
    }

    // После составления графика: счёт на первый платёж (один раз на сделку).
    public Task AutoFirstInvoiceAsync(Guid dealId, CancellationToken ct) => SafeAutoAsync("счёт на первый платёж", async () =>
    {
        var deal = await DealInfoAsync(dealId, ct);
        await InvoiceAsync(deal, null, null, $"invoice-first:{dealId:N}", false, ct);
    });

    // ---------- дополнительное соглашение (ДС-) ----------

    // Сравнивает условия сделки сейчас с последним договором или доп. соглашением; изменений нет — null.
    private async Task<DocumentResponse?> AnnexAsync(DealInfo deal, string? lang, string? reason, string? trigger, CancellationToken ct)
    {
        var last = await LastAgreedAsync(deal.DealId, ct)
                   ?? throw new BusinessRuleException("Доп. соглашение — только к договору, сформированному в системе");
        var now = await TermsAsync(db, deal.DealId, ct);
        var was = last.Terms;
        var priceChanged = was.FinalPrice != now.FinalPrice || was.Currency != now.Currency;
        var areaChanged = was.Area != now.Area;
        var termChanged = was.CompletionYear != now.CompletionYear;
        var scheduleChanged = !was.Schedule.SequenceEqual(now.Schedule);
        var unitChanged = was.Unit is not null && now.Unit is not null && was.Unit != now.Unit;
        // Отделка (XONAI_MAN PR 3): уровень или его цена; в снимках до отделки поля нет — это «без отделки».
        var finishChanged = was.Finish != now.Finish || was.FinishPrice != now.FinishPrice;
        // Новая квартира — своя площадь: строка «Площадь» тогда о квартире, а не об обмере БТИ (расчёт по обмеру не нужен).
        if (unitChanged)
            areaChanged = false;
        if (!priceChanged && !areaChanged && !termChanged && !scheduleChanged && !unitChanged && !finishChanged)
            return null;
        var count = await db.Documents.IgnoreQueryFilters().CountAsync(x => x.DealId == deal.DealId && x.Type == DocumentType.Annex && x.Version == 1, ct);
        var series = trigger ?? $"annex:{deal.DealId:N}:{count + 1}";
        reason = string.IsNullOrWhiteSpace(reason) ? null : reason.Trim().Length > 500 ? reason.Trim()[..500] : reason.Trim();

        return (await CreateAsync(new Spec(DocumentType.Annex, deal.OrganizationId, deal.BuildingId, deal.DealId, null, lang, series, trigger,
            deal.CustomerId, deal.CustomerUserId, (ctx, buyer, _) =>
            {
                string Sched(DealTerms t) => t.Schedule.Count == 0 ? ctx.T("нет", "нест")
                    : ctx.T($"платежей: {t.Schedule.Count}, с {t.Schedule[0].Date:dd.MM.yyyy} по {t.Schedule[^1].Date:dd.MM.yyyy}",
                            $"пардохтҳо: {t.Schedule.Count}, аз {t.Schedule[0].Date:dd.MM.yyyy} то {t.Schedule[^1].Date:dd.MM.yyyy}");
                string Year(int? y) => y?.ToString(CultureInfo.InvariantCulture) ?? ctx.T("не указан", "нишон дода нашудааст");
                var rows = new List<IReadOnlyList<string>>();
                if (unitChanged)
                {
                    rows.Add([ctx.T("Квартира", "Манзил"), was.Unit!, now.Unit!]);
                    if (was.Area != now.Area)
                        rows.Add([ctx.T("Площадь квартиры", "Масоҳати манзил"), Area(was.Area), Area(now.Area)]);
                }
                if (finishChanged)
                {
                    string Fin(DealTerms t) => t.Finish is null ? ctx.T("без отделки", "бе ороиш") : $"{t.Finish} — {Money(t.FinishPrice, t.Currency, ctx)}";
                    rows.Add([ctx.T("Отделка", "Ороиш"), Fin(was), Fin(now)]);
                }
                if (priceChanged) rows.Add([ctx.T("Цена", "Нарх"), Money(was.FinalPrice, was.Currency, ctx), Money(now.FinalPrice, now.Currency, ctx)]);
                if (areaChanged) rows.Add([ctx.T("Площадь", "Масоҳат"), Area(was.Area), Area(now.Area)]);
                if (termChanged) rows.Add([ctx.T("Год ввода дома", "Соли ба истифода додани бино"), Year(was.CompletionYear), Year(now.CompletionYear)]);
                if (scheduleChanged) rows.Add([ctx.T("График платежей", "Ҷадвали пардохтҳо"), Sched(was), Sched(now)]);
                var blocks = new List<OfficialBlock>
                {
                    OfficialBlock.Paragraph(ctx.T(
                        $"{DeveloperLine(ctx)}, именуемое «Застройщик», и {BuyerLine(buyer!, ctx)}, именуемый(ая) «Дольщик», заключили настоящее дополнительное соглашение к договору № {last.Number} от {last.Date:dd.MM.yyyy} о нижеследующем.",
                        $"{DeveloperLine(ctx)}, ки «Иҷрокунанда» номида мешавад, ва {BuyerLine(buyer!, ctx)}, ки «Ҳиссагузор» номида мешавад, ин созишномаи иловагиро ба шартномаи № {last.Number} аз {last.Date:dd.MM.yyyy} дар бораи зайл бастанд.")),
                    OfficialBlock.Heading(ctx.T("1. Изменения условий", "1. Тағйири шартҳо")),
                    OfficialBlock.Table(ctx.Tg ? ["Шарт", "Буд", "Шуд"] : ["Условие", "Было", "Стало"], rows),
                };
                if (reason is not null)
                    blocks.Add(OfficialBlock.List(F(ctx.T("Основание", "Асос"), reason)));
                // Площадь по обмеру БТИ: разница — по цене 1 м² договора (доплата Дольщика или возврат Застройщика).
                if (areaChanged && was.Area > 0)
                {
                    var (perM2, delta, sum) = AreaSettlement(was, now);
                    blocks.Add(OfficialBlock.Paragraph(delta > 0
                        ? ctx.T($"Площадь по обмеру БТИ больше договорной на {delta.ToString("0.##", Num)} м². Дольщик доплачивает {Money(sum, was.Currency, ctx)} по цене {Money(perM2, was.Currency, ctx)} за 1 м² по договору.",
                                $"Масоҳат аз рӯи ченкунии КФББТ аз масоҳати шартномавӣ {delta.ToString("0.##", Num)} м² зиёд аст. Ҳиссагузор {Money(sum, was.Currency, ctx)}-ро аз рӯи нархи {Money(perM2, was.Currency, ctx)} барои 1 м² тибқи шартнома иловатан мепардозад.")
                        : ctx.T($"Площадь по обмеру БТИ меньше договорной на {Math.Abs(delta).ToString("0.##", Num)} м². Застройщик возвращает {Money(sum, was.Currency, ctx)} по цене {Money(perM2, was.Currency, ctx)} за 1 м² по договору.",
                                $"Масоҳат аз рӯи ченкунии КФББТ аз масоҳати шартномавӣ {Math.Abs(delta).ToString("0.##", Num)} м² кам аст. Иҷрокунанда {Money(sum, was.Currency, ctx)}-ро аз рӯи нархи {Money(perM2, was.Currency, ctx)} барои 1 м² тибқи шартнома бармегардонад.")));
                }
                if (scheduleChanged && now.Schedule.Count > 0)
                {
                    blocks.Add(OfficialBlock.Heading(ctx.T("2. Новый график платежей (приложение к договору)", "2. Ҷадвали нави пардохтҳо (замимаи шартнома)")));
                    blocks.Add(OfficialBlock.Table(ctx.Tg ? ["№", "Сана", "Намуд", $"Маблағ, {now.Currency}"] : ["№", "Дата", "Вид", $"Сумма, {now.Currency}"],
                        now.Schedule.Select((r, n) => (IReadOnlyList<string>)[(n + 1).ToString(CultureInfo.InvariantCulture), r.Date.ToString("dd.MM.yyyy"),
                            r.Kind == ScheduleItemKind.DownPayment ? ctx.T("Первоначальный взнос", "Пардохти аввалия")
                                : r.Kind == ScheduleItemKind.Renovation ? ctx.T("Ремонт на выбор", "Таъмири интихобӣ") : ctx.T("Ежемесячный платёж", "Пардохти моҳона"),
                            QuestPdfGenerator.Money(r.Amount)]).ToList(), 3));
                }
                blocks.Add(OfficialBlock.Paragraph(ctx.T(
                    "Остальные условия договора не меняются. Соглашение — неотъемлемая часть договора, вступает в силу с момента подписания и составлено в двух экземплярах.",
                    "Шартҳои дигари шартнома тағйир намеёбанд. Созишнома қисми ҷудонашавандаи шартнома буда, аз лаҳзаи имзо эътибор пайдо мекунад ва дар ду нусха тартиб дода шудааст.")));
                return Task.FromResult(new Built(ctx.T("ДОПОЛНИТЕЛЬНОЕ СОГЛАШЕНИЕ", "СОЗИШНОМАИ ИЛОВАГӢ"), blocks,
                    [Developer(ctx) with { Party = ctx.T("Застройщик", "Иҷрокунанда") }, new DocSignature(ctx.T("Дольщик", "Ҳиссагузор"), null, buyer!.FullName!, Stamp: false)], Snapshot: Serialize(now)));
            }), ct)).Document;
    }

    // Разница площади после обмера БТИ: цена 1 м² по договору, Δ м² и сумма к доплате (>0) или возврату (<0, модуль).
    public static (decimal PerM2, decimal Delta, decimal Sum) AreaSettlement(DealTerms was, DealTerms now)
    {
        var perM2 = Math.Round(was.FinalPrice / was.Area, 2, MidpointRounding.AwayFromZero);
        var delta = Math.Round(now.Area - was.Area, 2);
        return (perM2, delta, Math.Round(Math.Abs(delta) * perM2, 2, MidpointRounding.AwayFromZero));
    }

    // Изменился график сделки с договором — доп. соглашение (одно на каждое новое состояние условий).
    public Task AutoAnnexAsync(Guid dealId, CancellationToken ct) => SafeAutoAsync("доп. соглашение", async () =>
    {
        if (await LastAgreedAsync(dealId, ct) is null)
            return;
        var deal = await DealInfoAsync(dealId, ct);
        var terms = Serialize(await TermsAsync(db, dealId, ct));
        var key = "annex:" + Convert.ToHexString(System.Security.Cryptography.SHA256.HashData(System.Text.Encoding.UTF8.GetBytes(dealId + terms)))[..32];
        try
        {
            await AnnexAsync(deal, null, null, key, ct);
        }
        catch (BusinessRuleException e) when (e.Message.StartsWith(BuyerDataMissingPrefix, StringComparison.Ordinal))
        {
            await identities.NotifyAsync(deal.CustomerUserId, ct);
            throw;
        }
    });

    // ---------- договор уступки (ГҲ-) ----------

    // Переуступка (только руководитель — согласие Owner): без просрочки; оплаченное и долг переходят к новому покупателю,
    // история сделки (платежи, документы, журнал) остаётся. Смена покупателя и документ — в одной транзакции.
    public async Task<DocumentResponse> AssignAsync(Guid dealId, AssignmentRequest request, CancellationToken ct)
    {
        if (!currentUser.IsInRole(RoleNames.Owner) || !await access.CanViewAsync(dealId, ct))
            throw new NotFoundException("Сделка не найдена");
        var deal = await DealInfoAsync(dealId, ct);
        if (deal.Stage is DealStage.Cancelled or DealStage.Completed)
            throw new BusinessRuleException("Переуступка — только по действующей сделке");
        var contract = await ContractRefAsync(dealId, ct)
                       ?? throw new BusinessRuleException("Переуступка — только по сделке с договором, сформированным в системе");
        var money = await MoneyStateAsync(deal, ct);
        if (money.Items.Any(i => i.DueDate < Today && i.Due > i.Paid))
            throw new BusinessRuleException("Переуступка невозможна: по сделке есть просрочка");
        if (request.NewCustomerId == deal.CustomerId)
            throw new BusinessRuleException("Новый покупатель совпадает с прежним");
        var newCustomer = await db.Customers.IgnoreQueryFilters().AsNoTracking()
            .Where(c => c.Id == request.NewCustomerId && c.OrganizationId == deal.OrganizationId)
            .Select(c => new { c.Id, c.UserId }).FirstOrDefaultAsync(ct) ?? throw new NotFoundException("Клиент не найден");
        var (newBuyer, newMissing) = await identities.LoadAsync(newCustomer.Id, ct);
        if (newMissing.Count > 0)
        {
            var error = new BusinessRuleException(BuyerDataMissingPrefix + "новый покупатель — " + string.Join(", ", newMissing.Select(BuyerIdentityService.Label)));
            error.Extensions["missing"] = newMissing;
            error.Extensions["customerId"] = newCustomer.Id;
            throw error;
        }
        var oldCustomerId = deal.CustomerId;
        var remaining = Math.Max(0, money.Total - money.Paid);

        return (await CreateAsync(new Spec(DocumentType.Assignment, deal.OrganizationId, deal.BuildingId, dealId, null, request.Lang,
            $"assign:{dealId:N}:{newCustomer.Id:N}", null, oldCustomerId, newCustomer.UserId, async (ctx, oldBuyer, c) =>
            {
                // Смена покупателя — в той же транзакции, что и документ (CreateAsync сохраняет всё одним SaveChanges).
                var tracked = await db.Deals.IgnoreQueryFilters().SingleAsync(x => x.Id == dealId, c);
                tracked.CustomerId = newCustomer.Id;
                audit.Record(nameof(Deal), dealId, "Assigned", new { CustomerId = oldCustomerId }, new { CustomerId = newCustomer.Id, Contract = contract.Number }, deal.OrganizationId);
                var blocks = new List<OfficialBlock>
                {
                    OfficialBlock.Paragraph(ctx.T(
                        $"{BuyerLine(oldBuyer!, ctx)}, именуемый(ая) «Цедент», {BuyerLine(newBuyer, ctx)}, именуемый(ая) «Цессионарий», с согласия {DeveloperLine(ctx)}, именуемого «Застройщик», заключили настоящий договор о нижеследующем.",
                        $"{BuyerLine(oldBuyer!, ctx)}, ки «Ҳиссагузори аввал» номида мешавад, {BuyerLine(newBuyer, ctx)}, ки «Ҳиссагузори нав» номида мешавад, бо розигии {DeveloperLine(ctx)}, ки «Иҷрокунанда» номида мешавад, ин шартномаро дар бораи зайл бастанд.")),
                    OfficialBlock.Heading(ctx.T("1. Предмет", "1. Мавзӯъ")),
                    OfficialBlock.Paragraph(ctx.T(
                        $"Цедент уступает, а Цессионарий принимает все права и обязанности по договору {ContractLine(contract, ctx)} в отношении помещения {Unit(deal.Block, deal.Kind, deal.Number, "ru")}, {BuildingName(deal.BuildingRu, deal.BuildingTg, ctx)}, {deal.BuildingAddress}, площадь {Area(deal.Area)}.",
                        $"Ҳиссагузори аввал ҳамаи ҳуқуқ ва ӯҳдадориҳои худро аз рӯи шартномаи {ContractLine(contract, ctx)} нисбат ба бинои {Unit(deal.Block, deal.Kind, deal.Number, "tg")}, {BuildingName(deal.BuildingRu, deal.BuildingTg, ctx)}, {deal.BuildingAddress}, масоҳати {Area(deal.Area)} ба Ҳиссагузори нав мегузаронад.")),
                    OfficialBlock.Heading(ctx.T("2. Расчёты", "2. Ҳисобҳо")),
                    OfficialBlock.List(
                        F(ctx.T("Цена по договору", "Нархи шартнома"), await AmountAsync(money.Total, deal.Currency, ctx, true, c)),
                        F(ctx.T("Оплачено Цедентом (засчитывается Цессионарию)", "Ҳиссагузори аввал пардохт кардааст (ба Ҳиссагузори нав ҳисоб мешавад)"), await AmountAsync(Math.Max(0, money.Paid), deal.Currency, ctx, true, c)),
                        F(ctx.T("Остаток к оплате Цессионарием по графику", "Боқимонда барои пардохти Ҳиссагузори нав аз рӯи ҷадвал"), await AmountAsync(remaining, deal.Currency, ctx, true, c))),
                    OfficialBlock.Paragraph(ctx.T(
                        "Расчёты между Цедентом и Цессионарием за уступаемые права производятся ими самостоятельно и Застройщика не касаются. Просрочки по договору на дату уступки нет. График платежей не меняется.",
                        "Ҳисобҳо байни Ҳиссагузори аввал ва Ҳиссагузори нав барои ҳуқуқҳои гузаронидашаванда мустақилона анҷом дода мешаванд ва ба Иҷрокунанда дахл надоранд. То санаи гузариш қарзи мӯҳлаташ гузашта нест. Ҷадвали пардохтҳо тағйир намеёбад.")),
                    OfficialBlock.Heading(ctx.T("3. Прочие условия", "3. Шартҳои дигар")),
                    OfficialBlock.Paragraph(ctx.T(
                        "Договор вступает в силу с момента подписания тремя сторонами. С этого момента Цессионарий — Дольщик по договору; история платежей и документов сделки сохраняется.",
                        "Шартнома аз лаҳзаи имзои се тараф эътибор пайдо мекунад. Аз ҳамин лаҳза Ҳиссагузори нав тарафи шартнома мебошад; таърихи пардохтҳо ва ҳуҷҷатҳои аҳд нигоҳ дошта мешавад."))
                };
                return new Built(ctx.T("ДОГОВОР УСТУПКИ ПРАВ ТРЕБОВАНИЯ", "ШАРТНОМАИ ГУЗАРИШИ ҲУҚУҚ"), blocks,
                [
                    Developer(ctx) with { Party = ctx.T("Застройщик", "Иҷрокунанда") },
                    new DocSignature(ctx.T("Цедент", "Ҳиссагузори аввал"), null, oldBuyer!.FullName!, Stamp: false),
                    new DocSignature(ctx.T("Цессионарий", "Ҳиссагузори нав"), null, newBuyer.FullName!, Stamp: false)
                ]);
            }), ct)).Document;
    }

    // ---------- уведомление о готовности (ТЙ-) ----------

    // Дому поставили дату ввода в эксплуатацию — уведомление каждому покупателю дома с договором (один раз на дату).
    public async Task<int> NotifyReadinessAsync(Guid buildingId, DateOnly commissionedOn, CancellationToken ct)
    {
        var dealIds = await db.Deals.IgnoreQueryFilters().AsNoTracking()
            .Where(d => d.Apartment.Floor.BuildingId == buildingId && d.Stage >= DealStage.Contract && d.Stage != DealStage.Cancelled)
            .Select(d => d.Id).ToListAsync(ct);
        var created = 0;
        foreach (var dealId in dealIds)
        {
            await SafeAutoAsync("уведомление о готовности", async () =>
            {
                var deal = await DealInfoAsync(dealId, ct);
                await ReadinessAsync(deal, null, $"ready:{dealId:N}:{commissionedOn:yyyyMMdd}", ct);
                created++;
            });
            db.ChangeTracker.Clear();
        }
        return created;
    }

    private async Task<DocumentResponse> ReadinessAsync(DealInfo deal, string? lang, string? trigger, CancellationToken ct)
    {
        if (deal.CommissionedOn is not { } commissioned)
            throw new BusinessRuleException("Дом ещё не введён в эксплуатацию: укажите дату ввода в карточке дома");
        var money = await MoneyStateAsync(deal, ct);
        var remaining = Math.Max(0, money.Total - money.Paid);
        var org = await db.Organizations.IgnoreQueryFilters().AsNoTracking().SingleAsync(o => o.Id == deal.OrganizationId, ct);
        var days = org.Documents.AcceptanceDays;
        return (await CreateAsync(new Spec(DocumentType.ReadinessNotice, deal.OrganizationId, deal.BuildingId, deal.DealId, null, lang,
            $"ready:{deal.DealId:N}", trigger, null, deal.CustomerUserId, async (ctx, _, c) =>
            {
                var blocks = new List<OfficialBlock>
                {
                    OfficialBlock.List(F(ctx.T("Кому", "Ба"), deal.CustomerName + ", тел. " + deal.CustomerPhone),
                        F(ctx.T("Объект", "Объект"), $"{BuildingName(deal.BuildingRu, deal.BuildingTg, ctx)}, {deal.BuildingAddress}, {Unit(deal.Block, deal.Kind, deal.Number, ctx.Lang)}")),
                    OfficialBlock.Paragraph(ctx.T(
                        $"Сообщаем, что дом введён в эксплуатацию {commissioned:dd.MM.yyyy}. Помещение готово к передаче по акту приёма-передачи.",
                        $"Хабар медиҳем, ки бино {commissioned:dd.MM.yyyy} ба истифода дода шуд. Бино барои супурдан бо санади қабул-супурдан тайёр аст.")),
                    OfficialBlock.Paragraph(days is { } d
                        ? ctx.T($"Просим принять помещение в течение {d} дней со дня этого уведомления (до {ctx.Date.AddDays(d):dd.MM.yyyy}).",
                                $"Хоҳиш менамоем, ки биноро дар давоми {d} рӯз аз рӯзи ин огоҳинома (то {ctx.Date.AddDays(d):dd.MM.yyyy}) қабул кунед.")
                        : ctx.T("Просим согласовать дату приёмки с менеджером.", "Хоҳиш менамоем, ки санаи қабулро бо менеҷер мувофиқа кунед.")),
                    OfficialBlock.Total(ctx.T("Выберите удобное время приёмки в личном кабинете: «Документы» → «Время приёмки».",
                        "Вақти мувофиқи қабулро дар кабинети шахсӣ интихоб кунед: «Ҳуҷҷатҳо» → «Вақти қабул».")),
                    OfficialBlock.Paragraph(ctx.T("На приёмку возьмите паспорт. Мы снимем показания счётчиков, передадим ключи и запишем ваши замечания в акт.",
                        "Ба қабул шиносномаро гиред. Мо нишондоди ҳисобкунакҳоро мегирем, калидҳоро месупорем ва эродҳои шуморо ба санад сабт мекунем."))
                };
                if (remaining > 0)
                    blocks.Add(OfficialBlock.List(F(ctx.T("Остаток к оплате по договору", "Боқимонда барои пардохт аз рӯи шартнома"), await AmountAsync(remaining, deal.Currency, ctx, true, c))));
                return new Built(ctx.T("УВЕДОМЛЕНИЕ О ГОТОВНОСТИ ПОМЕЩЕНИЯ", "ОГОҲИНОМА ДАР БОРАИ ТАЙЁРИИ БИНО"), blocks, [Developer(ctx)]);
            }), ct)).Document;
    }

    // ---------- время приёмки (кабинет) ----------

    public async Task<DateTime> SetAcceptanceTimeAsync(Guid dealId, DateTime atLocal, CancellationToken ct)
    {
        if (!currentUser.IsInRole(RoleNames.Customer) || !await access.CanViewAsync(dealId, ct))
            throw new NotFoundException("Сделка не найдена");
        var deal = await db.Deals.IgnoreQueryFilters().Include(d => d.Apartment).ThenInclude(a => a.Floor).ThenInclude(f => f.Building)
            .SingleAsync(d => d.Id == dealId, ct);
        if (deal.Apartment.Floor.Building.CommissionedOn is null)
            throw new BusinessRuleException("Дом ещё не введён в эксплуатацию: укажите дату ввода в карточке дома");
        var local = DateTime.SpecifyKind(atLocal, DateTimeKind.Unspecified);
        var utc = DateTime.SpecifyKind(local - DushanbeTime.Offset, DateTimeKind.Utc);
        if (utc <= Now || utc > Now.AddDays(90))
            throw new BusinessRuleException("Время приёмки — в ближайшие 90 дней");
        if (local.Hour < 9 || local.Hour >= 18 || local.DayOfWeek == DayOfWeek.Sunday)
            throw new BusinessRuleException("Приёмка — с понедельника по субботу, с 9:00 до 18:00");
        var before = deal.AcceptanceAt;
        deal.AcceptanceAt = utc;
        audit.Record(nameof(Deal), dealId, "AcceptanceTimeChosen", new { AcceptanceAt = before }, new { deal.AcceptanceAt }, deal.Apartment.Floor.Building.OrganizationId);
        await db.SaveChangesAsync(ct);
        try
        {
            await notifications.SendAsync(deal.ManagerId, $"Покупатель выбрал время приёмки: {local:dd.MM.yyyy HH:mm} (Душанбе)", ct);
        }
        catch (Exception e)
        {
            logger.LogError(e, "Не удалось уведомить менеджера о времени приёмки");
        }
        return utc;
    }
}
