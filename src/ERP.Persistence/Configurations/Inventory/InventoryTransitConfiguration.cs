using ERP.Domain.Inventory.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ERP.Persistence.Configurations.Inventory;

public class InventoryTransitConfiguration : IEntityTypeConfiguration<InventoryTransit>
{
    public void Configure(EntityTypeBuilder<InventoryTransit> builder)
    {
        builder.ToTable("inventory_transit");

        builder.HasKey(x => x.Id);
        builder.Property(x => x.SourceLocationType).HasConversion<string>().HasMaxLength(20);
        builder.Property(x => x.DestLocationType).HasConversion<string>().HasMaxLength(20);
        builder.Property(x => x.Quantity).HasColumnType("decimal(18,4)");
        builder.Property(x => x.Status).HasConversion<string>().HasMaxLength(20);

        builder.HasIndex(x => new { x.DestLocationType, x.DestLocationId });
        builder.HasIndex(x => x.Status);
    }
}
