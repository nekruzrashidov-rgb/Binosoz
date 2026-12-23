using System.Globalization;
using Microsoft.EntityFrameworkCore;
using Sitora.Domain.Common;
using Sitora.Domain.DTOs.Documents;
using Sitora.Domain.Entities;
using Sitora.Domain.Enums;
using Sitora.Domain.Exceptions;
using Sitora.Infrastructure.Integrations;

namespace Sitora.Infrastructure.Services;

public partial class OfficialDocumentService
{
    // ---------- акт приёма ремонта (РҚ-, KLASS_REMONT_RAQAM PR В) ----------

    // Покупатель подписывает приёмку в кабинете (вход — его подтверждение): акт создаётся один раз (TriggerKey). Стороны —
    // застройщик (реквизиты) и покупатель по имени из сделки; паспортные данные не нужны — это приёмка работ по ремонту,
    // не передача права. Строки — утверждённая смета заказа (не текущий каталог).
    public async Task<DocumentResponse> RenovationAcceptanceAsync(Guid orderId, DateTime signedAtUtc, CancellationToken ct)
    {
        var o = await db.RenovationOrders.IgnoreQueryFilters().AsNoTracking().Where(x => x.Id == orderId)
            .Select(x => new
            {
                x.Id, x.OrganizationId, x.BuildingId, x.DealId, x.EstimateJson, x.Total, x.Currency, x.CreatedAt, x.Variant.Name,
                Buyer = x.Deal.Customer.FullName, x.Deal.Customer.UserId, x.Apartment.Floor.Building.BlockCode, x.Apartment.Kind,
                x.Apartment.Number, x.Apartment.Code, Floor = x.Apartment.Floor.Number, x.Apartment.Floor.Building.NameRu,
                x.Apartment.Floor.Building.NameTg, x.Apartment.Floor.Building.Address
            })
            .FirstOrDefaultAsync(ct) ?? throw new NotFoundException(RenovationOrderService.OrderNotFound);
        var estimate = RenovationOrderService.Estimate(o.EstimateJson);
        var contract = await ContractRefAsync(o.DealId, ct);
        var key = $"renovation-accept:{o.Id:N}";
        var created = await CreateAsync(new Spec(DocumentType.RenovationAcceptance, o.OrganizationId, o.BuildingId, o.DealId, null, null,
            key, key, null, o.UserId, async (ctx, _, c) =>
            {
                var rows = estimate.Lines.Select((l, i) => (IReadOnlyList<string>)[
                    (i + 1).ToString(CultureInfo.InvariantCulture), RoomName(l.Room, ctx), l.Material,
                    l.Quantity.ToString("0.##", Num) + (l.Unit == RenovationUnit.M2 ? " м²" : ctx.T(" шт.", " дона")),
                    l.Sum is { } s ? QuestPdfGenerator.Money(s) + " " + l.Currency : "—"]).ToList();
                var signed = DushanbeTime.ToLocal(signedAtUtc);
                var blocks = new List<OfficialBlock>
                {
                    OfficialBlock.Paragraph(ctx.T(
                        $"{DeveloperLine(ctx)} (далее — застройщик) выполнило, а покупатель {o.Buyer} принял работы по ремонту помещения " +
                        $"{ByContract(contract, ctx)} по варианту «{o.Name}», согласованному сторонами:",
                        $"{DeveloperLine(ctx)} (минбаъд — сохтмончӣ) иҷро кард ва харидор {o.Buyer} корҳои таъмири бинои " +
                        $"{ByContract(contract, ctx)}-ро аз рӯи варианти «{o.Name}», ки тарафҳо мувофиқа кардаанд, қабул кард:")),
                    OfficialBlock.List(
                        F(ctx.T("Объект", "Объект"), $"{BuildingName(o.NameRu, o.NameTg, ctx)}, {o.Address}"),
                        F(ctx.T("Помещение", "Бино (хона)"), Unit(o.BlockCode, o.Kind, o.Number, ctx.Lang, o.Code) + $", {ctx.T("этаж", "ошёна")} {o.Floor}"),
                        F(ctx.T("Заказ на ремонт от", "Фармоиши таъмир аз"), DushanbeTime.ToLocal(o.CreatedAt).ToString("dd.MM.yyyy", CultureInfo.InvariantCulture))),
                    OfficialBlock.Table(ctx.Tg ? ["№", "Ҳуҷра", "Масолеҳ ва кор", "Миқдор", "Маблағ"] : ["№", "Комната", "Материал и работа", "Количество", "Сумма"], rows, 3, 4),
                    OfficialBlock.Total(ctx.T("Стоимость ремонта: ", "Арзиши таъмир: ") + await AmountAsync(o.Total, o.Currency, ctx, true, c)),
                    OfficialBlock.Paragraph(ctx.T(
                        "Работы выполнены в объёме согласованного варианта. Видимые недостатки, если есть, покупатель указывает ниже; застройщик устраняет их за свой счёт. " +
                        $"Покупатель подписал приёмку в личном кабинете {signed:dd.MM.yyyy} в {signed:HH:mm} (время Душанбе).",
                        "Корҳо дар ҳаҷми варианти мувофиқашуда иҷро шуданд. Камбудиҳои намоёнро, агар бошанд, харидор дар поён нишон медиҳад; сохтмончӣ онҳоро аз ҳисоби худ бартараф мекунад. " +
                        $"Харидор қабулро дар кабинети шахсӣ {signed:dd.MM.yyyy} соати {signed:HH:mm} (вақти Душанбе) имзо кард.")),
                    OfficialBlock.Paragraph(ctx.T("Замечания: ______________________________________________", "Эродҳо: ______________________________________________"))
                };
                return new Built(ctx.T("АКТ ПРИЁМА РЕМОНТА", "САНАДИ ҚАБУЛИ ТАЪМИР"), blocks,
                    [Developer(ctx), new DocSignature(ctx.T("Покупатель", "Харидор"), null, o.Buyer, Stamp: false)]);
            }), ct);
        return created.Document;
    }

    private static string RoomName(string key, Ctx ctx) => key switch
    {
        "living" => ctx.T("Гостиная", "Меҳмонхона"),
        "kitchen" => ctx.T("Кухня", "Ошхона"),
        "bedroom" => ctx.T("Спальня", "Хобгоҳ"),
        "bedroom2" => ctx.T("Спальня 2", "Хобгоҳи 2"),
        "bedroom3" => ctx.T("Спальня 3", "Хобгоҳи 3"),
        "bath" => ctx.T("Ванная", "Ҳаммом"),
        "wc" => ctx.T("Туалет", "Ҳоҷатхона"),
        "hall" => ctx.T("Прихожая", "Даҳлез"),
        "dressing" => ctx.T("Гардеробная", "Либосхона"),
        _ => key
    };
}
