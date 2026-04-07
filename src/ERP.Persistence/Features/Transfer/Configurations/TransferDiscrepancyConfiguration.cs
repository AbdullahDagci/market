using ERP.Domain.Features.Transfer.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ERP.Persistence.Features.Transfer.Configurations;

public class TransferDiscrepancyConfiguration : IEntityTypeConfiguration<TransferDiscrepancy>
{
    public void Configure(EntityTypeBuilder<TransferDiscrepancy> builder)
    {
        builder.ToTable("transfer_discrepancies");
        builder.HasKey(x => x.Id);

        builder.Property(x => x.DiscrepancyNumber).HasMaxLength(30).IsRequired();
        builder.Property(x => x.Status).HasConversion<string>().HasMaxLength(30);
        builder.Property(x => x.ResolvedBy).HasMaxLength(100);
        builder.Property(x => x.ResolutionNotes).HasMaxLength(2000);

        builder.HasIndex(x => x.DiscrepancyNumber).IsUnique();
        builder.HasIndex(x => x.Status);

        builder.HasOne(x => x.TransferReceipt)
            .WithOne(x => x.Discrepancy)
            .HasForeignKey<TransferDiscrepancy>(x => x.TransferReceiptId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}

public class TransferDiscrepancyLineConfiguration : IEntityTypeConfiguration<TransferDiscrepancyLine>
{
    public void Configure(EntityTypeBuilder<TransferDiscrepancyLine> builder)
    {
        builder.ToTable("transfer_discrepancy_lines");
        builder.HasKey(x => x.Id);

        builder.Property(x => x.ExpectedQuantity).HasColumnType("decimal(18,4)");
        builder.Property(x => x.ReceivedQuantity).HasColumnType("decimal(18,4)");
        builder.Property(x => x.DiscrepancyQuantity).HasColumnType("decimal(18,4)");
        builder.Property(x => x.DiscrepancyType).HasConversion<string>().HasMaxLength(30);
        builder.Property(x => x.Notes).HasMaxLength(2000);
        builder.Property(x => x.PhotoUrl).HasMaxLength(500);

        builder.HasOne(x => x.TransferDiscrepancy)
            .WithMany(x => x.Lines)
            .HasForeignKey(x => x.TransferDiscrepancyId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasOne(x => x.TransferReceiptLine)
            .WithMany()
            .HasForeignKey(x => x.TransferReceiptLineId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}

public class TransferDiscrepancyActionConfiguration : IEntityTypeConfiguration<TransferDiscrepancyAction>
{
    public void Configure(EntityTypeBuilder<TransferDiscrepancyAction> builder)
    {
        builder.ToTable("transfer_discrepancy_actions");
        builder.HasKey(x => x.Id);

        builder.Property(x => x.ActionType).HasConversion<string>().HasMaxLength(30);
        builder.Property(x => x.ActionBy).HasMaxLength(100).IsRequired();
        builder.Property(x => x.Notes).HasMaxLength(2000);

        builder.HasOne(x => x.TransferDiscrepancyLine)
            .WithMany(x => x.Actions)
            .HasForeignKey(x => x.TransferDiscrepancyLineId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
