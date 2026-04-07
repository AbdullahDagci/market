using ERP.Domain.Inventory.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ERP.Persistence.Configurations.Inventory;

public class InventoryBalanceConfiguration : IEntityTypeConfiguration<InventoryBalance>
{
    public void Configure(EntityTypeBuilder<InventoryBalance> builder)
    {
        builder.ToTable("inventory_balances");

        builder.HasKey(x => x.Id);
        builder.Property(x => x.LocationType).HasConversion<string>().HasMaxLength(20);
        builder.Property(x => x.Quantity).HasColumnType("decimal(18,4)");
        builder.Property(x => x.ReservedQuantity).HasColumnType("decimal(18,4)");
        builder.Property(x => x.AverageCost).HasColumnType("decimal(18,4)");
        builder.Property(x => x.LastCost).HasColumnType("decimal(18,4)");

        // Computed columns are not stored - use EF computed
        builder.Ignore(x => x.AvailableQuantity);
        builder.Ignore(x => x.TotalValue);

        builder.HasIndex(x => new { x.ProductId, x.ProductVariantId, x.LocationType, x.LocationId, x.WarehouseLocationId, x.LotId })
            .IsUnique()
            .HasDatabaseName("ix_inventory_balances_unique");

        builder.HasIndex(x => x.ProductId);
        builder.HasIndex(x => new { x.LocationType, x.LocationId });
    }
}
