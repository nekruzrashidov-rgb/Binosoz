using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Sitora.Domain.Entities;

namespace Sitora.Infrastructure.Data.Configurations;

public class WorkerConfiguration : IEntityTypeConfiguration<Worker>
{
    public void Configure(EntityTypeBuilder<Worker> builder)
    {
        builder.ToTable("Workers");
        builder.Property(x => x.FullName).HasMaxLength(200).IsRequired();
        builder.Property(x => x.Phone).HasMaxLength(32);
        builder.Property(x => x.Specialty).HasMaxLength(100);
        builder.Property(x => x.DailyRate).HasPrecision(18, 2);
        builder.HasIndex(x => new { x.BuildingId, x.IsActive });
        builder.HasOne(x => x.Building).WithMany().HasForeignKey(x => x.BuildingId).OnDelete(DeleteBehavior.Restrict);
        builder.HasMany(x => x.Attendance).WithOne(a => a.Worker).HasForeignKey(a => a.WorkerId).OnDelete(DeleteBehavior.Restrict);
    }
}

public class WorkerAttendanceConfiguration : IEntityTypeConfiguration<WorkerAttendance>
{
    public const string WorkerDateIndex = "IX_WorkerAttendance_WorkerId_Date";

    public void Configure(EntityTypeBuilder<WorkerAttendance> builder)
    {
        builder.ToTable("WorkerAttendance", t =>
            t.HasCheckConstraint("CK_WorkerAttendance_CheckOut", "\"CheckOutTime\" IS NULL OR \"CheckOutTime\" >= \"CheckInTime\""));
        builder.Property(x => x.Note).HasMaxLength(500);
        // Один рабочий — не больше одной записи на дату.
        builder.HasIndex(x => new { x.WorkerId, x.Date }).IsUnique().HasDatabaseName(WorkerDateIndex);
    }
}
