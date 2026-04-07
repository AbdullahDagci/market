using ERP.Domain.Catalog.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ERP.Persistence.Configurations.Catalog;

public class ProductSupplierConfiguration : IEntityTypeConfiguration<ProductSupplier>
{
    public void Configure(EntityTypeBuilder<ProductSupplier> builder)
    {
        builder.ToTable("product_suppliers");

        builder.HasKey(x => x.Id);
        builder.Property(x => x.SupplierProductCode).HasMaxLength(100);
        builder.Property(x => x.MinOrderQuantity).HasColumnType("decimal(18,4)");
        builder.Property(x => x.LastPurchasePrice).HasColumnType("decimal(18,4)");

        builder.HasIndex(x => new { x.ProductId, x.SupplierId }).IsUnique();

        builder.HasOne(x => x.Product)
            .WithMany(x => x.Suppliers)
            .HasForeignKey(x => x.ProductId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
