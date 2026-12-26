using Sitora.Domain.Entities;
using Sitora.Infrastructure.Data.Seed;
using Sitora.Tests.Infrastructure;

namespace Sitora.Tests.Catalog;

// Форма «Мавҷ» (решение владельца 25.12): блок seed.sql переводит созданные прежней версией блоки A/B/C на два крыла с
// подъездом у каждого; номера, площади, цены и статусы квартир не меняются, «Проверено» параметров дома снимается; площадь не та (> 3 %) — исключение, ничего не меняется; аудит;
// повторный запуск — без изменений.
public class RichTowerFormSqlTests(ProdLikeFactory factory) : IClassFixture<ProdLikeFactory>
{
    [Fact]
    public void SeedSql_GeneratedFormSection_IsUpToDate()
    {
        var path = SeedSqlDb.FindSeedSql();
        var text = File.ReadAllText(path).Replace("\r\n", "\n", StringComparison.Ordinal);
        var generated = RichTowerFormSql.Generate();
        var a = text.IndexOf(RichTowerFormSql.Begin, StringComparison.Ordinal);
        var b = text.IndexOf(RichTowerFormSql.End, StringComparison.Ordinal);
        if (Environment.GetEnvironmentVariable("UPDATE_SEED_SQL") == "1")
        {
            if (a >= 0 && b > a)
                text = text[..a] + generated + text[(b + RichTowerFormSql.End.Length + 1)..];
            else
            {
                // сразу после блока планировок
                var after = text.IndexOf(RichTowerLayoutsSql.End, StringComparison.Ordinal) + RichTowerLayoutsSql.End.Length + 1;
                text = text[..after] + "\n" + generated + text[after..];
            }
            File.WriteAllText(path, text.Replace("\n", "\r\n", StringComparison.Ordinal));
            return;
        }
        Assert.True(a >= 0 && b > a, "в seed.sql нет блока формы: UPDATE_SEED_SQL=1 dotnet test --filter RichTowerFormSql");
        Assert.Equal(generated, text[a..(b + RichTowerFormSql.End.Length + 1)]);
    }

