using System.Net;
using System.Net.Http.Json;
using Microsoft.EntityFrameworkCore;
using Sitora.Domain.DTOs.Auth;
using Sitora.Domain.DTOs.Catalog;
using Sitora.Domain.DTOs.Platform;
using Sitora.Domain.DTOs.Workers;
using Sitora.Domain.Entities;
using Sitora.Infrastructure.Data;
using Sitora.Tests.Infrastructure;

namespace Sitora.Tests.Construction;

// Рабочие (усто) и явка: только владелец и админ объекта своего дома; одна запись явки на рабочего и дату;
// чужой дом и чужая организация — 404; изменения пишутся в AuditLog.
public class WorkerTests(SitoraApiFactory factory) : IClassFixture<SitoraApiFactory>
{
    private static DateOnly Today => TestScenarios.Today;

    [Fact]
    public async Task Owner_AddsWorker_MarksInAndOut_SameDayIsOneRecord_AndWritesAudit()
    {
        var owner = await factory.CreateAdminClientAsync();
        var building = await CreateBuildingAsync(owner);

        var worker = await CreateWorkerAsync(owner, building, "Каримов Саид", "+992 90 123 45 67", "каменщик");
        Assert.Equal(("Каримов Саид", "каменщик", true), (worker.FullName, worker.Specialty, worker.IsActive));

        var arrived = await MarkAsync(owner, worker.Id, new MarkAttendanceRequest(Mark: "in"));
        Assert.Equal((Today, (TimeOnly?)null), (arrived.Date, arrived.CheckOutTime));
        var left = await MarkAsync(owner, worker.Id, new MarkAttendanceRequest(Mark: "out", Note: "ушёл раньше"));
        Assert.Equal((arrived.Id, arrived.CheckInTime, "ушёл раньше"), (left.Id, left.CheckInTime, left.Note));
        Assert.NotNull(left.CheckOutTime);

        // Поправить вручную — та же запись.
        var fixedUp = await MarkAsync(owner, worker.Id, new MarkAttendanceRequest(Today, null, new TimeOnly(8, 0), new TimeOnly(17, 30)));
        Assert.Equal((arrived.Id, new TimeOnly(8, 0), (TimeOnly?)new TimeOnly(17, 30)), (fixedUp.Id, fixedUp.CheckInTime, fixedUp.CheckOutTime));
        Assert.Equal(1, await factory.WithDbAsync(db => db.WorkerAttendance.CountAsync(a => a.WorkerId == worker.Id)));

        var journal = await owner.GetFromJsonAsync<List<AttendanceResponse>>($"/api/v1/workers/{worker.Id}/attendance", TestJson.Options);
        Assert.Equal([arrived.Id], journal!.Select(a => a.Id));
        var table = await owner.GetFromJsonAsync<BuildingAttendanceResponse>($"/api/v1/buildings/{building}/attendance", TestJson.Options);
        Assert.Equal((Today.AddDays(-6), Today), (table!.From, table.To));
        Assert.Equal([worker.Id], table.Workers.Select(w => w.Id));
        Assert.Equal([arrived.Id], table.Records.Select(r => r.Id));

        var actions = await factory.WithDbAsync(db => db.AuditLogs
            .Where(l => (l.Entity == "Worker" && l.EntityId == worker.Id) || (l.Entity == "WorkerAttendance" && l.EntityId == arrived.Id))
            .Select(l => l.Entity + ":" + l.Action).ToListAsync());
        Assert.Contains("Worker:Created", actions);
        Assert.Contains("WorkerAttendance:Created", actions);
        Assert.Equal(2, actions.Count(a => a == "WorkerAttendance:Updated"));
    }

    [Fact]
    public async Task Database_AllowsOneAttendanceRecordPerWorkerAndDate()
    {
        var owner = await factory.CreateAdminClientAsync();
        var worker = await CreateWorkerAsync(owner, await CreateBuildingAsync(owner), "Рахимов Али");
        await MarkAsync(owner, worker.Id, new MarkAttendanceRequest(Today.AddDays(-1), CheckIn: new TimeOnly(9, 0)));

        var error = await Assert.ThrowsAsync<DbUpdateException>(() => factory.WithDbAsync(async db =>
        {
            db.WorkerAttendance.Add(new WorkerAttendance { WorkerId = worker.Id, Date = Today.AddDays(-1), CheckInTime = new TimeOnly(10, 0) });
            await db.SaveChangesAsync();
        }));
        Assert.True(error.IsUniqueViolation());
        Assert.Equal("IX_WorkerAttendance_WorkerId_Date", error.ViolatedConstraint());
    }

