using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using Microsoft.EntityFrameworkCore;
using Sitora.Domain.DTOs.Auth;
using Sitora.Domain.DTOs.Catalog;
using Sitora.Domain.DTOs.Common;
using Sitora.Domain.DTOs.Sales;
using Sitora.Domain.DTOs.Wallets;
using Sitora.Domain.Entities;
using Sitora.Tests.Infrastructure;

namespace Sitora.Tests.Sales;

// Клиент «без дома» (сам зарегистрировался, сделок нет) — ничей: его, его кошелёк и его обращения видят все сотрудники
// продаж организации, и руководитель части домов тоже. Как только дом известен — обычное правило по домам.
public class CustomerNoBuildingTests(SitoraApiFactory factory) : IClassFixture<SitoraApiFactory>
{
    private record Buyer(HttpClient Client, string Email, string Phone, string Name);

    // Регистрация на сайте с подтверждением почты — как у настоящего покупателя.
    private async Task<Buyer> RegisterAsync()
    {
        var email = $"nb{Guid.NewGuid():N}@customers.test";
        var phone = SitoraApiFactory.RandomPhone();
        var name = $"Без Дома {Guid.NewGuid():N}"[..20];
        var client = factory.CreateClient();
        (await client.PostAsJsonAsync("/api/v1/auth/customer/register",
            new CustomerRegisterRequest(name, email, phone, SitoraApiFactory.CustomerTestPin, Organization.DefaultSlug))).EnsureSuccessStatusCode();
        var confirmed = await client.PostAsJsonAsync("/api/v1/auth/customer/confirm", new CustomerConfirmRequest(email, factory.Email.LastCode(email)!));
        confirmed.EnsureSuccessStatusCode();
        var auth = await confirmed.Content.ReadFromJsonAsync<AuthResponse>();
        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", auth!.AccessToken);
        return new Buyer(client, email, phone, name);
    }

    private Task<Guid> DefaultBuildingAsync() => factory.WithDbAsync(db => db.Buildings.IgnoreQueryFilters()
        .Where(b => b.OrganizationId == Organization.DefaultId).OrderBy(b => b.CreatedAt).Select(b => b.Id).FirstAsync());

    private static async Task<Guid> NewBuildingAsync(HttpClient owner) =>
        (await TestScenarios.ReadAsync<BuildingResponse>(await owner.PostAsJsonAsync("/api/v1/buildings",
            new SaveBuildingRequest($"Дом {Guid.NewGuid():N}"[..20], "Хона", "ул. Соседняя, 3", 9, null, null)))).Id;

    private async Task<HttpClient> ObjectAdminAsync(HttpClient owner, Guid building)
    {
        var email = $"object-{Guid.NewGuid():N}@sitora.local";
        (await owner.PostAsJsonAsync("/api/v1/users", new CreateUserRequest(email, "Админ дома", "ObjectAdmin", null, null, [building]))).EnsureSuccessStatusCode();
        return await factory.CreateStaffClientAsync(email);
    }

    private async Task<HttpClient> OwnerOfOrganizationBAsync()
    {
        var platform = await factory.CreateSuperAdminClientAsync();
        var slug = $"nb-{Guid.NewGuid():N}"[..20];
        var ownerEmail = $"owner-{slug}@b.test";
        (await platform.PostAsJsonAsync("/api/v1/platform/organizations", new CreateOrganizationRequest("Застройщик B", slug, ownerEmail, "Владелец B"))).EnsureSuccessStatusCode();
        return await factory.CreateStaffClientAsync(ownerEmail);
    }

    private static async Task<List<CustomerListItem>> CustomersAsync(HttpClient staff, string phone, bool noBuilding = false) =>
        (await staff.GetFromJsonAsync<PagedResult<CustomerListItem>>(
            $"/api/v1/customers?pageSize=100&search={Uri.EscapeDataString(phone[^7..])}{(noBuilding ? "&noBuilding=true" : "")}", TestJson.Options))!
        .Items.Where(c => c.Phone == phone).ToList();

