using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Sitora.Domain.Entities;

namespace Sitora.Infrastructure.Data.Configurations;

public class OrganizationConfiguration : IEntityTypeConfiguration<Organization>
{
    public void Configure(EntityTypeBuilder<Organization> builder)
    {
        builder.ToTable("Organizations");
        builder.Property(o => o.Name).HasMaxLength(200).IsRequired();
        builder.Property(o => o.Slug).HasMaxLength(64).IsRequired();
        builder.Property(o => o.UnitCodePrefix).HasMaxLength(Sitora.Domain.Common.UnitCodes.PrefixMaxLength);
        builder.HasIndex(o => o.Slug).IsUnique();
        // План участка ЖК — jsonb, не задан — null.
        builder.Property(o => o.SitePlan).HasJson();
        builder.Property(o => o.LogoUrl).HasMaxLength(500);
        builder.Property(o => o.LogoFileKey).HasMaxLength(300);
        builder.Property(o => o.LogoContentType).HasMaxLength(100);
        builder.Property(o => o.PrimaryColor).HasMaxLength(7);
        builder.Property(o => o.Phone).HasMaxLength(32);
        builder.Property(o => o.Telegram).HasMaxLength(64);
        builder.Property(o => o.Address).HasMaxLength(300);
        builder.Property(o => o.AddressTg).HasMaxLength(300);
        builder.Property(o => o.AddressEn).HasMaxLength(300);
        builder.Property(o => o.Latitude).HasPrecision(9, 6);
        builder.Property(o => o.Longitude).HasPrecision(9, 6);
        builder.Property(o => o.Email).HasMaxLength(256);
        builder.Property(o => o.CustomDomain).HasMaxLength(253);
        builder.HasIndex(o => o.CustomDomain).IsUnique().HasFilter("\"CustomDomain\" IS NOT NULL");
        // Тарифы, коэффициенты «Зелёного эффекта» и признак демо-данных — в той же таблице, столбцы Green*.
        builder.OwnsOne(o => o.Green, g =>
        {
            g.Property(x => x.TariffKwhTjs).HasColumnName("GreenTariffKwhTjs").HasPrecision(18, 4);
            g.Property(x => x.BaselineKwhPerM2Year).HasColumnName("GreenBaselineKwhPerM2Year").HasPrecision(18, 2);
            g.Property(x => x.BaselineSource).HasColumnName("GreenBaselineSource").HasMaxLength(500);
            g.Property(x => x.Co2KgPerKgPaper).HasColumnName("GreenCo2KgPerKgPaper").HasPrecision(18, 4);
            g.Property(x => x.Co2Source).HasColumnName("GreenCo2Source").HasMaxLength(500);
            g.Property(x => x.IsDemo).HasColumnName("GreenIsDemo").HasDefaultValue(false);
        });
        builder.Navigation(o => o.Green).IsRequired();

        // Условия рассрочки для сайта — столбцы Installment*.
        builder.OwnsOne(o => o.Installment, i =>
        {
            i.Property(x => x.DownPaymentMinPct).HasColumnName("InstallmentDownPaymentMinPct").HasPrecision(5, 2);
            i.Property(x => x.MaxMonths).HasColumnName("InstallmentMaxMonths");
            i.Property(x => x.NoOverpayment).HasColumnName("InstallmentNoOverpayment").HasDefaultValue(false);
            i.Ignore(x => x.IsEmpty);
        });
        builder.Navigation(o => o.Installment).IsRequired();

        // Реквизиты для договоров — столбцы Requisites*; не заполнены — null.
        builder.OwnsOne(o => o.Requisites, r =>
        {
            r.Property(x => x.LegalName).HasColumnName("RequisitesLegalName").HasMaxLength(300);
            r.Property(x => x.Inn).HasColumnName("RequisitesInn").HasMaxLength(32);
            r.Property(x => x.BankName).HasColumnName("RequisitesBankName").HasMaxLength(200);
            r.Property(x => x.BankAccount).HasColumnName("RequisitesBankAccount").HasMaxLength(64);
            r.Property(x => x.Bik).HasColumnName("RequisitesBik").HasMaxLength(32);
            r.Property(x => x.Director).HasColumnName("RequisitesDirector").HasMaxLength(200);
            r.Property(x => x.LegalAddress).HasColumnName("RequisitesLegalAddress").HasMaxLength(300);
            r.Property(x => x.Rym).HasColumnName("RequisitesRym").HasMaxLength(32);
            r.Property(x => x.DirectorPosition).HasColumnName("RequisitesDirectorPosition").HasMaxLength(120);
        });
        builder.Navigation(o => o.Requisites).IsRequired();

        // Условия документов — столбцы Doc*; не заданы — null (документ, которому цифра нужна, не создаётся).
        builder.OwnsOne(o => o.Documents, d =>
        {
            d.Property(x => x.TerminationRetentionPct).HasColumnName("DocTerminationRetentionPct").HasPrecision(5, 2);
            d.Property(x => x.PenaltyDailyPct).HasColumnName("DocPenaltyDailyPct").HasPrecision(6, 3);
            d.Property(x => x.PenaltyCapPct).HasColumnName("DocPenaltyCapPct").HasPrecision(5, 2);
            d.Property(x => x.BookingHours).HasColumnName("DocBookingHours");
            d.Property(x => x.RefundMonthsAfterResale).HasColumnName("DocRefundMonthsAfterResale");
            d.Property(x => x.UnilateralOverdueMonths).HasColumnName("DocUnilateralOverdueMonths");
            d.Property(x => x.AcceptanceDays).HasColumnName("DocAcceptanceDays");
            d.Property(x => x.DefaultLang).HasColumnName("DocDefaultLang").HasMaxLength(2);
            d.Ignore(x => x.Lang);
            d.Ignore(x => x.RetentionPct);
            d.Ignore(x => x.RefundMonths);
            d.Ignore(x => x.OverdueMonths);
        });
        builder.Navigation(o => o.Documents).IsRequired();

        // «О компании» — столбцы Company*.
        builder.OwnsOne(o => o.Company, c =>
        {
            c.Property(x => x.AboutRu).HasColumnName("CompanyAboutRu").HasMaxLength(OrganizationCompanyProfile.AboutMaxLength);
            c.Property(x => x.AboutTg).HasColumnName("CompanyAboutTg").HasMaxLength(OrganizationCompanyProfile.AboutMaxLength);
            c.Property(x => x.AboutEn).HasColumnName("CompanyAboutEn").HasMaxLength(OrganizationCompanyProfile.AboutMaxLength);
            c.Property(x => x.FoundedYear).HasColumnName("CompanyFoundedYear");
            c.Property(x => x.ShowCompletedBuildings).HasColumnName("CompanyShowCompletedBuildings").HasDefaultValue(true);
            c.Property(x => x.ShowCompletedApartments).HasColumnName("CompanyShowCompletedApartments").HasDefaultValue(true);
            c.Property(x => x.ShowUnderConstruction).HasColumnName("CompanyShowUnderConstruction").HasDefaultValue(true);
            c.Property(x => x.ShowPlatformBuildings).HasColumnName("CompanyShowPlatformBuildings").HasDefaultValue(true);
        });
        builder.Navigation(o => o.Company).IsRequired();
    }
}