    [Fact]
    public async Task Mark_ChecksDatesAndTimes()
    {
        var owner = await factory.CreateAdminClientAsync();
        var worker = await CreateWorkerAsync(owner, await CreateBuildingAsync(owner), "Назаров Фарход");
        var url = $"/api/v1/workers/{worker.Id}/attendance";

        // Будущая дата; уход без прихода; «сейчас» за прошлый день; уход раньше прихода; неизвестная отметка — 422.
        Assert.Equal(HttpStatusCode.UnprocessableEntity, (await owner.PostAsJsonAsync(url, new MarkAttendanceRequest(Today.AddDays(1), CheckIn: new TimeOnly(9, 0)))).StatusCode);
        Assert.Equal(HttpStatusCode.UnprocessableEntity, (await owner.PostAsJsonAsync(url, new MarkAttendanceRequest(Mark: "out"))).StatusCode);
        Assert.Equal(HttpStatusCode.UnprocessableEntity, (await owner.PostAsJsonAsync(url, new MarkAttendanceRequest(Today.AddDays(-2), "in"))).StatusCode);
        Assert.Equal(HttpStatusCode.UnprocessableEntity, (await owner.PostAsJsonAsync(url, new MarkAttendanceRequest(Today.AddDays(-2), null, new TimeOnly(9, 0), new TimeOnly(8, 0)))).StatusCode);
        Assert.Equal(HttpStatusCode.UnprocessableEntity, (await owner.PostAsJsonAsync(url, new MarkAttendanceRequest(Mark: "lunch"))).StatusCode);
        // Прошлый день вручную — можно; период больше 62 дней — 422.
        Assert.Equal(HttpStatusCode.OK, (await owner.PostAsJsonAsync(url, new MarkAttendanceRequest(Today.AddDays(-2), null, new TimeOnly(9, 0)))).StatusCode);
        Assert.Equal(HttpStatusCode.UnprocessableEntity, (await owner.GetAsync($"{url}?from={Today.AddDays(-80):yyyy-MM-dd}&to={Today:yyyy-MM-dd}")).StatusCode);
        Assert.Equal(HttpStatusCode.UnprocessableEntity, (await owner.PostAsJsonAsync($"/api/v1/buildings/{worker.BuildingId}/workers", new SaveWorkerRequest(" ", null, null))).StatusCode);
    }

    [Fact]
    public async Task Delete_WithoutAttendanceRemoves_WithAttendanceDeactivates_KeepingTheJournal()
    {
        var owner = await factory.CreateAdminClientAsync();
        var building = await CreateBuildingAsync(owner);
        var fresh = await CreateWorkerAsync(owner, building, "Новичок");
        var veteran = await CreateWorkerAsync(owner, building, "Ветеран");
        var mark = await MarkAsync(owner, veteran.Id, new MarkAttendanceRequest(Today.AddDays(-1), CheckIn: new TimeOnly(8, 0)));

        Assert.Equal(HttpStatusCode.NoContent, (await owner.DeleteAsync($"/api/v1/workers/{fresh.Id}")).StatusCode);
        Assert.Equal(HttpStatusCode.NoContent, (await owner.DeleteAsync($"/api/v1/workers/{veteran.Id}")).StatusCode);

        Assert.False(await factory.WithDbAsync(db => db.Workers.AnyAsync(w => w.Id == fresh.Id)));
        Assert.False(await factory.WithDbAsync(db => db.Workers.Where(w => w.Id == veteran.Id).Select(w => w.IsActive).SingleAsync()));
        Assert.True(await factory.WithDbAsync(db => db.AuditLogs.AnyAsync(l => l.Entity == "Worker" && l.EntityId == fresh.Id && l.Action == "Deleted")));
        Assert.True(await factory.WithDbAsync(db => db.AuditLogs.AnyAsync(l => l.Entity == "Worker" && l.EntityId == veteran.Id && l.Action == "Deactivated")));

        // В списке активных его нет, в таблице явки — есть (у него отметка за период); новую явку не отметить.
        var active = await owner.GetFromJsonAsync<List<WorkerResponse>>($"/api/v1/buildings/{building}/workers", TestJson.Options);
        Assert.DoesNotContain(veteran.Id, active!.Select(w => w.Id));
        var table = await owner.GetFromJsonAsync<BuildingAttendanceResponse>($"/api/v1/buildings/{building}/attendance", TestJson.Options);
        Assert.Contains(veteran.Id, table!.Workers.Select(w => w.Id));
        Assert.Contains(mark.Id, table.Records.Select(r => r.Id));
        Assert.Equal(HttpStatusCode.UnprocessableEntity, (await owner.PostAsJsonAsync($"/api/v1/workers/{veteran.Id}/attendance", new MarkAttendanceRequest(Mark: "in"))).StatusCode);

        // Вернуть в список.
        var back = await TestScenarios.ReadAsync<WorkerResponse>(await owner.PutAsJsonAsync($"/api/v1/workers/{veteran.Id}", new SaveWorkerRequest("Ветеран", null, "сварщик", true)));
        Assert.Equal((true, "сварщик"), (back.IsActive, back.Specialty));
    }

