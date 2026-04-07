using ERP.Domain.Inventory.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ERP.Persistence.Configurations.Inventory;

public class StockAlertConfiguration : IEntityTypeConfiguration<StockAlert>
{
    public void Configure(EntityTypeBuilder<StockAlert> builder)
    {
        builder.ToTable("stock_alerts");

        builder.HasKey(x => x.Id);
        builder.Property(x => x.LocationType).HasConversion<string>().HasMaxLength(20);
        builder.Property(x => x.AlertType).HasConversion<string>().HasMaxLength(30);
        builder.Property(x => x.Severity).HasConversion<string>().HasMaxLength(20);
        builder.Property(x => x.Message).HasMaxLength(500).IsRequired();
        builder.Property(x => x.ResolvedBy).HasMaxLength(200);

        builder.HasIndex(x => x.ProductId);
        builder.HasIndex(x => x.AlertType);
        builder.HasIndex(x => x.IsResolved);
    }
}
