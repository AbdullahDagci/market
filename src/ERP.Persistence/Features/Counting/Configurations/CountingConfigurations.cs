using ERP.Domain.Features.Counting.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ERP.Persistence.Features.Counting.Configurations;

public class StockCountConfiguration : IEntityTypeConfiguration<StockCount>
{
    public void Configure(EntityTypeBuilder<StockCount> builder)
    {
        builder.ToTable("stock_counts");
        builder.HasKey(x => x.Id);
        builder.Property(x => x.CountNumber).HasMaxLength(30).IsRequired();
        builder.Property(x => x.CountType).HasConversion<string>().HasMaxLength(20);
        builder.Property(x => x.Status).HasConversion<string>().HasMaxLength(20);
        builder.Property(x => x.ApprovedBy).HasMaxLength(100);
        builder.Property(x => x.Notes).HasMaxLength(1000);
        builder.HasIndex(x => x.CountNumber).IsUnique();
        builder.HasIndex(x => x.LocationId);
        builder.HasIndex(x => x.Status);
    }
}

public class StockCountItemConfiguration : IEntityTypeConfiguration<StockCountItem>
{
    public void Configure(EntityTypeBuilder<StockCountItem> builder)
    {
        builder.ToTable("stock_count_items");
        builder.HasKey(x => x.Id);
        builder.Property(x => x.SystemQuantity).HasColumnType("decimal(18,4)");
        builder.Property(x => x.CountedQuantity).HasColumnType("decimal(18,4)");
        builder.Property(x => x.Difference).HasColumnType("decimal(18,4)");
        builder.Property(x => x.Notes).HasMaxLength(500);
        builder.HasIndex(x => x.StockCountId);
        builder.HasOne(x => x.StockCount).WithMany(x => x.Items).HasForeignKey(x => x.StockCountId).OnDelete(DeleteBehavior.Cascade);
    }
}
