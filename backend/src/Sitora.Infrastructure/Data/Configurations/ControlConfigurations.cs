using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Sitora.Domain.Entities;
using Sitora.Domain.Enums;

namespace Sitora.Infrastructure.Data.Configurations;

public class ControlSettingsConfiguration : IEntityTypeConfiguration<ControlSettings>
{
    public void Configure(EntityTypeBuilder<ControlSettings> builder)
    {
        builder.ToTable("ControlSettings");
        builder.HasKey(s => s.OrganizationId);
        builder.Property(s => s.DiscountPercent).HasPrecision(5, 2);
        builder.Property(s => s.CashAmountTjs).HasPrecision(18, 2);
        builder.Property(s => s.RequireApproval).HasColumnType("jsonb")
            .HasConversion(
                v => System.Text.Json.JsonSerializer.Serialize(v.Select(k => k.ToString()), (System.Text.Json.JsonSerializerOptions?)null),
                v => (System.Text.Json.JsonSerializer.Deserialize<List<string>>(v, (System.Text.Json.JsonSerializerOptions?)null) ?? new List<string>())
                    .Select(s => Enum.Parse<ControlKind>(s)).ToList(),
                new Microsoft.EntityFrameworkCore.ChangeTracking.ValueComparer<List<ControlKind>>(
                    (a, b) => a!.SequenceEqual(b!), v => v.Aggregate(0, (h, k) => HashCode.Combine(h, k)), v => v.ToList()));
        builder.HasOne<Organization>().WithOne().HasForeignKey<ControlSettings>(s => s.OrganizationId).OnDelete(DeleteBehavior.Cascade);
    }
}

public class ApprovalRequestConfiguration : IEntityTypeConfiguration<ApprovalRequest>
{
    public void Configure(EntityTypeBuilder<ApprovalRequest> builder)
    {
        builder.ToTable("ApprovalRequests");
        builder.Property(a => a.Kind).HasConversion<string>().HasMaxLength(24);
        builder.Property(a => a.Status).HasConversion<string>().HasMaxLength(12);
        builder.Property(a => a.Summary).HasMaxLength(ApprovalRequest.SummaryMaxLength).IsRequired();
        builder.Property(a => a.RequestedIp).HasMaxLength(45);
        builder.Property(a => a.Action).HasMaxLength(200).IsRequired();
        builder.Property(a => a.Arguments).HasColumnType("jsonb").IsRequired();
        builder.Property(a => a.Claims).HasColumnType("jsonb").IsRequired();
        builder.Property(a => a.DecisionNote).HasMaxLength(500);
        builder.HasIndex(a => new { a.OrganizationId, a.Status, a.CreatedAt });
        builder.HasOne<Organization>().WithMany().HasForeignKey(a => a.OrganizationId).OnDelete(DeleteBehavior.Cascade);
    }
}
