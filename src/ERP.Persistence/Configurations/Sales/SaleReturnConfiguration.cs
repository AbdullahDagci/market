using ERP.Domain.Sales.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ERP.Persistence.Configurations.Sales;

public class SaleReturnConfiguration : IEntityTypeConfiguration<SaleReturn>
{
    public void Configure(EntityTypeBuilder<SaleReturn> builder)
    {
        builder.ToTable("sale_returns");

        builder.HasKey(x => x.Id);
        builder.Property(x => x.ReturnNumber).HasMaxLength(30).IsRequired();
        builder.Property(x => x.ReturnReason).HasMaxLength(1000);
        builder.Property(x => x.SubTotal).HasColumnType("decimal(18,2)");
        builder.Property(x => x.DiscountTotal).HasColumnType("decimal(18,2)");
        builder.Property(x => x.TaxTotal).HasColumnType("decimal(18,2)");
        builder.Property(x => x.GrandTotal).HasColumnType("decimal(18,2)");
        builder.Property(x => x.ReturnedBy).HasMaxLength(100).IsRequired();
        builder.Property(x => x.Status).HasConversion<string>().HasMaxLength(20);

        builder.HasIndex(x => x.ReturnNumber).IsUnique();
        builder.HasIndex(x => x.OriginalSaleId);

        builder.HasOne(x => x.OriginalSale)
            .WithMany(x => x.Returns)
            .HasForeignKey(x => x.OriginalSaleId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}

public class SaleReturnItemConfiguration : IEntityTypeConfiguration<SaleReturnItem>
{
    public void Configure(EntityTypeBuilder<SaleReturnItem> builder)
    {
        builder.ToTable("sale_return_items");

        builder.HasKey(x => x.Id);
        builder.Property(x => x.Quantity).HasColumnType("decimal(18,4)");
        builder.Property(x => x.UnitPrice).HasColumnType("decimal(18,4)");
        builder.Property(x => x.LineTotal).HasColumnType("decimal(18,2)");

        builder.HasIndex(x => x.SaleReturnId);

        builder.HasOne(x => x.SaleReturn)
            .WithMany(x => x.Items)
            .HasForeignKey(x => x.SaleReturnId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasOne(x => x.OriginalSaleItem)
            .WithMany()
            .HasForeignKey(x => x.OriginalSaleItemId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}
