using ERP.Domain.Catalog.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ERP.Persistence.Configurations.Catalog;

public class ProductBundleLineConfiguration : IEntityTypeConfiguration<ProductBundleLine>
{
    public void Configure(EntityTypeBuilder<ProductBundleLine> builder)
    {
        builder.ToTable("product_bundle_lines");

        builder.HasKey(x => x.Id);
        builder.Property(x => x.Quantity).HasColumnType("decimal(18,4)").IsRequired();

        builder.HasIndex(x => new { x.ProductBundleId, x.ComponentProductId, x.ComponentVariantId }).IsUnique();

        builder.HasOne(x => x.ProductBundle)
            .WithMany(x => x.Lines)
            .HasForeignKey(x => x.ProductBundleId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasOne(x => x.ComponentProduct)
            .WithMany()
            .HasForeignKey(x => x.ComponentProductId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne(x => x.ComponentVariant)
            .WithMany()
            .HasForeignKey(x => x.ComponentVariantId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne(x => x.Unit)
            .WithMany()
            .HasForeignKey(x => x.UnitId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}
