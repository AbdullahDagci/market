using ERP.Domain.Features.Pricing.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ERP.Persistence.Features.Pricing.Configurations;

public class PriceLabelBatchConfiguration : IEntityTypeConfiguration<PriceLabelBatch>
{
    public void Configure(EntityTypeBuilder<PriceLabelBatch> builder)
    {
        builder.ToTable("price_label_batches");
        builder.HasKey(x => x.Id);
        builder.Property(x => x.BatchNumber).HasMaxLength(50).IsRequired();
        builder.Property(x => x.Status).HasConversion<string>().HasMaxLength(30);
        builder.Property(x => x.TotalLabels).HasDefaultValue(0);
        builder.Property(x => x.PrintedLabels).HasDefaultValue(0);

        builder.HasIndex(x => x.BatchNumber).IsUnique();
        builder.HasIndex(x => x.StoreId);
        builder.HasIndex(x => x.Status);

        builder.HasOne(x => x.Store)
            .WithMany()
            .HasForeignKey(x => x.StoreId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}

public class PriceLabelItemConfiguration : IEntityTypeConfiguration<PriceLabelItem>
{
    public void Configure(EntityTypeBuilder<PriceLabelItem> builder)
    {
        builder.ToTable("price_label_items");
        builder.HasKey(x => x.Id);
        builder.Property(x => x.OldPrice).HasColumnType("decimal(18,4)");
        builder.Property(x => x.NewPrice).HasColumnType("decimal(18,4)");
        builder.Property(x => x.LabelSize).HasConversion<string>().HasMaxLength(20);
        builder.Property(x => x.IsPrinted).HasDefaultValue(false);

        builder.HasIndex(x => x.PriceLabelBatchId);
        builder.HasIndex(x => x.ProductId);

        builder.HasOne(x => x.PriceLabelBatch)
            .WithMany(x => x.Items)
            .HasForeignKey(x => x.PriceLabelBatchId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasOne(x => x.Product)
            .WithMany()
            .HasForeignKey(x => x.ProductId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}
