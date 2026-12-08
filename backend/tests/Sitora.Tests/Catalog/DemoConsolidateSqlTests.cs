using System.Net.Http.Json;
using System.Text;
using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using Npgsql;
using Sitora.Domain.DTOs.Payments;
using Sitora.Domain.DTOs.Wallets;
using Sitora.Domain.Entities;
using Sitora.Domain.Enums;
using Sitora.Infrastructure.Data.Seed;
using Sitora.Tests.Auth;
using Sitora.Tests.Infrastructure;
using Xunit.Abstractions;

namespace Sitora.Tests.Catalog;

// backend/scripts/demo-consolidate.sql (декабрь 2026): база как на проде — блоки A/B/C, прежний дом «Rich Tower» со сделкой
// демо-покупателя, «Rich Towers» с демо-заявкой, бронью, рабочим и кассой, пустой «Rich Tower 2», тестовый шаблон, кошелёк
// в TJS. Режим проверки базу не меняет; применение оставляет ровно блоки A/B/C, всю демо-историю — в Блоке A, кошелёк — в
// USD при сделке; повторный прогон ничего не меняет.
[System.Diagnostics.CodeAnalysis.SuppressMessage("Security", "CA2100", Justification = "Тест: SQL — константы и файл backend/scripts/demo-consolidate.sql из репозитория.")]
public class DemoConsolidateSqlTests(DemoAccountsFactory factory, ITestOutputHelper output) : IClassFixture<DemoAccountsFactory>
{
    private const string Org = "01a20000-0000-7000-8000-000000000001";