    [Fact]
    public async Task SelfRegistered_WithoutBuilding_SeenBySalesStaff_NotByOtherOrganization()
    {
        var buyer = await RegisterAsync();
        var owner = await factory.CreateAdminClientAsync();
        var objectAdmin = await ObjectAdminAsync(owner, await DefaultBuildingAsync());
        var manager = await factory.CreateManagerClientAsync();

        foreach (var staff in new[] { owner, objectAdmin, manager })
        {
            var item = Assert.Single(await CustomersAsync(staff, buyer.Phone));
            Assert.Null(item.HomeBuildingId);
            Assert.Single(await CustomersAsync(staff, buyer.Phone, noBuilding: true));
            Assert.Equal(HttpStatusCode.OK, (await staff.GetAsync($"/api/v1/customers/{item.Id}")).StatusCode);
        }

        var other = await OwnerOfOrganizationBAsync();
        Assert.Empty(await CustomersAsync(other, buyer.Phone));
        var id = (await CustomersAsync(owner, buyer.Phone))[0].Id;
        Assert.Equal(HttpStatusCode.NotFound, (await other.GetAsync($"/api/v1/customers/{id}")).StatusCode);

        // «Без дома» не показывает клиентов с домом.
        var withHome = await TestScenarios.CreateDealAsync(factory);
        Assert.DoesNotContain(withHome.CustomerId, (await owner.GetFromJsonAsync<PagedResult<CustomerListItem>>(
            "/api/v1/customers?pageSize=100&noBuilding=true", TestJson.Options))!.Items.Select(c => c.Id));
    }

    [Fact]
    public async Task Registration_NotifiesOwnerAndObjectAdmin_InBell_NotManager()
    {
        var owner = await factory.CreateAdminClientAsync();
        var objectAdmin = await ObjectAdminAsync(owner, await NewBuildingAsync(owner));
        var buyer = await RegisterAsync();
        var text = $"Новый покупатель: {buyer.Name}, {buyer.Phone}";

        foreach (var leader in new[] { owner, objectAdmin })
        {
            var bell = await leader.GetFromJsonAsync<NotificationListResponse>("/api/v1/notifications", TestJson.Options);
            var note = Assert.Single(bell!.Items, n => n.Text == text);
            Assert.Equal("new_customer", note.Kind);
        }
        var managerBell = await (await factory.CreateManagerClientAsync()).GetFromJsonAsync<NotificationListResponse>("/api/v1/notifications", TestJson.Options);
        Assert.DoesNotContain(managerBell!.Items, n => n.Text == text);

        // Повторное подтверждение не проходит, повторный вход уведомлений не добавляет.
        await factory.CreateEmailClientAsync(buyer.Email);
        var count = await factory.WithDbAsync(db => db.Notifications.CountAsync(n => n.Text == text));
        var leaders = await factory.WithDbAsync(db => db.Notifications.Where(n => n.Text == text).Select(n => n.UserId).Distinct().CountAsync());
        Assert.Equal(leaders, count);
    }

    [Fact]
    public async Task WalletAndCabinetLead_WithoutBuilding_SeenByObjectAdminOfAnyBuilding()
    {
        var buyer = await RegisterAsync();
        await TestScenarios.ReadAsync<WalletResponse>(await buyer.Client.GetAsync("/api/v1/cabinet/wallet"));
        (await buyer.Client.PostAsJsonAsync("/api/v1/cabinet/requests", new CabinetRequestCreate("Подберите 2-комнатную"))).EnsureSuccessStatusCode();

        var owner = await factory.CreateAdminClientAsync();
        var objectAdmin = await ObjectAdminAsync(owner, await NewBuildingAsync(owner));
        var customerId = (await CustomersAsync(owner, buyer.Phone))[0].Id;

        foreach (var staff in new[] { owner, objectAdmin })
        {
            var wallets = await staff.GetFromJsonAsync<PagedResult<WalletListItem>>("/api/v1/wallets?pageSize=100", TestJson.Options);
            Assert.Contains(customerId, wallets!.Items.Select(w => w.CustomerId));
            var leads = await staff.GetFromJsonAsync<PagedResult<LeadResponse>>("/api/v1/leads?pageSize=100&noBuilding=true", TestJson.Options);
            var lead = Assert.Single(leads!.Items, l => l.Phone == buyer.Phone);
            Assert.Null(lead.BuildingId);
        }
        var manager = await factory.CreateManagerClientAsync();
        Assert.Contains((await manager.GetFromJsonAsync<PagedResult<LeadResponse>>("/api/v1/leads?pageSize=100", TestJson.Options))!.Items,
            l => l.Phone == buyer.Phone);

        var other = await OwnerOfOrganizationBAsync();
        Assert.DoesNotContain(customerId, (await other.GetFromJsonAsync<PagedResult<WalletListItem>>("/api/v1/wallets?pageSize=100", TestJson.Options))!
            .Items.Select(w => w.CustomerId));
        Assert.DoesNotContain((await other.GetFromJsonAsync<PagedResult<LeadResponse>>("/api/v1/leads?pageSize=100", TestJson.Options))!.Items,
            l => l.Phone == buyer.Phone);
    }

