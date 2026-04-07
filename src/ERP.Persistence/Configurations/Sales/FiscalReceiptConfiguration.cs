using ERP.Domain.Sales.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ERP.Persistence.Configurations.Sales;

public class FiscalReceiptConfiguration : IEntityTypeConfiguration<FiscalReceipt>
{
    public void Configure(EntityTypeBuilder<FiscalReceipt> builder)
    {
        builder.ToTable("fiscal_receipts");

        builder.HasKey(x => x.Id);
        builder.Property(x => x.ReceiptType).HasConversion<string>().HasMaxLength(20);
        builder.Property(x => x.FiscalReceiptNumber).HasMaxLength(50);
        builder.Property(x => x.ZReportNumber).HasMaxLength(50);
        builder.Property(x => x.TotalAmount).HasColumnType("decimal(18,2)");
        builder.Property(x => x.TaxBreakdown).HasColumnType("jsonb");
        builder.Property(x => x.RawResponse).HasColumnType("jsonb");
        builder.Property(x => x.Status).HasConversion<string>().HasMaxLength(20);
        builder.Property(x => x.ErrorMessage).HasMaxLength(2000);

        builder.HasIndex(x => x.SaleId);
        builder.HasIndex(x => x.SaleReturnId);
        builder.HasIndex(x => x.FiscalDeviceId);

        builder.HasOne(x => x.Sale)
            .WithMany(x => x.FiscalReceipts)
            .HasForeignKey(x => x.SaleId)
            .OnDelete(DeleteBehavior.SetNull);

        builder.HasOne(x => x.SaleReturn)
            .WithMany(x => x.FiscalReceipts)
            .HasForeignKey(x => x.SaleReturnId)
            .OnDelete(DeleteBehavior.SetNull);
    }
}

public class FiscalZReportConfiguration : IEntityTypeConfiguration<FiscalZReport>
{
    public void Configure(EntityTypeBuilder<FiscalZReport> builder)
    {
        builder.ToTable("fiscal_z_reports");

        builder.HasKey(x => x.Id);
        builder.Property(x => x.ZReportNumber).HasMaxLength(50).IsRequired();
        builder.Property(x => x.DailySalesTotal).HasColumnType("decimal(18,2)");
        builder.Property(x => x.DailyReturnTotal).HasColumnType("decimal(18,2)");
        builder.Property(x => x.TaxBreakdown).HasColumnType("jsonb");
        builder.Property(x => x.RawResponse).HasColumnType("jsonb");

        builder.HasIndex(x => new { x.FiscalDeviceId, x.ZReportNumber }).IsUnique();
    }
}