    [Fact]
    public async Task DryRun_ChangesNothing_Apply_LeavesBlocksWithDemoHistory_RerunIsNoOp()
    {
        var cs = factory.ConnectionString;
        var buyer = await factory.CreateClientForAsync(DemoAccountsSeeder.BuyerEmail, DemoAccountsFactory.BuyerPassword);
        // Кошелёк покупателя создаётся при первом открытии — как на проде, в TJS.
        var walletBefore = (await buyer.GetFromJsonAsync<WalletResponse>("/api/v1/cabinet/wallet", TestJson.Options))!;
        Assert.Equal(Currency.TJS, walletBefore.Currency);
        var staffId = await ProdLikeAsync(cs);
        var realBooking = await SeedSqlDb.ScalarAsync(cs, "SELECT row_to_json(k)::text FROM (SELECT k.\"Id\", k.\"Status\", k.\"ExpiresAt\", l.\"Name\", l.\"BuildingId\", l.\"ApartmentId\" FROM \"Bookings\" k JOIN \"Leads\" l ON l.\"Id\" = k.\"LeadId\" WHERE l.\"Phone\" = '+992935550153') k");
        Assert.NotEmpty(realBooking);

        // Режим проверки: печатает план, база не меняется.
        var before = await SnapshotAsync(cs);
        var notices = await RunAsync(cs, apply: false);
        output.WriteLine("=== apply=false ===\n" + string.Join('\n', notices));
        Assert.Equal(before, await SnapshotAsync(cs));
        Assert.Contains(notices, n => n.Contains("Удалить дом «Rich Towers»", StringComparison.Ordinal));
        Assert.Contains(notices, n => n.Contains("Удалить дом «Rich Tower 2»", StringComparison.Ordinal));
        Assert.Contains(notices, n => n.Contains("остаётся заявка «Фаридун Тестов»", StringComparison.Ordinal));

        // Применение.
        notices = await RunAsync(cs, apply: true);
        output.WriteLine("=== apply=true ===\n" + string.Join('\n', notices));

        Assert.Equal("A,B,C", await SeedSqlDb.ScalarAsync(cs, $"SELECT string_agg(coalesce(\"BlockCode\", \"NameRu\"), ',' ORDER BY \"BlockCode\") FROM \"Buildings\" WHERE \"OrganizationId\" = '{Org}'"));
        // Все сделки демо-покупателя — в Блоке A, в USD; один просроченный платёж; один платёж с кошелька.
        Assert.Equal("A|USD|Payment", await SeedSqlDb.ScalarAsync(cs, "SELECT string_agg(DISTINCT b.\"BlockCode\" || '|' || x.\"Currency\" || '|' || x.\"Stage\", ';') FROM \"Deals\" x JOIN \"Customers\" c ON c.\"Id\" = x.\"CustomerId\" JOIN \"Apartments\" a ON a.\"Id\" = x.\"ApartmentId\" JOIN \"Buildings\" b ON b.\"Id\" = a.\"BuildingId\" WHERE c.\"Email\" = 'demo-buyer@binosoz.tj'"));
        // Сделки по всем этапам, 15 штук, на разных квартирах.
        Assert.Equal("Booking:2,Cancelled:1,Completed:4,Contract:2,Lead:2,Payment:3,Showing:1", await SeedSqlDb.ScalarAsync(cs, $"SELECT string_agg(s, ',' ORDER BY s) FROM (SELECT x.\"Stage\" || ':' || count(*) AS s FROM \"Deals\" x JOIN \"Apartments\" a ON a.\"Id\" = x.\"ApartmentId\" JOIN \"Buildings\" b ON b.\"Id\" = a.\"BuildingId\" WHERE b.\"OrganizationId\" = '{Org}' GROUP BY x.\"Stage\") q"));
        Assert.Equal("15", await SeedSqlDb.ScalarAsync(cs, $"SELECT count(DISTINCT x.\"ApartmentId\") FROM \"Deals\" x JOIN \"Apartments\" a ON a.\"Id\" = x.\"ApartmentId\" JOIN \"Buildings\" b ON b.\"Id\" = a.\"BuildingId\" WHERE b.\"OrganizationId\" = '{Org}'"));
        // «Поступления» = приход кассы от покупателей, по каждому месяцу.
        Assert.Equal("0", await SeedSqlDb.ScalarAsync(cs, $"""
            SELECT count(*) FROM (
              SELECT to_char(p."PaidAt", 'YYYY-MM') AS m, sum(p."AmountTjs") AS s FROM "Payments" p GROUP BY 1) p
            FULL JOIN (
              SELECT to_char(t."OperationDate", 'YYYY-MM') AS m, sum(t."AmountTjs") AS s FROM "CashTransactions" t
              JOIN "Buildings" b ON b."Id" = t."BuildingId" WHERE b."OrganizationId" = '{Org}' AND t."Category" = 'ApartmentPayment' GROUP BY 1) c
            ON c.m = p.m WHERE p.s IS DISTINCT FROM c.s
            """));
        // Мусор от тестов ушёл; реальная заявка и её бронь в Блоке A — нетронуты; сотрудник привязан к A/B/C.
        Assert.Equal("0", await SeedSqlDb.ScalarAsync(cs, "SELECT count(*) FROM \"MessageTemplates\" WHERE \"Name\" = 'Wablon'"));
        Assert.Equal("4", await SeedSqlDb.ScalarAsync(cs, $"SELECT count(*) FROM \"MessageTemplates\" WHERE \"OrganizationId\" = '{Org}'"));
        Assert.Equal("0", await SeedSqlDb.ScalarAsync(cs, "SELECT count(*) FROM \"Workers\" WHERE \"FullName\" = 'NEKRUZ RASHIDOV'"));
        Assert.Equal("0", await SeedSqlDb.ScalarAsync(cs, "SELECT count(*) FROM \"Leads\" WHERE \"Name\" LIKE 'Демо-покупатель%'"));
        Assert.Equal(realBooking, await SeedSqlDb.ScalarAsync(cs, "SELECT row_to_json(k)::text FROM (SELECT k.\"Id\", k.\"Status\", k.\"ExpiresAt\", l.\"Name\", l.\"BuildingId\", l.\"ApartmentId\" FROM \"Bookings\" k JOIN \"Leads\" l ON l.\"Id\" = k.\"LeadId\" WHERE l.\"Phone\" = '+992935550153') k"));
        Assert.Equal("A,B,C", await SeedSqlDb.ScalarAsync(cs, $"SELECT string_agg(b.\"BlockCode\", ',' ORDER BY b.\"BlockCode\") FROM \"UserBuildings\" ub JOIN \"Buildings\" b ON b.\"Id\" = ub.\"BuildingId\" WHERE ub.\"UserId\" = '{staffId}'"));
        Assert.Equal("7", await SeedSqlDb.ScalarAsync(cs, $"SELECT count(*) FROM \"Workers\" w JOIN \"Buildings\" b ON b.\"Id\" = w.\"BuildingId\" WHERE b.\"OrganizationId\" = '{Org}'"));

        // Кабинет: сделка видна, график с одной просрочкой; кошелёк в USD, привязан к сделке и в истории одно списание.
        var deals = await buyer.GetFromJsonAsync<JsonElement>("/api/v1/me/deals");
        var dealId = Assert.Single(Items(deals)).GetProperty("id").GetGuid();
        var schedule = (await buyer.GetFromJsonAsync<ScheduleResponse>($"/api/v1/deals/{dealId}/schedule", TestJson.Options))!;
        var today = DateOnly.FromDateTime(DateTime.UtcNow.AddHours(5));
        Assert.Equal(1, schedule.Items.Count(i => i.Status != ScheduleItemStatus.Paid && i.DueDate < today));
        Assert.Equal(Currency.USD, schedule.Currency);
        var wallet = (await buyer.GetFromJsonAsync<WalletResponse>("/api/v1/cabinet/wallet", TestJson.Options))!;
        Assert.Equal(Currency.USD, wallet.Currency);
        Assert.Equal(walletBefore.CardMask, wallet.CardMask);
        var operations = (await buyer.GetFromJsonAsync<List<WalletOperation>>("/api/v1/cabinet/wallet/operations", TestJson.Options))!;
        Assert.Equal("Debit", Assert.Single(operations).Kind);
        // Оплата с кошелька по сделке Блока A работает (валюта совпадает).
        (await buyer.PostAsJsonAsync("/api/v1/cabinet/wallet/pin", new { pin = "4826" })).EnsureSuccessStatusCode();
        var pay = await buyer.PostAsJsonAsync("/api/v1/cabinet/wallet/pay", new WalletPayRequest(dealId, "4826", 10m));
        Assert.True(pay.IsSuccessStatusCode, await pay.Content.ReadAsStringAsync());

        // Повторный прогон ничего не меняет (кроме того, что сделал сам тест через API).
        var afterApply = await SnapshotAsync(cs);
        notices = await RunAsync(cs, apply: true);
        Assert.Equal(afterApply, await SnapshotAsync(cs));
        Assert.Contains(notices, n => n.Contains("уже создана", StringComparison.Ordinal));
    }

