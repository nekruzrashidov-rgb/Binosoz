using Microsoft.EntityFrameworkCore;
using Sitora.Domain.Common;
using Sitora.Domain.DTOs.Workers;
using Sitora.Domain.Entities;
using Sitora.Domain.Exceptions;
using Sitora.Domain.Interfaces;
using Sitora.Infrastructure.Data;

namespace Sitora.Infrastructure.Services;

// Рабочие (усто) дома и их явка. Рабочие — не пользователи системы: справочник и журнал. Какие дома видны, решают
// фильтры организации и домов в AppDbContext: чужой дом, его рабочие и отметки — 404. Изменения пишутся в AuditLog
// в той же транзакции.
public class WorkerService(AppDbContext db, IAuditService audit, TimeProvider timeProvider) : IWorkerService
{
    private const string BuildingNotFound = "Дом не найден";
    private const string WorkerNotFound = "Рабочий не найден";
    public const int MaxPeriodDays = 62;

    private DateTime UtcNow => timeProvider.GetUtcNow().UtcDateTime;
    private DateOnly Today => DushanbeTime.Today(UtcNow);
    // Текущее время в Душанбе с точностью до минуты.
    private TimeOnly NowTime
    {
        get
        {
            var local = TimeOnly.FromDateTime(DushanbeTime.ToLocal(UtcNow));
            return new TimeOnly(local.Hour, local.Minute);
        }
    }

    public async Task<IReadOnlyList<WorkerResponse>> ListAsync(Guid buildingId, bool includeInactive, CancellationToken ct = default)
    {
        await FindBuildingAsync(buildingId, ct);
        return await db.Workers.AsNoTracking()
            .Where(w => w.BuildingId == buildingId && (includeInactive || w.IsActive))
            .OrderByDescending(w => w.IsActive).ThenBy(w => w.FullName)
            .Select(w => ToResponse(w))
            .ToListAsync(ct);
    }

    public async Task<WorkerResponse> CreateAsync(Guid buildingId, SaveWorkerRequest request, CancellationToken ct = default)
    {
        var building = await FindBuildingAsync(buildingId, ct);
        var worker = new Worker { BuildingId = buildingId };
        Apply(worker, request);
        worker.IsActive = request.IsActive ?? true;
        db.Workers.Add(worker);
        audit.Record(nameof(Worker), worker.Id, "Created", null, Snapshot(worker), building.OrganizationId);
        await db.SaveChangesAsync(ct);
        return ToResponse(worker);
    }

    public async Task<WorkerResponse> UpdateAsync(Guid workerId, SaveWorkerRequest request, CancellationToken ct = default)
    {
        var worker = await FindWorkerAsync(workerId, ct);
        var before = Snapshot(worker);
        Apply(worker, request);
        if (request.IsActive is { } active)
            worker.IsActive = active;
        audit.Record(nameof(Worker), worker.Id, "Updated", before, Snapshot(worker), worker.Building.OrganizationId);
        await db.SaveChangesAsync(ct);
        return ToResponse(worker);
    }

    public async Task<bool> DeleteAsync(Guid workerId, CancellationToken ct = default)
    {
        var worker = await FindWorkerAsync(workerId, ct);
        var before = Snapshot(worker);
        // С отметками явки — только деактивация: журнал остаётся целым.
        if (await db.WorkerAttendance.AnyAsync(a => a.WorkerId == workerId, ct))
        {
            worker.IsActive = false;
            audit.Record(nameof(Worker), worker.Id, "Deactivated", before, Snapshot(worker), worker.Building.OrganizationId);
            await db.SaveChangesAsync(ct);
            return false;
        }

        db.Workers.Remove(worker);
        audit.Record(nameof(Worker), worker.Id, "Deleted", before, null, worker.Building.OrganizationId);
        await db.SaveChangesAsync(ct);
        return true;
    }

    public async Task<IReadOnlyList<AttendanceResponse>> GetAttendanceAsync(Guid workerId, DateOnly? from, DateOnly? to, CancellationToken ct = default)
    {
        await FindWorkerAsync(workerId, ct);
        var (start, end) = Period(from, to);
        return await db.WorkerAttendance.AsNoTracking()
            .Where(a => a.WorkerId == workerId && a.Date >= start && a.Date <= end)
            .OrderBy(a => a.Date)
            .Select(a => ToResponse(a))
            .ToListAsync(ct);
    }

    public async Task<BuildingAttendanceResponse> GetBuildingAttendanceAsync(Guid buildingId, DateOnly? from, DateOnly? to, CancellationToken ct = default)
    {
        await FindBuildingAsync(buildingId, ct);
        var (start, end) = Period(from, to);
        var records = await db.WorkerAttendance.AsNoTracking()
            .Where(a => a.Worker.BuildingId == buildingId && a.Date >= start && a.Date <= end)
            .OrderBy(a => a.Date)
            .Select(a => ToResponse(a))
            .ToListAsync(ct);
        var marked = records.Select(r => r.WorkerId).Distinct().ToList();
        // Активные рабочие и неактивные, у кого есть отметки за период (история не теряется).
        var workers = await db.Workers.AsNoTracking()
            .Where(w => w.BuildingId == buildingId && (w.IsActive || marked.Contains(w.Id)))
            .OrderByDescending(w => w.IsActive).ThenBy(w => w.FullName)
            .Select(w => ToResponse(w))
            .ToListAsync(ct);
        return new BuildingAttendanceResponse(start, end, workers, records);
    }