    [Fact]
    public async Task CustomerOfBuildingB_HiddenFromObjectAdminOfA_WithWalletAndLead()
    {
        var owner = await factory.CreateAdminClientAsync();
        var buildingA = await NewBuildingAsync(owner);
        var buildingB = await NewBuildingAsync(owner);
        var adminA = await ObjectAdminAsync(owner, buildingA);

        var buyer = await RegisterAsync();
        await TestScenarios.ReadAsync<WalletResponse>(await buyer.Client.GetAsync("/api/v1/cabinet/wallet"));
        var customerId = (await CustomersAsync(owner, buyer.Phone))[0].Id;

        // Руководитель дома A не переводит клиента в чужой дом: дом B ему не виден.
        Assert.Equal(HttpStatusCode.NotFound, (await adminA.PutAsJsonAsync($"/api/v1/customers/{customerId}/building",
            new SetCustomerBuildingRequest(buildingB))).StatusCode);
        // Менеджер дом не выбирает.
        Assert.Equal(HttpStatusCode.Forbidden, (await (await factory.CreateManagerClientAsync()).PutAsJsonAsync(
            $"/api/v1/customers/{customerId}/building", new SetCustomerBuildingRequest(buildingB))).StatusCode);

        var set = await TestScenarios.ReadAsync<CustomerResponse>(await owner.PutAsJsonAsync($"/api/v1/customers/{customerId}/building",
            new SetCustomerBuildingRequest(buildingB)));
        Assert.Equal(buildingB, set.HomeBuildingId);
        Assert.Contains("HomeBuildingSet", await factory.WithDbAsync(db => db.AuditLogs
            .Where(l => l.Entity == "Customer" && l.EntityId == customerId).Select(l => l.Action).ToListAsync()));

        Assert.Empty(await CustomersAsync(adminA, buyer.Phone));
        Assert.Equal(HttpStatusCode.NotFound, (await adminA.GetAsync($"/api/v1/customers/{customerId}")).StatusCode);
        Assert.DoesNotContain(customerId, (await adminA.GetFromJsonAsync<PagedResult<WalletListItem>>("/api/v1/wallets?pageSize=100", TestJson.Options))!
            .Items.Select(w => w.CustomerId));
        Assert.Single(await CustomersAsync(await ObjectAdminAsync(owner, buildingB), buyer.Phone));

        // Обращение покупателя с домом B — заявка дома B: руководитель A её не видит.
        (await buyer.Client.PostAsJsonAsync("/api/v1/cabinet/requests", new CabinetRequestCreate("Вопрос по дому B"))).EnsureSuccessStatusCode();
        var lead = Assert.Single((await owner.GetFromJsonAsync<PagedResult<LeadResponse>>("/api/v1/leads?pageSize=100", TestJson.Options))!.Items,
            l => l.Phone == buyer.Phone);
        Assert.Equal(buildingB, lead.BuildingId);
        Assert.DoesNotContain((await adminA.GetFromJsonAsync<PagedResult<LeadResponse>>("/api/v1/leads?pageSize=100", TestJson.Options))!.Items,
            l => l.Phone == buyer.Phone);
    }

    [Fact]
    public async Task Booking_SetsHomeBuilding_ButNeverOverwritesExisting()
    {
        // Покупатель без дома бронирует на сайте: дом — дом квартиры.
        var buyer = await RegisterAsync();
        var apartmentId = await factory.FindFreeApartmentAsync();
        var apartmentBuilding = await factory.WithDbAsync(db => db.Apartments.IgnoreQueryFilters()
            .Where(a => a.Id == apartmentId).Select(a => a.Floor.BuildingId).SingleAsync());
        (await buyer.Client.PostAsJsonAsync($"/api/v1/apartments/{apartmentId}/bookings",
            new CreateBookingRequest(buyer.Name, buyer.Phone, null, null))).EnsureSuccessStatusCode();
        Assert.Equal(apartmentBuilding, await HomeAsync(buyer.Phone));

        // Клиент с домом B, бронь менеджером в другом доме: дом остаётся B.
        var owner = await factory.CreateAdminClientAsync();
        var buildingB = await NewBuildingAsync(owner);
        var phone = SitoraApiFactory.RandomPhone();
        var customer = await TestScenarios.ReadAsync<CustomerResponse>(await owner.PostAsJsonAsync("/api/v1/customers",
            new CreateCustomerRequest("Клиент дома B", phone, null, null, null, buildingB)));
        var otherApartment = await factory.FindFreeApartmentAsync();
        (await owner.PostAsJsonAsync($"/api/v1/apartments/{otherApartment}/bookings",
            new CreateBookingRequest(null, null, customer.Id, null))).EnsureSuccessStatusCode();
        Assert.Equal(buildingB, await HomeAsync(phone));
    }

