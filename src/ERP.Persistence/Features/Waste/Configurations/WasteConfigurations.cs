using ERP.Domain.Features.Waste.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ERP.Persistence.Features.Waste.Configurations;

public class WasteRecordConfiguration : IEntityTypeConfiguration<WasteRecord>
{
    public void Configure(EntityTypeBuilder<WasteRecord> builder)
    {
        builder.ToTable("waste_records");
        builder.HasKey(x => x.Id);
        builder.Property(x => x.WasteNumber).HasMaxLength(30).IsRequired();
        builder.Property(x => x.TotalCost).HasColumnType("decimal(18,4)");
        builder.Property(x => x.Status).HasConversion<string>().HasMaxLength(20);
        builder.Property(x => x.ApprovedBy).HasMaxLength(100);
        builder.Property(x => x.Notes).HasMaxLength(1000);
        builder.HasIndex(x => x.WasteNumber).IsUnique();
        builder.HasIndex(x => x.LocationId);
        builder.HasIndex(x => x.Status);
    }
}

public class WasteRecordItemConfiguration : IEntityTypeConfiguration<WasteRecordItem>
{
    public void Configure(EntityTypeBuilder<WasteRecordItem> builder)
    {
        builder.ToTable("waste_record_items");
        builder.HasKey(x => x.Id);
        builder.Property(x => x.Quantity).HasColumnType("decimal(18,4)");
        builder.Property(x => x.UnitCost).HasColumnType("decimal(18,4)");
        builder.Property(x => x.TotalCost).HasColumnType("decimal(18,4)");
        builder.Property(x => x.ReasonCode).HasConversion<string>().HasMaxLength(30);
        builder.Property(x => x.PhotoUrl).HasMaxLength(500);
        builder.Property(x => x.Notes).HasMaxLength(500);
        builder.HasIndex(x => x.WasteRecordId);
        builder.HasOne(x => x.WasteRecord).WithMany(x => x.Items).HasForeignKey(x => x.WasteRecordId).OnDelete(DeleteBehavior.Cascade);
    }
}
