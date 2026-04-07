using ERP.Domain.Inventory.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ERP.Persistence.Configurations.Inventory;

public class InventoryMovementConfiguration : IEntityTypeConfiguration<InventoryMovement>
{
    public void Configure(EntityTypeBuilder<InventoryMovement> builder)
    {
        builder.ToTable("inventory_movements");

        builder.HasKey(x => x.Id);
        builder.Property(x => x.DocumentType).HasConversion<string>().HasMaxLength(30);
        builder.Property(x => x.DocumentNumber).HasMaxLength(50).IsRequired();
        builder.Property(x => x.LocationType).HasConversion<string>().HasMaxLength(20);
        builder.Property(x => x.Notes).HasMaxLength(1000);

        builder.HasIndex(x => x.DocumentId);
        builder.HasIndex(x => x.DocumentNumber);
        builder.HasIndex(x => new { x.LocationType, x.LocationId });
        builder.HasIndex(x => x.MovementDate);
    }
}

public class InventoryMovementLineConfiguration : IEntityTypeConfiguration<InventoryMovementLine>
{
    public void Configure(EntityTypeBuilder<InventoryMovementLine> builder)
    {
        builder.ToTable("inventory_movement_lines");

        builder.HasKey(x => x.Id);
        builder.Property(x => x.Quantity).HasColumnType("decimal(18,4)");
        builder.Property(x => x.UnitCost).HasColumnType("decimal(18,4)");
        builder.Property(x => x.TotalCost).HasColumnType("decimal(18,4)");

        builder.HasIndex(x => x.ProductId);
        builder.HasIndex(x => new { x.ProductId, x.ProductVariantId });

        builder.HasOne(x => x.Movement)
            .WithMany(x => x.Lines)
            .HasForeignKey(x => x.MovementId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasOne(x => x.Lot)
            .WithMany()
            .HasForeignKey(x => x.LotId)
            .OnDelete(DeleteBehavior.SetNull);
    }
}
