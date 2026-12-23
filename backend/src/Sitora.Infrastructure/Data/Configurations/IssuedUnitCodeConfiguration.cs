using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Sitora.Domain.Entities;

namespace Sitora.Infrastructure.Data.Configurations;

public class IssuedUnitCodeConfiguration : IEntityTypeConfiguration<IssuedUnitCode>
{
    public void Configure(EntityTypeBuilder<IssuedUnitCode> builder)
    {
        // Без внешнего ключа на квартиру: строка живёт и после удаления квартиры — код больше не выдаётся.
        builder.HasKey(c => new { c.OrganizationId, c.Code });
        builder.Property(c => c.Code).HasMaxLength(Sitora.Domain.Entities.Apartment.CodeMaxLength);
        builder.HasIndex(c => c.ApartmentId);
    }
}