    [Fact]
    public async Task Deal_SetsHomeBuilding_ForCustomerWithout()
    {
        var owner = await factory.CreateAdminClientAsync();
        var phone = SitoraApiFactory.RandomPhone();
        var customer = await TestScenarios.ReadAsync<CustomerResponse>(await owner.PostAsJsonAsync("/api/v1/customers",
            new CreateCustomerRequest("Клиент без дома", phone, null, null, null)));
        Assert.Null(customer.HomeBuildingId);
        var apartmentId = await factory.FindFreeApartmentAsync();
        (await owner.PostAsJsonAsync("/api/v1/deals",
            new CreateDealRequest(apartmentId, customer.Id, null, null, null, null), TestJson.Options)).EnsureSuccessStatusCode();
        var building = await factory.WithDbAsync(db => db.Apartments.IgnoreQueryFilters()
            .Where(a => a.Id == apartmentId).Select(a => a.Floor.BuildingId).SingleAsync());
        Assert.Equal(building, await HomeAsync(phone));
    }

    private static async Task<List<CustomerListItem>> SegmentAsync(HttpClient staff, string segment, string phone) =>
        (await staff.GetFromJsonAsync<PagedResult<CustomerListItem>>(
            $"/api/v1/customers?pageSize=100&segment={segment}&search={Uri.EscapeDataString(phone[^7..])}", TestJson.Options))!
        .Items.Where(c => c.Phone == phone).ToList();

    [Fact]
    public async Task Tabs_NewUntilBookingLeadOrDeal_ThenBuyers_ComputedOnTheFly()
    {
        var owner = await factory.CreateAdminClientAsync();
        var objectAdmin = await ObjectAdminAsync(owner, await DefaultBuildingAsync());
        var manager = await factory.CreateManagerClientAsync();

        // Только зарегистрировался — «Новые», не «Покупатели».
        var booked = await RegisterAsync();
        foreach (var staff in new[] { owner, objectAdmin, manager })
        {
            Assert.False(Assert.Single(await SegmentAsync(staff, "new", booked.Phone)).IsBuyer);
            Assert.Empty(await SegmentAsync(staff, "buyers", booked.Phone));
        }

        // Бронь из кабинета — сам переходит в «Покупатели».
        (await booked.Client.PostAsJsonAsync($"/api/v1/apartments/{await factory.FindFreeApartmentAsync()}/bookings",
            new CreateBookingRequest(booked.Name, booked.Phone, null, null))).EnsureSuccessStatusCode();
        Assert.Empty(await SegmentAsync(objectAdmin, "new", booked.Phone));
        Assert.True(Assert.Single(await SegmentAsync(objectAdmin, "buyers", booked.Phone)).IsBuyer);

        // «Написать менеджеру» — тоже заявка.
        var wrote = await RegisterAsync();
        (await wrote.Client.PostAsJsonAsync("/api/v1/cabinet/requests", new CabinetRequestCreate("Перезвоните"))).EnsureSuccessStatusCode();
        Assert.Single(await SegmentAsync(manager, "buyers", wrote.Phone));

        // «Создать заявку» из CRM по телефону клиента.
        var called = await RegisterAsync();
        Assert.Single(await SegmentAsync(manager, "new", called.Phone));
        (await manager.PostAsJsonAsync("/api/v1/leads", new CreateLeadRequest(called.Name, called.Phone, null, Sitora.Domain.Enums.LeadSource.Office, "звонок"),
            TestJson.Options)).EnsureSuccessStatusCode();
        Assert.Empty(await SegmentAsync(manager, "new", called.Phone));
        Assert.Single(await SegmentAsync(manager, "buyers", called.Phone));

        // Сделка (клиент из CRM, без брони и заявки).
        var phone = SitoraApiFactory.RandomPhone();
        var customer = await TestScenarios.ReadAsync<CustomerResponse>(await owner.PostAsJsonAsync("/api/v1/customers",
            new CreateCustomerRequest("Клиент со сделкой", phone, null, null, null)));
        Assert.Single(await SegmentAsync(owner, "new", phone));
        (await owner.PostAsJsonAsync("/api/v1/deals", new CreateDealRequest(await factory.FindFreeApartmentAsync(), customer.Id, null, null, null, null),
            TestJson.Options)).EnsureSuccessStatusCode();
        Assert.Single(await SegmentAsync(owner, "buyers", phone));

        Assert.False((await owner.GetAsync("/api/v1/customers?segment=xyz")).IsSuccessStatusCode);
    }