    private static IEnumerable<JsonElement> Items(JsonElement e) =>
        e.ValueKind == JsonValueKind.Array ? e.EnumerateArray() : e.GetProperty("items").EnumerateArray();

    // Как на проде (аудит 03.12): «Rich Towers» с демо-заявкой, бронью, рабочим, кассой и этапом; пустой «Rich Tower 2»;
    // реальная заявка с бронью в Блоке A; шаблон «Wablon»; сотрудник привязан к «Rich Towers»; курс USD.
    private async Task<Guid> ProdLikeAsync(string cs)
    {
        var staffId = await factory.WithDbAsync(db => db.Users.Where(u => u.Email == SitoraApiFactory.ManagerEmail).Select(u => u.Id).SingleAsync());
        await SeedSqlDb.ExecAsync(cs, $"""
            INSERT INTO "ExchangeRates" ("Id", "Date", "Currency", "RateToTjs", "Source", "OrganizationId", "CreatedAt", "UpdatedAt")
            VALUES (gen_random_uuid(), date '2026-05-01', 'USD', 10.9234, 'NBT', NULL, now(), now());
            INSERT INTO "Buildings" ("Id", "OrganizationId", "NameRu", "NameTg", "Address", "FloorsCount", "Amenities", "SortOrder", "PriceCurrency", "IsPublished", "CreatedAt", "UpdatedAt")
            VALUES ('57cc6574-d9e4-43c6-84b3-24849669e25f', '{Org}', 'Rich Towers', 'Rich Towers', 'г. Душанбе', 20, ARRAY[]::text[], 0, 'TJS', false, now(), now()),
                   ('57cc6574-d9e4-43c6-84b3-24849669e252', '{Org}', 'Rich Tower 2', 'Rich Tower 2', 'г. Душанбе', 20, ARRAY[]::text[], 0, 'TJS', false, now(), now());
            INSERT INTO "Floors" ("Id", "BuildingId", "Number", "CreatedAt", "UpdatedAt")
            VALUES ('57cc6574-0000-0000-0000-000000000001', '57cc6574-d9e4-43c6-84b3-24849669e25f', 1, now(), now());
            INSERT INTO "Apartments" ("Id", "FloorId", "BuildingId", "Number", "PlanSlot", "Rooms", "Area", "PricePerM2", "Price", "Currency", "Status", "Kind", "CreatedAt", "UpdatedAt")
            VALUES ('57cc6574-0000-0000-0000-000000000103', '57cc6574-0000-0000-0000-000000000001', '57cc6574-d9e4-43c6-84b3-24849669e25f', 103, 2, 2, 68, 4688.24, 318800, 'TJS', 'Booked', 'Residential', now(), now());
            INSERT INTO "Leads" ("Id", "OrganizationId", "BuildingId", "ApartmentId", "Name", "Phone", "Comment", "Source", "Status", "CreatedAt", "UpdatedAt")
            VALUES ('57cc6574-0000-0000-0000-00000000a103', '{Org}', '57cc6574-d9e4-43c6-84b3-24849669e25f', '57cc6574-0000-0000-0000-000000000103',
                    'Демо-покупатель 103', '+992900000001', 'Демо-данные: бронь квартиры 103', 'Office', 'InProgress', now(), now());
            INSERT INTO "Bookings" ("Id", "ApartmentId", "LeadId", "ExpiresAt", "Status", "CreatedAt", "UpdatedAt")
            VALUES (gen_random_uuid(), '57cc6574-0000-0000-0000-000000000103', '57cc6574-0000-0000-0000-00000000a103', now() - interval '20 days', 'Active', now(), now());
            INSERT INTO "Workers" ("Id", "BuildingId", "FullName", "Specialty", "IsActive", "CreatedAt", "UpdatedAt")
            VALUES ('57cc6574-0000-0000-0000-00000000b001', '57cc6574-d9e4-43c6-84b3-24849669e25f', 'NEKRUZ RASHIDOV', 'каменщик', true, now(), now());
            INSERT INTO "WorkerAttendance" ("Id", "WorkerId", "Date", "CheckInTime", "CreatedAt", "UpdatedAt")
            VALUES (gen_random_uuid(), '57cc6574-0000-0000-0000-00000000b001', current_date - 1, time '08:00', now(), now());
            INSERT INTO "CashTransactions" ("Id", "BuildingId", "Amount", "Currency", "AmountTjs", "Direction", "Category", "Description", "OperationDate", "CreatedById", "CreatedAt", "UpdatedAt")
            VALUES (gen_random_uuid(), '57cc6574-d9e4-43c6-84b3-24849669e25f', 550000, 'TJS', 550000, 'Income', 'OtherIncome', 'Xonai man', current_date, '{staffId}', now(), now());
            INSERT INTO "ConstructionStages" ("Id", "BuildingId", "Name", "Percent", "SortOrder", "CreatedAt", "UpdatedAt")
            VALUES (gen_random_uuid(), '57cc6574-d9e4-43c6-84b3-24849669e25f', '10 Этаж', 50, 1, now(), now());
            INSERT INTO "MessageTemplates" ("Id", "OrganizationId", "Name", "Text", "Type", "CreatedAt", "UpdatedAt")
            VALUES (gen_random_uuid(), '{Org}', 'Wablon', chr(123) || 'amount' || chr(125), 'payment', now(), now());
            INSERT INTO "UserBuildings" ("UserId", "BuildingId") VALUES ('{staffId}', '57cc6574-d9e4-43c6-84b3-24849669e25f');
            """);
        // Реальная заявка с сайта и её бронь в Блоке A (как A-153 на проде): скрипт их не трогает.
        await SeedSqlDb.ExecAsync(cs, $"""
            WITH a AS (SELECT a."Id", a."BuildingId" FROM "Apartments" a JOIN "Buildings" b ON b."Id" = a."BuildingId"
                       WHERE b."OrganizationId" = '{Org}' AND b."BlockCode" = 'A' AND a."Status" = 'Free' AND a."Kind" = 'Penthouse' ORDER BY a."Number" DESC LIMIT 1),
                 l AS (INSERT INTO "Leads" ("Id", "OrganizationId", "BuildingId", "ApartmentId", "Name", "Phone", "Comment", "Source", "Status", "CreatedAt", "UpdatedAt")
                       SELECT gen_random_uuid(), '{Org}', a."BuildingId", a."Id", 'Фаридун Тестов', '+992935550153', 'Бронь с сайта', 'Website', 'New', now(), now() FROM a RETURNING "Id", "ApartmentId")
            INSERT INTO "Bookings" ("Id", "ApartmentId", "LeadId", "ExpiresAt", "Status", "CreatedAt", "UpdatedAt")
            SELECT gen_random_uuid(), l."ApartmentId", l."Id", now() + interval '30 hours', 'Active', now(), now() FROM l;
            UPDATE "Apartments" SET "Status" = 'Booked' WHERE "Id" = (SELECT k."ApartmentId" FROM "Bookings" k JOIN "Leads" l ON l."Id" = k."LeadId" WHERE l."Phone" = '+992935550153');
            """);
        return staffId;
    }

