using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using Sitora.Domain.DTOs.Catalog;
using Sitora.Domain.DTOs.Sales;
using Sitora.Domain.Entities;
using Sitora.Domain.Enums;
using Sitora.Tests.Infrastructure;

namespace Sitora.Tests.Sales;

// Объединение квартир (PROMPT_PLANHO_GUNOGUN, PR Б): включатель и объединения — только руководители, только соседние
// квартиры; бронь объединения блокирует все его квартиры, отмена освобождает все; две параллельные брони пересекающихся
// объединений — ровно одна успешна; сделка объединения — цена объединения и статус у всех квартир; чужое — 404.
public class MergeTests(SitoraApiFactory factory) : IClassFixture<SitoraApiFactory>
{
    private sealed record Apt(Guid Id, int Floor, int PlanSlot, ApartmentStatus Status, decimal Price, int? Entrance);

    private async Task<(Guid Building, List<Apt> Apts)> BlockAsync(string code) => await factory.WithDbAsync(async db =>
    {
        var b = await db.Buildings.Where(x => x.BlockCode == code).Select(x => x.Id).FirstAsync();
        var apts = await db.Apartments.Where(a => a.Floor.BuildingId == b && a.Kind == ApartmentKind.Residential)
            .Select(a => new Apt(a.Id, a.Floor.Number, a.PlanSlot, a.Status, a.Price, a.Entrance)).ToListAsync();
        return (b, apts);
    });

    private static async Task<string> CodeAsync(HttpResponseMessage r)
    {
        var body = await r.Content.ReadFromJsonAsync<JsonElement>();
        var code = body.GetProperty("code").GetString()!;
        if (code == "validation_failed" && Sitora.WebApi.Errors.ErrorCatalog.TryFind(body.GetProperty("detail").GetString(), out var e, out _)) code = e.Code;
        if (Sitora.WebApi.Errors.ErrorCatalog.TryFind(body.GetProperty("detail").GetString(), out var e2, out _)) code = e2.Code;
        return code;
    }

    // Соседние свободные квартиры этажа: первый набор одного подъезда, который сервер принял как объединение (общие стены).
    // Порядок квартир в крыле — не порядок позиций, поэтому пробуются все.
    private async Task<(MergeResponse Merge, List<Apt> Floor)> MergeOfNeighboursAsync(HttpClient admin, Guid building, List<Apt> apts, int count, Func<List<Apt>, bool>? take = null)
    {
        foreach (var floor in apts.GroupBy(a => a.Floor).Where(g => g.Key >= 4).OrderByDescending(g => g.Key))
        {
            var row = floor.OrderBy(a => a.PlanSlot).ToList();
            foreach (var pick in Picks(row, count))
            {
                if (pick.Any(a => a.Status != ApartmentStatus.Free) || (take is not null && !take(pick))) continue;
                if (await factory.WithDbAsync(db => db.Deals.AnyAsync(d => pick.Select(p => p.Id).Contains(d.ApartmentId) && d.Stage != DealStage.Cancelled))) continue;
                var r = await admin.PostAsJsonAsync($"/api/v1/buildings/{building}/merges", new { apartmentIds = pick.Select(a => a.Id), kind = "Horizontal", adjustment = -1000m, adjustmentReason = "Скидка за объединение" });
                if (r.StatusCode == HttpStatusCode.Created) return ((await r.Content.ReadFromJsonAsync<MergeResponse>(TestJson.Options))!, row);
            }
        }
        throw new InvalidOperationException("Нет соседних свободных квартир");
    }

    private static IEnumerable<List<Apt>> Picks(List<Apt> row, int count) =>
        count == 1 ? row.Select(a => new List<Apt> { a })
            : Picks(row, count - 1).SelectMany(p => row.Where(a => !p.Contains(a) && a.Entrance == p[0].Entrance).Select(a => p.Append(a).ToList()));