public class UserBuildingConfiguration : IEntityTypeConfiguration<UserBuilding>
{
    public void Configure(EntityTypeBuilder<UserBuilding> builder)
    {
        builder.ToTable("UserBuildings");
        builder.HasKey(x => new { x.UserId, x.BuildingId });
        builder.HasOne(x => x.User).WithMany(u => u.Buildings).HasForeignKey(x => x.UserId).OnDelete(DeleteBehavior.Cascade);
        builder.HasOne(x => x.Building).WithMany().HasForeignKey(x => x.BuildingId).OnDelete(DeleteBehavior.Cascade);
    }
}

public class EmailCodeConfiguration : IEntityTypeConfiguration<EmailCode>
{
    public void Configure(EntityTypeBuilder<EmailCode> builder)
    {
        builder.ToTable("EmailCodes");
        builder.Property(c => c.Email).HasMaxLength(256).IsRequired();
        builder.Property(c => c.CodeHash).HasMaxLength(64).IsRequired();
        builder.Property(c => c.RequestIp).HasMaxLength(64);
        builder.HasIndex(c => new { c.Email, c.CreatedAt });
        builder.HasIndex(c => new { c.RequestIp, c.CreatedAt });
    }
}

public class InvitationConfiguration : IEntityTypeConfiguration<Invitation>
{
    public void Configure(EntityTypeBuilder<Invitation> builder)
    {
        builder.ToTable("Invitations");
        builder.Property(i => i.Email).HasMaxLength(256).IsRequired();
        builder.Property(i => i.FullName).HasMaxLength(200).IsRequired();
        builder.Property(i => i.Role).HasMaxLength(32).IsRequired();
        builder.Property(i => i.TokenHash).HasMaxLength(64).IsRequired();
        builder.HasIndex(i => i.TokenHash).IsUnique();
        builder.HasIndex(i => new { i.OrganizationId, i.Email });
        builder.HasOne(i => i.Organization).WithMany().HasForeignKey(i => i.OrganizationId).OnDelete(DeleteBehavior.Cascade);
    }
}

public class OrgApplicationConfiguration : IEntityTypeConfiguration<OrgApplication>
{
    public void Configure(EntityTypeBuilder<OrgApplication> builder)
    {
        builder.ToTable("OrgApplications");
        builder.Property(a => a.CompanyName).HasMaxLength(200).IsRequired();
        builder.Property(a => a.ContactEmail).HasMaxLength(256).IsRequired();
        builder.Property(a => a.ContactPhone).HasMaxLength(20).IsRequired();
        builder.Property(a => a.OwnerFullName).HasMaxLength(200).IsRequired();
        builder.Property(a => a.Comment).HasMaxLength(1000);
        builder.Property(a => a.ReviewNote).HasMaxLength(500);
        // Повтор с той же почты и список заявок по статусу.
        builder.HasIndex(a => new { a.ContactEmail, a.CreatedAt });
        builder.HasIndex(a => new { a.Status, a.CreatedAt });
    }
}