    [Fact]
    public async Task AssignManager_LeaderAnyone_ManagerOnlySelf_StaysInNew()
    {
        var owner = await factory.CreateAdminClientAsync();
        var objectAdmin = await ObjectAdminAsync(owner, await NewBuildingAsync(owner));
        var manager = await factory.CreateManagerClientAsync();
        var managerId = await factory.WithDbAsync(db => db.Users.Where(u => u.Email == SitoraApiFactory.ManagerEmail).Select(u => u.Id).SingleAsync());
        var adminId = await factory.WithDbAsync(db => db.Users.Where(u => u.Email == SitoraApiFactory.AdminEmail).Select(u => u.Id).SingleAsync());
        var buyer = await RegisterAsync();
        var id = Assert.Single(await SegmentAsync(owner, "new", buyer.Phone)).Id;

        // Менеджер не назначает другого, но берёт себе.
        Assert.Equal(HttpStatusCode.Forbidden, (await manager.PutAsJsonAsync($"/api/v1/customers/{id}/manager", new SetCustomerManagerRequest(adminId))).StatusCode);
        Assert.Equal(managerId, (await TestScenarios.ReadAsync<CustomerResponse>(
            await manager.PutAsJsonAsync($"/api/v1/customers/{id}/manager", new SetCustomerManagerRequest(managerId)))).ManagerId);

        // Руководитель дома назначает владельца; клиент остаётся в «Новых», с именем ответственного.
        (await objectAdmin.PutAsJsonAsync($"/api/v1/customers/{id}/manager", new SetCustomerManagerRequest(adminId))).EnsureSuccessStatusCode();
        var item = Assert.Single(await SegmentAsync(owner, "new", buyer.Phone));
        Assert.Equal(adminId, item.ManagerId);
        Assert.False(string.IsNullOrEmpty(item.ManagerName));
        Assert.Contains("ManagerAssigned", await factory.WithDbAsync(db => db.AuditLogs
            .Where(l => l.Entity == "Customer" && l.EntityId == id).Select(l => l.Action).ToListAsync()));

        // Сотрудник другой организации и покупатель — не ответственные.
        Assert.False((await owner.PutAsJsonAsync($"/api/v1/customers/{id}/manager", new SetCustomerManagerRequest(Guid.NewGuid()))).IsSuccessStatusCode);
        Assert.Equal(HttpStatusCode.NotFound, (await (await OwnerOfOrganizationBAsync()).PutAsJsonAsync($"/api/v1/customers/{id}/manager",
            new SetCustomerManagerRequest(null))).StatusCode);
    }

    [Fact]
    public async Task Export_PerTab_IsExcel()
    {
        var owner = await factory.CreateAdminClientAsync();
        await RegisterAsync();
        foreach (var segment in new[] { "new", "buyers" })
        {
            var response = await owner.GetAsync($"/api/v1/customers/export.xlsx?segment={segment}");
            Assert.Equal(HttpStatusCode.OK, response.StatusCode);
            Assert.Equal("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", response.Content.Headers.ContentType!.MediaType);
            var bytes = await response.Content.ReadAsByteArrayAsync();
            Assert.Equal((byte)'P', bytes[0]);
        }
        Assert.Equal(HttpStatusCode.Forbidden, (await (await factory.CreateContentClientAsync()).GetAsync("/api/v1/customers/export.xlsx")).StatusCode);
    }

    private Task<Guid?> HomeAsync(string phone) => factory.WithDbAsync(db => db.Customers.IgnoreQueryFilters()
        .Where(c => c.Phone == phone).Select(c => c.HomeBuildingId).SingleAsync());
}
