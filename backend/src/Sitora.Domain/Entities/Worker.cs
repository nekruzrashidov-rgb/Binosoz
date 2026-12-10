namespace Sitora.Domain.Entities;

// Рабочий (усто) на объекте: просто справочник людей дома — не пользователь системы, без входа и ролей.
public class Worker : BaseEntity
{
    public Guid BuildingId { get; set; }
    public Building Building { get; set; } = null!;

    public string FullName { get; set; } = string.Empty;
    public string? Phone { get; set; }
    // Специальность — свободный текст («каменщик», «электрик»), без справочника.
    public string? Specialty { get; set; }
    public bool IsActive { get; set; } = true;
    // Ставка за день явки, сомони; не задана — табель показывает дни без суммы к оплате.
    public decimal? DailyRate { get; set; }

    public List<WorkerAttendance> Attendance { get; set; } = [];
}

// Явка рабочего за день: не больше одной записи на дату (уникальный индекс WorkerId + Date).
// Время — местное (Душанбе); уход можно не отмечать.
public class WorkerAttendance : BaseEntity
{
    public Guid WorkerId { get; set; }
    public Worker Worker { get; set; } = null!;

    public DateOnly Date { get; set; }
    public TimeOnly CheckInTime { get; set; }
    public TimeOnly? CheckOutTime { get; set; }
    public string? Note { get; set; }
}
