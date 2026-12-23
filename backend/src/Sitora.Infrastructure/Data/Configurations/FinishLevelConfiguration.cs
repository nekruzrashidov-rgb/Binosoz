using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Sitora.Domain.Entities;

namespace Sitora.Infrastructure.Data.Configurations;

public class FinishLevelConfiguration : IEntityTypeConfiguration<FinishLevel>
{
    public void Configure(EntityTypeBuilder<FinishLevel> builder)
    {
        builder.Property(f => f.Code).HasMaxLength(FinishLevel.CodeMaxLength).IsRequired();
        builder.Property(f => f.NameRu).HasMaxLength(FinishLevel.NameMaxLength).IsRequired();
        builder.Property(f => f.NameTg).HasMaxLength(FinishLevel.NameMaxLength);
        builder.Property(f => f.NameEn).HasMaxLength(FinishLevel.NameMaxLength);
        builder.Property(f => f.IncludesRu).HasMaxLength(FinishLevel.IncludesMaxLength);
        builder.Property(f => f.IncludesTg).HasMaxLength(FinishLevel.IncludesMaxLength);
        builder.Property(f => f.IncludesEn).HasMaxLength(FinishLevel.IncludesMaxLength);
        builder.Property(f => f.Price).HasPrecision(18, 2);
        builder.Property(f => f.Pricing).HasConversion<string>().HasMaxLength(16);
        builder.Property(f => f.Visual).HasConversion<string>().HasMaxLength(16);
        builder.Property(f => f.ImageFileKey).HasMaxLength(300);
        builder.Property(f => f.ImageContentType).HasMaxLength(100);
        // Код уровня уникален в доме.
        builder.HasIndex(f => new { f.BuildingId, f.Code }).IsUnique();
        builder.HasOne(f => f.Building).WithMany().HasForeignKey(f => f.BuildingId).OnDelete(DeleteBehavior.Cascade);
    }
}
