using ERP.Domain.Inventory.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ERP.Persistence.Configurations.Inventory;

public class InventoryCostHistoryConfiguration : IEntityTypeConfiguration<InventoryCostHistory>
{
    public void Configure(EntityTypeBuilder<InventoryCostHistory> builder)
    {
        builder.ToTable("inventory_cost_history");

        builder.HasKey(x => x.Id);
        builder.Property(x => x.LocationType).HasConversion<string>().HasMaxLength(20);
        builder.Property(x => x.CostingMethod).HasConversion<string>().HasMaxLength(20);
        builder.Property(x => x.QuantityBefore).HasColumnType("decimal(18,4)");
        builder.Property(x => x.QuantityAfter).HasColumnType("decimal(18,4)");
        builder.Property(x => x.CostBefore).HasColumnType("decimal(18,4)");
        builder.Property(x => x.CostAfter).HasColumnType("decimal(18,4)");
        builder.Property(x => x.UnitCost).HasColumnType("decimal(18,4)");
        builder.Property(x => x.Notes).HasMaxLength(500);

        builder.HasIndex(x => x.ProductId);
        builder.HasIndex(x => x.TransactionDate);
    }
}