    public async Task<AttendanceResponse> MarkAsync(Guid workerId, MarkAttendanceRequest request, CancellationToken ct = default)
    {
        var worker = await FindWorkerAsync(workerId, ct);
        var date = request.Date ?? Today;
        if (date > Today)
            throw new BusinessRuleException("Нельзя отметить явку на будущую дату");
        if (date < Today.AddYears(-1))
            throw new BusinessRuleException("Явку можно отметить не раньше чем за год");

        var mark = request.Mark?.Trim().ToLowerInvariant();
        if (mark is not (null or "" or "in" or "out"))
            throw new BusinessRuleException("Отметка: in — приход, out — уход");
        if (mark is "in" or "out" && date != Today)
            throw new BusinessRuleException("Текущее время ставится только за сегодня. За другой день укажите время вручную");

        var record = await db.WorkerAttendance.FirstOrDefaultAsync(a => a.WorkerId == workerId && a.Date == date, ct);
        var isNew = record is null;
        if (isNew && !worker.IsActive)
            throw new BusinessRuleException("Рабочий неактивен. Сначала верните его в список");

        var before = record is null ? null : Snapshot(record);
        TimeOnly? checkIn = request.CheckIn ?? (mark == "in" ? NowTime : null);
        TimeOnly? checkOut = request.CheckOut ?? (mark == "out" ? NowTime : null);

        if (record is null)
        {
            if (checkIn is null)
                throw new BusinessRuleException("Сначала отметьте приход");
            record = new WorkerAttendance { WorkerId = workerId, Date = date, CheckInTime = checkIn.Value };
            db.WorkerAttendance.Add(record);
        }
        else if (checkIn is { } inTime)
            record.CheckInTime = inTime;

        if (checkOut is { } outTime)
            record.CheckOutTime = outTime;
        if (record.CheckOutTime is { } o && o < record.CheckInTime)
            throw new BusinessRuleException("Время ухода раньше времени прихода");
        if (request.Note is not null)
        {
            var note = request.Note.Trim();
            if (note.Length > 500)
                throw new BusinessRuleException("Примечание — не длиннее 500 символов");
            record.Note = note.Length == 0 ? null : note;
        }

        audit.Record(nameof(WorkerAttendance), record.Id, isNew ? "Created" : "Updated", before, Snapshot(record), worker.Building.OrganizationId);
        try
        {
            await db.SaveChangesAsync(ct);
        }
        catch (DbUpdateException e) when (e.IsUniqueViolation())
        {
            // Одновременная отметка того же дня: запись уже есть — повторите действие.
            throw new ConflictException("Явка за этот день уже отмечена. Обновите страницу");
        }
        return ToResponse(record);
    }

    private static void Apply(Worker worker, SaveWorkerRequest request)
    {
        var name = (request.FullName ?? string.Empty).Trim();
        if (name.Length == 0)
            throw new BusinessRuleException("Укажите имя рабочего");
        if (name.Length > 200)
            throw new BusinessRuleException("Имя рабочего — не длиннее 200 символов");
        var phone = Clean(request.Phone);
        if (phone is { Length: > 32 })
            throw new BusinessRuleException("Телефон — не длиннее 32 символов");
        var specialty = Clean(request.Specialty);
        if (specialty is { Length: > 100 })
            throw new BusinessRuleException("Специальность — не длиннее 100 символов");
        if (request.DailyRate is < 0 or > 100_000)
            throw new BusinessRuleException("Ставка за день — от 0 до 100 000 сомони");
        worker.FullName = name;
        worker.Phone = phone;
        worker.Specialty = specialty;
        worker.DailyRate = request.DailyRate is { } rate ? Math.Round(rate, 2, MidpointRounding.AwayFromZero) : null;
    }

    private static string? Clean(string? value) => string.IsNullOrWhiteSpace(value) ? null : value.Trim();

    // По умолчанию — последние 7 дней; не больше двух месяцев за раз.
    private (DateOnly Start, DateOnly End) Period(DateOnly? from, DateOnly? to)
    {
        var end = to ?? Today;
        var start = from ?? end.AddDays(-6);
        if (start > end)
            throw new BusinessRuleException("Дата окончания периода раньше даты начала");
        if (end.DayNumber - start.DayNumber + 1 > MaxPeriodDays)
            throw new BusinessRuleException($"Период — не больше {MaxPeriodDays} дней");
        return (start, end);
    }

    private async Task<Building> FindBuildingAsync(Guid buildingId, CancellationToken ct) =>
        await db.Buildings.AsNoTracking().FirstOrDefaultAsync(b => b.Id == buildingId, ct)
            ?? throw new NotFoundException(BuildingNotFound);

    private async Task<Worker> FindWorkerAsync(Guid workerId, CancellationToken ct) =>
        await db.Workers.Include(w => w.Building).FirstOrDefaultAsync(w => w.Id == workerId, ct)
            ?? throw new NotFoundException(WorkerNotFound);

    private static object Snapshot(Worker w) => new { w.BuildingId, w.FullName, w.Phone, w.Specialty, w.IsActive, w.DailyRate };

    private static object Snapshot(WorkerAttendance a) => new { a.WorkerId, a.Date, a.CheckInTime, a.CheckOutTime, a.Note };

    private static WorkerResponse ToResponse(Worker w) =>
        new(w.Id, w.BuildingId, w.FullName, w.Phone, w.Specialty, w.IsActive, w.CreatedAt, w.DailyRate);

    private static AttendanceResponse ToResponse(WorkerAttendance a) =>
        new(a.Id, a.WorkerId, a.Date, a.CheckInTime, a.CheckOutTime, a.Note);
}
