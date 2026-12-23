using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using Sitora.Domain.DTOs.Catalog;
using Sitora.Domain.DTOs.Sales;
using Sitora.Domain.Entities;
using Sitora.Domain.Enums;
using Sitora.Tests.Infrastructure;
using static Sitora.Tests.Infrastructure.TestScenarios;

namespace Sitora.Tests.Sales;

// KLASS_REMONT_RAQAM PR В: «Утвердить ремонт» замораживает смету; заказ застройщику — только после согласования; CRM «Ремонт»
// ведёт этапы, фото, лист закупки → «Материалы»; покупатель видит только свой заказ (чужой — 404) и подписывает приёмку —
// акт РҚ- создаётся один раз. «О компании»: цифры только из данных, без данных — нет цифр.
public class RenovationOrderTests(SitoraApiFactory factory) : IClassFixture<SitoraApiFactory>
{
    private static readonly byte[] Png = Convert.FromBase64String("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==");

    private static SaveRenovationMaterialRequest Material(RenovationCategory c, string name, decimal? price, RenovationUnit unit = RenovationUnit.M2) =>
        new(c, name, null, null, "#c8b89a", unit, price, Currency.USD, true, RenovationStyle.Modern, 0.6m, 0);

    private record Flow(Guid ApartmentId, DealResponse Deal, HttpClient Buyer, HttpClient Manager, HttpClient Content, RenovationVariantResponse Variant,
        RenovationMaterialResponse Paint, decimal Expected);

    private async Task<Flow> SentVariantAsync(string tag)
    {
        var id = await factory.WithDbAsync(db => db.Apartments
            .Where(x => x.Floor.Building.BlockCode != null && x.LayoutCode == null && x.Kind == ApartmentKind.Residential && x.Status == ApartmentStatus.Free
                        && x.Floor.Number > 3 && !db.Deals.Any(d => d.ApartmentId == x.Id && d.Stage != DealStage.Cancelled))
            .OrderByDescending(x => x.Floor.Number).ThenBy(x => x.Number).Select(x => x.Id).FirstAsync());
        var content = await factory.CreateContentClientAsync();
        var paint = await ReadAsync<RenovationMaterialResponse>(await content.PostAsJsonAsync("/api/v1/renovation-materials", Material(RenovationCategory.WallPaint, "Краска " + tag, 40m), TestJson.Options));
        var socket = await ReadAsync<RenovationMaterialResponse>(await content.PostAsJsonAsync("/api/v1/renovation-materials", Material(RenovationCategory.Sockets, "Розетка " + tag, 30m, RenovationUnit.Piece), TestJson.Options));
        var manager = await factory.CreateManagerClientAsync();
        var phone = SitoraApiFactory.RandomPhone();
        var customer = await ReadAsync<CustomerResponse>(await manager.PostAsJsonAsync("/api/v1/customers", new CreateCustomerRequest("Заказчик " + tag, phone, null, null, null)));
        var deal = await ReadAsync<DealResponse>(await manager.PostAsJsonAsync("/api/v1/deals", new CreateDealRequest(id, customer.Id, DealStage.Contract, null, null, null), TestJson.Options));
        await CreatePlanAsync(factory, deal.Id, start: Today.AddMonths(-1));
        var buyer = await factory.CreateCustomerClientAsync(phone);
        var room = (await ReadAsync<RoomAreasResponse>(await buyer.GetAsync($"/api/v1/apartments/{id}/rooms"))).Rooms.First();
        var v = await ReadAsync<RenovationVariantResponse>(await buyer.PostAsJsonAsync("/api/v1/cabinet/renovation-variants",
            new SaveRenovationVariantRequest(id, "Вариант " + tag, [new(room.Key, RenovationCategory.WallPaint, paint.Id), new(room.Key, RenovationCategory.Sockets, socket.Id, 2)]), TestJson.Options));
        var expected = Math.Round(room.Walls * 40m, 2, MidpointRounding.AwayFromZero) + 60m;
        (await buyer.PostAsync($"/api/v1/cabinet/renovation-variants/{v.Id}/send", null)).EnsureSuccessStatusCode();
        return new Flow(id, deal, buyer, manager, content, v, paint, expected);
    }

