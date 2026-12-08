using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Sitora.Domain.Entities;

namespace Sitora.Infrastructure.Data.Configurations;

public class ContractTemplateConfiguration : IEntityTypeConfiguration<ContractTemplate>
{
    public void Configure(EntityTypeBuilder<ContractTemplate> builder)
    {
        builder.ToTable("ContractTemplates");
        builder.Property(t => t.Lang).HasMaxLength(2).IsRequired();
        builder.Property(t => t.Name).HasMaxLength(120).IsRequired();
        builder.Property(t => t.Body).HasMaxLength(Sitora.Domain.Common.ContractMarkup.MaxBodyLength).IsRequired();
        builder.Property(t => t.NumberMask).HasMaxLength(64).IsRequired();
        builder.HasOne<Organization>().WithMany().HasForeignKey(t => t.OrganizationId).OnDelete(DeleteBehavior.Cascade);
        builder.HasIndex(t => new { t.OrganizationId, t.Name }).IsUnique();
        // Активен один шаблон на (организация, вид, язык).
        builder.HasIndex(t => new { t.OrganizationId, t.Kind, t.Lang }).IsUnique()
            .HasFilter("\"IsActive\"").HasDatabaseName("IX_ContractTemplates_Active");
    }
}

public class ContractNumberCounterConfiguration : IEntityTypeConfiguration<ContractNumberCounter>
{
    public void Configure(EntityTypeBuilder<ContractNumberCounter> builder)
    {
        builder.ToTable("ContractNumberCounters");
        builder.HasKey(c => new { c.OrganizationId, c.Kind, c.Year });
        builder.Property(c => c.Kind).HasMaxLength(32);
        builder.HasOne<Organization>().WithMany().HasForeignKey(c => c.OrganizationId).OnDelete(DeleteBehavior.Cascade);
    }
}
