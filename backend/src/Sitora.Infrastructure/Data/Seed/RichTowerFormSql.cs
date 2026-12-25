using System.Globalization;
using System.Text;
using System.Text.Json;
using Sitora.Domain.Entities;
using Sitora.Domain.Enums;

namespace Sitora.Infrastructure.Data.Seed;

// Блок backend/scripts/seed.sql «Rich Tower — простая форма блоков» (решение владельца 24.12, PROMPT_FORMA_CHATGPT v2):
// у созданных прежней версией блоков A/B/C организации по умолчанию контур, уступ и место на участке становятся как в
// RichTowerBlocksSeeder — прямоугольники коридорной секции. Квартиры, сделки, брони и платежи не трогаются; сначала проверка:
// площадь каждой квартиры и пентхауса блоков в пределах 3 % от сида (по ней раскладывается секция), иначе — исключение и
// ничего не меняется. На каждый изменённый блок — AuditLog «Updated» (было / стало). Повторный запуск ничего не меняет.
// Текст сверяет RichTowerFormSqlTests (UPDATE_SEED_SQL=1 dotnet test --filter RichTowerFormSql).
public static class RichTowerFormSql
{
    public const string Begin = "-- BEGIN generated: Rich Tower form (RichTowerFormSql.cs; UPDATE_SEED_SQL=1 dotnet test --filter RichTowerFormSql)";
    public const string End = "-- END generated: Rich Tower form";

    private static readonly JsonSerializerOptions Json = new(JsonSerializerDefaults.Web);
    private static readonly CultureInfo Inv = CultureInfo.InvariantCulture;
    private static string J(object o) => "'" + JsonSerializer.Serialize(o, Json).Replace("'", "''", StringComparison.Ordinal) + "'::jsonb";

