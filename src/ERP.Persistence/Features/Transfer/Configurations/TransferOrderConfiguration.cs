using ERP.Domain.Features.Transfer.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ERP.Persistence.Features.Transfer.Configurations;

public class TransferOrderConfiguration : IEntityTypeConfiguration<TransferOrder>
{
    public void Configure(EntityTypeBuilder<TransferOrder> builder)
    {
        builder.ToTable("transfer_orders");
        builder.HasKey(x => x.Id);

        builder.Property(x => x.OrderNumber).HasMaxLength(30).IsRequired();
        builder.Property(x => x.TransferType).HasConversion<string>().HasMaxLength(30);
        builder.Property(x => x.SourceLocationType).HasConversion<string>().HasMaxLength(20);
        builder.Property(x => x.DestLocationType).HasConversion<string>().HasMaxLength(20);
        builder.Property(x => x.Status).HasConversion<string>().HasMaxLength(30);
        builder.Property(x => x.RequestedBy).HasMaxLength(100).IsRequired();
        builder.Property(x => x.Notes).HasMaxLength(2000);
        builder.Property(x => x.ApprovedBy).HasMaxLength(100);
        builder.Property(x => x.CancelledBy).HasMaxLength(100);
        builder.Property(x => x.CancelReason).HasMaxLength(1000);

        builder.HasIndex(x => x.OrderNumber).IsUnique();
        builder.HasIndex(x => x.Status);
        builder.HasIndex(x => new { x.SourceLocationType, x.SourceLocationId });
        builder.HasIndex(x => new { x.DestLocationType, x.DestLocationId });

        builder.HasOne(x => x.StoreRequisition)
            .WithMany(x => x.TransferOrders)
            .HasForeignKey(x => x.StoreRequisitionId)
            .OnDelete(DeleteBehavior.SetNull);
    }
}

public class TransferOrderLineConfiguration : IEntityTypeConfiguration<TransferOrderLine>
{
    public void Configure(EntityTypeBuilder<TransferOrderLine> builder)
    {
        builder.ToTable("transfer_order_lines");
        builder.HasKey(x => x.Id);

        builder.Property(x => x.RequestedQuantity).HasColumnType("decimal(18,4)");
        builder.Property(x => x.ShippedQuantity).HasColumnType("decimal(18,4)");
        builder.Property(x => x.ReceivedQuantity).HasColumnType("decimal(18,4)");

        builder.HasIndex(x => x.ProductId);

        builder.HasOne(x => x.TransferOrder)
            .WithMany(x => x.Lines)
            .HasForeignKey(x => x.TransferOrderId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasOne(x => x.StoreRequisitionLine)
            .WithMany()
            .HasForeignKey(x => x.StoreRequisitionLineId)
            .OnDelete(DeleteBehavior.SetNull);
    }
}
