using ERP.Domain.Catalog.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ERP.Persistence.Configurations.Catalog;

public class ProductTaxProfileConfiguration : IEntityTypeConfiguration<ProductTaxProfile>
{
    public void Configure(EntityTypeBuilder<ProductTaxProfile> builder)
    {
        builder.ToTable("product_tax_profiles");

        builder.HasKey(x => x.Id);
        builder.Property(x => x.Name).HasMaxLength(100).IsRequired();
        builder.Property(x => x.TaxRate).HasColumnType("decimal(5,2)").IsRequired();
        builder.Property(x => x.Description).HasMaxLength(500);

        builder.HasIndex(x => x.Name).IsUnique();
    }
}
