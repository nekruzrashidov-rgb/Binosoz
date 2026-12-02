using System.Security.Claims;
using Microsoft.EntityFrameworkCore;
using Sitora.Domain.Common;
using Sitora.Domain.DTOs.Payments;
using Sitora.Domain.Entities;
using Sitora.Domain.Enums;
using Sitora.Domain.Exceptions;
using Sitora.Domain.Interfaces;
using Sitora.Infrastructure.Data;
using Sitora.WebApi.Extensions;

namespace Sitora.WebApi.Maintenance;

// Разовая команда `--fix-demo-payments`: у завершённых демо-сделок организации по умолчанию (scripts/seed.sql: этап
// «Завершена», причина «Демо-данные», покупатели «Демо-покупатель кв. N») нет ни графика, ни платежей — в карточке
// проданной квартиры «Оплачено 0», остаток равен цене, а «Платежи» просят сначала составить график. Команда составляет
// график и вносит одну оплату на всю сумму датой сделки — тем же PaymentService, что и CRM (график, платёж, журнал,
// пересчёт пунктов графика). Перевод, а не наличные: кассовая книга не меняется.
// Идемпотентна: сделка с платежами пропускается; готовый график без платежей не пересоздаётся. Не часть сидеров и обычного --migrate.
public static class FixDemoPaymentsCommand
{
    public const string Name = "--fix-demo-payments";

    public const string DemoStageReason = "Демо-данные";
    public const string DemoCustomerPrefix = "Демо-покупатель";
    public const string PaymentComment = "Демо-данные: оплачено полностью при подписании";

    // График демо-сделки: 30 % взнос и 6 ежемесячных платежей с даты сделки (как типовая рассрочка сайта).
    public const decimal DownPaymentPct = 30;
    public const int Months = 6;

    public const string Filled = "заполнен";
    public const string SkippedHasPlan = "пропущен (платежи уже есть)";

    public record Line(Guid DealId, string Customer, string Status);

    public static async Task<int> RunAsync(IServiceProvider services, TextWriter output, CancellationToken ct = default)
    {
        await RunWithResultAsync(services, output, ct);
        return 0;
    }

    public static async Task<IReadOnlyList<Line>> RunWithResultAsync(IServiceProvider services, TextWriter output, CancellationToken ct = default)
    {
        await using var scope = services.CreateAsyncScope();
        var provider = scope.ServiceProvider;
        // Действуем как владелец организации по умолчанию: те же права и фильтры, что в CRM. Без sub — в журнале
        // автор пустой (системное действие), а не выдуманный сотрудник.
        provider.GetRequiredService<HubCaller>().Principal = new ClaimsPrincipal(new ClaimsIdentity(
            [
                new Claim(AccessClaims.Role, RoleNames.Owner),
                new Claim(AccessClaims.Organization, Organization.DefaultId.ToString())
            ], authenticationType: Name, nameType: "sub", roleType: AccessClaims.Role));

        var db = provider.GetRequiredService<AppDbContext>();
        var payments = provider.GetRequiredService<IPaymentService>();

        var deals = await db.Deals.AsNoTracking()
            .Where(d => d.Apartment.Floor.Building.OrganizationId == Organization.DefaultId
                        && d.Stage == DealStage.Completed
                        && (d.StageReason == DemoStageReason || d.Customer.FullName.StartsWith(DemoCustomerPrefix)))
            .OrderBy(d => d.Apartment.Number)
            .Select(d => new { d.Id, d.Customer.FullName, d.Apartment.Number, d.CreatedAt, d.Currency, FinalPrice = d.Price - d.Discount })
            .ToListAsync(ct);
        if (deals.Count == 0)
        {
            await output.WriteLineAsync("Завершённых демо-сделок нет — ничего не сделано");
            return [];
        }

        var lines = new List<Line>();
        foreach (var deal in deals)
        {
            string status;
            // Платежи уже есть — сделку не трогаем. График без платежей (например, прошлый запуск оборвался) — только оплата.
            if (await db.Payments.AnyAsync(p => p.DealId == deal.Id, ct))
                status = SkippedHasPlan;
            else
            {
                try
                {
                    var start = DushanbeTime.Today(deal.CreatedAt);
                    if (!await db.PaymentPlans.AnyAsync(p => p.DealId == deal.Id, ct))
                        await payments.CreatePlanAsync(deal.Id, new CreatePlanRequest(DownPaymentPct, Months, Math.Min(start.Day, 28), start), ct);
                    await payments.AddPaymentAsync(deal.Id,
                        new CreatePaymentRequest(deal.FinalPrice, deal.Currency, start, PaymentMethod.BankTransfer, PaymentComment), ct);
                    status = $"{Filled} (график {Months} мес., оплата {deal.FinalPrice:0.00} {deal.Currency} от {start:dd.MM.yyyy})";
                }
                catch (DomainException e)
                {
                    status = $"пропущен ({e.Message})";
                }
                db.ChangeTracker.Clear();
            }
            lines.Add(new Line(deal.Id, deal.FullName, status));
            await output.WriteLineAsync($"{deal.FullName} (кв. {deal.Number}, сделка {deal.Id}): {status}");
        }

        var filled = lines.Count(l => l.Status.StartsWith(Filled, StringComparison.Ordinal));
        await output.WriteLineAsync($"Готово: заполнено {filled}, пропущено {lines.Count - filled}");
        return lines;
    }
}
