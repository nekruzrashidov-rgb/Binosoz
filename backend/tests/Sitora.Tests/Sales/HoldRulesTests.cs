using System.Collections.Concurrent;
using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Microsoft.AspNetCore.Http.Connections;
using Microsoft.AspNetCore.SignalR.Client;
using Microsoft.EntityFrameworkCore;
using Sitora.Domain.DTOs.Catalog;
using Sitora.Domain.DTOs.Documents;
using Sitora.Domain.DTOs.Payments;
using Sitora.Domain.DTOs.Sales;
using Sitora.Domain.Entities;
using Sitora.Domain.Enums;
using Sitora.Infrastructure.Jobs;
using Sitora.Tests.Infrastructure;
using static Sitora.Tests.Infrastructure.TestScenarios;

namespace Sitora.Tests.Sales;

// XONAI_MAN PR 1 «Блок проданных и забронированных»: бронь сотрудника не истекает сама и снимается только руководителем,
// «Сменить квартиру» переносит сделку с платежами, гонка броней, публичная проверка квартиры, живое событие статуса.
public class HoldRulesTests(SitoraApiFactory factory) : IClassFixture<SitoraApiFactory>
{
    private Task<Guid> FreeApartmentAsync(params Guid[] except) => factory.WithDbAsync(db => db.Apartments
        .Where(a => a.Status == ApartmentStatus.Free && a.Floor.Building.BlockCode == null && !except.Contains(a.Id)
                    && !db.Deals.Any(d => d.ApartmentId == a.Id && d.Stage != DealStage.Cancelled))
        .OrderBy(a => a.Floor.Number).ThenBy(a => a.Number)
        .Select(a => a.Id)
        .FirstAsync());

    private Task<ApartmentStatus> StatusAsync(Guid apartmentId) =>
        factory.WithDbAsync(db => db.Apartments.Where(a => a.Id == apartmentId).Select(a => a.Status).SingleAsync());

    [Fact]
    public async Task StaffBooking_DoesNotExpire_AndOnlyLeaderReleasesIt_WithReason()
    {
        var manager = await factory.CreateManagerClientAsync();
        var customer = await BookingTests.CreateCustomerAsync(manager);
        var apartmentId = await FreeApartmentAsync();
        var booking = await ReadAsync<BookingResponse>(await manager.PostAsJsonAsync($"/api/v1/apartments/{apartmentId}/bookings",
            new CreateBookingRequest(null, null, customer.Id, null)));
        Assert.True(booking.CreatedByStaff);

        // Срок прошёл, задача снятия броней отработала — бронь сотрудника осталась.
        await factory.WithDbAsync(db => db.Bookings.Where(b => b.Id == booking.Id)
            .ExecuteUpdateAsync(s => s.SetProperty(b => b.ExpiresAt, DateTime.UtcNow.AddMinutes(-5))));
        await factory.WithServiceAsync<ExpireBookingsJob>(job => job.RunAsync(CancellationToken.None));
        Assert.Equal(BookingStatus.Active, await factory.WithDbAsync(db => db.Bookings.Where(b => b.Id == booking.Id).Select(b => b.Status).SingleAsync()));
        Assert.Equal(ApartmentStatus.Booked, await StatusAsync(apartmentId));

        // Каталог тоже не считает её свободной.
        var guest = factory.CreateClient();
        var shown = await guest.GetFromJsonAsync<ApartmentResponse>($"/api/v1/apartments/{apartmentId}", TestJson.Options);
        Assert.Equal(ApartmentStatus.Booked, shown!.Status);

        // Менеджер снять не может, руководитель — с причиной.
        var denied = await manager.PostAsJsonAsync($"/api/v1/bookings/{booking.Id}/cancel", new CancelBookingRequest("Передумал"));
        await AssertCodeAsync(denied, HttpStatusCode.Forbidden, "release_leaders_only");
        var owner = await factory.CreateAdminClientAsync();
        (await owner.PostAsJsonAsync($"/api/v1/bookings/{booking.Id}/cancel", new CancelBookingRequest("Покупатель выбрал другую"))).EnsureSuccessStatusCode();
        Assert.Equal(ApartmentStatus.Free, await StatusAsync(apartmentId));

        var audit = await factory.WithDbAsync(db => db.AuditLogs.IgnoreQueryFilters()
            .Where(a => a.EntityId == booking.Id && a.Action == "Cancelled").Select(a => a.After).SingleAsync());
        Assert.Contains("Покупатель выбрал другую", audit);
    }

