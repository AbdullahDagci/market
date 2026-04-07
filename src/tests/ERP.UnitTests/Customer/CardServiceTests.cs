using ERP.Application.Features.Customers.DTOs;
using ERP.Application.Features.Customers.Services;
using ERP.Domain.Entities;
using ERP.Domain.Enums;
using FluentAssertions;
using Microsoft.EntityFrameworkCore;
using Moq;

namespace ERP.UnitTests.Customer;

public class CardServiceTests : IDisposable
{
    private readonly DbContext _db;
    private readonly CardService _sut;

    public CardServiceTests()
    {
        var options = new DbContextOptionsBuilder<CustomerTestDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;
        _db = new CustomerTestDbContext(options);
        _sut = new CardService(_db);
    }

    [Fact]
    public async Task Load_IncreasesBalance()
    {
        var card = await SeedActiveCard(initialBalance: 100m);

        var result = await _sut.LoadAsync(card.Id, new LoadCardRequest(50m));

        result.BalanceBefore.Should().Be(100m);
        result.BalanceAfter.Should().Be(150m);
        result.Amount.Should().Be(50m);

        var updatedCard = await _db.Set<CustomerCard>().FindAsync(card.Id);
        updatedCard!.Balance.Should().Be(150m);
    }

    [Fact]
    public async Task Load_ExceedsMaxBalance_Throws()
    {
        var card = await SeedActiveCard(initialBalance: 900m, maxBalance: 1000m);

        var act = () => _sut.LoadAsync(card.Id, new LoadCardRequest(200m));

        await act.Should().ThrowAsync<InvalidOperationException>()
            .WithMessage("*Maximum balance*exceeded*");
    }

    [Fact]
    public async Task Payment_InsufficientBalance_Throws()
    {
        var sourceCard = await SeedActiveCard(initialBalance: 50m);
        var targetCard = await SeedActiveCard(initialBalance: 0m);

        var act = () => _sut.TransferAsync(sourceCard.Id, new TransferCardRequest(targetCard.Id, 100m));

        await act.Should().ThrowAsync<InvalidOperationException>()
            .WithMessage("*Insufficient balance*");
    }

    [Fact]
    public async Task Load_InactiveCard_Throws()
    {
        var category = new CardCategory
        {
            Name = "Test Category",
            IsLoadable = true
        };
        _db.Set<CardCategory>().Add(category);

        var card = new CustomerCard
        {
            CardNumber = "CARD-INACTIVE",
            CardCategoryId = category.Id,
            Balance = 100m,
            Status = CardStatus.Suspended,
            CardCategory = category
        };
        _db.Set<CustomerCard>().Add(card);
        await _db.SaveChangesAsync();

        var act = () => _sut.LoadAsync(card.Id, new LoadCardRequest(50m));

        await act.Should().ThrowAsync<InvalidOperationException>()
            .WithMessage("*not active*");
    }

    private async Task<CustomerCard> SeedActiveCard(decimal initialBalance, decimal? maxBalance = null)
    {
        var category = new CardCategory
        {
            Name = "Test Category",
            IsLoadable = true,
            MaxBalance = maxBalance
        };
        _db.Set<CardCategory>().Add(category);

        var card = new CustomerCard
        {
            CardNumber = $"CARD-{Guid.NewGuid():N}".Substring(0, 16),
            CardCategoryId = category.Id,
            Balance = initialBalance,
            Status = CardStatus.Active,
            CardCategory = category
        };
        _db.Set<CustomerCard>().Add(card);
        await _db.SaveChangesAsync();

        return card;
    }

    public void Dispose() => _db.Dispose();
}

internal class CustomerTestDbContext : DbContext
{
    public CustomerTestDbContext(DbContextOptions options) : base(options) { }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<CustomerCard>();
        modelBuilder.Entity<CardCategory>();
        modelBuilder.Entity<CardTransaction>();
        modelBuilder.Entity<ERP.Domain.Entities.Customer>();
    }
}