    public static string Generate()
    {
        var sb = new StringBuilder();
        void L(string line) => sb.Append(line).Append('\n');
        L(Begin);
        L("-- Rich Tower — простая форма блоков (решение владельца 24.12): контур, уступ пентхаусов и место блоков A/B/C — прямоугольники");
        L("-- коридорной секции 16 м. Сначала проверка площадей квартир (±3 % от сида), иначе ничего не меняется. Квартиры, сделки,");
        L("-- брони и платежи не трогаются. AuditLog «Updated» на изменённый блок. Повторный запуск ничего не меняет.");
        L("DO $$");
        L("DECLARE");
        L("  org constant uuid := '" + Organization.DefaultId + "';");
        L("  ts  constant timestamptz := now();");
        L("  r   record;");
        L("  bad text;");
        L("  changed integer := 0;");
        L("BEGIN");
        L("  SELECT string_agg(format('%s, этаж %s, позиция %s: %s м² вместо %s', v.block, v.floor, v.slot, a.\"Area\", v.area), '; ') INTO bad");
        L("  FROM (VALUES");
        var rows = RichTowerLayoutsSql.Rows().Select(x => string.Create(Inv, $"    ('{x.Block}', {x.Floor}, {x.Slot}, '{x.Kind}', {x.Area})")).ToList();
        for (var i = 0; i < rows.Count; i++)
            L(rows[i] + (i < rows.Count - 1 ? "," : ""));
        L("  ) AS v(block, floor, slot, kind, area)");
        L("  JOIN \"Buildings\" b ON b.\"OrganizationId\" = org AND b.\"BlockCode\" = v.block");
        L("  JOIN \"Floors\" f ON f.\"BuildingId\" = b.\"Id\" AND f.\"Number\" = v.floor");
        L("  JOIN \"Apartments\" a ON a.\"FloorId\" = f.\"Id\" AND a.\"PlanSlot\" = v.slot AND a.\"Kind\" = v.kind");
        L("  WHERE abs(a.\"Area\" - v.area) > v.area * 0.03;");
        L("  IF bad IS NOT NULL THEN");
        L("    RAISE EXCEPTION 'Форма блоков не применена: площадь квартир отличается от сида больше чем на 3 %%: %', bad;");
        L("  END IF;");
        L("  FOR r IN");
        L("    SELECT b.\"Id\", b.\"Footprint\" AS old_fp, b.\"Setbacks\" AS old_sb, b.\"SitePosition\" AS old_pos, v.fp, v.sb, v.pos");
        L("    FROM (VALUES");
        var specs = RichTowerBlocksSeeder.Blocks.Select(s =>
        {
            // блок сида всегда с контуром, уступом и местом на участке: без них форму не применить — это ошибка сида
            var x = RichTowerBlocksSeeder.NewBlock(s, Organization.DefaultId, null);
            var footprint = x.Footprint ?? throw new InvalidOperationException($"Блок {s.Code} сида без контура");
            var setbacks = x.Setbacks ?? throw new InvalidOperationException($"Блок {s.Code} сида без уступа");
            var position = x.SitePosition ?? throw new InvalidOperationException($"Блок {s.Code} сида без места на участке");
            return "      ('" + s.Code + "', " + J(footprint) + ", " + J(setbacks) + ", " + J(position) + ")";
        }).ToList();
        for (var i = 0; i < specs.Count; i++)
            L(specs[i] + (i < specs.Count - 1 ? "," : ""));
        L("    ) AS v(block, fp, sb, pos)");
        L("    JOIN \"Buildings\" b ON b.\"OrganizationId\" = org AND b.\"BlockCode\" = v.block");
        L("    WHERE b.\"Footprint\" IS DISTINCT FROM v.fp OR b.\"Setbacks\" IS DISTINCT FROM v.sb OR b.\"SitePosition\" IS DISTINCT FROM v.pos");
        L("  LOOP");
        L("    UPDATE \"Buildings\" SET \"Footprint\" = r.fp, \"Setbacks\" = r.sb, \"SitePosition\" = r.pos, \"UpdatedAt\" = ts WHERE \"Id\" = r.\"Id\";");
        L("    INSERT INTO \"AuditLog\" (\"Id\", \"UserId\", \"OrganizationId\", \"ImpersonatedById\", \"Entity\", \"EntityId\", \"Action\", \"Before\", \"After\",");
        L("                            \"At\", \"Ip\", \"CreatedAt\", \"UpdatedAt\")");
        L("    VALUES (gen_random_uuid(), NULL, org, NULL, 'Building', r.\"Id\", 'Updated',");
        L("            jsonb_build_object('Footprint', r.old_fp, 'Setbacks', r.old_sb, 'SitePosition', r.old_pos),");
        L("            jsonb_build_object('Footprint', r.fp, 'Setbacks', r.sb, 'SitePosition', r.pos,");
        L("              'source', 'scripts/seed.sql', 'reason', 'простая форма блоков, решение владельца 24.12'), ts, NULL, ts, ts);");
        L("    changed := changed + 1;");
        L("  END LOOP;");
        L("  RAISE NOTICE 'Rich Tower: форма блоков — обновлено блоков: %', changed;");
        // генплан с территорией (PROMPT_GENPLAN_PODYEZD, PR А): план участка прежней версии — на новый; изменённый — нет
        L("  UPDATE \"Organizations\" SET \"SitePlan\" = " + J(RichTowerBlocksSeeder.SitePlan()) + ", \"UpdatedAt\" = ts");
        L("  WHERE \"Id\" = org AND \"SitePlan\" = " + J(RichTowerBlocksSeeder.OldSitePlan()) + ";");
        L("  IF FOUND THEN");
        L("    INSERT INTO \"AuditLog\" (\"Id\", \"UserId\", \"OrganizationId\", \"ImpersonatedById\", \"Entity\", \"EntityId\", \"Action\", \"Before\", \"After\",");
        L("                            \"At\", \"Ip\", \"CreatedAt\", \"UpdatedAt\")");
        L("    VALUES (gen_random_uuid(), NULL, org, NULL, 'Organization', org, 'SitePlanUpdated', " + J(RichTowerBlocksSeeder.OldSitePlan()) + ",");
        L("            jsonb_build_object('source', 'scripts/seed.sql', 'reason', 'генплан с территорией'), ts, NULL, ts, ts);");
        L("    RAISE NOTICE 'Rich Tower: генплан участка обновлён';");
        L("  END IF;");
        L("END $$;");
        L(End);
        return sb.ToString();
    }
}
