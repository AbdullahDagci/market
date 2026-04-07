using ERP.Domain.Catalog.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ERP.Persistence.Configurations.Catalog;

public class ProductVariantConfiguration : IEntityTypeConfiguration<ProductVariant>
{
    public void Configure(EntityTypeBuilder<ProductVariant> builder)
    {
        builder.ToTable("product_variants");

        builder.HasKey(x => x.Id);
        builder.Property(x => x.SKU).HasMaxLength(50).IsRequired();
        builder.Property(x => x.Name).HasMaxLength(400).IsRequired();
        builder.Property(x => x.IsActive).HasDefaultValue(true);

        builder.HasIndex(x => x.SKU).IsUnique();
        builder.HasIndex(x => x.ParentProductId);

        builder.HasOne(x => x.ParentProduct)
            .WithMany(x => x.Variants)
            .HasForeignKey(x => x.ParentProductId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
