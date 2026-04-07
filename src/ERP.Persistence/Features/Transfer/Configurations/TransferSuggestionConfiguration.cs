using ERP.Domain.Features.Transfer.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ERP.Persistence.Features.Transfer.Configurations;

public class TransferSuggestionConfiguration : IEntityTypeConfiguration<TransferSuggestion>
{
    public void Configure(EntityTypeBuilder<TransferSuggestion> builder)
    {
        builder.ToTable("transfer_suggestions");
        builder.HasKey(x => x.Id);

        builder.Property(x => x.SourceLocationType).HasConversion<string>().HasMaxLength(20);
        builder.Property(x => x.DestLocationType).HasConversion<string>().HasMaxLength(20);
        builder.Property(x => x.SuggestedQuantity).HasColumnType("decimal(18,4)");
        builder.Property(x => x.SourceCurrentStock).HasColumnType("decimal(18,4)");
        builder.Property(x => x.DestCurrentStock).HasColumnType("decimal(18,4)");
        builder.Property(x => x.Status).HasConversion<string>().HasMaxLength(20);
        builder.Property(x => x.ProcessedBy).HasMaxLength(100);

        builder.HasIndex(x => x.Status);
        builder.HasIndex(x => x.DestLocationId);

        builder.HasOne(x => x.Product)
            .WithMany()
            .HasForeignKey(x => x.ProductId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne(x => x.ProductVariant)
            .WithMany()
            .HasForeignKey(x => x.ProductVariantId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}