    [Fact]
    public async Task ApprovedByBuyer_IsFrozen_OrderOnlyAfterApproval_BuyerSeesOnlyOwn()
    {
        var f = await SentVariantAsync("заморозка");
        // Цена в каталоге выросла после утверждения — смета варианта и согласование по замороженной цене.
        (await f.Content.PutAsJsonAsync($"/api/v1/renovation-materials/{f.Paint.Id}", Material(RenovationCategory.WallPaint, "Краска заморозка", 99m), TestJson.Options)).EnsureSuccessStatusCode();
        var mine = (await f.Buyer.GetFromJsonAsync<RenovationVariantResponse>($"/api/v1/cabinet/renovation-variants/{f.Variant.Id}", TestJson.Options))!;
        Assert.Equal(f.Expected, Assert.Single(mine.Estimate.Totals).Sum);
        // Утверждённый вариант не меняется.
        Assert.Equal(HttpStatusCode.UnprocessableEntity, (await f.Buyer.PutAsJsonAsync($"/api/v1/cabinet/renovation-variants/{f.Variant.Id}",
            new SaveRenovationVariantRequest(f.ApartmentId, "Другой", []), TestJson.Options)).StatusCode);

        // До согласования заказа нет.
        var owner = await factory.CreateAdminClientAsync();
        Assert.DoesNotContain((await owner.GetFromJsonAsync<List<RenovationOrderResponse>>("/api/v1/renovation-orders", TestJson.Options))!, o => o.DealId == f.Deal.Id);
        Assert.Empty((await f.Buyer.GetFromJsonAsync<List<RenovationOrderResponse>>("/api/v1/cabinet/renovation-orders", TestJson.Options))!);

        var approved = await f.Manager.PostAsJsonAsync($"/api/v1/renovation-requests/{f.Variant.Id}/approve", new DecideRenovationRequest(null), TestJson.Options);
        Assert.True(approved.IsSuccessStatusCode, await approved.Content.ReadAsStringAsync());
        var deal = (await f.Manager.GetFromJsonAsync<DealResponse>($"/api/v1/deals/{f.Deal.Id}", TestJson.Options))!;
        Assert.Equal(f.Deal.Price + f.Expected, deal.Price);

        var order = Assert.Single((await owner.GetFromJsonAsync<List<RenovationOrderResponse>>("/api/v1/renovation-orders", TestJson.Options))!, o => o.DealId == f.Deal.Id);
        Assert.Equal(RenovationStage.Measure, order.Stage);
        Assert.Equal(f.Expected, order.Total);
        Assert.Contains(order.Lines, l => l.Category == RenovationCategory.WallPaint && l.Price == 40m);
        Assert.Equal("Заказчик заморозка", order.CustomerName);
        var buyerOrder = Assert.Single((await f.Buyer.GetFromJsonAsync<List<RenovationOrderResponse>>("/api/v1/cabinet/renovation-orders", TestJson.Options))!);
        Assert.Equal(order.Id, buyerOrder.Id);
        Assert.Null(buyerOrder.CustomerName);

        // Менеджер в «Ремонт» не ходит; чужой покупатель заказа не видит.
        Assert.Equal(HttpStatusCode.Forbidden, (await f.Manager.GetAsync("/api/v1/renovation-orders")).StatusCode);
        var otherPhone = SitoraApiFactory.RandomPhone();
        await f.Manager.PostAsJsonAsync("/api/v1/customers", new CreateCustomerRequest("Чужой заказчик", otherPhone, null, null, null));
        var stranger = await factory.CreateCustomerClientAsync(otherPhone);
        Assert.Empty((await stranger.GetFromJsonAsync<List<RenovationOrderResponse>>("/api/v1/cabinet/renovation-orders", TestJson.Options))!);
        Assert.Equal(HttpStatusCode.NotFound, (await stranger.PostAsync($"/api/v1/cabinet/renovation-orders/{order.Id}/accept", null)).StatusCode);
    }