    // Пентхаусы стоят по своей раскладке: та же позиция — не обязательно над той же квартирой. Старое двухуровневое
    // объединение с пентхаусом помечается так же, как разошедшиеся соседи.
    [Fact]
    public async Task OldTwoLevelMerge_PenthouseNotAbove_IsStale()
    {
        var admin = await factory.CreateAdminClientAsync();
        var (building, apts) = await BlockAsync("B");
        await admin.PutAsJsonAsync($"/api/v1/buildings/{building}/merge-settings", new { allowMerge = true });
        var top = await factory.WithDbAsync(db => db.Apartments.Where(a => a.Floor.BuildingId == building && a.Kind == ApartmentKind.Penthouse && a.PlanSlot == 0)
            .Select(a => new { a.Id, a.Floor.Number }).FirstAsync());
        var low = apts.First(a => a.Floor == top.Number - 1 && a.PlanSlot == 0);
        var id = await factory.WithDbAsync(async db =>
        {
            var m = new ApartmentMerge { BuildingId = building, ApartmentIds = [low.Id, top.Id], Kind = MergeKind.Vertical, StairX = 2, StairY = 2 };
            db.ApartmentMerges.Add(m); await db.SaveChangesAsync();
            return m.Id;
        });
        var crm = (await admin.GetFromJsonAsync<MergeResponse>($"/api/v1/merges/{id}", TestJson.Options))!;
        Assert.True(crm.NotNeighbours); Assert.False(crm.Available);
        Assert.DoesNotContain((await factory.CreateClient().GetFromJsonAsync<List<MergeResponse>>($"/api/v1/buildings/{building}/merges", TestJson.Options))!, m => m.Id == id);
        Assert.Equal("merge_not_stacked", await CodeAsync(await admin.PostAsJsonAsync($"/api/v1/buildings/{building}/merges", new { apartmentIds = new[] { low.Id, top.Id }, kind = "Vertical", stairX = 2, stairY = 2 })));
        Assert.Equal(HttpStatusCode.NoContent, (await admin.DeleteAsync($"/api/v1/merges/{id}")).StatusCode);
    }

    // Объединение, созданное до смены формы дома: квартиры теперь в разных крыльях. Запись остаётся в CRM с пометкой,
    // на сайте её нет, забронировать и оформить сделку нельзя.
    [Fact]
    public async Task OldMerge_NoLongerNeighbours_HiddenFromSite_NotBookable_KeptInCrm()
    {
        var admin = await factory.CreateAdminClientAsync();
        var (building, apts) = await BlockAsync("C");
        await admin.PutAsJsonAsync($"/api/v1/buildings/{building}/merge-settings", new { allowMerge = true });
        var row = apts.Where(a => a.Floor == 12).OrderBy(a => a.PlanSlot).ToList();
        var other = row.First(a => a.Entrance != row[0].Entrance);
        var id = await factory.WithDbAsync(async db =>
        {
            var m = new ApartmentMerge { BuildingId = building, ApartmentIds = [row[0].Id, other.Id], Kind = MergeKind.Horizontal };
            db.ApartmentMerges.Add(m);
            await db.SaveChangesAsync();
            return m.Id;
        });
        var guest = factory.CreateClient();
        Assert.DoesNotContain((await guest.GetFromJsonAsync<List<MergeResponse>>($"/api/v1/buildings/{building}/merges", TestJson.Options))!, m => m.Id == id);
        var kept = Assert.Single((await admin.GetFromJsonAsync<List<MergeResponse>>($"/api/v1/buildings/{building}/merges", TestJson.Options))!, m => m.Id == id);
        Assert.True(kept.NotNeighbours);
        Assert.False(kept.Available);
        var booked = await guest.PostAsJsonAsync($"/api/v1/merges/{id}/bookings", new { name = "Покупатель", phone = SitoraApiFactory.RandomPhone() });
        Assert.Equal(HttpStatusCode.UnprocessableEntity, booked.StatusCode);
        Assert.Equal("merge_not_neighbours", await CodeAsync(booked));
        Assert.Equal(ApartmentStatus.Free, (await StatusesAsync([other.Id]))[other.Id]);
        Assert.Equal(HttpStatusCode.NoContent, (await admin.DeleteAsync($"/api/v1/merges/{id}")).StatusCode);
    }

    private Task<Dictionary<Guid, ApartmentStatus>> StatusesAsync(IEnumerable<Guid> ids) =>
        factory.WithDbAsync(db => db.Apartments.Where(a => ids.Contains(a.Id)).ToDictionaryAsync(a => a.Id, a => a.Status));

