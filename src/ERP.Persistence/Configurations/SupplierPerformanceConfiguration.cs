using ERP.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ERP.Persistence.Configurations;

public class SupplierPerformanceScoreConfiguration : IEntityTypeConfiguration<SupplierPerformanceScore>
{
    public void Configure(EntityTypeBuilder<SupplierPerformanceScore> builder)
    {
        builder.ToTable("supplier_performance_scores");
        builder.HasKey(x => x.Id);
        builder.HasIndex(x => new { x.SupplierId, x.Period }).IsUnique();

        builder.Property(x => x.Period).HasMaxLength(7).IsRequired(); // YYYY-MM
        builder.Property(x => x.DeliveryOnTimeRate).HasColumnType("decimal(5,2)").IsRequired();
        builder.Property(x => x.QuantityAccuracyRate).HasColumnType("decimal(5,2)").IsRequired();
        builder.Property(x => x.QualityScore).HasColumnType("decimal(3,1)").IsRequired();
        builder.Property(x => x.PriceCompetitivenessScore).HasColumnType("decimal(3,1)").IsRequired();
        builder.Property(x => x.OverallScore).HasColumnType("decimal(5,2)").IsRequired();
        builder.Property(x => x.EvaluatedBy).HasMaxLength(200);

        builder.HasOne(x => x.Supplier)
            .WithMany()
            .HasForeignKey(x => x.SupplierId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}

public class SupplierPerformanceLogConfiguration : IEntityTypeConfiguration<SupplierPerformanceLog>
{
    public void Configure(EntityTypeBuilder<SupplierPerformanceLog> builder)
    {
        builder.ToTable("supplier_performance_logs");
        builder.HasKey(x => x.Id);
        builder.HasIndex(x => new { x.SupplierId, x.CreatedAt });

        builder.Property(x => x.EventType).IsRequired();
        builder.Property(x => x.ReferenceDocumentType).HasMaxLength(100);
        builder.Property(x => x.Notes).HasMaxLength(1000);

        builder.HasOne(x => x.Supplier)
            .WithMany()
            .HasForeignKey(x => x.SupplierId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}