    // Снимок всего, что скрипт может поменять.
    private static async Task<string> SnapshotAsync(string cs)
    {
        string[] tables = ["Buildings", "Floors", "Apartments", "Deals", "Payments", "PaymentPlans", "PaymentScheduleItems", "Bookings",
            "Leads", "Customers", "Wallets", "OnlinePayments", "CashTransactions", "ChatMessages", "Documents", "IssuedPdfs",
            "ConstructionMaterials", "ConstructionStages", "Workers", "WorkerAttendance", "MessageTemplates", "ContractTemplates",
            "UserBuildings", "Reviews", "AuditLog"];
        var sb = new StringBuilder();
        foreach (var t in tables)
            sb.Append(t).Append(':').Append(await SeedSqlDb.ScalarAsync(cs, $"SELECT count(*) || '/' || coalesce(md5(string_agg(x::text, '|' ORDER BY x::text)), '') FROM \"{t}\" x")).Append('\n');
        return sb.ToString();
    }

    // Запуск скрипта через Npgsql: psql-команды (\set, \if, \echo, :'apply') разбирает DemoConsolidateSql.Prepare.
    private static async Task<List<string>> RunAsync(string cs, bool apply)
    {
        var notices = new List<string>();
        await using var c = new NpgsqlConnection(cs);
        c.Notice += (_, e) => notices.Add(e.Notice.MessageText);
        await c.OpenAsync();
        await using var cmd = new NpgsqlCommand(DemoConsolidateSql.Prepare(await File.ReadAllTextAsync(DemoConsolidateSql.Find()), apply), c);
        cmd.CommandTimeout = 300;
        await cmd.ExecuteNonQueryAsync();
        return notices;
    }
}