    [Fact]
    public async Task Settings_LeadersOnly_NotAllowed422_NotNeighbours422_ForeignIs404()
    {
        var admin = await factory.CreateAdminClientAsync();
        var (building, apts) = await BlockAsync("B");
        // менеджер не включает объединение у дома
        Assert.Equal(HttpStatusCode.Forbidden, (await (await factory.CreateManagerClientAsync()).PutAsJsonAsync($"/api/v1/buildings/{building}/merge-settings", new { allowMerge = true })).StatusCode);
        Assert.Equal(HttpStatusCode.OK, (await admin.PutAsJsonAsync($"/api/v1/buildings/{building}/merge-settings", new { allowMerge = false })).StatusCode);
        var two = apts.Where(a => a.Floor == 10).OrderBy(a => a.PlanSlot).Take(2).Select(a => a.Id).ToList();
        var off = await admin.PostAsJsonAsync($"/api/v1/buildings/{building}/merges", new { apartmentIds = two, kind = "Horizontal" });
        Assert.Equal(HttpStatusCode.UnprocessableEntity, off.StatusCode);
        Assert.Equal("merge_not_allowed", await CodeAsync(off));
        // гость не видит объединений, пока они не разрешены
        Assert.Empty((await factory.CreateClient().GetFromJsonAsync<List<MergeResponse>>($"/api/v1/buildings/{building}/merges", TestJson.Options))!);

        Assert.Equal(HttpStatusCode.OK, (await admin.PutAsJsonAsync($"/api/v1/buildings/{building}/merge-settings", new { allowMerge = true })).StatusCode);
        Assert.True(await factory.WithDbAsync(db => db.AuditLogs.AnyAsync(a => a.Action == "MergeSettingsChanged" && a.EntityId == building)));
        // квартиры разных крыльев (подъездов) — не соседние
        var row = apts.Where(a => a.Floor == 10).OrderBy(a => a.PlanSlot).ToList();
        var other = row.First(a => a.Entrance != row[0].Entrance);
        var far = await admin.PostAsJsonAsync($"/api/v1/buildings/{building}/merges", new { apartmentIds = new[] { row[0].Id, other.Id }, kind = "Horizontal" });
        Assert.Equal("merge_not_neighbours", await CodeAsync(far));
        // двухуровневая без лестницы
        var up = apts.First(a => a.Floor == 11 && a.PlanSlot == row[0].PlanSlot);
        Assert.Equal("merge_stair_required", await CodeAsync(await admin.PostAsJsonAsync($"/api/v1/buildings/{building}/merges", new { apartmentIds = new[] { row[0].Id, up.Id }, kind = "Vertical" })));
        // двухуровневая с лестницей — можно
        var vertical = await admin.PostAsJsonAsync($"/api/v1/buildings/{building}/merges", new { apartmentIds = new[] { row[0].Id, up.Id }, kind = "Vertical", stairX = 2.5, stairY = 3 });
        Assert.Equal(HttpStatusCode.Created, vertical.StatusCode);
        var v = (await vertical.Content.ReadFromJsonAsync<MergeResponse>(TestJson.Options))!;
        Assert.Equal(row[0].Price + up.Price, v.Price);
        // лестница не помещается в квартиру — нельзя
        Assert.Equal("merge_not_stacked", await CodeAsync(await admin.PostAsJsonAsync($"/api/v1/buildings/{building}/merges", new { apartmentIds = new[] { row[1].Id, apts.First(a => a.Floor == 11 && a.PlanSlot == row[1].PlanSlot).Id }, kind = "Vertical", stairX = 2.5, stairY = 6 })));
        // PDF двухуровневой: гость скачивает общий план (оба уровня, лестница) и листы квартир
        foreach (var lang in new[] { "ru", "tg" })
        {
            var pdf = await factory.CreateClient().GetAsync($"/api/v1/merges/{v.Id}/plan.pdf?lang={lang}");
            Assert.Equal(HttpStatusCode.OK, pdf.StatusCode);
            Assert.Equal("application/pdf", pdf.Content.Headers.ContentType?.MediaType);
            Assert.StartsWith("%PDF", System.Text.Encoding.ASCII.GetString((await pdf.Content.ReadAsByteArrayAsync())[..4]));
        }

        // чужая организация: её дом и объединение — 404
        var foreignMerge = await factory.WithDbAsync(async db =>
        {
            var org = new Organization { Name = "Чужой застройщик", Slug = "foreign-merge-" + Guid.NewGuid().ToString("N")[..8] };
            var b = new Building { OrganizationId = org.Id, NameRu = "Чужой дом", NameTg = "Чужой дом", Address = "г. Душанбе", FloorsCount = 5, AllowMerge = true };
            var m = new ApartmentMerge { BuildingId = b.Id, ApartmentIds = [Guid.NewGuid(), Guid.NewGuid()], Kind = MergeKind.Horizontal };
            db.Organizations.Add(org); db.Buildings.Add(b); db.ApartmentMerges.Add(m);
            await db.SaveChangesAsync();
            return (Building: b.Id, Merge: m.Id);
        });
        Assert.Equal(HttpStatusCode.NotFound, (await admin.GetAsync($"/api/v1/merges/{foreignMerge.Merge}")).StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, (await admin.PutAsJsonAsync($"/api/v1/buildings/{foreignMerge.Building}/merge-settings", new { allowMerge = false })).StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, (await admin.DeleteAsync($"/api/v1/merges/{foreignMerge.Merge}")).StatusCode);
        Assert.Equal(HttpStatusCode.NoContent, (await admin.DeleteAsync($"/api/v1/merges/{v.Id}")).StatusCode);
    }

