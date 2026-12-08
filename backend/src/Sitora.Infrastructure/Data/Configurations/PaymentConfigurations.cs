using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Sitora.Domain.Entities;

namespace Sitora.Infrastructure.Data.Configurations;

public class PaymentPlanConfiguration : IEntityTypeConfiguration<PaymentPlan>
{
    public void Configure(EntityTypeBuilder<PaymentPlan> builder)
    {
        builder.ToTable("PaymentPlans");
        builder.Property(p => p.DownPaymentPct).HasPrecision(5, 2);
        builder.Ignore(p => p.Total);
        builder.HasIndex(p => p.DealId).IsUnique();
        builder.HasOne(p => p.Deal).WithOne().HasForeignKey<PaymentPlan>(p => p.DealId).OnDelete(DeleteBehavior.Restrict);
        builder.HasMany(p => p.Items).WithOne(i => i.Plan).HasForeignKey(i => i.PlanId).OnDelete(DeleteBehavior.Cascade);
    }
}

public class PaymentScheduleItemConfiguration : IEntityTypeConfiguration<PaymentScheduleItem>
{
    public void Configure(EntityTypeBuilder<PaymentScheduleItem> builder)
    {
        builder.ToTable("PaymentScheduleItems");
        builder.HasIndex(i => new { i.PlanId, i.DueDate });
    }
}

public class PaymentConfiguration : IEntityTypeConfiguration<Payment>
{
    public void Configure(EntityTypeBuilder<Payment> builder)
    {
        builder.ToTable("Payments");
        builder.Property(p => p.RateUsed).HasPrecision(18, 4);
        builder.Property(p => p.Comment).HasMaxLength(500);
        builder.Ignore(p => p.IsReversal);
        builder.HasIndex(p => new { p.DealId, p.PaidAt });
        // Один платёж можно сторнировать только один раз.
        builder.HasIndex(p => p.ReversalOfId).IsUnique().HasFilter("\"ReversalOfId\" IS NOT NULL");
        builder.HasOne(p => p.Deal).WithMany().HasForeignKey(p => p.DealId).OnDelete(DeleteBehavior.Restrict);
        builder.HasOne(p => p.ReversalOf).WithMany().HasForeignKey(p => p.ReversalOfId).OnDelete(DeleteBehavior.Restrict);
    }
}

public class ExchangeRateConfiguration : IEntityTypeConfiguration<ExchangeRate>
{
    public void Configure(EntityTypeBuilder<ExchangeRate> builder)
    {
        builder.ToTable("ExchangeRates");
        builder.Property(r => r.RateToTjs).HasPrecision(18, 4);
        // Один курс на дату у платформы (OrganizationId = null) и у каждой организации.
        builder.HasIndex(r => new { r.OrganizationId, r.Currency, r.Date }).IsUnique().AreNullsDistinct(false);
        builder.HasOne<Organization>().WithMany().HasForeignKey(r => r.OrganizationId).OnDelete(DeleteBehavior.Cascade);
    }
}

public class DocumentConfiguration : IEntityTypeConfiguration<Document>
{
    public void Configure(EntityTypeBuilder<Document> builder)
    {
        builder.ToTable("Documents");
        builder.Property(d => d.FileKey).HasMaxLength(300).IsRequired();
        builder.Property(d => d.FileName).HasMaxLength(255).IsRequired();
        builder.Property(d => d.ContentType).HasMaxLength(100).IsRequired();
        builder.Property(d => d.ContractNumber).HasMaxLength(64);
        builder.Property(d => d.Lang).HasMaxLength(2);
        builder.Property(d => d.VerifyCode).HasMaxLength(24);
        builder.Property(d => d.SeriesKey).HasMaxLength(80);
        builder.Property(d => d.TriggerKey).HasMaxLength(80);
        builder.Property(d => d.Snapshot).HasMaxLength(20000);
        builder.Property(d => d.Status).HasConversion<string>().HasMaxLength(16).HasDefaultValue(Sitora.Domain.Enums.DocumentStatus.Valid);
        builder.HasIndex(d => d.DealId);
        builder.HasIndex(d => d.BookingId).HasFilter("\"BookingId\" IS NOT NULL");
        builder.HasIndex(d => new { d.OrganizationId, d.SeriesKey }).HasFilter("\"SeriesKey\" IS NOT NULL");
        // Код проверки (QR) — уникален на всей платформе; триггер — один документ на ключ в организации.
        builder.HasIndex(d => d.VerifyCode).IsUnique().HasFilter("\"VerifyCode\" IS NOT NULL");
        builder.HasIndex(d => new { d.OrganizationId, d.TriggerKey }).IsUnique().HasFilter("\"TriggerKey\" IS NOT NULL");
        builder.HasOne(d => d.Deal).WithMany().HasForeignKey(d => d.DealId).OnDelete(DeleteBehavior.Restrict);
        builder.HasOne(d => d.Booking).WithMany().HasForeignKey(d => d.BookingId).OnDelete(DeleteBehavior.Restrict);
        builder.HasOne<Organization>().WithMany().HasForeignKey(d => d.OrganizationId).OnDelete(DeleteBehavior.Restrict);
        builder.HasOne<Building>().WithMany().HasForeignKey(d => d.BuildingId).OnDelete(DeleteBehavior.Restrict);
    }
}

public class SmsCodeConfiguration : IEntityTypeConfiguration<SmsCode>
{
    public void Configure(EntityTypeBuilder<SmsCode> builder)
    {
        builder.ToTable("SmsCodes");
        builder.Property(c => c.Phone).HasMaxLength(20).IsRequired();
        builder.Property(c => c.CodeHash).HasMaxLength(64).IsRequired();
        builder.Property(c => c.Channel).HasMaxLength(16).IsRequired();
        builder.Property(c => c.RequestIp).HasMaxLength(64);
        builder.Property(c => c.GatewayRequestId).HasMaxLength(100);
        builder.Property(c => c.DeliveryStatus).HasMaxLength(32);
        builder.HasIndex(c => new { c.Phone, c.CreatedAt });
        builder.HasIndex(c => new { c.RequestIp, c.CreatedAt });
        builder.HasIndex(c => c.GatewayRequestId).HasFilter("\"GatewayRequestId\" IS NOT NULL");
    }
}

// Выданные онлайн PDF (график, акт сверки): для счётчиков «Зелёного эффекта» по организации и месяцам.
public class IssuedPdfConfiguration : IEntityTypeConfiguration<IssuedPdf>
{
    public void Configure(EntityTypeBuilder<IssuedPdf> builder)
    {
        builder.ToTable("IssuedPdfs");
        builder.Property(x => x.Kind).HasConversion<string>().HasMaxLength(32);
        builder.HasIndex(x => new { x.OrganizationId, x.CreatedAt });
        builder.HasOne<Deal>().WithMany().HasForeignKey(x => x.DealId).OnDelete(DeleteBehavior.Cascade);
    }
}
