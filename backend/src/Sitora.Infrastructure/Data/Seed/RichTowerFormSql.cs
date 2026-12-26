using System.Globalization;
using System.Text;
using System.Text.Json;
using Sitora.Domain.Entities;
using Sitora.Domain.Enums;

namespace Sitora.Infrastructure.Data.Seed;

// Блок backend/scripts/seed.sql «Rich Tower — форма «Мавҷ»» (решение владельца 25.12, PROMPT_RICH_TOWER_MAKSIMUM):
// у созданных прежней версией блоков A/B/C организации по умолчанию контур, уступ и место на участке становятся как в
// RichTowerBlocksSeeder — два крыла с подъездом у каждого, 4 лифта в подъезде, у помещений — номер подъезда. Квартиры, сделки, брони и платежи не трогаются; сначала проверка:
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
        L("-- Rich Tower — форма «Мавҷ» (решение владельца 25.12): контур, уступ пентхаусов, место и крылья блоков A/B/C, два подъезда");
        L("-- по 4 лифта, подъезд у каждого помещения. Сначала проверка площадей квартир (±3 % от сида), иначе ничего не меняется. Квартиры, сделки,");
        L("-- брони и платежи не трогаются. AuditLog «Updated» на изменённый блок. Повторный запуск ничего не меняет.");
        L("DO $$");
        L("DECLARE");
        L("  org constant uuid := '" + Organization.DefaultId + "';");
        L("  ts  constant timestamptz := now();");
        L("  r   record;");
        L("  bad text;");
        L("  changed integer := 0;");
        L("  doors   integer := 0;");
        L("  old_plan jsonb;");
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
        L("    SELECT b.\"Id\", b.\"Footprint\" AS old_fp, b.\"Setbacks\" AS old_sb, b.\"SitePosition\" AS old_pos, b.\"Wings\" AS old_wings,");
        L("           b.\"ElevatorsCount\" AS old_lifts, b.\"EntrancesCount\" AS old_entrances, b.\"LiftsPerEntrance\" AS old_per, b.\"TourDataVerifiedAt\" AS old_verified,");
        L("           v.fp, v.sb, v.pos, v.wings");
        L("    FROM (VALUES");
        var specs = RichTowerBlocksSeeder.Blocks.Select(s =>
        {
            // блок сида всегда с контуром, уступом и местом на участке: без них форму не применить — это ошибка сида
            var x = RichTowerBlocksSeeder.NewBlock(s, Organization.DefaultId, null);
            var footprint = x.Footprint ?? throw new InvalidOperationException($"Блок {s.Code} сида без контура");
            var setbacks = x.Setbacks ?? throw new InvalidOperationException($"Блок {s.Code} сида без уступа");
            var position = x.SitePosition ?? throw new InvalidOperationException($"Блок {s.Code} сида без места на участке");
            return "      ('" + s.Code + "', " + J(footprint) + ", " + J(setbacks) + ", " + J(position) + ",\n       " + J(x.Wings!) + ")";
        }).ToList();
        for (var i = 0; i < specs.Count; i++)
            L(specs[i] + (i < specs.Count - 1 ? "," : ""));
        L("    ) AS v(block, fp, sb, pos, wings)");
        L("    JOIN \"Buildings\" b ON b.\"OrganizationId\" = org AND b.\"BlockCode\" = v.block");
        L("    WHERE b.\"Footprint\" IS DISTINCT FROM v.fp OR b.\"Setbacks\" IS DISTINCT FROM v.sb OR b.\"SitePosition\" IS DISTINCT FROM v.pos");
        L("       OR b.\"Wings\" IS DISTINCT FROM v.wings");
        L("  LOOP");
        L("    UPDATE \"Buildings\" SET \"Footprint\" = r.fp, \"Setbacks\" = r.sb, \"SitePosition\" = r.pos, \"Wings\" = r.wings,");
        L("      \"ElevatorsCount\" = " + RichTowerBlocksSeeder.Elevators + ", \"EntrancesCount\" = " + RichTowerBlocksSeeder.Entrances + ", \"LiftsPerEntrance\" = " + RichTowerBlocksSeeder.LiftsPerEntrance + ",");
        L("      \"TourDataVerifiedAt\" = NULL, \"UpdatedAt\" = ts WHERE \"Id\" = r.\"Id\";");
        L("    INSERT INTO \"AuditLog\" (\"Id\", \"UserId\", \"OrganizationId\", \"ImpersonatedById\", \"Entity\", \"EntityId\", \"Action\", \"Before\", \"After\",");
        L("                            \"At\", \"Ip\", \"CreatedAt\", \"UpdatedAt\")");
        L("    VALUES (gen_random_uuid(), NULL, org, NULL, 'Building', r.\"Id\", 'Updated',");
        L("            jsonb_build_object('Footprint', r.old_fp, 'Setbacks', r.old_sb, 'SitePosition', r.old_pos, 'Wings', r.old_wings,");
        L("              'ElevatorsCount', r.old_lifts, 'EntrancesCount', r.old_entrances, 'LiftsPerEntrance', r.old_per, 'TourDataVerifiedAt', r.old_verified),");
        L("            jsonb_build_object('Footprint', r.fp, 'Setbacks', r.sb, 'SitePosition', r.pos, 'Wings', r.wings,");
        L("              'ElevatorsCount', " + RichTowerBlocksSeeder.Elevators + ", 'EntrancesCount', " + RichTowerBlocksSeeder.Entrances + ", 'LiftsPerEntrance', " + RichTowerBlocksSeeder.LiftsPerEntrance + ", 'TourDataVerifiedAt', NULL,");
        L("              'source', 'scripts/seed.sql', 'reason', 'форма «Мавҷ», два подъезда, решение владельца 25.12'), ts, NULL, ts, ts);");
        L("    changed := changed + 1;");
        L("  END LOOP;");
        L("  RAISE NOTICE 'Rich Tower: форма блоков — обновлено блоков: %', changed;");
        // подъезд каждого помещения — по раскладке крыльев; сама квартира не меняется
        L("  UPDATE \"Apartments\" a SET \"Entrance\" = v.entrance, \"UpdatedAt\" = ts");
        L("  FROM (VALUES");
        var doors = RichTowerBlocksSeeder.Blocks.SelectMany(s => RichTowerBlocksSeeder.NewBlock(s, Organization.DefaultId, null).Floors
                .Where(f => f.Number > 0).SelectMany(f => f.Apartments.Select(a => (s.Code, f.Number, a.PlanSlot, Entrance: a.Entrance ?? 0))))
            .GroupBy(x => (x.Code, x.PlanSlot, x.Entrance, Zone: x.Number <= RichTowerBlocksSeeder.CommercialFloors ? 0 : x.Number == RichTowerBlocksSeeder.Blocks.First(q => q.Code == x.Code).Floors ? 2 : 1))
            .OrderBy(g => g.Key.Code).ThenBy(g => g.Key.Zone).ThenBy(g => g.Key.PlanSlot)
            .Select(g => string.Create(Inv, $"    ('{g.Key.Code}', {g.Min(x => x.Number)}, {g.Max(x => x.Number)}, {g.Key.PlanSlot}, {g.Key.Entrance})")).ToList();
        for (var i = 0; i < doors.Count; i++)
            L(doors[i] + (i < doors.Count - 1 ? "," : ""));
        L("  ) AS v(block, from_floor, to_floor, slot, entrance)");
        L("  JOIN \"Buildings\" b ON b.\"OrganizationId\" = org AND b.\"BlockCode\" = v.block");
        L("  JOIN \"Floors\" f ON f.\"BuildingId\" = b.\"Id\" AND f.\"Number\" BETWEEN v.from_floor AND v.to_floor");
        L("  WHERE a.\"FloorId\" = f.\"Id\" AND a.\"PlanSlot\" = v.slot AND a.\"Entrance\" IS DISTINCT FROM v.entrance;");
        L("  GET DIAGNOSTICS doors = ROW_COUNT;");
        L("  IF doors > 0 THEN");
        L("    INSERT INTO \"AuditLog\" (\"Id\", \"UserId\", \"OrganizationId\", \"ImpersonatedById\", \"Entity\", \"EntityId\", \"Action\", \"Before\", \"After\",");
        L("                            \"At\", \"Ip\", \"CreatedAt\", \"UpdatedAt\")");
        L("    VALUES (gen_random_uuid(), NULL, org, NULL, 'Organization', org, 'ApartmentEntrancesSet', NULL,");
        L("            jsonb_build_object('source', 'scripts/seed.sql', 'reason', 'подъезды крыльев', 'units', doors), ts, NULL, ts, ts);");
        L("  END IF;");
        L("  RAISE NOTICE 'Rich Tower: подъезд указан у помещений: %', doors;");
        // план участка прежней версии сидера — на новый; изменённый застройщиком — нет
        L("  SELECT \"SitePlan\" INTO old_plan FROM \"Organizations\" WHERE \"Id\" = org;");
        L("  UPDATE \"Organizations\" SET \"SitePlan\" = " + J(RichTowerBlocksSeeder.SitePlan()) + ", \"UpdatedAt\" = ts");
        L("  WHERE \"Id\" = org AND \"SitePlan\" IN (" + string.Join(",\n    ", RichTowerBlocksSeeder.OldSitePlans().Select(J)) + ");");
        L("  IF FOUND THEN");
        L("    INSERT INTO \"AuditLog\" (\"Id\", \"UserId\", \"OrganizationId\", \"ImpersonatedById\", \"Entity\", \"EntityId\", \"Action\", \"Before\", \"After\",");
        L("                            \"At\", \"Ip\", \"CreatedAt\", \"UpdatedAt\")");
        L("    VALUES (gen_random_uuid(), NULL, org, NULL, 'Organization', org, 'SitePlanUpdated', old_plan,");
        L("            jsonb_build_object('source', 'scripts/seed.sql', 'reason', 'форма «Мавҷ»: два подъезда у блока'), ts, NULL, ts, ts);");
        L("    RAISE NOTICE 'Rich Tower: генплан участка обновлён';");
        L("  END IF;");
        L("END $$;");
        L(End);
        return sb.ToString();
    }
}