    [Fact]
    public async Task Booking_LocksAllApartments_CancelFreesAll_GuestSeesIt()
    {
        var admin = await factory.CreateAdminClientAsync();
        var (building, apts) = await BlockAsync("C");
        await admin.PutAsJsonAsync($"/api/v1/buildings/{building}/merge-settings", new { allowMerge = true });
        var (merge, _) = await MergeOfNeighboursAsync(admin, building, apts, 2);
        var ids = merge.Apartments.Select(a => a.Id).ToList();
        Assert.Equal(merge.Apartments.Sum(a => a.Price) - 1000m, merge.Price);
        Assert.Equal(merge.Apartments.Sum(a => a.Area), merge.TotalArea);
        // гость видит объединение и бронирует его
        var list = (await factory.CreateClient().GetFromJsonAsync<List<MergeResponse>>($"/api/v1/buildings/{building}/merges", TestJson.Options))!;
        Assert.Contains(list, m => m.Id == merge.Id && m.Available);
        var booked = await factory.CreateClient().PostAsJsonAsync($"/api/v1/merges/{merge.Id}/bookings", new { name = "Покупатель Объединения", phone = SitoraApiFactory.RandomPhone() });
        Assert.Equal(HttpStatusCode.Created, booked.StatusCode);
        var booking = (await booked.Content.ReadFromJsonAsync<BookingResponse>(TestJson.Options))!;
        Assert.Equal(merge.Id, booking.MergeId);
        Assert.All((await StatusesAsync(ids)).Values, s => Assert.Equal(ApartmentStatus.Booked, s));
        Assert.True(await factory.WithDbAsync(db => db.AuditLogs.CountAsync(a => a.Action == "StatusChanged" && ids.Contains(a.EntityId))) >= ids.Count);
        // вторая квартира объединения отдельно не бронируется
        Assert.Equal(HttpStatusCode.Conflict, (await factory.CreateClient().PostAsJsonAsync($"/api/v1/apartments/{ids[1]}/bookings", new { name = "Другой", phone = SitoraApiFactory.RandomPhone() })).StatusCode);
        // повторная бронь объединения — 409 merge_unit_busy
        var again = await factory.CreateClient().PostAsJsonAsync($"/api/v1/merges/{merge.Id}/bookings", new { name = "Другой", phone = SitoraApiFactory.RandomPhone() });
        Assert.Equal(HttpStatusCode.Conflict, again.StatusCode);
        Assert.Equal("merge_unit_busy", await CodeAsync(again));
        // отмена освобождает все квартиры
        var manager = await factory.CreateManagerClientAsync();
        Assert.Equal(HttpStatusCode.OK, (await manager.PostAsJsonAsync($"/api/v1/bookings/{booking.Id}/cancel", new { reason = "Тест" })).StatusCode);
        Assert.All((await StatusesAsync(ids)).Values, s => Assert.Equal(ApartmentStatus.Free, s));
        Assert.Equal(HttpStatusCode.NoContent, (await admin.DeleteAsync($"/api/v1/merges/{merge.Id}")).StatusCode);
    }

