using Microsoft.EntityFrameworkCore;
using Npgsql;
using Sitora.Domain.Enums;

namespace Sitora.Tests.Infrastructure;

// backend/scripts/seed.sql — демо-каталог для пустой базы прода (Render). Прогоняется на базе после всех миграций:
// так тест ловит расхождение скрипта со схемой. Повторный запуск ничего не дублирует, сам запуск — в AuditLog.
public class SeedScriptTests(SitoraApiFactory factory) : IClassFixture<SitoraApiFactory>
{
    private const string SeedName = "Rich Tower";

    [Fact]
    public async Task SeedSql_RunsOnCurrentSchema_IsIdempotent_AndAudited()
    {
        // Сидер разработки уже завёл дома: они переезжают в отдельную организацию, чтобы у организации по умолчанию
        // домов не было — только тогда seed.sql создаёт демо-дом (с фиксированным Id).
        factory.CreateClient();
        await RunAsync(Sitora.Tests.Catalog.SeedSqlDb.MoveBuildingsAway(Guid.NewGuid()));

        var sql = await File.ReadAllTextAsync(FindSeedScript());
        await RunAsync(sql);
        await RunAsync(sql);

        var result = await factory.WithDbAsync(async db =>
        {
            var buildings = await db.Buildings.IgnoreQueryFilters().Where(b => b.NameRu == SeedName && b.OrganizationId == Sitora.Domain.Entities.Organization.DefaultId).Select(b => b.Id).ToListAsync();
            var id = buildings.Single();
            Assert.Equal(Guid.Parse("01a20000-0000-7000-8000-0000000000d1"), id);
            return new
            {
                Buildings = buildings.Count,
                Floors = await db.Floors.IgnoreQueryFilters().CountAsync(f => f.BuildingId == id),
                Apartments = await db.Apartments.IgnoreQueryFilters().CountAsync(a => a.Floor.BuildingId == id),
                Sold = await db.Apartments.IgnoreQueryFilters().CountAsync(a => a.Floor.BuildingId == id && a.Status == ApartmentStatus.Sold),
                Booked = await db.Bookings.IgnoreQueryFilters().CountAsync(b => b.Apartment.Floor.BuildingId == id && b.Status == BookingStatus.Active),
                Audit = await db.AuditLogs.IgnoreQueryFilters().CountAsync(a => a.EntityId == id && a.Action == "Seeded"),
                Prices = await db.Apartments.IgnoreQueryFilters().Where(a => a.Floor.BuildingId == id).Select(a => a.Price).Distinct().ToListAsync()
            };
        });

        Assert.Equal(1, result.Buildings);
        Assert.Equal(21, result.Floors);
        Assert.Equal(160, result.Apartments);
        Assert.Equal(6, result.Sold);
        Assert.Equal(5, result.Booked);
        Assert.Equal(1, result.Audit);

        // Квартиры, вставленные скриптом, получили постоянные коды, без повторов, и все коды записаны в реестр.
        var codes = await factory.WithDbAsync(async db => new
        {
            Empty = await db.Apartments.IgnoreQueryFilters().CountAsync(a => a.Code == ""),
            Duplicates = await db.Apartments.IgnoreQueryFilters().GroupBy(a => new { a.Floor.Building.OrganizationId, a.Code }).CountAsync(g => g.Count() > 1),
            NotIssued = await db.Apartments.IgnoreQueryFilters().CountAsync(a => !db.IssuedUnitCodes.Any(c => c.Code == a.Code && c.ApartmentId == a.Id))
        });
        Assert.Equal((0, 0, 0), (codes.Empty, codes.Duplicates, codes.NotIssued));
        // ROUND(area × price / 100) × 100 — как Apartment.CalculatePrice: 42.5 × 7500, 68 × 7000, 92 × 6800, 118.5 × 6500.
        Assert.Equal([318_800m, 476_000m, 625_600m, 770_300m], result.Prices.Order());

        // «Зелёная» часть: те же демо-значения, что у сидера разработки (GreenDemoSeeder), организация помечена демо.
        var green = await factory.WithDbAsync(async db => new
        {
            Eco = await db.Buildings.IgnoreQueryFilters().AsNoTracking().Where(b => b.NameRu == SeedName && b.OrganizationId == Sitora.Domain.Entities.Organization.DefaultId).Select(b => b.Eco).SingleAsync(),
            Org = await db.Organizations.IgnoreQueryFilters().AsNoTracking().Where(o => o.Id == Sitora.Domain.Entities.Organization.DefaultId).Select(o => o.Green).SingleAsync()
        });
        var expected = Sitora.Infrastructure.Data.Seed.GreenDemoSeeder.Eco();
        Assert.NotNull(green.Eco);
        Assert.Equivalent(expected, green.Eco);
        Assert.Equal(Sitora.Infrastructure.Data.Seed.GreenDemoSeeder.TariffKwhTjs, green.Org.TariffKwhTjs);
        Assert.Equal(Sitora.Infrastructure.Data.Seed.GreenDemoSeeder.BaselineKwhPerM2Year, green.Org.BaselineKwhPerM2Year);
        Assert.Equal(Sitora.Infrastructure.Data.Seed.GreenDemoSeeder.BaselineSource, green.Org.BaselineSource);
        Assert.True(green.Org.IsDemo);
        Assert.Null(green.Org.Co2KgPerKgPaper);

        // Удобства дома и условия рассрочки — тоже как у сидера разработки.
        var site = await factory.WithDbAsync(async db => new
        {
            Amenities = await db.Buildings.IgnoreQueryFilters().AsNoTracking().Where(b => b.NameRu == SeedName && b.OrganizationId == Sitora.Domain.Entities.Organization.DefaultId).Select(b => b.Amenities).SingleAsync(),
            Installment = await db.Organizations.IgnoreQueryFilters().AsNoTracking().Where(o => o.Id == Sitora.Domain.Entities.Organization.DefaultId).Select(o => o.Installment).SingleAsync()
        });
        Assert.Equal(Sitora.Infrastructure.Data.Seed.GreenDemoSeeder.Amenities, site.Amenities);
        Assert.Equal(Sitora.Infrastructure.Data.Seed.GreenDemoSeeder.InstallmentDownPaymentMinPct, site.Installment.DownPaymentMinPct);
        Assert.Equal(Sitora.Infrastructure.Data.Seed.GreenDemoSeeder.InstallmentMaxMonths, site.Installment.MaxMonths);
        Assert.True(site.Installment.NoOverpayment);
    }

    // Текст — файл backend/scripts/seed.sql из репозитория, не ввод пользователя.
    [System.Diagnostics.CodeAnalysis.SuppressMessage("Security", "CA2100", Justification = "SQL из файла репозитория")]
    private async Task RunAsync(string sql)
    {
        await using var connection = new NpgsqlConnection(factory.ConnectionString);
        await connection.OpenAsync();
        await using var command = new NpgsqlCommand(sql, connection);
        await command.ExecuteNonQueryAsync();
    }

    private static string FindSeedScript()
    {
        for (var dir = new DirectoryInfo(AppContext.BaseDirectory); dir is not null; dir = dir.Parent)
        {
            var path = Path.Combine(dir.FullName, "scripts", "seed.sql");
            if (File.Exists(path))
                return path;
        }
        throw new FileNotFoundException("Не найден backend/scripts/seed.sql");
    }
}
