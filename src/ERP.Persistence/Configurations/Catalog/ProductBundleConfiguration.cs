using ERP.Domain.Catalog.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ERP.Persistence.Configurations.Catalog;

public class ProductBundleConfiguration : IEntityTypeConfiguration<ProductBundle>
{
    public void Configure(EntityTypeBuilder<ProductBundle> builder)
    {
        builder.ToTable("product_bundles");

        builder.HasKey(x => x.Id);
        builder.Property(x => x.IsActive).HasDefaultValue(true);

        builder.HasIndex(x => x.BundleProductId).IsUnique();

        builder.HasOne(x => x.BundleProduct)
            .WithMany(x => x.Bundles)
            .HasForeignKey(x => x.BundleProductId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
