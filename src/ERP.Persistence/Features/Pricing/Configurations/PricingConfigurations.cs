using ERP.Domain.Features.Pricing.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ERP.Persistence.Features.Pricing.Configurations;

public class PriceListConfiguration : IEntityTypeConfiguration<PriceList>
{
    public void Configure(EntityTypeBuilder<PriceList> builder)
    {
        builder.ToTable("price_lists");
        builder.HasKey(x => x.Id);
        builder.Property(x => x.Name).HasMaxLength(200).IsRequired();
        builder.Property(x => x.Description).HasMaxLength(500);
        builder.HasIndex(x => x.IsDefault);
    }
}

public class PriceListItemConfiguration : IEntityTypeConfiguration<PriceListItem>
{
    public void Configure(EntityTypeBuilder<PriceListItem> builder)
    {
        builder.ToTable("price_list_items");
        builder.HasKey(x => x.Id);
        builder.Property(x => x.UnitPrice).HasColumnType("decimal(18,4)");
        builder.Property(x => x.MinPrice).HasColumnType("decimal(18,4)");
        builder.HasIndex(x => new { x.PriceListId, x.ProductId });
        builder.HasOne(x => x.PriceList).WithMany(x => x.Items).HasForeignKey(x => x.PriceListId).OnDelete(DeleteBehavior.Cascade);
    }
}

public class StorePriceOverrideConfiguration : IEntityTypeConfiguration<StorePriceOverride>
{
    public void Configure(EntityTypeBuilder<StorePriceOverride> builder)
    {
        builder.ToTable("store_price_overrides");
        builder.HasKey(x => x.Id);
        builder.Property(x => x.OverridePrice).HasColumnType("decimal(18,4)");
        builder.Property(x => x.MinPrice).HasColumnType("decimal(18,4)");
        builder.HasIndex(x => new { x.StoreId, x.ProductId });
    }
}

public class PromotionConfiguration : IEntityTypeConfiguration<Promotion>
{
    public void Configure(EntityTypeBuilder<Promotion> builder)
    {
        builder.ToTable("promotions");
        builder.HasKey(x => x.Id);
        builder.Property(x => x.Name).HasMaxLength(200).IsRequired();
        builder.Property(x => x.Description).HasMaxLength(500);
        builder.Property(x => x.Type).HasConversion<string>().HasMaxLength(30);
        builder.Property(x => x.Status).HasConversion<string>().HasMaxLength(30);
        builder.Property(x => x.StoreScope).HasMaxLength(1000);

        // Happy Hour
        builder.Property(x => x.TimeRestrictionEnabled).HasDefaultValue(false);
        builder.Property(x => x.StartTime);
        builder.Property(x => x.EndTime);
        builder.Property(x => x.ApplicableDaysOfWeek).HasColumnType("jsonb");

        // Targeted Promotion
        builder.Property(x => x.TargetAudience).HasConversion<string>().HasMaxLength(30);
        builder.Property(x => x.TargetMinPurchaseHistory).HasColumnType("decimal(18,4)");
        builder.Property(x => x.TargetMinLoyaltyPoints).HasColumnType("decimal(18,4)");

        builder.HasIndex(x => x.Status);
        builder.HasIndex(x => new { x.StartDate, x.EndDate });
    }
}

public class PromotionRuleConfiguration : IEntityTypeConfiguration<PromotionRule>
{
    public void Configure(EntityTypeBuilder<PromotionRule> builder)
    {
        builder.ToTable("promotion_rules");
        builder.HasKey(x => x.Id);
        builder.Property(x => x.DiscountPercent).HasColumnType("decimal(5,2)");
        builder.Property(x => x.DiscountAmount).HasColumnType("decimal(18,4)");
        builder.Property(x => x.MinPurchaseAmount).HasColumnType("decimal(18,4)");
        builder.HasIndex(x => x.PromotionId);
        builder.HasOne(x => x.Promotion).WithMany(x => x.Rules).HasForeignKey(x => x.PromotionId).OnDelete(DeleteBehavior.Cascade);
    }
}

public class PriceHistoryConfiguration : IEntityTypeConfiguration<PriceHistory>
{
    public void Configure(EntityTypeBuilder<PriceHistory> builder)
    {
        builder.ToTable("price_history");
        builder.HasKey(x => x.Id);
        builder.Property(x => x.OldPrice).HasColumnType("decimal(18,4)");
        builder.Property(x => x.NewPrice).HasColumnType("decimal(18,4)");
        builder.Property(x => x.Source).HasConversion<string>().HasMaxLength(30);
        builder.Property(x => x.ChangedBy).HasMaxLength(100);
        builder.Property(x => x.Notes).HasMaxLength(500);
        builder.HasIndex(x => x.ProductId);
        builder.HasIndex(x => x.ChangeDate);
    }
}
