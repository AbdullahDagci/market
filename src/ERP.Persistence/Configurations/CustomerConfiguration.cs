using ERP.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ERP.Persistence.Configurations;

public class CustomerConfiguration : IEntityTypeConfiguration<Customer>
{
    public void Configure(EntityTypeBuilder<Customer> builder)
    {
        builder.ToTable("customers");
        builder.HasKey(x => x.Id);
        builder.HasIndex(x => x.Code).IsUnique();
        builder.HasIndex(x => x.TaxNumber).HasFilter("\"TaxNumber\" IS NOT NULL");
        builder.HasIndex(x => x.IsActive);

        builder.Property(x => x.Code).HasMaxLength(20).IsRequired();
        builder.Property(x => x.Name).HasMaxLength(200).IsRequired();
        builder.Property(x => x.Phone).HasMaxLength(20);
        builder.Property(x => x.Email).HasMaxLength(200);
        builder.Property(x => x.TaxNumber).HasMaxLength(20);
        builder.Property(x => x.TaxOffice).HasMaxLength(100);
        builder.Property(x => x.Notes).HasMaxLength(1000);
    }
}

public class CustomerAddressConfiguration : IEntityTypeConfiguration<CustomerAddress>
{
    public void Configure(EntityTypeBuilder<CustomerAddress> builder)
    {
        builder.ToTable("customer_addresses");
        builder.HasKey(x => x.Id);
        builder.HasIndex(x => x.CustomerId);

        builder.Property(x => x.Title).HasMaxLength(100).IsRequired();
        builder.Property(x => x.AddressLine).HasMaxLength(500).IsRequired();
        builder.Property(x => x.City).HasMaxLength(100).IsRequired();
        builder.Property(x => x.District).HasMaxLength(100);
        builder.Property(x => x.PostalCode).HasMaxLength(10);

        builder.HasOne(x => x.Customer)
            .WithMany(x => x.Addresses)
            .HasForeignKey(x => x.CustomerId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}

public class CardCategoryConfiguration : IEntityTypeConfiguration<CardCategory>
{
    public void Configure(EntityTypeBuilder<CardCategory> builder)
    {
        builder.ToTable("card_categories");
        builder.HasKey(x => x.Id);

        builder.Property(x => x.Name).HasMaxLength(100).IsRequired();
        builder.Property(x => x.Color).HasMaxLength(20);
        builder.Property(x => x.DiscountRate).HasColumnType("decimal(5,2)");
        builder.Property(x => x.MinLoadAmount).HasColumnType("decimal(18,4)");
        builder.Property(x => x.MaxLoadAmount).HasColumnType("decimal(18,4)");
        builder.Property(x => x.MaxBalance).HasColumnType("decimal(18,4)");
    }
}

public class CustomerCardConfiguration : IEntityTypeConfiguration<CustomerCard>
{
    public void Configure(EntityTypeBuilder<CustomerCard> builder)
    {
        builder.ToTable("customer_cards");
        builder.HasKey(x => x.Id);
        builder.HasIndex(x => x.CardNumber).IsUnique();
        builder.HasIndex(x => x.CustomerId);
        builder.HasIndex(x => x.CardCategoryId);

        builder.Property(x => x.CardNumber).HasMaxLength(20).IsRequired();
        builder.Property(x => x.Balance).HasColumnType("decimal(18,4)");

        builder.HasOne(x => x.CardCategory)
            .WithMany(x => x.Cards)
            .HasForeignKey(x => x.CardCategoryId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne(x => x.Customer)
            .WithMany(x => x.Cards)
            .HasForeignKey(x => x.CustomerId)
            .OnDelete(DeleteBehavior.SetNull);
    }
}

public class CardTransactionConfiguration : IEntityTypeConfiguration<CardTransaction>
{
    public void Configure(EntityTypeBuilder<CardTransaction> builder)
    {
        builder.ToTable("card_transactions");
        builder.HasKey(x => x.Id);
        builder.HasIndex(x => x.CardId);
        builder.HasIndex(x => new { x.ReferenceType, x.ReferenceId });

        builder.Property(x => x.Amount).HasColumnType("decimal(18,4)");
        builder.Property(x => x.BalanceBefore).HasColumnType("decimal(18,4)");
        builder.Property(x => x.BalanceAfter).HasColumnType("decimal(18,4)");
        builder.Property(x => x.ReferenceType).HasMaxLength(50);

        builder.HasOne(x => x.Card)
            .WithMany(x => x.Transactions)
            .HasForeignKey(x => x.CardId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}

public class LoyaltyPointConfiguration : IEntityTypeConfiguration<LoyaltyPoint>
{
    public void Configure(EntityTypeBuilder<LoyaltyPoint> builder)
    {
        builder.ToTable("loyalty_points");
        builder.HasKey(x => x.Id);
        builder.HasIndex(x => x.CustomerId);
        builder.HasIndex(x => x.ExpiresAt);

        builder.Property(x => x.ReferenceType).HasMaxLength(50);

        builder.HasOne(x => x.Customer)
            .WithMany(x => x.LoyaltyPoints)
            .HasForeignKey(x => x.CustomerId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
