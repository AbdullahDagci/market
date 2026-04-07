using ERP.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ERP.Persistence.Configurations;

public class StoreConfiguration : IEntityTypeConfiguration<Store>
{
    public void Configure(EntityTypeBuilder<Store> builder)
    {
        builder.ToTable("stores");
        builder.HasKey(x => x.Id);
        builder.HasIndex(x => x.Code).IsUnique();

        builder.Property(x => x.Code).HasMaxLength(20).IsRequired();
        builder.Property(x => x.Name).HasMaxLength(200).IsRequired();
        builder.Property(x => x.City).HasMaxLength(100);
        builder.Property(x => x.District).HasMaxLength(100);
        builder.Property(x => x.Address).HasMaxLength(500);
        builder.Property(x => x.Phone).HasMaxLength(20);
    }
}

public class StoreCashRegisterConfiguration : IEntityTypeConfiguration<StoreCashRegister>
{
    public void Configure(EntityTypeBuilder<StoreCashRegister> builder)
    {
        builder.ToTable("store_cash_registers");
        builder.HasKey(x => x.Id);
        builder.HasIndex(x => new { x.StoreId, x.RegisterNumber }).IsUnique();

        builder.Property(x => x.RegisterNumber).HasMaxLength(20).IsRequired();
        builder.Property(x => x.Name).HasMaxLength(100);

        builder.HasOne(x => x.Store)
            .WithMany(x => x.CashRegisters)
            .HasForeignKey(x => x.StoreId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}

public class StoreSectionConfiguration : IEntityTypeConfiguration<StoreSection>
{
    public void Configure(EntityTypeBuilder<StoreSection> builder)
    {
        builder.ToTable("store_sections");
        builder.HasKey(x => x.Id);
        builder.HasIndex(x => new { x.StoreId, x.Code }).IsUnique();

        builder.Property(x => x.Code).HasMaxLength(20).IsRequired();
        builder.Property(x => x.Name).HasMaxLength(200).IsRequired();

        builder.HasOne(x => x.Store)
            .WithMany(x => x.Sections)
            .HasForeignKey(x => x.StoreId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}

public class OkcDeviceConfiguration : IEntityTypeConfiguration<OkcDevice>
{
    public void Configure(EntityTypeBuilder<OkcDevice> builder)
    {
        builder.ToTable("okc_devices");
        builder.HasKey(x => x.Id);
        builder.HasIndex(x => x.SerialNumber).IsUnique();
        builder.HasIndex(x => x.StoreId);

        builder.Property(x => x.Brand).HasMaxLength(100).IsRequired();
        builder.Property(x => x.Model).HasMaxLength(100).IsRequired();
        builder.Property(x => x.SerialNumber).HasMaxLength(50).IsRequired();
        builder.Property(x => x.IpAddress).HasMaxLength(50);

        builder.HasOne(x => x.Store)
            .WithMany(x => x.OkcDevices)
            .HasForeignKey(x => x.StoreId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasOne(x => x.CashRegister)
            .WithMany(x => x.OkcDevices)
            .HasForeignKey(x => x.CashRegisterId)
            .OnDelete(DeleteBehavior.SetNull);
    }
}

public class ZReportConfiguration : IEntityTypeConfiguration<ZReport>
{
    public void Configure(EntityTypeBuilder<ZReport> builder)
    {
        builder.ToTable("z_reports");
        builder.HasKey(x => x.Id);
        builder.HasIndex(x => new { x.OkcDeviceId, x.ReportNumber }).IsUnique();
        builder.HasIndex(x => x.ReportDate);

        builder.Property(x => x.TotalSales).HasColumnType("decimal(18,4)");
        builder.Property(x => x.TotalReturns).HasColumnType("decimal(18,4)");
        builder.Property(x => x.TotalVat).HasColumnType("decimal(18,4)");
        builder.Property(x => x.CashTotal).HasColumnType("decimal(18,4)");
        builder.Property(x => x.CardTotal).HasColumnType("decimal(18,4)");

        builder.HasOne(x => x.OkcDevice)
            .WithMany(x => x.ZReports)
            .HasForeignKey(x => x.OkcDeviceId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
