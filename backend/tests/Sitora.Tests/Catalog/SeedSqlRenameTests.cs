using System.Net.Http.Json;
using Microsoft.EntityFrameworkCore;
using Sitora.Domain.DTOs.Catalog;
using Sitora.Domain.Entities;
using Sitora.Infrastructure.Data.Seed;
using Sitora.Tests.Infrastructure;

namespace Sitora.Tests.Catalog;

// Аудит 29.11: владелец переименовал старый дом в CRM («Rich Tower» → «Rich Towers»), следующий «Seed prod» не нашёл его
// по имени и создал дубль. Теперь seed.sql не ищет дома по имени: переименование + повторный прогон — 0 новых домов.
// Скрытие домов без блока — отдельный блок каждого запуска: только при блоках A/B/C на сайте, кроме домов с действующей
// сделкой и опубликованных сотрудником в CRM.
[System.Diagnostics.CodeAnalysis.SuppressMessage("Security", "CA2100", Justification = "Тест: SQL — константы и файл backend/scripts/seed.sql из репозитория.")]
public class SeedSqlRenameTests(ProdLikeFactory factory) : IClassFixture<ProdLikeFactory>
{
    private static readonly Guid DemoHouseId = Guid.Parse("01a20000-0000-7000-8000-0000000000d1");

    private Task<string> Q(string sql) => SeedSqlDb.ScalarAsync(factory.ConnectionString, sql);
    private Task Exec(string sql) => SeedSqlDb.ExecAsync(factory.ConnectionString, sql);
    private Task<string> Count() => Q($"SELECT count(*) FROM \"Buildings\" WHERE \"OrganizationId\" = '{Organization.DefaultId}'");
    private Task<string> Published(Guid id) => Q($"SELECT \"IsPublished\"::text FROM \"Buildings\" WHERE \"Id\" = '{id}'");

    // Дом без блока, как дубль 58da2d98 на проде: на сайте, без сделок, опубликован не сотрудником.
    private async Task<Guid> PlainHouseAsync(string name)
    {
        var id = Guid.NewGuid();
        await Exec("INSERT INTO \"Buildings\" (\"Id\", \"OrganizationId\", \"NameRu\", \"NameTg\", \"Address\", \"FloorsCount\", \"CreatedAt\", \"UpdatedAt\") " +
                   $"VALUES ('{id}', '{Organization.DefaultId}', '{name}', '{name}', 'Душанбе', 20, now(), now())");
        return id;
    }

