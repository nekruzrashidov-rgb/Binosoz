namespace Sitora.Domain.DTOs.Workers;

public record WorkerResponse(Guid Id, Guid BuildingId, string FullName, string? Phone, string? Specialty, bool IsActive, DateTime CreatedAt, decimal? DailyRate = null);

// IsActive: null — не менять (при создании — активен).
public record SaveWorkerRequest(string FullName, string? Phone, string? Specialty, bool? IsActive = null, decimal? DailyRate = null);

public record AttendanceResponse(Guid Id, Guid WorkerId, DateOnly Date, TimeOnly CheckInTime, TimeOnly? CheckOutTime, string? Note);

// Отметка явки за день (по умолчанию — сегодня по Душанбе). Mark = "in" | "out" ставит текущее время прихода или ухода
// (только за сегодня); CheckIn/CheckOut — время вручную (поправить отметку). Note: null — не менять, "" — убрать.
public record MarkAttendanceRequest(DateOnly? Date = null, string? Mark = null, TimeOnly? CheckIn = null, TimeOnly? CheckOut = null, string? Note = null);

// Журнал явки дома за период: рабочие (включая неактивных, у кого есть отметки) и записи — для таблицы «работник × даты».
public record BuildingAttendanceResponse(DateOnly From, DateOnly To, IReadOnlyList<WorkerResponse> Workers, IReadOnlyList<AttendanceResponse> Records);
