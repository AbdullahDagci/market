using ERP.Domain.Catalog.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ERP.Persistence.Configurations.Catalog;

public class ProductUnitConversionConfiguration : IEntityTypeConfiguration<ProductUnitConversion>
{
    public void Configure(EntityTypeBuilder<ProductUnitConversion> builder)
    {
        builder.ToTable("product_unit_conversions");

        builder.HasKey(x => x.Id);
        builder.Property(x => x.ConversionFactor).HasColumnType("decimal(18,6)").IsRequired();

        builder.HasIndex(x => new { x.ProductId, x.FromUnitId, x.ToUnitId }).IsUnique();

        builder.HasOne(x => x.Product)
            .WithMany(x => x.UnitConversions)
            .HasForeignKey(x => x.ProductId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasOne(x => x.FromUnit)
            .WithMany()
            .HasForeignKey(x => x.FromUnitId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne(x => x.ToUnit)
            .WithMany()
            .HasForeignKey(x => x.ToUnitId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}