    [Fact]
    public async Task RenamedHouse_RerunCreatesNothing_HidingSkipsActiveDealsAndOwnerPublished()
    {
        factory.CreateClient();
        // Дом сидера разработки со сделкой покупателя (этап «Договор» — действующая).
        var deal = await TestScenarios.CreateDealAsync(factory);
        var dealHouse = await factory.WithDbAsync(db => db.Deals.IgnoreQueryFilters().Where(d => d.Id == deal.DealId)
            .Select(d => d.Apartment.Floor.BuildingId).SingleAsync());
        var sql = await File.ReadAllTextAsync(SeedSqlDb.FindSeedSql());

        await Exec(sql);
        var afterFirst = await Count();
        Assert.Equal("0", await Q($"SELECT count(*) FROM \"Buildings\" WHERE \"Id\" = '{DemoHouseId}'"));

        // Владелец переименовывает все дома без блока (и блок A) — повторный прогон не создаёт ни одного дома.
        await Exec($"UPDATE \"Buildings\" SET \"NameRu\" = 'Rich Towers', \"NameTg\" = 'Rich Towers' WHERE \"OrganizationId\" = '{Organization.DefaultId}' AND \"BlockCode\" IS NULL");
        await Exec($"UPDATE \"Buildings\" SET \"NameRu\" = 'Корпус A' WHERE \"OrganizationId\" = '{Organization.DefaultId}' AND \"BlockCode\" = 'A'");
        await Exec(sql);
        await Exec(sql);
        Assert.Equal(afterFirst, await Count());
        Assert.Equal("0", await Q($"SELECT count(*) FROM \"Buildings\" WHERE \"NameRu\" = 'Rich Tower' AND \"OrganizationId\" = '{Organization.DefaultId}'"));
        Assert.Equal("3", await Q($"SELECT count(*) FROM \"Buildings\" WHERE \"OrganizationId\" = '{Organization.DefaultId}' AND \"BlockCode\" IS NOT NULL"));
        Assert.Equal("Корпус A", await Q($"SELECT \"NameRu\" FROM \"Buildings\" WHERE \"OrganizationId\" = '{Organization.DefaultId}' AND \"BlockCode\" = 'A'"));

        // Дом с действующей сделкой остаётся на сайте; дом без сделок, опубликованный не сотрудником, скрывается (с журналом).
        Assert.Equal("true", await Published(dealHouse));
        var plain = await PlainHouseAsync("Rich Tower");
        await Exec(sql);
        Assert.Equal("false", await Published(plain));
        Assert.Equal("1", await Q($"SELECT count(*) FROM \"AuditLog\" WHERE \"EntityId\" = '{plain}' AND \"Action\" = '{RichTowerBlocksSql.UnpublishedAction}' AND \"After\"->>'source' = 'scripts/seed.sql'"));
        Assert.Equal("true", await Published(dealHouse));

        // Владелец снова публикует дом в CRM — следующие прогоны его не скрывают.
        var admin = await factory.CreateAdminClientAsync();
        (await admin.PutAsJsonAsync($"/api/v1/buildings/{plain}/published", new SetPublishedRequest(true))).EnsureSuccessStatusCode();
        await Exec(sql);
        await Exec(sql);
        Assert.Equal("true", await Published(plain));
        Assert.Equal("1", await Q($"SELECT count(*) FROM \"AuditLog\" WHERE \"EntityId\" = '{plain}' AND \"Action\" = '{RichTowerBlocksSql.UnpublishedAction}'"));
        Assert.Equal(afterFirst, (int.Parse(await Count(), System.Globalization.CultureInfo.InvariantCulture) - 1).ToString(System.Globalization.CultureInfo.InvariantCulture));
    }

    // backend/scripts/check-seed-duplicate.sql (только чтение, для решения владельца по дублю 58da2d98…) — запрос
    // проверен на текущей схеме: все таблицы и столбцы есть; на базе тестов дубля нет — пустой ответ.
    [Fact]
    public async Task DuplicateCheckSql_RunsOnCurrentSchema()
    {
        factory.CreateClient();
        var path = Path.Combine(Path.GetDirectoryName(SeedSqlDb.FindSeedSql())!, "check-seed-duplicate.sql");
        await using var connection = new Npgsql.NpgsqlConnection(factory.ConnectionString);
        await connection.OpenAsync();
        await using var command = new Npgsql.NpgsqlCommand(await File.ReadAllTextAsync(path), connection);
        await using var reader = await command.ExecuteReaderAsync();
        Assert.Equal(13, reader.FieldCount);
        Assert.False(await reader.ReadAsync());
    }

    [Fact]
    public async Task WithoutPublishedBlocks_NothingIsHidden()
    {
        factory.CreateClient(); // база создаётся и мигрирует при запуске сервера
        var sql = await File.ReadAllTextAsync(SeedSqlDb.FindSeedSql());
        await Exec(sql);
        await Exec($"UPDATE \"Buildings\" SET \"IsPublished\" = false WHERE \"OrganizationId\" = '{Organization.DefaultId}' AND \"BlockCode\" = 'B'");
        var plain = await PlainHouseAsync("Дом без блока");
        await Exec(sql);
        Assert.Equal("true", await Published(plain));
        await Exec($"UPDATE \"Buildings\" SET \"IsPublished\" = true WHERE \"OrganizationId\" = '{Organization.DefaultId}' AND \"BlockCode\" = 'B'");
        await Exec($"DELETE FROM \"Buildings\" WHERE \"Id\" = '{plain}'");
    }
}