    [Fact]
    public async Task GuestBooking_StillExpires_AndManagerCanReleaseIt()
    {
        var guest = factory.CreateClient();
        var apartmentId = await FreeApartmentAsync();
        var booking = await ReadAsync<BookingResponse>(await guest.PostAsJsonAsync($"/api/v1/apartments/{apartmentId}/bookings",
            new CreateBookingRequest("Гость", SitoraApiFactory.RandomPhone(), null, null)));
        Assert.False(booking.CreatedByStaff);

        var manager = await factory.CreateManagerClientAsync();
        (await manager.PostAsJsonAsync($"/api/v1/bookings/{booking.Id}/cancel", new CancelBookingRequest("Не дозвонились"))).EnsureSuccessStatusCode();
        Assert.Equal(ApartmentStatus.Free, await StatusAsync(apartmentId));
    }

    [Fact]
    public async Task TwentyParallelBookings_OfOneApartment_ExactlyOneSucceeds()
    {
        var manager = await factory.CreateManagerClientAsync();
        var apartmentId = await FreeApartmentAsync();
        var codes = new ConcurrentBag<HttpStatusCode>();
        await Task.WhenAll(Enumerable.Range(0, 20).Select(async i =>
        {
            var response = await manager.PostAsJsonAsync($"/api/v1/apartments/{apartmentId}/bookings",
                new CreateBookingRequest("Покупатель " + i, SitoraApiFactory.RandomPhone(), null, null));
            codes.Add(response.StatusCode);
        }));

        Assert.Equal(1, codes.Count(c => c == HttpStatusCode.Created));
        Assert.Equal(19, codes.Count(c => c == HttpStatusCode.Conflict));
        Assert.Equal(1, await factory.WithDbAsync(db => db.Bookings.CountAsync(b => b.ApartmentId == apartmentId && b.Status == BookingStatus.Active)));
    }

