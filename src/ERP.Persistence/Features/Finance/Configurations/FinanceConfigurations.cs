using ERP.Domain.Features.Finance.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ERP.Persistence.Features.Finance.Configurations;

public class CurrentAccountConfiguration : IEntityTypeConfiguration<CurrentAccount>
{
    public void Configure(EntityTypeBuilder<CurrentAccount> builder)
    {
        builder.ToTable("current_accounts");
        builder.HasKey(x => x.Id);
        builder.Property(x => x.Code).HasMaxLength(20).IsRequired();
        builder.Property(x => x.Name).HasMaxLength(200).IsRequired();
        builder.Property(x => x.AccountType).HasConversion<string>().HasMaxLength(20);
        builder.Property(x => x.Balance).HasColumnType("decimal(18,4)");
        builder.Property(x => x.Phone).HasMaxLength(20);
        builder.Property(x => x.Email).HasMaxLength(200);
        builder.Property(x => x.Notes).HasMaxLength(1000);
        builder.HasIndex(x => x.Code).IsUnique();
        builder.HasIndex(x => x.AccountType);
    }
}

public class CurrentAccountTransactionConfiguration : IEntityTypeConfiguration<CurrentAccountTransaction>
{
    public void Configure(EntityTypeBuilder<CurrentAccountTransaction> builder)
    {
        builder.ToTable("current_account_transactions");
        builder.HasKey(x => x.Id);
        builder.Property(x => x.TransactionType).HasConversion<string>().HasMaxLength(20);
        builder.Property(x => x.Amount).HasColumnType("decimal(18,4)");
        builder.Property(x => x.RunningBalance).HasColumnType("decimal(18,4)");
        builder.Property(x => x.DocumentType).HasMaxLength(50);
        builder.Property(x => x.Description).HasMaxLength(500);
        builder.HasIndex(x => x.AccountId);
        builder.HasIndex(x => x.TransactionDate);
        builder.HasOne(x => x.Account).WithMany(x => x.Transactions).HasForeignKey(x => x.AccountId).OnDelete(DeleteBehavior.Restrict);
    }
}

public class BankAccountConfiguration : IEntityTypeConfiguration<BankAccount>
{
    public void Configure(EntityTypeBuilder<BankAccount> builder)
    {
        builder.ToTable("bank_accounts");
        builder.HasKey(x => x.Id);
        builder.Property(x => x.Name).HasMaxLength(200).IsRequired();
        builder.Property(x => x.BankName).HasMaxLength(200).IsRequired();
        builder.Property(x => x.AccountNumber).HasMaxLength(30);
        builder.Property(x => x.IBAN).HasMaxLength(34);
        builder.Property(x => x.Currency).HasMaxLength(5);
        builder.Property(x => x.Balance).HasColumnType("decimal(18,4)");
    }
}

public class BankTransactionConfiguration : IEntityTypeConfiguration<BankTransaction>
{
    public void Configure(EntityTypeBuilder<BankTransaction> builder)
    {
        builder.ToTable("bank_transactions");
        builder.HasKey(x => x.Id);
        builder.Property(x => x.Type).HasConversion<string>().HasMaxLength(20);
        builder.Property(x => x.Amount).HasColumnType("decimal(18,4)");
        builder.Property(x => x.RunningBalance).HasColumnType("decimal(18,4)");
        builder.Property(x => x.Description).HasMaxLength(500);
        builder.Property(x => x.DocumentRef).HasMaxLength(100);
        builder.HasIndex(x => x.BankAccountId);
        builder.HasIndex(x => x.TransactionDate);
        builder.HasOne(x => x.BankAccount).WithMany(x => x.Transactions).HasForeignKey(x => x.BankAccountId).OnDelete(DeleteBehavior.Restrict);
    }
}

public class CashTransactionConfiguration : IEntityTypeConfiguration<CashTransaction>
{
    public void Configure(EntityTypeBuilder<CashTransaction> builder)
    {
        builder.ToTable("cash_transactions");
        builder.HasKey(x => x.Id);
        builder.Property(x => x.Type).HasConversion<string>().HasMaxLength(20);
        builder.Property(x => x.Amount).HasColumnType("decimal(18,4)");
        builder.Property(x => x.Description).HasMaxLength(500);
        builder.HasIndex(x => x.StoreId);
        builder.HasIndex(x => x.TransactionDate);
    }
}
