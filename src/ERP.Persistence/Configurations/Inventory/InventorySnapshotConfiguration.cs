using ERP.Domain.Inventory.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ERP.Persistence.Configurations.Inventory;

public class InventorySnapshotConfiguration : IEntityTypeConfiguration<InventorySnapshot>
{
    public void Configure(EntityTypeBuilder<InventorySnapshot> builder)
    {
        builder.ToTable("inventory_snapshots");

        builder.HasKey(x => x.Id);
        builder.Property(x => x.LocationType).HasConversion<string>().HasMaxLength(20);
        builder.Property(x => x.Quantity).HasColumnType("decimal(18,4)");
        builder.Property(x => x.AverageCost).HasColumnType("decimal(18,4)");
        builder.Property(x => x.TotalValue).HasColumnType("decimal(18,4)");

        builder.HasIndex(x => new { x.ProductId, x.LocationId, x.SnapshotDate });
        builder.HasIndex(x => x.SnapshotDate);
    }
}