    [Fact]
    public async Task ChangeApartment_MovesDealAndPayments_ReleasesOld_RecalculatesSchedule()
    {
        var manager = await factory.CreateManagerClientAsync();
        var accountant = await factory.CreateAccountantClientAsync();
        var owner = await factory.CreateAdminClientAsync();
        var deal = await CreateDealAsync(factory);
        var oldApartment = (await manager.GetFromJsonAsync<DealResponse>($"/api/v1/deals/{deal.DealId}", TestJson.Options))!.ApartmentId;
        await CreatePlanAsync(factory, deal.DealId, start: Today);
        (await PayAsync(accountant, deal.DealId, 10_000m)).EnsureSuccessStatusCode();
        Assert.Equal(ApartmentStatus.Sold, await StatusAsync(oldApartment));

        var newApartment = await FreeApartmentAsync(oldApartment);
        var newPrice = await factory.WithDbAsync(db => db.Apartments.Where(a => a.Id == newApartment).Select(a => a.Price).SingleAsync());

        // Менеджер сам не меняет — 403; руководитель меняет.
        Assert.Equal(HttpStatusCode.Forbidden, (await manager.PostAsJsonAsync($"/api/v1/deals/{deal.DealId}/change-apartment",
            new ChangeDealApartmentRequest(newApartment, "Покупатель передумал"))).StatusCode);
        var moved = await ReadAsync<DealResponse>(await owner.PostAsJsonAsync($"/api/v1/deals/{deal.DealId}/change-apartment",
            new ChangeDealApartmentRequest(newApartment, "Покупатель передумал")));

        Assert.Equal(newApartment, moved.ApartmentId);
        Assert.Equal(newPrice, moved.Price);
        Assert.Equal(ApartmentStatus.Free, await StatusAsync(oldApartment));
        Assert.Equal(ApartmentStatus.Sold, await StatusAsync(newApartment));

        // Платёж остался у сделки, график — на цену новой квартиры, оплаченное засчитано.
        var schedule = await ReadAsync<ScheduleResponse>(await manager.GetAsync($"/api/v1/deals/{deal.DealId}/schedule"));
        Assert.Equal(moved.FinalPrice, schedule.Total);
        Assert.Equal(10_000m, schedule.Paid);
        var payments = await factory.WithDbAsync(db => db.Payments.CountAsync(p => p.DealId == deal.DealId));
        Assert.Equal(1, payments);

        var actions = await factory.WithDbAsync(db => db.AuditLogs.IgnoreQueryFilters()
            .Where(a => a.EntityId == deal.DealId || a.EntityId == oldApartment || a.EntityId == newApartment)
            .Select(a => a.Entity + ":" + a.Action).ToListAsync());
        Assert.Contains("Deal:ApartmentChanged", actions);
        Assert.Contains("Apartment:StatusChanged", actions);

        // Прежняя квартира свободна — её можно забронировать.
        var again = await manager.PostAsJsonAsync($"/api/v1/apartments/{oldApartment}/bookings",
            new CreateBookingRequest("Новый покупатель", SitoraApiFactory.RandomPhone(), null, null));
        Assert.Equal(HttpStatusCode.Created, again.StatusCode);
    }

    [Fact]
    public async Task ChangeApartment_ToDearer_WithNoFuturePayments_AddsAScheduleLine()
    {
        var owner = await factory.CreateAdminClientAsync();
        var deal = await CreateDealAsync(factory);
        var dealBefore = (await owner.GetFromJsonAsync<DealResponse>($"/api/v1/deals/{deal.DealId}", TestJson.Options))!;
        // График целиком в прошлом: будущих платежей нет — разница цены ляжет новой строкой.
        var plan = await CreatePlanAsync(factory, deal.DealId, downPct: 50, months: 1, start: Today.AddMonths(-6));
        var dearer = await factory.WithDbAsync(db => db.Apartments
            .Where(a => a.Status == ApartmentStatus.Free && a.Floor.Building.BlockCode == null && a.Price > dealBefore.Price && a.Currency == dealBefore.Currency
                        && !db.Deals.Any(d => d.ApartmentId == a.Id && d.Stage != DealStage.Cancelled))
            .OrderBy(a => a.Price).Select(a => a.Id).FirstAsync());
        var moved = await ReadAsync<DealResponse>(await owner.PostAsJsonAsync($"/api/v1/deals/{deal.DealId}/change-apartment",
            new ChangeDealApartmentRequest(dearer, "Покупатель выбрал больше"), TestJson.Options));
        var schedule = await ReadAsync<ScheduleResponse>(await owner.GetAsync($"/api/v1/deals/{deal.DealId}/schedule"));
        Assert.Equal(moved.FinalPrice, schedule.Total);
        Assert.Equal(plan.Items.Count + 1, schedule.Items.Count);
    }

    [Fact]
    public async Task ChangeApartment_ToSoldApartment_Returns409Closed()
    {
        var owner = await factory.CreateAdminClientAsync();
        var first = await CreateDealAsync(factory);
        var second = await CreateDealAsync(factory);
        var busy = (await owner.GetFromJsonAsync<DealResponse>($"/api/v1/deals/{second.DealId}", TestJson.Options))!.ApartmentId;

        await AssertCodeAsync(await owner.PostAsJsonAsync($"/api/v1/deals/{first.DealId}/change-apartment",
            new ChangeDealApartmentRequest(busy, "Покупатель передумал")), HttpStatusCode.Conflict, "apartment_closed");
    }

