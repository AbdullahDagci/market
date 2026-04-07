using ERP.Domain.Features.Transfer.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ERP.Persistence.Features.Transfer.Configurations;

public class WaybillConfiguration : IEntityTypeConfiguration<Waybill>
{
    public void Configure(EntityTypeBuilder<Waybill> builder)
    {
        builder.ToTable("waybills");
        builder.HasKey(x => x.Id);

        builder.Property(x => x.WaybillNumber).HasMaxLength(30).IsRequired();
        builder.Property(x => x.WaybillType).HasConversion<string>().HasMaxLength(20);
        builder.Property(x => x.SourceName).HasMaxLength(200).IsRequired();
        builder.Property(x => x.SourceAddress).HasMaxLength(500).IsRequired();
        builder.Property(x => x.DestName).HasMaxLength(200).IsRequired();
        builder.Property(x => x.DestAddress).HasMaxLength(500).IsRequired();
        builder.Property(x => x.VehiclePlate).HasMaxLength(20);
        builder.Property(x => x.DriverName).HasMaxLength(100);
        builder.Property(x => x.DriverTC).HasMaxLength(11);
        builder.Property(x => x.CarrierName).HasMaxLength(200);
        builder.Property(x => x.Status).HasConversion<string>().HasMaxLength(20);
        builder.Property(x => x.TotalWeight).HasColumnType("decimal(18,2)");
        builder.Property(x => x.Notes).HasMaxLength(2000);
        builder.Property(x => x.PrintedBy).HasMaxLength(100);
        builder.Property(x => x.ReceivedByName).HasMaxLength(200);
        builder.Property(x => x.ReceivedBySignature).HasMaxLength(2000);

        builder.HasIndex(x => x.WaybillNumber).IsUnique();
        builder.HasIndex(x => x.Status);

        builder.HasOne(x => x.TransferShipment)
            .WithOne(x => x.Waybill)
            .HasForeignKey<Waybill>(x => x.TransferShipmentId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}

public class WaybillLineConfiguration : IEntityTypeConfiguration<WaybillLine>
{
    public void Configure(EntityTypeBuilder<WaybillLine> builder)
    {
        builder.ToTable("waybill_lines");
        builder.HasKey(x => x.Id);

        builder.Property(x => x.ProductName).HasMaxLength(300).IsRequired();
        builder.Property(x => x.UnitName).HasMaxLength(50).IsRequired();
        builder.Property(x => x.Quantity).HasColumnType("decimal(18,4)");
        builder.Property(x => x.Notes).HasMaxLength(500);

        builder.HasOne(x => x.Waybill)
            .WithMany(x => x.Lines)
            .HasForeignKey(x => x.WaybillId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasOne(x => x.TransferShipmentLine)
            .WithMany()
            .HasForeignKey(x => x.TransferShipmentLineId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}
