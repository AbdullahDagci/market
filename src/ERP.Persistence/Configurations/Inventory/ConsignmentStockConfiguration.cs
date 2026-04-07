using ERP.Domain.Inventory.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ERP.Persistence.Configurations.Inventory;

public class ConsignmentStockConfiguration : IEntityTypeConfiguration<ConsignmentStock>
{
    public void Configure(EntityTypeBuilder<ConsignmentStock> builder)
    {
        builder.ToTable("consignment_stocks");

        builder.HasKey(x => x.Id);
        builder.Property(x => x.LocationType).HasConversion<string>().HasMaxLength(20);
        builder.Property(x => x.Quantity).HasColumnType("decimal(18,4)");
        builder.Property(x => x.AgreedPrice).HasColumnType("decimal(18,4)");
        builder.Property(x => x.Status).HasConversion<string>().HasMaxLength(20);
        builder.Property(x => x.Notes).HasMaxLength(500);

        builder.HasIndex(x => x.SupplierId);
        builder.HasIndex(x => x.ProductId);
        builder.HasIndex(x => x.Status);
    }
}

public class ConsignmentStockMovementConfiguration : IEntityTypeConfiguration<ConsignmentStockMovement>
{
    public void Configure(EntityTypeBuilder<ConsignmentStockMovement> builder)
    {
        builder.ToTable("consignment_stock_movements");

        builder.HasKey(x => x.Id);
        builder.Property(x => x.MovementType).HasConversion<string>().HasMaxLength(20);
        builder.Property(x => x.Quantity).HasColumnType("decimal(18,4)");
        builder.Property(x => x.Notes).HasMaxLength(500);

        builder.HasOne(x => x.ConsignmentStock)
            .WithMany(x => x.Movements)
            .HasForeignKey(x => x.ConsignmentStockId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