    [Fact]
    public async Task Crew_RunsStages_Photos_PurchaseList_BuyerSignsAcceptance_Once()
    {
        var f = await SentVariantAsync("приёмка");
        (await f.Manager.PostAsJsonAsync($"/api/v1/renovation-requests/{f.Variant.Id}/approve", new DecideRenovationRequest(null), TestJson.Options)).EnsureSuccessStatusCode();
        var owner = await factory.CreateAdminClientAsync();
        await SetRequisitesAsync(owner);
        var order = (await owner.GetFromJsonAsync<List<RenovationOrderResponse>>("/api/v1/renovation-orders", TestJson.Options))!.Single(o => o.DealId == f.Deal.Id);

        // Срок и рабочие (только этого дома).
        var buildingId = await factory.WithDbAsync(db => db.Apartments.Where(a => a.Id == f.ApartmentId).Select(a => a.Floor.BuildingId).FirstAsync());
        var worker = await factory.WithDbAsync(async db =>
        {
            var w = new Worker { BuildingId = buildingId, FullName = "Усто Ремонт", Specialty = "Отделочник" };
            db.Workers.Add(w);
            await db.SaveChangesAsync();
            return w.Id;
        });
        var updated = await ReadAsync<RenovationOrderResponse>(await f.Content.PutAsJsonAsync($"/api/v1/renovation-orders/{order.Id}",
            new UpdateRenovationOrderRequest(Today.AddMonths(2), [worker]), TestJson.Options));
        Assert.Equal("Усто Ремонт", Assert.Single(updated.Workers).FullName);
        Assert.Equal(HttpStatusCode.UnprocessableEntity, (await f.Content.PutAsJsonAsync($"/api/v1/renovation-orders/{order.Id}",
            new UpdateRenovationOrderRequest(null, [Guid.NewGuid()]), TestJson.Options)).StatusCode);

        // Фото этапа с датой: видит и сотрудник, и покупатель.
        using var form = new MultipartFormDataContent();
        var file = new ByteArrayContent(Png);
        file.Headers.ContentType = new MediaTypeHeaderValue("image/png");
        form.Add(file, "file", "zamer.png");
        form.Add(new StringContent("Measure"), "stage");
        form.Add(new StringContent(Today.ToString("yyyy-MM-dd")), "takenOn");
        var photo = await ReadAsync<RenovationOrderPhotoResponse>(await f.Content.PostAsync($"/api/v1/renovation-orders/{order.Id}/photos", form));
        Assert.Equal(RenovationStage.Measure, photo.Stage);
        var buyerOrder = Assert.Single((await f.Buyer.GetFromJsonAsync<List<RenovationOrderResponse>>("/api/v1/cabinet/renovation-orders", TestJson.Options))!);
        var buyerPhoto = Assert.Single(buyerOrder.Photos);
        Assert.Equal(Png, await f.Buyer.GetByteArrayAsync(buyerPhoto.Url));

        // Лист закупки → «Материалы» квартиры, один раз.
        var list = await ReadAsync<RenovationPurchaseListResponse>(await f.Content.GetAsync($"/api/v1/renovation-orders/{order.Id}/purchase-list"));
        Assert.Equal(f.Expected, Assert.Single(list.Totals).Sum);
        (await f.Content.PostAsync($"/api/v1/renovation-orders/{order.Id}/purchase-list/to-materials", null)).EnsureSuccessStatusCode();
        Assert.Equal(HttpStatusCode.Conflict, (await f.Content.PostAsync($"/api/v1/renovation-orders/{order.Id}/purchase-list/to-materials", null)).StatusCode);
        Assert.Equal(2, await factory.WithDbAsync(db => db.ConstructionMaterials.IgnoreQueryFilters().CountAsync(m => m.ApartmentId == f.ApartmentId)));

        // Приёмку до этапа «Приёмка» не подписать; «Принят» сотрудник не ставит.
        var early = await f.Buyer.PostAsync($"/api/v1/cabinet/renovation-orders/{order.Id}/accept", null);
        Assert.Equal("renovation_not_at_acceptance", JsonDocument.Parse(await early.Content.ReadAsStringAsync()).RootElement.GetProperty("code").GetString());
        Assert.Equal(HttpStatusCode.UnprocessableEntity, (await f.Content.PostAsJsonAsync($"/api/v1/renovation-orders/{order.Id}/stage",
            new ChangeRenovationStageRequest(RenovationStage.Done), TestJson.Options)).StatusCode);
        foreach (var s in new[] { RenovationStage.Purchase, RenovationStage.Rough, RenovationStage.Finishing, RenovationStage.Acceptance })
            (await f.Content.PostAsJsonAsync($"/api/v1/renovation-orders/{order.Id}/stage", new ChangeRenovationStageRequest(s), TestJson.Options)).EnsureSuccessStatusCode();
        Assert.True(await factory.WithDbAsync(db => db.BuyerMessages.IgnoreQueryFilters().AnyAsync(m => m.DealId == f.Deal.Id && m.Event == BuyerEvents.RenovationStage)));

        var accepted = await f.Buyer.PostAsync($"/api/v1/cabinet/renovation-orders/{order.Id}/accept", null);
        Assert.True(accepted.IsSuccessStatusCode, await accepted.Content.ReadAsStringAsync());
        var done = await ReadAsync<RenovationOrderResponse>(accepted);
        Assert.Equal(RenovationStage.Done, done.Stage);
        Assert.NotNull(done.AcceptanceDocumentId);
        // Повтор — тот же акт, не второй.
        var again = await ReadAsync<RenovationOrderResponse>(await f.Buyer.PostAsync($"/api/v1/cabinet/renovation-orders/{order.Id}/accept", null));
        Assert.Equal(done.AcceptanceDocumentId, again.AcceptanceDocumentId);
        var docs = await factory.WithDbAsync(db => db.Documents.IgnoreQueryFilters().Where(d => d.TriggerKey == $"renovation-accept:{order.Id:N}").Select(d => d.ContractNumber).ToListAsync());
        Assert.StartsWith("РҚ-", Assert.Single(docs));
        // Принятый заказ закрыт для изменений.
        Assert.Equal(HttpStatusCode.UnprocessableEntity, (await f.Content.PostAsJsonAsync($"/api/v1/renovation-orders/{order.Id}/stage",
            new ChangeRenovationStageRequest(RenovationStage.Rough), TestJson.Options)).StatusCode);
    }

