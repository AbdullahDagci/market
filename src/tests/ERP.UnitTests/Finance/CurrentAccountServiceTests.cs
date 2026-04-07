using ERP.Application.Features.Finance.DTOs;
using ERP.Application.Features.Finance.Services;
using ERP.Domain.Features.Finance.Entities;
using ERP.Domain.Features.Finance.Enums;
using FluentAssertions;
using Microsoft.EntityFrameworkCore;

namespace ERP.UnitTests.Finance;

public class CurrentAccountServiceTests : IDisposable
{
    private readonly DbContext _db;
    private readonly CurrentAccountService _sut;

    public CurrentAccountServiceTests()
    {
        var options = new DbContextOptionsBuilder<FinanceTestDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;
        _db = new FinanceTestDbContext(options);
        _sut = new CurrentAccountService(_db);
    }

    [Fact]
    public async Task AddTransaction_Debit_DecreasesBalance()
    {
        var account = await SeedAccount(initialBalance: 1000m);

        var result = await _sut.AddTransactionAsync(account.Id, new AddTransactionRequest(
            TransactionType.Debit, 300m, "Invoice", Guid.NewGuid(), "Test debit", null));

        result.Amount.Should().Be(300m);
        result.RunningBalance.Should().Be(700m);

        var updatedAccount = await _db.Set<CurrentAccount>().FindAsync(account.Id);
        updatedAccount!.Balance.Should().Be(700m);
    }

    [Fact]
    public async Task AddTransaction_Credit_IncreasesBalance()
    {
        var account = await SeedAccount(initialBalance: 1000m);

        var result = await _sut.AddTransactionAsync(account.Id, new AddTransactionRequest(
            TransactionType.Credit, 500m, "Payment", Guid.NewGuid(), "Test credit", null));

        result.Amount.Should().Be(500m);
        result.RunningBalance.Should().Be(1500m);

        var updatedAccount = await _db.Set<CurrentAccount>().FindAsync(account.Id);
        updatedAccount!.Balance.Should().Be(1500m);
    }

    [Fact]
    public async Task AddTransaction_NonExistentAccount_Throws()
    {
        var act = () => _sut.AddTransactionAsync(Guid.NewGuid(), new AddTransactionRequest(
            TransactionType.Debit, 100m, null, null, "Test", null));

        await act.Should().ThrowAsync<KeyNotFoundException>();
    }

    private async Task<CurrentAccount> SeedAccount(decimal initialBalance)
    {
        var account = new CurrentAccount
        {
            Code = $"ACC-{Guid.NewGuid():N}".Substring(0, 10),
            Name = "Test Account",
            AccountType = AccountType.Supplier,
            Balance = initialBalance
        };
        _db.Set<CurrentAccount>().Add(account);
        await _db.SaveChangesAsync();
        return account;
    }

    public void Dispose() => _db.Dispose();
}

internal class FinanceTestDbContext : DbContext
{
    public FinanceTestDbContext(DbContextOptions options) : base(options) { }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<CurrentAccount>();
        modelBuilder.Entity<CurrentAccountTransaction>();
    }
}
