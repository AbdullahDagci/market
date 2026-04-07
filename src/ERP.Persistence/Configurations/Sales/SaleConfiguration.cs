using ERP.Domain.Sales.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ERP.Persistence.Configurations.Sales;

public class SaleConfiguration : IEntityTypeConfiguration<Sale>
{
    public void Configure(EntityTypeBuilder<Sale> builder)
    {
        builder.ToTable("sales");

        builder.HasKey(x => x.Id);
        builder.Property(x => x.SaleNumber).HasMaxLength(30).IsRequired();
        builder.Property(x => x.Status).HasConversion<string>().HasMaxLength(30);
        builder.Property(x => x.SubTotal).HasColumnType("decimal(18,2)");
        builder.Property(x => x.TaxTotal).HasColumnType("decimal(18,2)");
        builder.Property(x => x.DiscountTotal).HasColumnType("decimal(18,2)");
        builder.Property(x => x.GrandTotal).HasColumnType("decimal(18,2)");
        builder.Property(x => x.CostTotal).HasColumnType("decimal(18,2)");
        builder.Property(x => x.SoldBy).HasMaxLength(100).IsRequired();

        builder.HasIndex(x => x.SaleNumber).IsUnique();
        builder.HasIndex(x => x.StoreId);
        builder.HasIndex(x => x.CashSessionId);
        builder.HasIndex(x => x.Status);
        builder.HasIndex(x => x.SaleDate);

        builder.HasOne(x => x.Store)
            .WithMany()
            .HasForeignKey(x => x.StoreId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne(x => x.Register)
            .WithMany()
            .HasForeignKey(x => x.RegisterId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne(x => x.CashSession)
            .WithMany(x => x.Sales)
            .HasForeignKey(x => x.CashSessionId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne(x => x.Customer)
            .WithMany()
            .HasForeignKey(x => x.CustomerId)
            .OnDelete(DeleteBehavior.SetNull);
    }
}

public class SaleItemConfiguration : IEntityTypeConfiguration<SaleItem>
{
    public void Configure(EntityTypeBuilder<SaleItem> builder)
    {
        builder.ToTable("sale_items");

        builder.HasKey(x => x.Id);
        builder.Property(x => x.ProductName).HasMaxLength(300).IsRequired();
        builder.Property(x => x.VariantName).HasMaxLength(300);
        builder.Property(x => x.Barcode).HasMaxLength(50);
        builder.Property(x => x.ProductType).HasConversion<string>().HasMaxLength(20);
        builder.Property(x => x.Quantity).HasColumnType("decimal(18,4)");
        builder.Property(x => x.UnitPrice).HasColumnType("decimal(18,4)");
        builder.Property(x => x.UnitCost).HasColumnType("decimal(18,4)");
        builder.Property(x => x.DiscountAmount).HasColumnType("decimal(18,2)");
        builder.Property(x => x.TaxRate).HasColumnType("decimal(5,2)");
        builder.Property(x => x.TaxAmount).HasColumnType("decimal(18,2)");
        builder.Property(x => x.LineTotal).HasColumnType("decimal(18,2)");
        builder.Property(x => x.LineCost).HasColumnType("decimal(18,2)");
        builder.Property(x => x.Weight).HasColumnType("decimal(18,4)");

        builder.HasIndex(x => x.SaleId);
        builder.HasIndex(x => x.ProductId);

        builder.HasOne(x => x.Sale)
            .WithMany(x => x.Items)
            .HasForeignKey(x => x.SaleId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}

public class SaleItemBundleDetailConfiguration : IEntityTypeConfiguration<SaleItemBundleDetail>
{
    public void Configure(EntityTypeBuilder<SaleItemBundleDetail> builder)
    {
        builder.ToTable("sale_item_bundle_details");

        builder.HasKey(x => x.Id);
        builder.Property(x => x.ComponentQuantity).HasColumnType("decimal(18,4)");
        builder.Property(x => x.ComponentUnitCost).HasColumnType("decimal(18,4)");

        builder.HasOne(x => x.SaleItem)
            .WithMany(x => x.BundleDetails)
            .HasForeignKey(x => x.SaleItemId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
