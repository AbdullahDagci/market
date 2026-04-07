using ERP.Domain.Features.Transfer.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ERP.Persistence.Features.Transfer.Configurations;

public class TransferShipmentConfiguration : IEntityTypeConfiguration<TransferShipment>
{
    public void Configure(EntityTypeBuilder<TransferShipment> builder)
    {
        builder.ToTable("transfer_shipments");
        builder.HasKey(x => x.Id);

        builder.Property(x => x.ShipmentNumber).HasMaxLength(30).IsRequired();
        builder.Property(x => x.ShippedBy).HasMaxLength(100).IsRequired();
        builder.Property(x => x.Notes).HasMaxLength(2000);
        builder.Property(x => x.VehiclePlate).HasMaxLength(20);
        builder.Property(x => x.DriverName).HasMaxLength(100);

        builder.HasIndex(x => x.ShipmentNumber).IsUnique();
        builder.HasIndex(x => x.TransferOrderId);

        builder.HasOne(x => x.TransferOrder)
            .WithMany(x => x.Shipments)
            .HasForeignKey(x => x.TransferOrderId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}

public class TransferShipmentLineConfiguration : IEntityTypeConfiguration<TransferShipmentLine>
{
    public void Configure(EntityTypeBuilder<TransferShipmentLine> builder)
    {
        builder.ToTable("transfer_shipment_lines");
        builder.HasKey(x => x.Id);

        builder.Property(x => x.ShippedQuantity).HasColumnType("decimal(18,4)");

        builder.HasIndex(x => x.ProductId);

        builder.HasOne(x => x.TransferShipment)
            .WithMany(x => x.Lines)
            .HasForeignKey(x => x.TransferShipmentId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasOne(x => x.TransferOrderLine)
            .WithMany()
            .HasForeignKey(x => x.TransferOrderLineId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}
