using ERP.Domain.Inventory.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ERP.Persistence.Configurations.Inventory;

public class ReorderSuggestionConfiguration : IEntityTypeConfiguration<ReorderSuggestion>
{
    public void Configure(EntityTypeBuilder<ReorderSuggestion> builder)
    {
        builder.ToTable("reorder_suggestions");

        builder.HasKey(x => x.Id);
        builder.Property(x => x.LocationType).HasConversion<string>().HasMaxLength(20);
        builder.Property(x => x.CurrentQuantity).HasColumnType("decimal(18,4)");
        builder.Property(x => x.ReorderPoint).HasColumnType("decimal(18,4)");
        builder.Property(x => x.SuggestedQuantity).HasColumnType("decimal(18,4)");
        builder.Property(x => x.Status).HasConversion<string>().HasMaxLength(20);
        builder.Property(x => x.ConvertedToDocumentType).HasMaxLength(30);

        builder.HasIndex(x => x.Status);
        builder.HasIndex(x => x.ProductId);
    }
}
