using ERP.Domain.Features.Transfer.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ERP.Persistence.Features.Transfer.Configurations;

public class TransferReceiptConfiguration : IEntityTypeConfiguration<TransferReceipt>
{
    public void Configure(EntityTypeBuilder<TransferReceipt> builder)
    {
        builder.ToTable("transfer_receipts");
        builder.HasKey(x => x.Id);

        builder.Property(x => x.ReceiptNumber).HasMaxLength(30).IsRequired();
        builder.Property(x => x.ReceivedBy).HasMaxLength(100).IsRequired();
        builder.Property(x => x.Notes).HasMaxLength(2000);

        builder.HasIndex(x => x.ReceiptNumber).IsUnique();
        builder.HasIndex(x => x.TransferShipmentId);

        builder.HasOne(x => x.TransferShipment)
            .WithMany(x => x.Receipts)
            .HasForeignKey(x => x.TransferShipmentId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne(x => x.Waybill)
            .WithMany()
            .HasForeignKey(x => x.WaybillId)
            .OnDelete(DeleteBehavior.SetNull);
    }
}

public class TransferReceiptLineConfiguration : IEntityTypeConfiguration<TransferReceiptLine>
{
    public void Configure(EntityTypeBuilder<TransferReceiptLine> builder)
    {
        builder.ToTable("transfer_receipt_lines");
        builder.HasKey(x => x.Id);

        builder.Property(x => x.ExpectedQuantity).HasColumnType("decimal(18,4)");
        builder.Property(x => x.ReceivedQuantity).HasColumnType("decimal(18,4)");

        builder.HasIndex(x => x.ProductId);

        builder.HasOne(x => x.TransferReceipt)
            .WithMany(x => x.Lines)
            .HasForeignKey(x => x.TransferReceiptId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasOne(x => x.TransferShipmentLine)
            .WithMany()
            .HasForeignKey(x => x.TransferShipmentLineId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}
