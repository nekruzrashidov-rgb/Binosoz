using System.Globalization;
using System.Text;
using Sitora.Domain.Entities;
using Sitora.Domain.Enums;

namespace Sitora.Infrastructure.Data.Seed;

// Блок backend/scripts/seed.sql «Rich Tower — реальная типология» для прода, где блоки A/B/C уже созданы прежней версией
// RichTowerBlocksSql (полоса 7 м, студии по 52 м²). Идемпотентный: квартиры и пентхаусы блоков A/B/C получают площадь,
// комнаты, цену (цена м² — своя, как сейчас у квартиры: правило цен блока не меняется) и террасу из RichTowerBlocksSeeder;
// код шаблона планировки снимается — план строит генератор (PlanGenerator / S.plans.generate). Меняются ТОЛЬКО свободные
// (Status = Free) без активной брони и без неотменённой сделки; прежний дом, магазины, паркинг и занятые не трогаются.
// На каждое изменение — AuditLog «Updated». Повторный запуск ничего не меняет. Текст сверяет RichTowerLayoutsSqlTests.
public static class RichTowerLayoutsSql
{
    public const string Begin = "-- BEGIN generated: Rich Tower layouts (RichTowerLayoutsSql.cs; UPDATE_SEED_SQL=1 dotnet test --filter RichTowerLayoutsSql)";
    public const string End = "-- END generated: Rich Tower layouts";
    private static readonly CultureInfo Inv = CultureInfo.InvariantCulture;

    // Квартиры, которые этот блок приводит к сиду: блок, этаж, позиция, вид, площадь, комнаты, терраса.
    public static IEnumerable<(string Block, int Floor, int Slot, ApartmentKind Kind, decimal Area, int Rooms, decimal? Terrace)> Rows() =>
        RichTowerBlocksSeeder.Blocks.SelectMany(spec =>
        {
            var b = RichTowerBlocksSeeder.NewBlock(spec, Organization.DefaultId, null);
            return b.Floors.OrderBy(f => f.Number).SelectMany(f => f.Apartments
                .Where(a => a.Kind is ApartmentKind.Residential or ApartmentKind.Penthouse)
                .OrderBy(a => a.PlanSlot)
                .Select(a => (spec.Code, f.Number, a.PlanSlot, a.Kind, a.Area, a.Rooms, a.TerraceArea)));
        });

    // Отбор квартир, которые можно менять (тот же, что в DO-блоке; для проверки «сколько изменится» до запуска — см. PR).
    public const string Eligible =
        "a.\"Status\" = 'Free'\n" +
        "      AND NOT EXISTS (SELECT 1 FROM \"Bookings\" bk WHERE bk.\"ApartmentId\" = a.\"Id\" AND bk.\"Status\" = 'Active')\n" +
        "      AND NOT EXISTS (SELECT 1 FROM \"Deals\" d WHERE d.\"ApartmentId\" = a.\"Id\" AND d.\"Stage\" <> 'Cancelled')";

    public static string Generate()
    {
        var sb = new StringBuilder();
        void L(string line) => sb.Append(line).Append('\n');
        L(Begin);
        L("-- Rich Tower — планировки по реальной типологии (этапы A–B, docs/DECISIONS.md «Планировки внутри контура»). Каждый запуск:");
        L("-- свободные квартиры и пентхаусы блоков A/B/C без брони и сделки получают площадь, комнаты, цену (своя цена м² × площадь,");
        L("-- до сотни) и террасу из сида; код шаблона планировки снимается. Занятые, магазины, паркинг и прежний дом — без изменений.");
        L("-- AuditLog «Updated» на каждую изменённую квартиру. Повторный запуск ничего не меняет.");
        L("DO $$");
        L("DECLARE");
        L("  org constant uuid := '" + Organization.DefaultId + "';");
        L("  ts  constant timestamptz := now();");
        L("  r   record;");
        L("  changed integer := 0;");
        L("BEGIN");
        L("  FOR r IN");
        L("    SELECT a.\"Id\", a.\"Area\" AS old_area, a.\"Rooms\" AS old_rooms, a.\"Price\" AS old_price, a.\"LayoutCode\" AS old_layout,");
        L("           a.\"TerraceArea\" AS old_terrace, v.area, v.rooms, v.terrace,");
        L("           round(v.area * a.\"PricePerM2\" / 100) * 100 AS price");
        L("    FROM (VALUES");
        var rows = Rows().Select(x => string.Create(Inv,
            $"      ('{x.Block}', {x.Floor}, {x.Slot}, '{x.Kind}', {x.Area}, {x.Rooms}, {(x.Terrace is { } t ? t.ToString(Inv) : "NULL")}::numeric)")).ToList();
        for (var i = 0; i < rows.Count; i++)
            L(rows[i] + (i < rows.Count - 1 ? "," : ""));
        L("    ) AS v(block, floor, slot, kind, area, rooms, terrace)");
        L("    JOIN \"Buildings\" b ON b.\"OrganizationId\" = org AND b.\"BlockCode\" = v.block");
        L("    JOIN \"Floors\" f ON f.\"BuildingId\" = b.\"Id\" AND f.\"Number\" = v.floor");
        L("    JOIN \"Apartments\" a ON a.\"FloorId\" = f.\"Id\" AND a.\"PlanSlot\" = v.slot AND a.\"Kind\" = v.kind");
        L("    WHERE " + Eligible);
        L("      AND (a.\"Area\" <> v.area OR a.\"Rooms\" <> v.rooms OR a.\"Price\" <> round(v.area * a.\"PricePerM2\" / 100) * 100");
        L("           OR a.\"LayoutCode\" IS NOT NULL OR a.\"TerraceArea\" IS DISTINCT FROM v.terrace)");
        L("  LOOP");
        L("    UPDATE \"Apartments\" SET \"Area\" = r.area, \"Rooms\" = r.rooms, \"Price\" = r.price, \"TerraceArea\" = r.terrace,");
        L("      \"LayoutCode\" = NULL, \"UpdatedAt\" = ts");
        L("    WHERE \"Id\" = r.\"Id\";");
        L("    INSERT INTO \"AuditLog\" (\"Id\", \"UserId\", \"OrganizationId\", \"ImpersonatedById\", \"Entity\", \"EntityId\", \"Action\", \"Before\", \"After\",");
        L("                            \"At\", \"Ip\", \"CreatedAt\", \"UpdatedAt\")");
        L("    VALUES (gen_random_uuid(), NULL, org, NULL, 'Apartment', r.\"Id\", 'Updated',");
        L("            jsonb_build_object('Area', r.old_area, 'Rooms', r.old_rooms, 'Price', r.old_price, 'LayoutCode', r.old_layout, 'TerraceArea', r.old_terrace),");
        L("            jsonb_build_object('Area', r.area, 'Rooms', r.rooms, 'Price', r.price, 'LayoutCode', NULL, 'TerraceArea', r.terrace,");
        L("              'source', 'scripts/seed.sql', 'reason', 'планировки внутри контура, реальная типология'), ts, NULL, ts, ts);");
        L("    changed := changed + 1;");
        L("  END LOOP;");
        L("  RAISE NOTICE 'Rich Tower: планировки — обновлено квартир: %', changed;");
        L("END $$;");
        L(End);
        return sb.ToString();
    }
}
