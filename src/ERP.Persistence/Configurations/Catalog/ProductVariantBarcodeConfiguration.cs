using ERP.Domain.Catalog.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ERP.Persistence.Configurations.Catalog;

public class ProductVariantBarcodeConfiguration : IEntityTypeConfiguration<ProductVariantBarcode>
{
    public void Configure(EntityTypeBuilder<ProductVariantBarcode> builder)
    {
        builder.ToTable("product_variant_barcodes");

        builder.HasKey(x => x.Id);
        builder.Property(x => x.Barcode).HasMaxLength(50).IsRequired();

        builder.HasIndex(x => x.Barcode).IsUnique();
        builder.HasIndex(x => x.ProductVariantId);

        builder.HasOne(x => x.ProductVariant)
            .WithMany(x => x.Barcodes)
            .HasForeignKey(x => x.ProductVariantId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasOne(x => x.Unit)
            .WithMany()
            .HasForeignKey(x => x.UnitId)
            .OnDelete(DeleteBehavior.SetNull);
    }
}
