using System.Net.Http.Json;
using Microsoft.EntityFrameworkCore;
using Sitora.Domain.DTOs.Payments;
using Sitora.Domain.DTOs.Sales;
using Sitora.Domain.Enums;
using Sitora.Tests.Infrastructure;
using Sitora.WebApi.Maintenance;

namespace Sitora.Tests.Payments;

// Разовая команда --fix-demo-payments: у завершённых демо-сделок появляются график и полная оплата (тем же PaymentService,
// что в CRM); обычные сделки и сделки с платежами не трогаются; повторный запуск ничего не дублирует.
// Плюс имя менеджера в ответе сделки — карточка сделки в CRM показывала «—».
public class FixDemoPaymentsTests(SitoraApiFactory factory) : IClassFixture<SitoraApiFactory>
{
    [Fact]
    public async Task FillsPlanAndFullPayment_ForCompletedDemoDealsOnce()
    {
        var demoA = await DealAsync("Демо-покупатель кв. 101", demoReason: true, completed: true);
        var demoB = await DealAsync("Демо-покупатель кв. 102", demoReason: false, completed: true);
        var demoOpen = await DealAsync("Демо-покупатель кв. 201", demoReason: true, completed: false);
        var regular = await DealAsync("Обычный Покупатель", demoReason: false, completed: true);

        var lines = await RunAsync();
        Assert.StartsWith(FixDemoPaymentsCommand.Filled, Status(lines, demoA));
        Assert.StartsWith(FixDemoPaymentsCommand.Filled, Status(lines, demoB));
        Assert.DoesNotContain(lines, l => l.DealId == demoOpen || l.DealId == regular);

        // Как после работы бухгалтера в CRM: график, всё оплачено, остаток 0, платёж переводом с пометкой, запись в журнале.
        var accountant = await factory.CreateAccountantClientAsync();
        foreach (var id in new[] { demoA, demoB })
        {
            var schedule = (await accountant.GetFromJsonAsync<ScheduleResponse>($"/api/v1/deals/{id}/schedule", TestJson.Options))!;
            Assert.Equal(FixDemoPaymentsCommand.Months + 1, schedule.Items.Count);
            Assert.All(schedule.Items, i => Assert.Equal(ScheduleItemStatus.Paid, i.Status));
            Assert.Equal(0, schedule.Remaining);
        }
        var payments = await factory.WithDbAsync(db => db.Payments.AsNoTracking().Where(p => p.DealId == demoA || p.DealId == demoB).ToListAsync());
        Assert.Equal(2, payments.Count);
        Assert.All(payments, p => Assert.Equal((PaymentMethod.BankTransfer, FixDemoPaymentsCommand.PaymentComment), (p.Method, p.Comment)));
        var ids = payments.Select(p => p.Id).ToList();
        Assert.Equal(2, await factory.WithDbAsync(db => db.AuditLogs.CountAsync(l => ids.Contains(l.EntityId) && l.Entity == "Payment")));
        Assert.False(await factory.WithDbAsync(db => db.Payments.AnyAsync(p => p.DealId == demoOpen || p.DealId == regular)));

        // Повторный запуск ничего не дублирует.
        lines = await RunAsync();
        Assert.All(lines, l => Assert.Equal(FixDemoPaymentsCommand.SkippedHasPlan, l.Status));
        Assert.Equal(2, await factory.WithDbAsync(db => db.Payments.CountAsync(p => p.DealId == demoA || p.DealId == demoB)));
    }

    [Fact]
    public async Task DealResponse_HasManagerName()
    {
        var deal = await TestScenarios.CreateDealAsync(factory);
        var manager = await factory.CreateManagerClientAsync();
        var response = (await manager.GetFromJsonAsync<DealResponse>($"/api/v1/deals/{deal.DealId}", TestJson.Options))!;
        var expected = await factory.WithDbAsync(db => db.Deals.Where(d => d.Id == deal.DealId).Select(d => d.Manager.FullName).SingleAsync());
        Assert.False(string.IsNullOrWhiteSpace(response.ManagerName));
        Assert.Equal(expected, response.ManagerName);
    }

    private async Task<Guid> DealAsync(string customer, bool demoReason, bool completed)
    {
        var deal = await TestScenarios.CreateDealAsync(factory);
        await factory.WithDbAsync(async db =>
        {
            var entity = await db.Deals.Include(d => d.Customer).SingleAsync(d => d.Id == deal.DealId);
            entity.Customer.FullName = customer;
            await db.SaveChangesAsync();
            // Как в scripts/seed.sql: этап и причина ставятся SQL, минуя смену этапа.
            var stage = (completed ? DealStage.Completed : DealStage.Contract).ToString();
            var reason = demoReason ? FixDemoPaymentsCommand.DemoStageReason : null;
            await db.Database.ExecuteSqlAsync(
                $"""UPDATE "Deals" SET "Stage" = {stage}, "StageReason" = {reason}, "CreatedAt" = now() - interval '150 days' WHERE "Id" = {deal.DealId}""");
        });
        return deal.DealId;
    }

    private async Task<IReadOnlyList<FixDemoPaymentsCommand.Line>> RunAsync()
    {
        using var output = new StringWriter();
        var lines = await FixDemoPaymentsCommand.RunWithResultAsync(factory.Services, output);
        Assert.Contains("Готово", output.ToString());
        return lines;
    }

    private static string Status(IReadOnlyList<FixDemoPaymentsCommand.Line> lines, Guid dealId) =>
        Assert.Single(lines, l => l.DealId == dealId).Status;
}
