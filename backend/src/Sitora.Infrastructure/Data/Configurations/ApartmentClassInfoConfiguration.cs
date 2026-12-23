using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Sitora.Domain.Entities;

namespace Sitora.Infrastructure.Data.Configurations;

public class ApartmentClassInfoConfiguration : IEntityTypeConfiguration<ApartmentClassInfo>
{
    public void Configure(EntityTypeBuilder<ApartmentClassInfo> builder)
    {
        builder.Property(i => i.Class).HasConversion<string>().HasMaxLength(16);
        builder.Property(i => i.DescriptionRu).HasMaxLength(ApartmentClassInfo.TextMaxLength);
        builder.Property(i => i.DescriptionTg).HasMaxLength(ApartmentClassInfo.TextMaxLength);
        builder.Property(i => i.DescriptionEn).HasMaxLength(ApartmentClassInfo.TextMaxLength);
        builder.HasIndex(i => new { i.OrganizationId, i.Class }).IsUnique();
    }
}