    // Две брони пересекающихся объединений (A+B и B+C) одновременно: ровно одна успешна, у второй — 409, квартиры
    // второй не тронуты.
    [Fact]
    public async Task ParallelBookings_OfOverlappingMerges_ExactlyOneWins()
    {
        var admin = await factory.CreateAdminClientAsync();
        var (building, apts) = await BlockAsync("A");
        await admin.PutAsJsonAsync($"/api/v1/buildings/{building}/merge-settings", new { allowMerge = true });
        // три соседние свободные квартиры подряд: объединения (k, k+1) и (k+1, k+2)
        var (triple, _) = await MergeOfNeighboursAsync(admin, building, apts, 3);
        var t = triple.Apartments.Select(a => a.Id).ToList();
        await admin.DeleteAsync($"/api/v1/merges/{triple.Id}");
        async Task<MergeResponse> Pair(Guid a, Guid b)
        {
            var r = await admin.PostAsJsonAsync($"/api/v1/buildings/{building}/merges", new { apartmentIds = new[] { a, b }, kind = "Horizontal" });
            Assert.Equal(HttpStatusCode.Created, r.StatusCode);
            return (await r.Content.ReadFromJsonAsync<MergeResponse>(TestJson.Options))!;
        }
        var ab = await Pair(t[0], t[1]);
        var bc = await Pair(t[1], t[2]);
        var manager = await factory.CreateManagerClientAsync();
        var results = await Task.WhenAll(
            manager.PostAsJsonAsync($"/api/v1/merges/{ab.Id}/bookings", new { name = "Первый", phone = SitoraApiFactory.RandomPhone() }),
            manager.PostAsJsonAsync($"/api/v1/merges/{bc.Id}/bookings", new { name = "Второй", phone = SitoraApiFactory.RandomPhone() }));
        Assert.Equal(1, results.Count(r => r.StatusCode == HttpStatusCode.Created));
        Assert.Equal(1, results.Count(r => r.StatusCode == HttpStatusCode.Conflict));
        var statuses = await StatusesAsync(t);
        var won = results[0].StatusCode == HttpStatusCode.Created ? ab : bc;
        foreach (var id in t)
            Assert.Equal(won.Apartments.Any(a => a.Id == id) ? ApartmentStatus.Booked : ApartmentStatus.Free, statuses[id]);
        var booking = (await results.Single(r => r.StatusCode == HttpStatusCode.Created).Content.ReadFromJsonAsync<BookingResponse>(TestJson.Options))!;
        await manager.PostAsJsonAsync($"/api/v1/bookings/{booking.Id}/cancel", new { reason = "Тест" });
        await admin.DeleteAsync($"/api/v1/merges/{ab.Id}");
        await admin.DeleteAsync($"/api/v1/merges/{bc.Id}");
    }

