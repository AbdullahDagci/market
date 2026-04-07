using ERP.Domain.Catalog.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ERP.Persistence.Configurations.Catalog;

public class ProductStorageRuleConfiguration : IEntityTypeConfiguration<ProductStorageRule>
{
    public void Configure(EntityTypeBuilder<ProductStorageRule> builder)
    {
        builder.ToTable("product_storage_rules");

        builder.HasKey(x => x.Id);
        builder.Property(x => x.StorageType).HasConversion<string>().HasMaxLength(20);
        builder.Property(x => x.MinTemp).HasColumnType("decimal(5,2)");
        builder.Property(x => x.MaxTemp).HasColumnType("decimal(5,2)");

        builder.HasIndex(x => x.ProductId).IsUnique();

        builder.HasOne(x => x.Product)
            .WithOne(x => x.StorageRule)
            .HasForeignKey<ProductStorageRule>(x => x.ProductId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
