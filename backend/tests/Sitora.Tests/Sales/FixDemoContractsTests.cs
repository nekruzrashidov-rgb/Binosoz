using System.Net.Http.Json;
using Microsoft.EntityFrameworkCore;
using Sitora.Domain.DTOs.Documents;
using Sitora.Domain.Entities;
using Sitora.Domain.Enums;
using Sitora.Tests.Infrastructure;
using Sitora.WebApi.Maintenance;

namespace Sitora.Tests.Sales;

// Разовая команда --fix-demo-contracts: договор ДКП для демо-сделок без договора тем же сервисом, что и кнопка в CRM.
// Без шаблона — пропуск; сделка с договором — пропуск; обычные сделки не трогаются; повторный запуск ничего не дублирует.
public class FixDemoContractsTests(SitoraApiFactory factory) : IClassFixture<SitoraApiFactory>
{
    private const string Body = """
        # Договор купли-продажи № {{contract.number}}
        Покупатель: **{{buyer.fullName}}**. {{apartment.full}}, {{building.name}}.
        """;

    [Fact]
    public async Task CreatesContractOnce_ForDemoDealsOnly()
    {
        // Две демо-сделки (как из scripts/seed.sql: причина «Демо-данные» и «Демо-покупатель кв. N»), одна демо-сделка
        // с уже загруженным договором и одна обычная сделка.
        var demoA = await DemoDealAsync("Демо-покупатель кв. 101", stageReason: true);
        var demoB = await DemoDealAsync("Демо-покупатель кв. 102", stageReason: false);
        var withDoc = await DemoDealAsync("Демо-покупатель кв. 201", stageReason: true);
        var regular = (await TestScenarios.CreateDealAsync(factory)).DealId;
        await factory.WithDbAsync(async db =>
        {
            db.Documents.Add(new Document { DealId = withDoc, OrganizationId = Organization.DefaultId, Type = DocumentType.Contract, FileKey = "documents/old.pdf",
                FileName = "Договор.pdf", ContentType = "application/pdf", SizeBytes = 10 });
            await db.SaveChangesAsync();
        });

        // Реквизиты организации — обязательны для любого документа.
        await TestScenarios.SetRequisitesAsync(await factory.CreateAdminClientAsync());

        // Шаблона ещё нет: ничего не создаётся, по строке на сделку.
        var (code, lines) = await RunAsync();
        Assert.Equal(0, code);
        Assert.Equal(FixDemoContractsCommand.SkippedNoTemplate, Status(lines, demoA));
        Assert.Equal(FixDemoContractsCommand.SkippedNoTemplate, Status(lines, demoB));
        Assert.Equal(FixDemoContractsCommand.SkippedHasDocument, Status(lines, withDoc));
        Assert.DoesNotContain(lines, l => l.DealId == regular);

        // Активный шаблон ДКП на русском, как его создаёт владелец в CRM; неактивный и таджикский не берутся.
        var owner = await factory.CreateAdminClientAsync();
        var mask = "Д" + Guid.NewGuid().ToString("N")[..4].ToUpperInvariant() + "-{yyyy}-{0001}";
        (await owner.PostAsJsonAsync("/api/v1/contract-templates",
            new ContractTemplateRequest(ContractKind.Sale, "tg", "ДКП tg", Body, "TG-{yyyy}-{0001}", true), TestJson.Options)).EnsureSuccessStatusCode();
        (await owner.PostAsJsonAsync("/api/v1/contract-templates",
            new ContractTemplateRequest(ContractKind.Sale, "ru", "ДКП (архив)", Body, "OLD-{yyyy}-{0001}", false), TestJson.Options)).EnsureSuccessStatusCode();
        var template = await TestScenarios.ReadAsync<ContractTemplateResponse>(await owner.PostAsJsonAsync("/api/v1/contract-templates",
            new ContractTemplateRequest(ContractKind.Sale, "ru", "ДКП", Body, mask, true), TestJson.Options));

        (code, lines) = await RunAsync();
        Assert.Equal(0, code);
        Assert.StartsWith(FixDemoContractsCommand.Created + " (" + mask[..5], Status(lines, demoA));
        Assert.StartsWith(FixDemoContractsCommand.Created + " (" + mask[..5], Status(lines, demoB));
        Assert.Equal(FixDemoContractsCommand.SkippedHasDocument, Status(lines, withDoc));

        // Документ — как от кнопки в CRM: договор по шаблону, номер по маске, версия 1, файл в хранилище, запись в журнале.
        var docs = await factory.WithDbAsync(db => db.Documents.AsNoTracking()
            .Where(d => d.DealId == demoA || d.DealId == demoB || d.DealId == regular).ToListAsync());
        Assert.Equal(2, docs.Count);
        Assert.All(docs, d =>
        {
            Assert.Equal((DocumentType.Contract, ContractKind.Sale, template.Id, 1), (d.Type, d.ContractKind!.Value, d.TemplateId!.Value, d.Version!.Value));
            Assert.StartsWith(mask[..5], d.ContractNumber);
        });
        Assert.DoesNotContain(docs, d => d.DealId == regular);
        var ids = docs.Select(d => d.Id).ToList();
        Assert.Equal(2, await factory.WithDbAsync(db => db.AuditLogs.CountAsync(l => ids.Contains(l.EntityId) && l.Action == "ContractGenerated")));

        // Повторный запуск ничего не дублирует.
        (code, lines) = await RunAsync();
        Assert.Equal(0, code);
        Assert.All(lines, l => Assert.Equal(FixDemoContractsCommand.SkippedHasDocument, l.Status));
        Assert.Equal(2, await factory.WithDbAsync(db => db.Documents.CountAsync(d => d.DealId == demoA || d.DealId == demoB)));
    }

    private async Task<Guid> DemoDealAsync(string customer, bool stageReason)
    {
        var deal = await TestScenarios.CreateDealAsync(factory);
        await factory.WithDbAsync(async db =>
        {
            var entity = await db.Deals.Include(d => d.Customer).SingleAsync(d => d.Id == deal.DealId);
            entity.Customer.FullName = customer;
            await db.SaveChangesAsync();
            // Причину этапа ставит только смена этапа; демо-сделки prod получили её SQL-скриптом (scripts/seed.sql).
            if (stageReason)
                await db.Database.ExecuteSqlAsync(
                    $"""UPDATE "Deals" SET "StageReason" = {FixDemoContractsCommand.DemoStageReason} WHERE "Id" = {deal.DealId}""");
        });
        // Данные покупателя для договора (ФИО — то же, по нему команда узнаёт демо-сделку).
        var manager = await factory.CreateManagerClientAsync();
        (await manager.PutAsJsonAsync($"/api/v1/deals/{deal.DealId}/buyer-identity",
            TestScenarios.Identity(deal.Phone, fullName: customer), TestJson.Options)).EnsureSuccessStatusCode();
        return deal.DealId;
    }

    private async Task<(int Code, IReadOnlyList<FixDemoContractsCommand.Line> Lines)> RunAsync()
    {
        using var output = new StringWriter();
        var result = await FixDemoContractsCommand.RunWithResultAsync(factory.Services, output);
        Assert.Contains("Готово", output.ToString());
        return result;
    }

    private static string Status(IReadOnlyList<FixDemoContractsCommand.Line> lines, Guid dealId) =>
        Assert.Single(lines, l => l.DealId == dealId).Status;
}