    [Fact]
    public async Task Deal_OnMerge_PriceOfMerge_SellsAllApartments_CancelFreesAll()
    {
        var admin = await factory.CreateAdminClientAsync();
        var (building, apts) = await BlockAsync("C");
        await admin.PutAsJsonAsync($"/api/v1/buildings/{building}/merge-settings", new { allowMerge = true });
        var (merge, _) = await MergeOfNeighboursAsync(admin, building, apts, 2, pick => pick[0].Floor % 2 == 1);
        var ids = merge.Apartments.Select(a => a.Id).ToList();
        var manager = await factory.CreateManagerClientAsync();
        var customer = await manager.PostAsJsonAsync("/api/v1/customers", new { fullName = "Покупатель Двух Квартир", phone = SitoraApiFactory.RandomPhone() });
        var customerId = (await customer.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("id").GetGuid();
        var created = await manager.PostAsJsonAsync("/api/v1/deals", new { apartmentId = Guid.Empty, customerId, stage = "Contract", mergeId = merge.Id });
        Assert.Equal(HttpStatusCode.Created, created.StatusCode);
        var deal = (await created.Content.ReadFromJsonAsync<DealResponse>(TestJson.Options))!;
        Assert.Equal(merge.Id, deal.MergeId);
        Assert.Equal(ids[0], deal.ApartmentId);
        Assert.Equal(merge.Price, deal.Price);
        Assert.All((await StatusesAsync(ids)).Values, s => Assert.Equal(ApartmentStatus.Sold, s));
        // объединение со сделкой не удаляется
        Assert.Equal(HttpStatusCode.Conflict, (await admin.DeleteAsync($"/api/v1/merges/{merge.Id}")).StatusCode);
        var cancel = await manager.PatchAsJsonAsync($"/api/v1/deals/{deal.Id}/stage", new { stage = "Cancelled", reason = "Тест" });
        Assert.Equal(HttpStatusCode.OK, cancel.StatusCode);
        Assert.All((await StatusesAsync(ids)).Values, s => Assert.Equal(ApartmentStatus.Free, s));
        Assert.Equal(HttpStatusCode.NoContent, (await admin.DeleteAsync($"/api/v1/merges/{merge.Id}")).StatusCode);
    }

    // Купил одну квартиру, потом объединил с соседней: сделка — на объединение (цена объединения, вторая квартира в статус
    // сделки, AuditLog «Merged»); в условиях сделки для доп. соглашения — обе квартиры и их общая площадь.
    [Fact]
    public async Task Deal_MergedAfterPurchase_PriceAndStatuses_TermsListBothUnits()
    {
        var admin = await factory.CreateAdminClientAsync();
        var (building, apts) = await BlockAsync("C");
        await admin.PutAsJsonAsync($"/api/v1/buildings/{building}/merge-settings", new { allowMerge = true });
        var (merge, _) = await MergeOfNeighboursAsync(admin, building, apts, 2, pick => pick[0].Floor % 3 == 0);
        var ids = merge.Apartments.Select(a => a.Id).ToList();
        var manager = await factory.CreateManagerClientAsync();
        var customer = await manager.PostAsJsonAsync("/api/v1/customers", new { fullName = "Покупатель Сначала Одной", phone = SitoraApiFactory.RandomPhone() });
        var customerId = (await customer.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("id").GetGuid();
        var created = await manager.PostAsJsonAsync("/api/v1/deals", new { apartmentId = ids[0], customerId, stage = "Contract" });
        Assert.Equal(HttpStatusCode.Created, created.StatusCode);
        var deal = (await created.Content.ReadFromJsonAsync<DealResponse>(TestJson.Options))!;
        Assert.Null(deal.MergeId);
        var merged = await manager.PostAsJsonAsync($"/api/v1/deals/{deal.Id}/merge", new { mergeId = merge.Id });
        Assert.Equal(HttpStatusCode.OK, merged.StatusCode);
        var after = (await merged.Content.ReadFromJsonAsync<DealResponse>(TestJson.Options))!;
        Assert.Equal(merge.Id, after.MergeId);
        Assert.Equal(merge.Price, after.Price);
        Assert.All((await StatusesAsync(ids)).Values, st => Assert.Equal(ApartmentStatus.Sold, st));
        Assert.True(await factory.WithDbAsync(db => db.AuditLogs.AnyAsync(a => a.Action == "Merged" && a.EntityId == deal.Id)));
        // повторно — 422
        Assert.Equal(HttpStatusCode.UnprocessableEntity, (await manager.PostAsJsonAsync($"/api/v1/deals/{deal.Id}/merge", new { mergeId = merge.Id })).StatusCode);
        var terms = await factory.WithDbAsync(db => Sitora.Infrastructure.Services.OfficialDocumentService.TermsAsync(db, deal.Id, CancellationToken.None));
        Assert.Contains(",", terms.Units);
        Assert.Equal(merge.TotalArea, terms.Area);
        await manager.PatchAsJsonAsync($"/api/v1/deals/{deal.Id}/stage", new { stage = "Cancelled", reason = "Тест" });
        Assert.All((await StatusesAsync(ids)).Values, st => Assert.Equal(ApartmentStatus.Free, st));
        await admin.DeleteAsync($"/api/v1/merges/{merge.Id}");
    }
}
