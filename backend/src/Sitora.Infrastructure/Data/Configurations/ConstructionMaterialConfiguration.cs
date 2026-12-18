using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Sitora.Domain.Entities;

namespace Sitora.Infrastructure.Data.Configurations;

public class ConstructionMaterialConfiguration : IEntityTypeConfiguration<ConstructionMaterial>
{
    public void Configure(EntityTypeBuilder<ConstructionMaterial> builder)
    {
        builder.ToTable("ConstructionMaterials", t =>
            t.HasCheckConstraint("CK_ConstructionMaterials_Amounts", "\"Quantity\" > 0 AND \"PricePerUnit\" >= 0"));
        builder.Property(m => m.Supplier).HasMaxLength(200);
        builder.Property(x => x.Name).HasMaxLength(200).IsRequired();
        builder.Property(x => x.Quantity).HasPrecision(18, 3);
        builder.Property(x => x.PhotoPath).HasMaxLength(300);
        builder.Property(x => x.PhotoContentType).HasMaxLength(100);
        builder.Ignore(x => x.Amount);
        builder.HasIndex(x => x.ApartmentId);
        builder.HasOne(x => x.Apartment).WithMany().HasForeignKey(x => x.ApartmentId).OnDelete(DeleteBehavior.Restrict);
    }
}