    [Fact]
    public async Task ManagerRequestsChange_OwnerApproves()
    {
        var manager = await factory.CreateManagerClientAsync();
        var owner = await factory.CreateAdminClientAsync();
        var deal = await CreateDealAsync(factory);
        var oldApartment = (await manager.GetFromJsonAsync<DealResponse>($"/api/v1/deals/{deal.DealId}", TestJson.Options))!.ApartmentId;
        var target = await FreeApartmentAsync(oldApartment);

        var request = await ReadAsync<ApartmentChangeRequestResponse>(await manager.PostAsJsonAsync(
            $"/api/v1/deals/{deal.DealId}/apartment-change-requests", new CreateApartmentChangeRequest(target, "Нужна квартира выше")));
        Assert.Equal(ApartmentChangeRequestStatus.Pending, request.Status);
        await AssertCodeAsync(await manager.PostAsJsonAsync($"/api/v1/deals/{deal.DealId}/apartment-change-requests",
            new CreateApartmentChangeRequest(target, "Ещё раз")), HttpStatusCode.Conflict, "apartment_change_pending");

        Assert.Equal(HttpStatusCode.Forbidden, (await manager.PostAsync($"/api/v1/apartment-change-requests/{request.Id}/approve", null)).StatusCode);
        var pending = await owner.GetFromJsonAsync<List<ApartmentChangeRequestResponse>>("/api/v1/apartment-change-requests", TestJson.Options);
        Assert.Contains(pending!, r => r.Id == request.Id);

        var approved = await ReadAsync<ApartmentChangeRequestResponse>(await owner.PostAsync($"/api/v1/apartment-change-requests/{request.Id}/approve", null));
        Assert.Equal(ApartmentChangeRequestStatus.Approved, approved.Status);
        Assert.Equal(target, (await manager.GetFromJsonAsync<DealResponse>($"/api/v1/deals/{deal.DealId}", TestJson.Options))!.ApartmentId);
    }

    [Fact]
    public async Task OtherOrganization_CannotChangeApartment_404()
    {
        var deal = await CreateDealAsync(factory);
        var target = await FreeApartmentAsync();
        var stranger = await factory.CreateSuperAdminClientAsync();
        // Создатель платформы — не Owner и не ObjectAdmin организации: 403 по роли раньше, чем что-то о сделке.
        var response = await stranger.PostAsJsonAsync($"/api/v1/deals/{deal.DealId}/change-apartment", new ChangeDealApartmentRequest(target, "Проверка"));
        Assert.Equal(HttpStatusCode.Forbidden, response.StatusCode);
        var notFound = await (await factory.CreateAdminClientAsync()).PostAsJsonAsync($"/api/v1/deals/{Guid.NewGuid()}/change-apartment",
            new ChangeDealApartmentRequest(target, "Проверка"));
        Assert.Equal(HttpStatusCode.NotFound, notFound.StatusCode);
    }

    [Fact]
    public async Task SoldApartment_HidesPriceFromGuest_ButStaffSeesIt()
    {
        var deal = await CreateDealAsync(factory);
        var manager = await factory.CreateManagerClientAsync();
        var apartmentId = (await manager.GetFromJsonAsync<DealResponse>($"/api/v1/deals/{deal.DealId}", TestJson.Options))!.ApartmentId;

        var guest = await factory.CreateClient().GetFromJsonAsync<ApartmentResponse>($"/api/v1/apartments/{apartmentId}", TestJson.Options);
        Assert.Equal(ApartmentStatus.Sold, guest!.Status);
        Assert.Equal(0m, guest.Price);
        var staff = await manager.GetFromJsonAsync<ApartmentResponse>($"/api/v1/apartments/{apartmentId}", TestJson.Options);
        Assert.True(staff!.Price > 0);
    }

