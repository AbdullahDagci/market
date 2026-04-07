using ERP.Domain.Sales.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ERP.Persistence.Configurations.Sales;

public class CashSessionConfiguration : IEntityTypeConfiguration<CashSession>
{
    public void Configure(EntityTypeBuilder<CashSession> builder)
    {
        builder.ToTable("cash_sessions");

        builder.HasKey(x => x.Id);
        builder.Property(x => x.OpenedBy).HasMaxLength(100).IsRequired();
        builder.Property(x => x.ClosedBy).HasMaxLength(100);
        builder.Property(x => x.OpeningBalance).HasColumnType("decimal(18,2)");
        builder.Property(x => x.ClosingBalance).HasColumnType("decimal(18,2)");
        builder.Property(x => x.ExpectedBalance).HasColumnType("decimal(18,2)");
        builder.Property(x => x.Difference).HasColumnType("decimal(18,2)");
        builder.Property(x => x.Status).HasConversion<string>().HasMaxLength(20);
        builder.Property(x => x.Notes).HasMaxLength(1000);

        builder.HasIndex(x => new { x.StoreId, x.RegisterId, x.Status });

        builder.HasOne(x => x.Store)
            .WithMany()
            .HasForeignKey(x => x.StoreId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne(x => x.Register)
            .WithMany()
            .HasForeignKey(x => x.RegisterId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}
