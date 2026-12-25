using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Sitora.Domain.Entities;

namespace Sitora.Infrastructure.Data.Configurations;

// Объединение квартир: список квартир — uuid[], доплата/скидка — decimal(18,2).
public class ApartmentMergeConfiguration : IEntityTypeConfiguration<ApartmentMerge>
{
    public void Configure(EntityTypeBuilder<ApartmentMerge> builder)
    {
        builder.ToTable("ApartmentMerges");
        builder.Property(m => m.Kind).HasConversion<string>().HasMaxLength(16);
        builder.Property(m => m.Adjustment).HasPrecision(18, 2);
        builder.Property(m => m.AdjustmentReason).HasMaxLength(300);
        builder.HasOne(m => m.Building).WithMany().HasForeignKey(m => m.BuildingId).OnDelete(DeleteBehavior.Cascade);
        builder.HasIndex(m => m.BuildingId);
    }
}