// Минимальная замена psql для теста: переменная apply, \set, \if/\else/\endif, \echo и прочие команды psql — пропускаются.
public static class DemoConsolidateSql
{
    public static string Prepare(string script, bool apply)
    {
        var vars = new Dictionary<string, string>(StringComparer.Ordinal) { ["apply"] = apply ? "true" : "false" };
        var active = new Stack<(bool Active, bool Taken)>();
        bool Active() => active.Count == 0 || active.Peek().Active;
        var sb = new StringBuilder();
        foreach (var raw in script.Replace("\r\n", "\n", StringComparison.Ordinal).Split('\n'))
        {
            var line = raw.TrimStart();
            if (line.StartsWith("\\if ", StringComparison.Ordinal))
            {
                var cond = line[4..].Trim() switch
                {
                    var v when v.StartsWith(":{?", StringComparison.Ordinal) => vars.ContainsKey(v[3..^1]),
                    var v when v.StartsWith(':') => vars.TryGetValue(v[1..], out var x) && x == "true",
                    var v => throw new InvalidOperationException("Неизвестное условие \\if " + v)
                };
                var outer = Active();
                active.Push((outer && cond, cond));
            }
            else if (line.StartsWith("\\else", StringComparison.Ordinal))
            {
                var (_, taken) = active.Pop();
                active.Push((Active() && !taken, true));
            }
            else if (line.StartsWith("\\endif", StringComparison.Ordinal))
                active.Pop();
            else if (line.StartsWith("\\set ", StringComparison.Ordinal))
            {
                var parts = line[5..].Split(' ', 2, StringSplitOptions.TrimEntries);
                if (Active() && parts[0] != "ON_ERROR_STOP")
                    vars[parts[0]] = parts.Length > 1 ? parts[1] : "";
            }
            else if (line.StartsWith('\\'))
                continue;
            else if (Active())
                sb.Append(raw.Replace(":'apply'", "'" + vars["apply"] + "'", StringComparison.Ordinal)).Append('\n');
        }
        return sb.ToString();
    }

    public static string Find()
    {
        for (var dir = new DirectoryInfo(AppContext.BaseDirectory); dir is not null; dir = dir.Parent)
        {
            var path = Path.Combine(dir.FullName, "scripts", "demo-consolidate.sql");
            if (File.Exists(path))
                return path;
        }
        throw new FileNotFoundException("Не найден backend/scripts/demo-consolidate.sql");
    }
}
