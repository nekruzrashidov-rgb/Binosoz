using System.Security.Claims;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;
using Sitora.Domain.Common;
using Sitora.Domain.Entities;
using Sitora.Domain.Enums;
using Sitora.Domain.Exceptions;
using Sitora.Domain.Interfaces;
using Sitora.Infrastructure.Data;
using Sitora.Infrastructure.Data.Seed;
using Sitora.Infrastructure.Health;
using Sitora.Infrastructure.Integrations;
using Sitora.WebApi.Extensions;

namespace Sitora.WebApi.Maintenance;

// Разовая команда `--fix-demo-contracts`: договор купли-продажи для демо-сделок организации по умолчанию (Rich Tower),
// у которых ещё нет договора. Генерирует тот же сервис, что и кнопка «Сформировать договор» в CRM (номер по маске
// шаблона, подстановка полей, PDF, запись Document и журнал), с правами владельца этой организации.
// Идемпотентна: сделка, у которой договор уже есть, пропускается. Не часть сидеров и обычного --migrate.
// На проде — через сервис webapi (у него том с файлами): у сервиса migrate хранилище временное, PDF пропали бы.
public static class FixDemoContractsCommand
{
    public const string Name = "--fix-demo-contracts";

    // Демо-сделки из scripts/seed.sql помечены причиной этапа; покупатели демо-сидеров — «Демо-покупатель …».
    public const string DemoStageReason = "Демо-данные";
    public const string DemoCustomerPrefix = "Демо-покупатель";

    public const string Created = "создан";
    public const string SkippedHasDocument = "пропущен (уже есть документ)";
    public const string SkippedNoTemplate = "пропущен (нет активного шаблона)";

    public record Line(Guid DealId, string Customer, string Status);

    // Код выхода: 0 — всё прошло (в том числе пропуски), 1 — хранилище файлов временное, ничего не сделано.
    public static async Task<int> RunAsync(IServiceProvider services, TextWriter output, CancellationToken ct = default)
    {
        var (code, _) = await RunWithResultAsync(services, output, ct);
        return code;
    }

    public static async Task<(int Code, IReadOnlyList<Line> Lines)> RunWithResultAsync(
        IServiceProvider services, TextWriter output, CancellationToken ct = default)
    {
        var storageOptions = services.GetRequiredService<IOptions<StorageOptions>>().Value;
        if (StorageHealthCheck.IsEphemeral(storageOptions, services.GetRequiredService<IHostEnvironment>()))
        {
            await output.WriteLineAsync("Хранилище файлов не задано (Storage__RootPath или S3): PDF договоров пропали бы вместе с контейнером. " +
                                        "Запустите команду в сервисе webapi: docker compose -f docker-compose.prod.yml run --rm webapi " + Name);
            return (1, []);
        }

        await using var scope = services.CreateAsyncScope();
        var provider = scope.ServiceProvider;
        // Действуем как владелец организации по умолчанию: те же права и фильтры, что у кнопки в CRM.
        // Без sub — в журнале и у документа нет автора-человека (UserId пустой): это системное действие.
        provider.GetRequiredService<HubCaller>().Principal = new ClaimsPrincipal(new ClaimsIdentity(
            [
                new Claim(AccessClaims.Role, RoleNames.Owner),
                new Claim(AccessClaims.Organization, Organization.DefaultId.ToString())
            ], authenticationType: Name, nameType: "sub", roleType: AccessClaims.Role));

        var db = provider.GetRequiredService<AppDbContext>();
        var contracts = provider.GetRequiredService<IContractService>();

        var buildings = await db.Buildings.AsNoTracking()
            .Where(b => b.OrganizationId == Organization.DefaultId && CatalogSeeder.BuildingNames.Contains(b.NameRu))
            .Select(b => b.NameRu).ToListAsync(ct);
        await output.WriteLineAsync(buildings.Count > 0
            ? $"Организация по умолчанию, дом: {string.Join(", ", buildings)}"
            : $"Дом «{CatalogSeeder.BuildingName}» в организации по умолчанию не найден — ищем демо-сделки во всей организации");

        var deals = await db.Deals.AsNoTracking()
            .Where(d => d.Apartment.Floor.Building.OrganizationId == Organization.DefaultId
                        && d.Stage != DealStage.Cancelled
                        && (d.StageReason == DemoStageReason || d.Customer.FullName.StartsWith(DemoCustomerPrefix)))
            .OrderBy(d => d.Apartment.Number)
            .Select(d => new { d.Id, d.Customer.FullName, d.Apartment.Number })
            .ToListAsync(ct);
        if (deals.Count == 0)
        {
            await output.WriteLineAsync("Демо-сделок нет — ничего не сделано");
            return (0, []);
        }

        // Активный шаблон ДКП на русском, тот, что руководитель создал в CRM; если их несколько — последний.
        var template = await db.ContractTemplates.AsNoTracking()
            .Where(t => t.OrganizationId == Organization.DefaultId && t.Kind == ContractKind.Sale && t.Lang == "ru" && t.IsActive)
            .OrderByDescending(t => t.UpdatedAt).ThenByDescending(t => t.CreatedAt)
            .FirstOrDefaultAsync(ct);

        var lines = new List<Line>();
        foreach (var deal in deals)
        {
            var hasContract = await db.Documents.AnyAsync(d => d.DealId == deal.Id && d.Type == DocumentType.Contract, ct);
            string status;
            if (hasContract)
                status = SkippedHasDocument;
            else if (template is null)
                status = SkippedNoTemplate;
            else
            {
                try
                {
                    var generated = await contracts.GenerateAsync(deal.Id, template.Id, ct);
                    status = $"{Created} ({generated.ContractNumber})";
                }
                catch (BusinessRuleException e)
                {
                    // Например, в шаблоне есть поле, которого у демо-сделки нет (паспорт): сделку пропускаем, остальные — дальше.
                    status = $"пропущен ({e.Message})";
                }
                // Следующая сделка — с чистым контекстом: неудачная генерация не тянет за собой отслеживаемые сущности.
                db.ChangeTracker.Clear();
            }
            lines.Add(new Line(deal.Id, deal.FullName, status));
            await output.WriteLineAsync($"{deal.FullName} (кв. {deal.Number}, сделка {deal.Id}): {status}");
        }

        var created = lines.Count(l => l.Status.StartsWith(Created, StringComparison.Ordinal));
        await output.WriteLineAsync($"Готово: создано {created}, пропущено {lines.Count - created}");
        return (0, lines);
    }
}
