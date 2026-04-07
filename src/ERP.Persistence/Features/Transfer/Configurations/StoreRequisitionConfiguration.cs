using ERP.Domain.Features.Transfer.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ERP.Persistence.Features.Transfer.Configurations;

public class StoreRequisitionConfiguration : IEntityTypeConfiguration<StoreRequisition>
{
    public void Configure(EntityTypeBuilder<StoreRequisition> builder)
    {
        builder.ToTable("store_requisitions");
        builder.HasKey(x => x.Id);

        builder.Property(x => x.RequisitionNumber).HasMaxLength(30).IsRequired();
        builder.Property(x => x.RequestedBy).HasMaxLength(100).IsRequired();
        builder.Property(x => x.Status).HasConversion<string>().HasMaxLength(30);
        builder.Property(x => x.Priority).HasConversion<string>().HasMaxLength(20);
        builder.Property(x => x.Notes).HasMaxLength(2000);
        builder.Property(x => x.ApprovedBy).HasMaxLength(100);
        builder.Property(x => x.RejectionReason).HasMaxLength(1000);

        builder.HasIndex(x => x.RequisitionNumber).IsUnique();
        builder.HasIndex(x => x.RequestingStoreId);
        builder.HasIndex(x => x.Status);
    }
}

public class StoreRequisitionLineConfiguration : IEntityTypeConfiguration<StoreRequisitionLine>
{
    public void Configure(EntityTypeBuilder<StoreRequisitionLine> builder)
    {
        builder.ToTable("store_requisition_lines");
        builder.HasKey(x => x.Id);

        builder.Property(x => x.RequestedQuantity).HasColumnType("decimal(18,4)");
        builder.Property(x => x.ApprovedQuantity).HasColumnType("decimal(18,4)");
        builder.Property(x => x.FulfilledQuantity).HasColumnType("decimal(18,4)");
        builder.Property(x => x.Notes).HasMaxLength(500);

        builder.HasIndex(x => x.ProductId);

        builder.HasOne(x => x.StoreRequisition)
            .WithMany(x => x.Lines)
            .HasForeignKey(x => x.StoreRequisitionId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
