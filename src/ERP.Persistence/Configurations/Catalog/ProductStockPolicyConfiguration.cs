using ERP.Domain.Catalog.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ERP.Persistence.Configurations.Catalog;

public class ProductStockPolicyConfiguration : IEntityTypeConfiguration<ProductStockPolicy>
{
    public void Configure(EntityTypeBuilder<ProductStockPolicy> builder)
    {
        builder.ToTable("product_stock_policies");

        builder.HasKey(x => x.Id);
        builder.Property(x => x.CostingMethod).HasConversion<string>().HasMaxLength(20);
        builder.Property(x => x.ExpiryAction).HasConversion<string>().HasMaxLength(20);
        builder.Property(x => x.MinStockLevel).HasColumnType("decimal(18,4)");
        builder.Property(x => x.MaxStockLevel).HasColumnType("decimal(18,4)");
        builder.Property(x => x.ReorderPoint).HasColumnType("decimal(18,4)");
        builder.Property(x => x.ReorderQuantity).HasColumnType("decimal(18,4)");

        builder.HasIndex(x => x.ProductId).IsUnique();

        builder.HasOne(x => x.Product)
            .WithOne(x => x.StockPolicy)
            .HasForeignKey<ProductStockPolicy>(x => x.ProductId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