    [Fact]
    public async Task OldShapes_BecomeTwoWings_ApartmentsUntouched_Audited_Idempotent_WrongAreaFails()
    {
        factory.CreateClient().Dispose();
        var cs = factory.ConnectionString;
        var sql = await File.ReadAllTextAsync(SeedSqlDb.FindSeedSql());
        await SeedSqlDb.ExecAsync(cs, sql);
        const string oldA = "[[0,0],[61,0],[61,16],[0,16]]";
        await SeedSqlDb.ExecAsync(cs, "UPDATE \"Apartments\" SET \"Entrance\" = NULL");
        await SeedSqlDb.ExecAsync(cs, $"UPDATE \"Buildings\" SET \"Footprint\" = '{oldA}'::jsonb, \"Wings\" = NULL, \"ElevatorsCount\" = 3, \"EntrancesCount\" = 1, \"LiftsPerEntrance\" = 2, \"TourDataVerifiedAt\" = now() WHERE \"OrganizationId\" = '{Organization.DefaultId}' AND \"BlockCode\" = 'A'");
        const string sum = "SELECT md5(string_agg(concat_ws('|', a.\"Id\", a.\"Number\", a.\"PlanSlot\", a.\"Rooms\", a.\"Area\", a.\"Price\", a.\"Status\", a.\"LayoutCode\"), ',' ORDER BY a.\"Id\")) FROM \"Apartments\" a JOIN \"Buildings\" b ON b.\"Id\" = a.\"BuildingId\" WHERE b.\"BlockCode\" IS NOT NULL";
        var areasBefore = await SeedSqlDb.ScalarAsync(cs, sum);
        const string audits = "SELECT count(*) FROM \"AuditLog\" WHERE \"Entity\" = 'Building' AND \"Action\" = 'Updated'";
        var auditBefore = int.Parse(await SeedSqlDb.ScalarAsync(cs, audits));
        var block = Section(sql);

        // Площадь квартиры не та — исключение, контур не меняется.
        const string apt = "SELECT a.\"Id\" FROM \"Apartments\" a JOIN \"Floors\" f ON f.\"Id\" = a.\"FloorId\" JOIN \"Buildings\" b ON b.\"Id\" = f.\"BuildingId\" " +
                           "WHERE b.\"BlockCode\" = 'B' AND f.\"Number\" = 7 AND a.\"PlanSlot\" = 2";
        var id = await SeedSqlDb.ScalarAsync(cs, apt);
        var area = await SeedSqlDb.ScalarAsync(cs, $"SELECT \"Area\"::text FROM \"Apartments\" WHERE \"Id\" = '{id}'");
        await SeedSqlDb.ExecAsync(cs, $"UPDATE \"Apartments\" SET \"Area\" = \"Area\" * 1.1 WHERE \"Id\" = '{id}'");
        var ex = await Assert.ThrowsAnyAsync<Exception>(() => SeedSqlDb.ExecAsync(cs, block));
        Assert.Contains("Форма блоков не применена", ex.Message, StringComparison.Ordinal);
        Assert.Equal("true", await SeedSqlDb.ScalarAsync(cs, $"SELECT (\"Footprint\" = '{oldA}'::jsonb)::text FROM \"Buildings\" WHERE \"BlockCode\" = 'A' AND \"OrganizationId\" = '{Organization.DefaultId}'"));
        await SeedSqlDb.ExecAsync(cs, $"UPDATE \"Apartments\" SET \"Area\" = {area} WHERE \"Id\" = '{id}'");

        // Площади верны — блок A получает два крыла сида, аудит «было / стало», квартиры прежние.
        await SeedSqlDb.ExecAsync(cs, block);
        var spec = RichTowerBlocksSeeder.Blocks.Single(s => s.Code == "A");
        Assert.Equal("8/2/4/проверьте", await SeedSqlDb.ScalarAsync(cs, $"SELECT concat_ws('/', \"ElevatorsCount\", \"EntrancesCount\", \"LiftsPerEntrance\", CASE WHEN \"TourDataVerifiedAt\" IS NULL THEN 'проверьте' END) FROM \"Buildings\" WHERE \"BlockCode\" = 'A' AND \"OrganizationId\" = '{Organization.DefaultId}'"));
        Assert.Equal("0", await SeedSqlDb.ScalarAsync(cs, "SELECT count(*)::text FROM \"Apartments\" a JOIN \"Floors\" f ON f.\"Id\" = a.\"FloorId\" JOIN \"Buildings\" b ON b.\"Id\" = f.\"BuildingId\" WHERE b.\"BlockCode\" IS NOT NULL AND f.\"Number\" > 0 AND a.\"Entrance\" IS NULL"));
        Assert.Equal("12", await SeedSqlDb.ScalarAsync(cs, $"SELECT jsonb_array_length(\"Footprint\")::text FROM \"Buildings\" WHERE \"BlockCode\" = 'A' AND \"OrganizationId\" = '{Organization.DefaultId}'"));
        Assert.Equal(spec.Footprint[1][0].ToString(System.Globalization.CultureInfo.InvariantCulture),
            await SeedSqlDb.ScalarAsync(cs, $"SELECT (\"Footprint\"->1->>0) FROM \"Buildings\" WHERE \"BlockCode\" = 'A' AND \"OrganizationId\" = '{Organization.DefaultId}'"));
        Assert.Equal(auditBefore + 1, int.Parse(await SeedSqlDb.ScalarAsync(cs, audits)));
        Assert.Equal("4", await SeedSqlDb.ScalarAsync(cs, "SELECT jsonb_array_length(\"Before\"->'Footprint')::text FROM \"AuditLog\" WHERE \"Entity\" = 'Building' AND \"Action\" = 'Updated' ORDER BY \"At\" DESC LIMIT 1"));
        Assert.Equal(areasBefore, await SeedSqlDb.ScalarAsync(cs, sum));

        // Повторный запуск — без изменений.
        await SeedSqlDb.ExecAsync(cs, block);
        await SeedSqlDb.ExecAsync(cs, sql);
        Assert.Equal(auditBefore + 1, int.Parse(await SeedSqlDb.ScalarAsync(cs, audits)));
    }

    private static string Section(string sql)
    {
        var text = sql.Replace("\r\n", "\n", StringComparison.Ordinal);
        var a = text.IndexOf(RichTowerFormSql.Begin, StringComparison.Ordinal);
        var b = text.IndexOf(RichTowerFormSql.End, StringComparison.Ordinal);
        return text[a..(b + RichTowerFormSql.End.Length)];
    }
}
