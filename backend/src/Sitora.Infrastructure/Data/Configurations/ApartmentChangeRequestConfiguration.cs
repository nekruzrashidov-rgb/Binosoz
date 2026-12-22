using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Sitora.Domain.Entities;

namespace Sitora.Infrastructure.Data.Configurations;

public class ApartmentChangeRequestConfiguration : IEntityTypeConfiguration<ApartmentChangeRequest>
{
    public void Configure(EntityTypeBuilder<ApartmentChangeRequest> builder)
    {
        builder.Property(r => r.Reason).HasMaxLength(ApartmentChangeRequest.ReasonMaxLength).IsRequired();
        builder.Property(r => r.DecisionComment).HasMaxLength(ApartmentChangeRequest.ReasonMaxLength);
        builder.Property(r => r.Status).HasConversion<string>().HasMaxLength(16);
        // По сделке — одна заявка на рассмотрении: вторая, пока первая ждёт, — 409.
        builder.HasIndex(r => r.DealId).IsUnique().HasFilter("\"Status\" = 'Pending'").HasDatabaseName("IX_ApartmentChangeRequests_DealId_Pending");
        builder.HasIndex(r => new { r.Status, r.CreatedAt });
        builder.HasOne(r => r.Deal).WithMany().HasForeignKey(r => r.DealId).OnDelete(DeleteBehavior.Restrict);
        builder.HasOne(r => r.ToApartment).WithMany().HasForeignKey(r => r.ToApartmentId).OnDelete(DeleteBehavior.Restrict);
    }
}
