using Sitora.Domain.Entities;
using Sitora.Domain.Enums;
using Sitora.Infrastructure.Data.Seed;

namespace Sitora.Tests.Catalog;

// seed.sql на проде, где блоки A/B/C созданы прежней версией (полоса 7 м): свободные квартиры получают площадь, комнаты, цену
// по своей цене м² и террасу из сида, код шаблона снимается, AuditLog «Updated»; занятые не трогаются; повтор — без изменений.
[System.Diagnostics.CodeAnalysis.SuppressMessage("Security", "CA2100", Justification = "Тест: SQL — константы и файл backend/scripts/seed.sql из репозитория.")]
public class RichTowerLayoutsSqlTests(ProdLikeFactory factory) : IClassFixture<ProdLikeFactory>
{
    [Fact]
    public void SeedSql_GeneratedLayoutsSection_IsUpToDate()
    {
        var path = SeedSqlDb.FindSeedSql();
        var text = File.ReadAllText(path).Replace("\r\n", "\n", StringComparison.Ordinal);
        var generated = RichTowerLayoutsSql.Generate();
        var a = text.IndexOf(RichTowerLayoutsSql.Begin, StringComparison.Ordinal);
        var b = text.IndexOf(RichTowerLayoutsSql.End, StringComparison.Ordinal);
        if (Environment.GetEnvironmentVariable("UPDATE_SEED_SQL") == "1")
        {
            if (a >= 0 && b > a)
                text = text[..a] + generated + text[(b + RichTowerLayoutsSql.End.Length + 1)..];
            else
            {
                // Сразу после блока создания блоков: сначала блоки, потом их планировки.
                var end = text.IndexOf(RichTowerBlocksSql.End, StringComparison.Ordinal) + RichTowerBlocksSql.End.Length + 1;
                text = text[..end] + "\n" + generated + text[end..];
            }
            File.WriteAllText(path, text.Replace("\n", "\r\n", StringComparison.Ordinal));
            return;
        }
        Assert.True(a >= 0 && b > a, "в seed.sql нет блока планировок: UPDATE_SEED_SQL=1 dotnet test --filter RichTowerLayoutsSql");
        Assert.Equal(generated, text[a..(b + RichTowerLayoutsSql.End.Length + 1)]);
        Assert.True(a > text.IndexOf(RichTowerBlocksSql.End, StringComparison.Ordinal), "планировки — после создания блоков");
    }

    [Fact]
    public async Task OldBlocks_FreeApartmentsGetTheNewTypology_OccupiedUntouched_Audited_Idempotent()
    {
        // База создаётся при первом запуске приложения (миграции и сидер).
        factory.CreateClient().Dispose();
        var cs = factory.ConnectionString;
        var sql = await File.ReadAllTextAsync(SeedSqlDb.FindSeedSql());
        await SeedSqlDb.ExecAsync(cs, sql);
        var expected = RichTowerLayoutsSql.Rows().Single(r => r.Block == "A" && r.Floor == 5 && r.Slot == 0);

        // Как после прежней версии: у свободной квартиры и у проданной — старые площадь, комнаты и код шаблона.
        const string apt = "SELECT a.\"Id\" FROM \"Apartments\" a JOIN \"Floors\" f ON f.\"Id\" = a.\"FloorId\" JOIN \"Buildings\" b ON b.\"Id\" = f.\"BuildingId\" " +
                           "WHERE b.\"BlockCode\" = 'A' AND f.\"Number\" = 5 AND a.\"PlanSlot\" = ";
        var free = await SeedSqlDb.ScalarAsync(cs, apt + "0");
        var sold = await SeedSqlDb.ScalarAsync(cs, apt + "1");
        await SeedSqlDb.ExecAsync(cs, $"UPDATE \"Apartments\" SET \"Area\" = 52.0, \"Rooms\" = 0, \"Price\" = 1, \"LayoutCode\" = 'corner-l' WHERE \"Id\" IN ('{free}', '{sold}')");
        await SeedSqlDb.ExecAsync(cs, $"UPDATE \"Apartments\" SET \"Status\" = 'Sold' WHERE \"Id\" = '{sold}'");
        var auditBefore = int.Parse(await SeedSqlDb.ScalarAsync(cs, "SELECT count(*) FROM \"AuditLog\" WHERE \"Entity\" = 'Apartment' AND \"Action\" = 'Updated'"));

        var block = Section(sql);
        await SeedSqlDb.ExecAsync(cs, block);

        var area = expected.Area.ToString(System.Globalization.CultureInfo.InvariantCulture);
        Assert.Equal("true", await SeedSqlDb.ScalarAsync(cs, $"SELECT (\"Area\" = {area} AND \"Rooms\" = {expected.Rooms} AND \"LayoutCode\" IS NULL " +
            $"AND \"Price\" = round(\"Area\" * \"PricePerM2\" / 100) * 100)::text FROM \"Apartments\" WHERE \"Id\" = '{free}'"));
        Assert.Equal("true", await SeedSqlDb.ScalarAsync(cs, $"SELECT (\"Area\" = 52 AND \"Rooms\" = 0 AND \"LayoutCode\" = 'corner-l' AND \"Price\" = 1)::text FROM \"Apartments\" WHERE \"Id\" = '{sold}'"));
        Assert.Equal(auditBefore + 1, int.Parse(await SeedSqlDb.ScalarAsync(cs, "SELECT count(*) FROM \"AuditLog\" WHERE \"Entity\" = 'Apartment' AND \"Action\" = 'Updated'")));
        Assert.Equal("true", await SeedSqlDb.ScalarAsync(cs, $"SELECT ((\"Before\"->>'Area')::numeric = 52)::text FROM \"AuditLog\" WHERE \"EntityId\" = '{free}' AND \"Action\" = 'Updated'"));

        // Повторный запуск — без изменений.
        await SeedSqlDb.ExecAsync(cs, block);
        // весь seed.sql: блок формы (решение владельца 24.12) не применяется, пока у проданной квартиры площадь не из сида
        var ex = await Assert.ThrowsAnyAsync<Exception>(() => SeedSqlDb.ExecAsync(cs, sql));
        Assert.Contains("Форма блоков не применена", ex.Message, StringComparison.Ordinal);
        Assert.Equal(auditBefore + 1, int.Parse(await SeedSqlDb.ScalarAsync(cs, "SELECT count(*) FROM \"AuditLog\" WHERE \"Entity\" = 'Apartment' AND \"Action\" = 'Updated'")));
        Assert.Equal(Organization.DefaultId.ToString(), await SeedSqlDb.ScalarAsync(cs, $"SELECT \"OrganizationId\"::text FROM \"AuditLog\" WHERE \"EntityId\" = '{free}' AND \"Action\" = 'Updated'"));
        Assert.Equal(nameof(ApartmentKind.Residential), await SeedSqlDb.ScalarAsync(cs, $"SELECT \"Kind\" FROM \"Apartments\" WHERE \"Id\" = '{free}'"));
    }

    private static string Section(string sql)
    {
        var text = sql.Replace("\r\n", "\n", StringComparison.Ordinal);
        var a = text.IndexOf(RichTowerLayoutsSql.Begin, StringComparison.Ordinal);
        var b = text.IndexOf(RichTowerLayoutsSql.End, StringComparison.Ordinal);
        return text[a..(b + RichTowerLayoutsSql.End.Length)];
    }
}
