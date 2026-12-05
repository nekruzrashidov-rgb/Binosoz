using System.Net;
using System.Net.Http.Json;
using Microsoft.EntityFrameworkCore;
using Sitora.Domain.DTOs.Auth;
using Sitora.Domain.DTOs.Common;
using Sitora.Domain.DTOs.Sales;
using Sitora.Domain.DTOs.Wallets;
using Sitora.Domain.Entities;
using Sitora.Domain.Enums;
using Sitora.Tests.Infrastructure;

namespace Sitora.Tests.Sales;

// Кабинет нового покупателя (без сделки): бронь с сайта под своим входом видна в кабинете, дома для «Хода стройки»,
// кошелёк без сделки, «Написать менеджеру» — заявка с источником «Кабинет», которую видит CRM.
public class CabinetNewBuyerTests(SitoraApiFactory factory) : IClassFixture<SitoraApiFactory>
{
    private async Task<(HttpClient Client, string Phone)> NewBuyerAsync()
    {
        var email = $"new{Guid.NewGuid():N}@customers.test";
        var phone = SitoraApiFactory.RandomPhone();
        (await factory.CreateClient().PostAsJsonAsync("/api/v1/auth/customer/register",
            new CustomerRegisterRequest("Новый Покупатель", email, phone, SitoraApiFactory.CustomerTestPin, Organization.DefaultSlug))).EnsureSuccessStatusCode();
        return (await factory.CreateEmailClientAsync(email), phone);
    }

    [Fact]
    public async Task BookingOnSite_UnderOwnSignIn_IsInOverview_WithBuildingsAndWallet()
    {
        var (client, phone) = await NewBuyerAsync();
        var empty = await TestScenarios.ReadAsync<CabinetOverviewResponse>(await client.GetAsync("/api/v1/cabinet/overview"));
        Assert.False(empty.HasDeals);
        Assert.Empty(empty.Bookings!);
        Assert.NotEmpty(empty.Buildings!);

        var apartmentId = await factory.FindFreeApartmentAsync();
        (await client.PostAsJsonAsync($"/api/v1/apartments/{apartmentId}/bookings",
            new CreateBookingRequest("Новый Покупатель", phone, null, null))).EnsureSuccessStatusCode();

        var overview = await TestScenarios.ReadAsync<CabinetOverviewResponse>(await client.GetAsync("/api/v1/cabinet/overview"));
        Assert.False(overview.HasDeals);
        var booking = Assert.Single(overview.Bookings!);
        Assert.Equal(apartmentId, booking.ApartmentId);
        Assert.True(booking.Price > 0);
        Assert.InRange(booking.ExpiresAt, DateTime.UtcNow.AddHours(47), DateTime.UtcNow.AddHours(49));
        // Бронь — и карточки покупателя, и заявки (менеджер видит её как раньше).
        var row = await factory.WithDbAsync(db => db.Bookings.IgnoreQueryFilters().Where(b => b.Id == booking.BookingId)
            .Select(b => new { HasCustomer = b.CustomerId != null, HasLead = b.LeadId != null }).SingleAsync());
        Assert.True(row.HasCustomer && row.HasLead);

        // Вторая бронь тем же покупателем — 409, как и с тем же телефоном.
        var second = await client.PostAsJsonAsync($"/api/v1/apartments/{await factory.FindFreeApartmentAsync()}/bookings",
            new CreateBookingRequest("Новый Покупатель", SitoraApiFactory.RandomPhone(), null, null));
        Assert.Equal(HttpStatusCode.Conflict, second.StatusCode);

        // Кошелёк открывается и без сделки.
        var wallet = await TestScenarios.ReadAsync<WalletResponse>(await client.GetAsync("/api/v1/cabinet/wallet"));
        Assert.False(string.IsNullOrWhiteSpace(wallet.CardMask));
    }

    [Fact]
    public async Task WriteToManager_WithoutDeal_CreatesCabinetLead_SeenInCrm()
    {
        var (client, phone) = await NewBuyerAsync();
        var sent = await client.PostAsJsonAsync("/api/v1/cabinet/requests", new CabinetRequestCreate("Хочу посмотреть 2-комнатную на 10 этаже"));
        Assert.Equal(HttpStatusCode.Created, sent.StatusCode);

        var mine = await TestScenarios.ReadAsync<List<CabinetRequestResponse>>(await client.GetAsync("/api/v1/cabinet/requests"));
        Assert.Equal("Хочу посмотреть 2-комнатную на 10 этаже", Assert.Single(mine).Text);

        var manager = await factory.CreateManagerClientAsync();
        var leads = await TestScenarios.ReadAsync<PagedResult<LeadResponse>>(await manager.GetAsync("/api/v1/leads?pageSize=100"));
        var lead = Assert.Single(leads.Items, l => l.Phone == phone);
        Assert.Equal(LeadSource.Cabinet, lead.Source);
        Assert.Equal("Новый Покупатель", lead.Name);
        Assert.Equal(LeadStatus.New, lead.Status);

        // Пустое сообщение — 400; гость не может назваться «Кабинетом».
        Assert.Equal(HttpStatusCode.BadRequest, (await client.PostAsJsonAsync("/api/v1/cabinet/requests", new CabinetRequestCreate(" "))).StatusCode);
        var guest = await factory.CreateClient().PostAsJsonAsync("/api/v1/leads", new { name = "Гость", phone = SitoraApiFactory.RandomPhone(), source = "Cabinet" });
        Assert.Equal(HttpStatusCode.BadRequest, guest.StatusCode);

        // Не больше 5 обращений за сутки.
        for (var i = 0; i < 4; i++)
            (await client.PostAsJsonAsync("/api/v1/cabinet/requests", new CabinetRequestCreate("Ещё вопрос " + i))).EnsureSuccessStatusCode();
        Assert.Equal(HttpStatusCode.UnprocessableEntity, (await client.PostAsJsonAsync("/api/v1/cabinet/requests", new CabinetRequestCreate("Шестой"))).StatusCode);
    }
}
