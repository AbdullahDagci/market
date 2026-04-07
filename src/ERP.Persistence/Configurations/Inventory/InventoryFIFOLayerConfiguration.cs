using ERP.Domain.Inventory.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ERP.Persistence.Configurations.Inventory;

public class InventoryFIFOLayerConfiguration : IEntityTypeConfiguration<InventoryFIFOLayer>
{
    public void Configure(EntityTypeBuilder<InventoryFIFOLayer> builder)
    {
        builder.ToTable("inventory_fifo_layers");

        builder.HasKey(x => x.Id);
        builder.Property(x => x.LocationType).HasConversion<string>().HasMaxLength(20);
        builder.Property(x => x.OriginalQuantity).HasColumnType("decimal(18,4)");
        builder.Property(x => x.RemainingQuantity).HasColumnType("decimal(18,4)");
        builder.Property(x => x.UnitCost).HasColumnType("decimal(18,4)");

        builder.HasIndex(x => new { x.ProductId, x.ProductVariantId, x.LocationType, x.LocationId, x.ReceivedDate });
    }
}
