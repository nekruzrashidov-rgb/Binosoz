using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Sitora.Domain.Entities;

namespace Sitora.Infrastructure.Data.Configurations;

public class RenovationMaterialConfiguration : IEntityTypeConfiguration<RenovationMaterial>
{
    public void Configure(EntityTypeBuilder<RenovationMaterial> builder)
    {
        builder.Property(m => m.Category).HasConversion<string>().HasMaxLength(24);
        builder.Property(m => m.Unit).HasConversion<string>().HasMaxLength(8);
        builder.Property(m => m.Style).HasConversion<string>().HasMaxLength(16);
        builder.Property(m => m.NameRu).HasMaxLength(RenovationMaterial.NameMaxLength).IsRequired();
        builder.Property(m => m.NameTg).HasMaxLength(RenovationMaterial.NameMaxLength);
        builder.Property(m => m.NameEn).HasMaxLength(RenovationMaterial.NameMaxLength);
        builder.Property(m => m.Color).HasMaxLength(7);
        builder.Property(m => m.Price).HasPrecision(18, 2);
        builder.Property(m => m.TileSizeM).HasPrecision(6, 3);
        builder.Property(m => m.TextureFileKey).HasMaxLength(300);
        builder.Property(m => m.TextureContentType).HasMaxLength(100);
        builder.HasIndex(m => new { m.OrganizationId, m.Category });
    }
}

public class RenovationVariantConfiguration : IEntityTypeConfiguration<RenovationVariant>
{
    public void Configure(EntityTypeBuilder<RenovationVariant> builder)
    {
        builder.Property(v => v.Name).HasMaxLength(RenovationVariant.NameMaxLength).IsRequired();
        builder.Property(v => v.Status).HasConversion<string>().HasMaxLength(16);
        builder.Property(v => v.Total).HasPrecision(18, 2);
        builder.Property(v => v.ShareToken).HasMaxLength(64).IsRequired();
        builder.Property(v => v.DecisionComment).HasMaxLength(500);
        builder.HasIndex(v => v.ShareToken).IsUnique();
        builder.HasIndex(v => new { v.DealId, v.Status });
        builder.HasOne(v => v.Apartment).WithMany().HasForeignKey(v => v.ApartmentId).OnDelete(DeleteBehavior.Restrict);
        builder.HasOne(v => v.Customer).WithMany().HasForeignKey(v => v.CustomerId).OnDelete(DeleteBehavior.Cascade);
    }
}
