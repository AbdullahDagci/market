using ERP.Domain.Features.Pricing.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ERP.Persistence.Features.Pricing.Configurations;

public class CouponConfiguration : IEntityTypeConfiguration<Coupon>
{
    public void Configure(EntityTypeBuilder<Coupon> builder)
    {
        builder.ToTable("coupons");
        builder.HasKey(x => x.Id);
        builder.Property(x => x.Code).HasMaxLength(50).IsRequired();
        builder.Property(x => x.Name).HasMaxLength(200).IsRequired();
        builder.Property(x => x.Description).HasMaxLength(500);
        builder.Property(x => x.CouponType).HasConversion<string>().HasMaxLength(30);
        builder.Property(x => x.DiscountValue).HasColumnType("decimal(18,4)");
        builder.Property(x => x.MaxDiscountAmount).HasColumnType("decimal(18,4)");
        builder.Property(x => x.MinCartTotal).HasColumnType("decimal(18,4)");
        builder.Property(x => x.UsageType).HasConversion<string>().HasMaxLength(30);
        builder.Property(x => x.IsActive).HasDefaultValue(true);
        builder.Property(x => x.CurrentUsageCount).HasDefaultValue(0);

        builder.Property(x => x.ApplicableProductIds).HasColumnType("jsonb");
        builder.Property(x => x.ApplicableCategoryIds).HasColumnType("jsonb");
        builder.Property(x => x.ApplicableStoreIds).HasColumnType("jsonb");

        builder.HasIndex(x => x.Code).IsUnique();
        builder.HasIndex(x => x.IsActive);
        builder.HasIndex(x => new { x.StartDate, x.EndDate });
    }
}

public class CouponUsageConfiguration : IEntityTypeConfiguration<CouponUsage>
{
    public void Configure(EntityTypeBuilder<CouponUsage> builder)
    {
        builder.ToTable("coupon_usages");
        builder.HasKey(x => x.Id);
        builder.Property(x => x.DiscountApplied).HasColumnType("decimal(18,4)");

        builder.HasIndex(x => x.CouponId);
        builder.HasIndex(x => x.SaleId);
        builder.HasIndex(x => x.CustomerId);

        builder.HasOne(x => x.Coupon)
            .WithMany(x => x.Usages)
            .HasForeignKey(x => x.CouponId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