    [Fact]
    public async Task Company_NumbersOnlyFromData_EmptyOrgHasNone_OnlyOwnerEdits()
    {
        // Организация без описания, объектов и домов — ни цифр, ни объектов.
        var slug = "co-" + Guid.NewGuid().ToString("N")[..10];
        await factory.WithDbAsync(async db =>
        {
            db.Organizations.Add(new Organization { Name = "Пустой застройщик", Slug = slug });
            await db.SaveChangesAsync();
        });
        var empty = await ReadAsync<PublicCompanyResponse>(await factory.CreateClient().GetAsync($"/api/v1/public/{slug}/company"));
        Assert.Null(empty.Stats);
        Assert.Null(empty.About);
        Assert.Empty(empty.Projects);

        var manager = await factory.CreateManagerClientAsync();
        Assert.Equal(HttpStatusCode.Forbidden, (await manager.PutAsJsonAsync("/api/v1/owner/company",
            new CompanyProfileDto("Текст", null, null, 2010, true, true, true, true), TestJson.Options)).StatusCode);

        var owner = await factory.CreateAdminClientAsync();
        await ReadAsync<CompanyAdminResponse>(await owner.PutAsJsonAsync("/api/v1/owner/company",
            new CompanyProfileDto("Строим в Душанбе", "Дар Душанбе месозем", null, 2012, true, true, true, false), TestJson.Options));
        var admin = await ReadAsync<CompanyAdminResponse>(await owner.PostAsJsonAsync("/api/v1/owner/company/projects",
            new SaveCompanyProjectRequest("ЖК Тест-сдан", null, null, "ул. Тестовая, 1", 2019, 120, CompanyProjectStatus.Completed, 0), TestJson.Options));
        await owner.PostAsJsonAsync("/api/v1/owner/company/projects",
            new SaveCompanyProjectRequest("ЖК Тест-строится", null, null, null, 2027, 80, CompanyProjectStatus.UnderConstruction, 1), TestJson.Options);
        Assert.Equal(HttpStatusCode.UnprocessableEntity, (await owner.PostAsJsonAsync("/api/v1/owner/company/projects",
            new SaveCompanyProjectRequest("Сдан в будущем", null, null, null, Today.Year + 2, 10, CompanyProjectStatus.Completed, 2), TestJson.Options)).StatusCode);
        Assert.True(await factory.WithDbAsync(db => db.AuditLogs.IgnoreQueryFilters().AnyAsync(a => a.EntityId == admin.Projects[0].Id && a.Action == "Created")));

        // Дома платформы выключены галочкой — цифры только из своих объектов (могли остаться от других тестов — считаем по ним).
        var orgSlug = await factory.WithDbAsync(db => db.Organizations.IgnoreQueryFilters().Where(o => o.Id == Organization.DefaultId).Select(o => o.Slug).FirstAsync());
        var site = await ReadAsync<PublicCompanyResponse>(await factory.CreateClient().GetAsync($"/api/v1/public/{orgSlug}/company"));
        Assert.Equal("Строим в Душанбе", site.About);
        Assert.Equal(2012, site.FoundedYear);
        Assert.DoesNotContain(site.Projects, p => p.OnPlatform);
        Assert.NotNull(site.Stats);
        Assert.Equal(site.Projects.Count(p => p.Status == CompanyProjectStatus.Completed), site.Stats!.CompletedBuildings);
        Assert.Equal(site.Projects.Where(p => p.Status == CompanyProjectStatus.Completed).Sum(p => p.ApartmentsCount ?? 0), site.Stats.CompletedApartments);

        // Галочка «строится» снята — этой цифры нет.
        await owner.PutAsJsonAsync("/api/v1/owner/company", new CompanyProfileDto("Строим в Душанбе", null, null, 2012, true, true, false, true), TestJson.Options);
        var tg = new HttpRequestMessage(HttpMethod.Get, $"/api/v1/public/{orgSlug}/company");
        tg.Headers.AcceptLanguage.ParseAdd("tg");
        var withPlatform = await ReadAsync<PublicCompanyResponse>(await factory.CreateClient().SendAsync(tg));
        Assert.Null(withPlatform.Stats!.UnderConstruction);
        Assert.Contains(withPlatform.Projects, p => p.OnPlatform);
    }
}
