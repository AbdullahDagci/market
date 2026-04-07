using ERP.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ERP.Persistence.Configurations;

public class SupplierConfiguration : IEntityTypeConfiguration<Supplier>
{
    public void Configure(EntityTypeBuilder<Supplier> builder)
    {
        builder.ToTable("suppliers");
        builder.HasKey(x => x.Id);
        builder.HasIndex(x => x.Code).IsUnique();
        builder.HasIndex(x => x.TaxNumber).HasFilter("\"TaxNumber\" IS NOT NULL");

        builder.Property(x => x.Code).HasMaxLength(20).IsRequired();
        builder.Property(x => x.Name).HasMaxLength(200).IsRequired();
        builder.Property(x => x.TaxNumber).HasMaxLength(20);
        builder.Property(x => x.TaxOffice).HasMaxLength(100);
    }
}

public class SupplierContactConfiguration : IEntityTypeConfiguration<SupplierContact>
{
    public void Configure(EntityTypeBuilder<SupplierContact> builder)
    {
        builder.ToTable("supplier_contacts");
        builder.HasKey(x => x.Id);
        builder.HasIndex(x => x.SupplierId);

        builder.Property(x => x.Name).HasMaxLength(200).IsRequired();
        builder.Property(x => x.Phone).HasMaxLength(20);
        builder.Property(x => x.Email).HasMaxLength(200);

        builder.HasOne(x => x.Supplier)
            .WithMany(x => x.Contacts)
            .HasForeignKey(x => x.SupplierId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}

public class SupplierAddressConfiguration : IEntityTypeConfiguration<SupplierAddress>
{
    public void Configure(EntityTypeBuilder<SupplierAddress> builder)
    {
        builder.ToTable("supplier_addresses");
        builder.HasKey(x => x.Id);
        builder.HasIndex(x => x.SupplierId);

        builder.Property(x => x.Title).HasMaxLength(100).IsRequired();
        builder.Property(x => x.AddressLine).HasMaxLength(500).IsRequired();
        builder.Property(x => x.City).HasMaxLength(100).IsRequired();
        builder.Property(x => x.District).HasMaxLength(100);

        builder.HasOne(x => x.Supplier)
            .WithMany(x => x.Addresses)
            .HasForeignKey(x => x.SupplierId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}

public class SupplierPaymentTermConfiguration : IEntityTypeConfiguration<SupplierPaymentTerm>
{
    public void Configure(EntityTypeBuilder<SupplierPaymentTerm> builder)
    {
        builder.ToTable("supplier_payment_terms");
        builder.HasKey(x => x.Id);
        builder.HasIndex(x => x.SupplierId);

        builder.Property(x => x.Description).HasMaxLength(200);

        builder.HasOne(x => x.Supplier)
            .WithMany(x => x.PaymentTerms)
            .HasForeignKey(x => x.SupplierId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
