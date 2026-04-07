using ERP.Domain.Inventory.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ERP.Persistence.Configurations.Inventory;

public class InternalTransferConfiguration : IEntityTypeConfiguration<InternalTransfer>
{
    public void Configure(EntityTypeBuilder<InternalTransfer> builder)
    {
        builder.ToTable("internal_transfers");

        builder.HasKey(x => x.Id);
        builder.Property(x => x.TransferNumber).HasMaxLength(20).IsRequired();
        builder.Property(x => x.Status).HasConversion<string>().HasMaxLength(20);
        builder.Property(x => x.Notes).HasMaxLength(500);

        builder.HasIndex(x => x.TransferNumber).IsUnique();
        builder.HasIndex(x => x.WarehouseId);
        builder.HasIndex(x => x.Status);
    }
}

public class InternalTransferLineConfiguration : IEntityTypeConfiguration<InternalTransferLine>
{
    public void Configure(EntityTypeBuilder<InternalTransferLine> builder)
    {
        builder.ToTable("internal_transfer_lines");

        builder.HasKey(x => x.Id);
        builder.Property(x => x.Quantity).HasColumnType("decimal(18,4)");

        builder.HasOne(x => x.InternalTransfer)
            .WithMany(x => x.Lines)
            .HasForeignKey(x => x.InternalTransferId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
