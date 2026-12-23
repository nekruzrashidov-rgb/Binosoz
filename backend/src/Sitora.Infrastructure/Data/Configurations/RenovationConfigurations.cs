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
        builder.Property(v => v.FrozenEstimateJson).HasColumnType("jsonb");
        builder.HasIndex(v => v.ShareToken).IsUnique();
        builder.HasIndex(v => new { v.DealId, v.Status });
        builder.HasOne(v => v.Apartment).WithMany().HasForeignKey(v => v.ApartmentId).OnDelete(DeleteBehavior.Restrict);
        builder.HasOne(v => v.Customer).WithMany().HasForeignKey(v => v.CustomerId).OnDelete(DeleteBehavior.Cascade);
    }
}

public class RenovationOrderConfiguration : IEntityTypeConfiguration<RenovationOrder>
{
    public void Configure(EntityTypeBuilder<RenovationOrder> builder)
    {
        builder.Property(o => o.Stage).HasConversion<string>().HasMaxLength(16);
        builder.Property(o => o.Total).HasPrecision(18, 2);
        builder.Property(o => o.EstimateJson).HasColumnType("jsonb").IsRequired();
        builder.HasIndex(o => new { o.DealId, o.Stage });
        builder.HasIndex(o => new { o.OrganizationId, o.BuildingId });
        // Одна живая (не отменённая) заявка на вариант.
        builder.HasIndex(o => o.VariantId).IsUnique();
        builder.HasOne(o => o.Deal).WithMany().HasForeignKey(o => o.DealId).OnDelete(DeleteBehavior.Restrict);
        builder.HasOne(o => o.Apartment).WithMany().HasForeignKey(o => o.ApartmentId).OnDelete(DeleteBehavior.Restrict);
        builder.HasOne(o => o.Variant).WithMany().HasForeignKey(o => o.VariantId).OnDelete(DeleteBehavior.Restrict);
        builder.HasMany(o => o.Photos).WithOne(p => p.Order).HasForeignKey(p => p.OrderId).OnDelete(DeleteBehavior.Cascade);
    }
}

public class RenovationOrderPhotoConfiguration : IEntityTypeConfiguration<RenovationOrderPhoto>
{
    public void Configure(EntityTypeBuilder<RenovationOrderPhoto> builder)
    {
        builder.Property(p => p.Stage).HasConversion<string>().HasMaxLength(16);
        builder.Property(p => p.Caption).HasMaxLength(RenovationOrderPhoto.CaptionMaxLength);
        builder.Property(p => p.FileKey).HasMaxLength(300).IsRequired();
        builder.Property(p => p.ContentType).HasMaxLength(100).IsRequired();
        builder.HasIndex(p => new { p.OrderId, p.Stage });
    }
}

public class CompanyProjectConfiguration : IEntityTypeConfiguration<CompanyProject>
{
    public void Configure(EntityTypeBuilder<CompanyProject> builder)
    {
        builder.Property(p => p.NameRu).HasMaxLength(CompanyProject.NameMaxLength).IsRequired();
        builder.Property(p => p.NameTg).HasMaxLength(CompanyProject.NameMaxLength);
        builder.Property(p => p.NameEn).HasMaxLength(CompanyProject.NameMaxLength);
        builder.Property(p => p.Address).HasMaxLength(CompanyProject.AddressMaxLength);
        builder.Property(p => p.Status).HasConversion<string>().HasMaxLength(20);
        builder.Property(p => p.PhotoFileKey).HasMaxLength(300);
        builder.Property(p => p.PhotoContentType).HasMaxLength(100);
        builder.HasIndex(p => p.OrganizationId);
    }
}
