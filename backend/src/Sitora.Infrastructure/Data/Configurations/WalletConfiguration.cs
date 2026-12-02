using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Sitora.Domain.Entities;

namespace Sitora.Infrastructure.Data.Configurations;

public class WalletConfiguration : IEntityTypeConfiguration<Wallet>
{
    public void Configure(EntityTypeBuilder<Wallet> builder)
    {
        builder.ToTable("Wallets", t => t.HasCheckConstraint("CK_Wallets_Balance", "\"Balance\" >= 0"));
        builder.Property(x => x.CardNumberFull).HasMaxLength(16).IsRequired();
        builder.Property(x => x.CvvEncrypted).HasMaxLength(200).IsRequired();
        builder.Property(x => x.PinHash).HasMaxLength(300);
        // Один кошелёк на покупателя: два одновременных первых открытия не создадут два.
        builder.HasIndex(x => x.CustomerId).IsUnique();
        builder.HasIndex(x => x.OrganizationId);
        builder.HasOne(x => x.Customer).WithMany().HasForeignKey(x => x.CustomerId).OnDelete(DeleteBehavior.Restrict);
        builder.HasOne<Organization>().WithMany().HasForeignKey(x => x.OrganizationId).OnDelete(DeleteBehavior.Restrict);
    }
}