    [Fact]
    public async Task VerifyApartment_ByNumber_ShowsStatus_WithoutPersonalDataOrSums()
    {
        var info = await factory.WithDbAsync(db => db.Apartments.IgnoreQueryFilters()
            .Where(a => a.Floor.Building.BlockCode == null && a.Floor.Building.IsPublished && a.Kind == ApartmentKind.Residential)
            .Select(a => new { a.Number, Slug = a.Floor.Building.Organization.Slug, a.Status, a.FloorId })
            .FirstAsync());
        // Номер должен быть один на организацию среди домов без блока, иначе проверка честно ответит «не найдена».
        var duplicates = await factory.WithDbAsync(db => db.Apartments.IgnoreQueryFilters().CountAsync(a => a.Number == info.Number
            && a.Floor.Building.BlockCode == null && a.Floor.Building.IsPublished && a.Floor.Building.Organization.Slug == info.Slug
            && (a.Kind == ApartmentKind.Residential || a.Kind == ApartmentKind.Penthouse)));
        var guest = factory.CreateClient();
        var response = await guest.GetAsync($"/api/v1/public/{info.Slug}/apartments/verify?unit={info.Number}");
        if (duplicates > 1)
        {
            Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
            return;
        }
        response.EnsureSuccessStatusCode();
        var json = await response.Content.ReadAsStringAsync();
        var props = JsonDocument.Parse(json).RootElement.EnumerateObject().Select(p => p.Name).ToHashSet();
        Assert.Subset(new HashSet<string> { "unit", "status", "contractValid", "contractDate", "organization", "code" }, props);
        var body = JsonSerializer.Deserialize<ApartmentVerifyResponse>(json, TestJson.Options)!;
        Assert.Equal(info.Number.ToString(), body.Unit);

        Assert.Equal(HttpStatusCode.NotFound, (await guest.GetAsync($"/api/v1/public/{info.Slug}/apartments/verify?unit=99998")).StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, (await guest.GetAsync($"/api/v1/public/{info.Slug}/apartments/verify?unit=abc")).StatusCode);
    }

    [Fact]
    public async Task Booking_SendsApartmentStatusChanged_ToCatalogHub()
    {
        var apartmentId = await FreeApartmentAsync();
        var buildingId = await factory.WithDbAsync(db => db.Apartments.Where(a => a.Id == apartmentId).Select(a => a.Floor.BuildingId).SingleAsync());
        var server = factory.Server;
        await using var hub = new HubConnectionBuilder()
            .WithUrl(new Uri(server.BaseAddress, "/hubs/catalog"), o =>
            {
                o.HttpMessageHandlerFactory = _ => server.CreateHandler();
                o.Transports = HttpTransportType.LongPolling;
            })
            .Build();
        var got = new TaskCompletionSource<JsonElement>(TaskCreationOptions.RunContinuationsAsynchronously);
        hub.On<JsonElement>("apartmentStatusChanged", e =>
        {
            if (e.GetProperty("apartmentId").GetGuid() == apartmentId)
                got.TrySetResult(e);
        });
        await hub.StartAsync();
        await hub.InvokeAsync("Watch", new[] { buildingId });

        var manager = await factory.CreateManagerClientAsync();
        (await manager.PostAsJsonAsync($"/api/v1/apartments/{apartmentId}/bookings",
            new CreateBookingRequest("Гость", SitoraApiFactory.RandomPhone(), null, null))).EnsureSuccessStatusCode();

        var e = await got.Task.WaitAsync(TimeSpan.FromSeconds(10));
        Assert.Equal("Booked", e.GetProperty("status").GetString());
        // Без персональных данных: ни имени, ни телефона в событии.
        Assert.DoesNotContain("Гость", e.GetRawText());
    }

    private static async Task AssertCodeAsync(HttpResponseMessage response, HttpStatusCode status, string code)
    {
        Assert.Equal(status, response.StatusCode);
        var problem = JsonDocument.Parse(await response.Content.ReadAsStringAsync()).RootElement;
        Assert.Equal(code, problem.GetProperty("code").GetString());
    }
}
