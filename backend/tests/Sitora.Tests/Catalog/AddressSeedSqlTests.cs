using System.Net.Http.Json;
using System.Text.Json;
using Sitora.Domain.Entities;
using Sitora.Tests.Infrastructure;

namespace Sitora.Tests.Catalog;

// Адрес ЖК (решение владельца 29.11): последний блок seed.sql на базе «как на проде» — у организации адреса нет, у дома
// без блока адрес набран вручную, у блоков A/B/C «пр. Борбад, 15» — ставит «г. Душанбе, ул. Немата Карабаева, 22»
// организации и всем её домам, пишет AuditLog AddressUpdated на каждое изменение; второй прогон — 0 изменений.
// Контакты, имя, квартиры, цены, сделки и платежи не меняются. Своя фикстура: тест меняет адреса в базе.
[System.Diagnostics.CodeAnalysis.SuppressMessage("Security", "CA2100", Justification = "Тест: SQL — константы и блок файла backend/scripts/seed.sql.")]
public class AddressSeedSqlTests(SitoraApiFactory factory) : IClassFixture<SitoraApiFactory>
{
    private const string Address = "г. Душанбе, ул. Немата Карабаева, 22";
    private const string Marker = "-- Адрес ЖК (решение владельца 29.11)";
    private static readonly string Org = Organization.DefaultId.ToString();

    private static async Task<string> AddressBlockAsync()
    {
        var sql = await File.ReadAllTextAsync(SeedSqlDb.FindSeedSql());
        var at = sql.IndexOf(Marker, StringComparison.Ordinal);
        Assert.True(at >= 0, "в seed.sql нет блока «Адрес ЖК»");
        return sql[at..];
    }

    private Task<string> Q(string sql) => SeedSqlDb.ScalarAsync(factory.ConnectionString, sql);

    // Всё, что блок трогать не должен: контакты и имя организации, квартиры и цены, сделки, платежи.
    private async Task<string> UntouchedAsync() => string.Join("\n",
        await Q($"SELECT row_to_json(o)::text FROM (SELECT \"Name\", \"Slug\", \"Phone\", \"Telegram\", \"Email\", \"Latitude\", \"Longitude\" FROM \"Organizations\" WHERE \"Id\" = '{Org}') o"),
        await Q($"SELECT md5(coalesce(json_agg(a ORDER BY a.\"Id\")::text, '')) FROM (SELECT a.\"Id\", a.\"Number\", a.\"Area\", a.\"Price\", a.\"Currency\", a.\"Status\" FROM \"Apartments\" a JOIN \"Floors\" f ON f.\"Id\" = a.\"FloorId\" JOIN \"Buildings\" b ON b.\"Id\" = f.\"BuildingId\" WHERE b.\"OrganizationId\" = '{Org}') a"),
        await Q($"SELECT coalesce(json_agg(d ORDER BY d.\"Id\")::text, '') FROM (SELECT \"Id\", \"Price\", \"Discount\", \"Currency\", \"Stage\", \"ApartmentId\", \"CustomerId\" FROM \"Deals\") d"),
        await Q("SELECT coalesce(json_agg(p ORDER BY p.\"Id\")::text, '') FROM (SELECT \"Id\", \"Amount\", \"Currency\", \"PaidAt\", \"ReversalOfId\" FROM \"Payments\") p"),
        await Q("SELECT coalesce(json_agg(b ORDER BY b.\"Id\")::text, '') FROM (SELECT \"Id\", \"NameRu\", \"IsPublished\", \"FloorsCount\", \"BlockCode\" FROM \"Buildings\") b"));

    private Task<string> AuditCountAsync() => Q("SELECT count(*) FROM \"AuditLog\" WHERE \"Action\" = 'AddressUpdated' AND \"After\"->>'source' = 'scripts/seed.sql'");

    [Fact]
    public async Task AddressBlock_OnProdLikeDb_SetsOwnerAddressEverywhere_Audited_Idempotent_NothingElseChanged()
    {
        // Сделка с платежом — её блок не трогает.
        var deal = await TestScenarios.CreateDealAsync(factory);
        await TestScenarios.CreatePlanAsync(factory, deal.DealId);
        (await TestScenarios.PayAsync(await factory.CreateAccountantClientAsync(), deal.DealId, 1000m)).EnsureSuccessStatusCode();

        // Как на проде 29.11: у организации адреса нет, дом без блока — вручную, блоки — «пр. Борбад, 15».
        await SeedSqlDb.ExecAsync(factory.ConnectionString, $"""
            UPDATE "Organizations" SET "Address" = NULL WHERE "Id" = '{Org}';
            UPDATE "Buildings" SET "Address" = 'г. Душанбе, пр. Неъмат Карабоев 22' WHERE "OrganizationId" = '{Org}' AND "BlockCode" IS NULL;
            UPDATE "Buildings" SET "Address" = 'г. Душанбе, пр. Борбад, 15' WHERE "OrganizationId" = '{Org}' AND "BlockCode" IS NOT NULL;
            """);
        var buildings = int.Parse(await Q($"SELECT count(*) FROM \"Buildings\" WHERE \"OrganizationId\" = '{Org}'"), System.Globalization.CultureInfo.InvariantCulture);
        Assert.True(buildings >= 4, "сидер разработки: прежний дом и блоки A/B/C");
        var before = await UntouchedAsync();
        var audit0 = int.Parse(await AuditCountAsync(), System.Globalization.CultureInfo.InvariantCulture);

        var block = await AddressBlockAsync();
        await SeedSqlDb.ExecAsync(factory.ConnectionString, block);

        Assert.Equal(Address, await Q($"SELECT \"Address\" FROM \"Organizations\" WHERE \"Id\" = '{Org}'"));
        Assert.Equal("0", await Q($"SELECT count(*) FROM \"Buildings\" WHERE \"OrganizationId\" = '{Org}' AND \"Address\" IS DISTINCT FROM '{Address}'"));
        Assert.Equal((audit0 + 1 + buildings).ToString(System.Globalization.CultureInfo.InvariantCulture), await AuditCountAsync());
        Assert.Equal("1", await Q($"SELECT count(*) FROM \"AuditLog\" WHERE \"Action\" = 'AddressUpdated' AND \"Entity\" = 'Organization' AND \"EntityId\" = '{Org}' AND \"Before\"->>'Address' IS NULL AND \"After\"->>'Address' = '{Address}'"));
        Assert.Equal("3", await Q("SELECT count(*) FROM \"AuditLog\" WHERE \"Action\" = 'AddressUpdated' AND \"Entity\" = 'Building' AND \"Before\"->>'Address' = 'г. Душанбе, пр. Борбад, 15'"));

        // Второй прогон — 0 изменений.
        await SeedSqlDb.ExecAsync(factory.ConnectionString, block);
        Assert.Equal((audit0 + 1 + buildings).ToString(System.Globalization.CultureInfo.InvariantCulture), await AuditCountAsync());
        Assert.Equal(before, await UntouchedAsync());

        // Сайт получает адрес из API.
        var brand = await factory.CreateClient().GetFromJsonAsync<JsonElement>("/api/v1/public/brand?slug=nekruz&v=karabaeva");
        Assert.Equal(Address, brand.GetProperty("address").GetString());
    }
}