    [Fact]
    public async Task Access_OnlyOwnerAndObjectAdminOfTheBuilding_ForeignBuildingAndOrganization404()
    {
        var owner = await factory.CreateAdminClientAsync();
        var mine = await CreateBuildingAsync(owner);
        var neighbour = await CreateBuildingAsync(owner);
        var worker = await CreateWorkerAsync(owner, mine, "Свой");
        var neighbourWorker = await CreateWorkerAsync(owner, neighbour, "Соседский");

        // Админ объекта своего дома — может всё.
        var email = $"object-{Guid.NewGuid():N}@sitora.local";
        (await owner.PostAsJsonAsync("/api/v1/users", new CreateUserRequest(email, "Админ объекта", "ObjectAdmin", null, null, [mine]))).EnsureSuccessStatusCode();
        var objectAdmin = await factory.CreateStaffClientAsync(email);
        Assert.Equal(HttpStatusCode.OK, (await objectAdmin.GetAsync($"/api/v1/buildings/{mine}/workers")).StatusCode);
        await CreateWorkerAsync(objectAdmin, mine, "Добавил админ объекта");
        Assert.Equal(HttpStatusCode.OK, (await objectAdmin.PostAsJsonAsync($"/api/v1/workers/{worker.Id}/attendance", new MarkAttendanceRequest(Mark: "in"))).StatusCode);

        // Соседний дом той же организации — 404 на всех адресах.
        Assert.Equal(HttpStatusCode.NotFound, (await objectAdmin.GetAsync($"/api/v1/buildings/{neighbour}/workers")).StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, (await objectAdmin.GetAsync($"/api/v1/buildings/{neighbour}/attendance")).StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, (await objectAdmin.PostAsJsonAsync($"/api/v1/buildings/{neighbour}/workers", new SaveWorkerRequest("Чужой", null, null))).StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, (await objectAdmin.PutAsJsonAsync($"/api/v1/workers/{neighbourWorker.Id}", new SaveWorkerRequest("Захват", null, null))).StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, (await objectAdmin.DeleteAsync($"/api/v1/workers/{neighbourWorker.Id}")).StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, (await objectAdmin.GetAsync($"/api/v1/workers/{neighbourWorker.Id}/attendance")).StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, (await objectAdmin.PostAsJsonAsync($"/api/v1/workers/{neighbourWorker.Id}/attendance", new MarkAttendanceRequest(Mark: "in"))).StatusCode);

        // Владелец другой организации — 404.
        var ownerB = await CreateOwnerOfOrganizationBAsync();
        Assert.Equal(HttpStatusCode.NotFound, (await ownerB.GetAsync($"/api/v1/buildings/{mine}/workers")).StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, (await ownerB.PutAsJsonAsync($"/api/v1/workers/{worker.Id}", new SaveWorkerRequest("Захват", null, null))).StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, (await ownerB.PostAsJsonAsync($"/api/v1/workers/{worker.Id}/attendance", new MarkAttendanceRequest(Mark: "out"))).StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, (await ownerB.GetAsync($"/api/v1/workers/{worker.Id}/attendance")).StatusCode);

        // Остальные роли — без доступа к разделу; гость — 401.
        foreach (var other in new[] { await factory.CreateManagerClientAsync(), await factory.CreateAccountantClientAsync(), await factory.CreateContentClientAsync() })
        {
            Assert.Equal(HttpStatusCode.Forbidden, (await other.GetAsync($"/api/v1/buildings/{mine}/workers")).StatusCode);
            Assert.Equal(HttpStatusCode.Forbidden, (await other.PostAsJsonAsync($"/api/v1/workers/{worker.Id}/attendance", new MarkAttendanceRequest(Mark: "in"))).StatusCode);
        }
        Assert.Equal(HttpStatusCode.Unauthorized, (await factory.CreateClient().GetAsync($"/api/v1/buildings/{mine}/workers")).StatusCode);
        Assert.Equal(1, await factory.WithDbAsync(db => db.WorkerAttendance.CountAsync(a => a.WorkerId == worker.Id)));
    }

    private static async Task<Guid> CreateBuildingAsync(HttpClient owner) =>
        (await TestScenarios.ReadAsync<BuildingResponse>(await owner.PostAsJsonAsync("/api/v1/buildings",
            new SaveBuildingRequest($"Дом усто {Guid.NewGuid():N}"[..20], "Хона", "ул. Строителей, 1", 9, null, null)))).Id;

    private static async Task<WorkerResponse> CreateWorkerAsync(HttpClient client, Guid building, string name, string? phone = null, string? specialty = null) =>
        await TestScenarios.ReadAsync<WorkerResponse>(await client.PostAsJsonAsync($"/api/v1/buildings/{building}/workers", new SaveWorkerRequest(name, phone, specialty)));

    private static async Task<AttendanceResponse> MarkAsync(HttpClient client, Guid worker, MarkAttendanceRequest request) =>
        await TestScenarios.ReadAsync<AttendanceResponse>(await client.PostAsJsonAsync($"/api/v1/workers/{worker}/attendance", request));

    private async Task<HttpClient> CreateOwnerOfOrganizationBAsync()
    {
        var platform = await factory.CreateSuperAdminClientAsync();
        var slug = $"w-{Guid.NewGuid():N}"[..20];
        var ownerEmail = $"owner-{slug}@b.test";
        (await platform.PostAsJsonAsync("/api/v1/platform/organizations", new CreateOrganizationRequest("Застройщик B", slug, ownerEmail, "Владелец B"))).EnsureSuccessStatusCode();
        return await factory.CreateStaffClientAsync(ownerEmail);
    }
}
