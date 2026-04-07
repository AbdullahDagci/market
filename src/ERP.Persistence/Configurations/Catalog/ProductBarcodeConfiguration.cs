using ERP.Domain.Catalog.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ERP.Persistence.Configurations.Catalog;

public class ProductBarcodeConfiguration : IEntityTypeConfiguration<ProductBarcode>
{
    public void Configure(EntityTypeBuilder<ProductBarcode> builder)
    {
        builder.ToTable("product_barcodes");

        builder.HasKey(x => x.Id);
        builder.Property(x => x.Barcode).HasMaxLength(50).IsRequired();
        builder.Property(x => x.BarcodeType).HasConversion<string>().HasMaxLength(20);
        builder.Property(x => x.Quantity).HasPrecision(18, 4).HasDefaultValue(1m);

        builder.HasIndex(x => x.Barcode).IsUnique();
        builder.HasIndex(x => x.ProductId);

        builder.HasOne(x => x.Product)
            .WithMany(x => x.Barcodes)
            .HasForeignKey(x => x.ProductId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasOne(x => x.Unit)
            .WithMany()
            .HasForeignKey(x => x.UnitId)
            .OnDelete(DeleteBehavior.SetNull);
    }
}
