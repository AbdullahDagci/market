using ERP.Application.Common;
using ERP.Application.Features.Inventory.DTOs;
using ERP.Application.Features.Inventory.Services;
using ERP.Domain.Catalog.Entities;
using ERP.Domain.Catalog.Enums;
using ERP.Domain.Inventory.Entities;
using ERP.Domain.Inventory.Enums;
using FluentAssertions;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using Moq;

namespace ERP.UnitTests.Inventory;

public class InventoryServiceTests : IDisposable
{
    private readonly DbContext _db;
    private readonly Mock<IDistributedLockService> _lockService;
    private readonly InventoryService _sut;

    public InventoryServiceTests()
    {
        var options = new DbContextOptionsBuilder<TestDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;
        _db = new TestDbContext(options);

        _lockService = new Mock<IDistributedLockService>();
        _lockService.Setup(x => x.AcquireAsync(It.IsAny<string>(), It.IsAny<TimeSpan>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync(new FakeAsyncDisposable());

        var logger = Mock.Of<ILogger<InventoryService>>();
        _sut = new InventoryService(_db, _lockService.Object, logger);
    }

    [Fact]
    public async Task CreateMovement_GoodsReceipt_IncreasesBalance()
    {
        var productId = Guid.NewGuid();
        var locationId = Guid.NewGuid();

        var request = CreateMovementRequest(InventoryDocumentType.GoodsReceipt, productId, locationId, 50, 10m);

        await _sut.CreateMovementAsync(request);

        var balance = await _db.Set<InventoryBalance>()
            .FirstOrDefaultAsync(b => b.ProductId == productId && b.LocationId == locationId);

        balance.Should().NotBeNull();
        balance!.Quantity.Should().Be(50);
    }

    [Fact]
    public async Task CreateMovement_SaleComplete_DecreasesBalance()
    {
        var productId = Guid.NewGuid();
        var locationId = Guid.NewGuid();

        // Seed initial stock
        _db.Set<InventoryBalance>().Add(new InventoryBalance
        {
            ProductId = productId,
            LocationType = LocationType.Store,
            LocationId = locationId,
            Quantity = 100,
            AverageCost = 10m,
            LastCost = 10m
        });
        await _db.SaveChangesAsync();

        var request = CreateMovementRequest(InventoryDocumentType.SaleComplete, productId, locationId, -20, 10m);

        await _sut.CreateMovementAsync(request);

        var balance = await _db.Set<InventoryBalance>()
            .FirstAsync(b => b.ProductId == productId && b.LocationId == locationId);

        balance.Quantity.Should().Be(80);
    }

    [Fact]
    public async Task CreateMovement_NegativeStock_ThrowsWhenNotAllowed()
    {
        var productId = Guid.NewGuid();
        var locationId = Guid.NewGuid();

        // Seed balance with no NegativeStockAllowed policy
        _db.Set<InventoryBalance>().Add(new InventoryBalance
        {
            ProductId = productId,
            LocationType = LocationType.Store,
            LocationId = locationId,
            Quantity = 5,
            AverageCost = 10m
        });
        await _db.SaveChangesAsync();

        var request = CreateMovementRequest(InventoryDocumentType.SaleComplete, productId, locationId, -10, 10m);

        var act = () => _sut.CreateMovementAsync(request);

        await act.Should().ThrowAsync<InvalidOperationException>()
            .WithMessage("*Insufficient stock*");
    }

    [Fact]
    public async Task CreateMovement_NegativeStock_AllowedWhenConfigured()
    {
        var productId = Guid.NewGuid();
        var locationId = Guid.NewGuid();

        _db.Set<InventoryBalance>().Add(new InventoryBalance
        {
            ProductId = productId,
            LocationType = LocationType.Store,
            LocationId = locationId,
            Quantity = 5,
            AverageCost = 10m
        });
        _db.Set<ProductStockPolicy>().Add(new ProductStockPolicy
        {
            ProductId = productId,
            NegativeStockAllowed = true
        });
        await _db.SaveChangesAsync();

        var request = CreateMovementRequest(InventoryDocumentType.SaleComplete, productId, locationId, -10, 10m);

        await _sut.CreateMovementAsync(request);

        var balance = await _db.Set<InventoryBalance>()
            .FirstAsync(b => b.ProductId == productId && b.LocationId == locationId);

        balance.Quantity.Should().Be(-5);
    }

    [Fact]
    public async Task WeightedAverage_CostCalculation_Correct()
    {
        // Existing: 100 @ 10 = 1000
        var productId = Guid.NewGuid();
        var locationId = Guid.NewGuid();

        _db.Set<InventoryBalance>().Add(new InventoryBalance
        {
            ProductId = productId,
            LocationType = LocationType.Store,
            LocationId = locationId,
            Quantity = 100,
            AverageCost = 10m,
            LastCost = 10m
        });
        await _db.SaveChangesAsync();

        // Add 50 @ 20 = 1000 => total 2000 / 150 = 13.33...
        var request = CreateMovementRequest(InventoryDocumentType.GoodsReceipt, productId, locationId, 50, 20m);

        await _sut.CreateMovementAsync(request);

        var balance = await _db.Set<InventoryBalance>()
            .FirstAsync(b => b.ProductId == productId && b.LocationId == locationId);

        balance.Quantity.Should().Be(150);
        balance.AverageCost.Should().BeApproximately(13.33m, 0.01m);
        balance.LastCost.Should().Be(20m);
    }

    [Fact]
    public async Task FIFO_CostCalculation_CreatesFIFOLayer()
    {
        var productId = Guid.NewGuid();
        var locationId = Guid.NewGuid();

        _db.Set<ProductStockPolicy>().Add(new ProductStockPolicy
        {
            ProductId = productId,
            CostingMethod = CostingMethod.FIFO
        });
        await _db.SaveChangesAsync();

        var request = CreateMovementRequest(InventoryDocumentType.GoodsReceipt, productId, locationId, 100, 15m);

        await _sut.CreateMovementAsync(request);

        var layer = await _db.Set<InventoryFIFOLayer>()
            .FirstOrDefaultAsync(l => l.ProductId == productId);

        layer.Should().NotBeNull();
        layer!.OriginalQuantity.Should().Be(100);
        layer.RemainingQuantity.Should().Be(100);
        layer.UnitCost.Should().Be(15m);
    }

    [Fact]
    public async Task LastCost_CostCalculation_UsesLatestPrice()
    {
        var productId = Guid.NewGuid();
        var locationId = Guid.NewGuid();

        _db.Set<ProductStockPolicy>().Add(new ProductStockPolicy
        {
            ProductId = productId,
            CostingMethod = CostingMethod.LastCost
        });
        _db.Set<InventoryBalance>().Add(new InventoryBalance
        {
            ProductId = productId,
            LocationType = LocationType.Store,
            LocationId = locationId,
            Quantity = 100,
            AverageCost = 10m,
            LastCost = 10m
        });
        await _db.SaveChangesAsync();

        var request = CreateMovementRequest(InventoryDocumentType.GoodsReceipt, productId, locationId, 50, 25m);

        await _sut.CreateMovementAsync(request);

        var balance = await _db.Set<InventoryBalance>()
            .FirstAsync(b => b.ProductId == productId);

        balance.AverageCost.Should().Be(25m); // LastCost method sets AverageCost = unitCost
        balance.LastCost.Should().Be(25m);
    }

    [Fact]
    public async Task GetAvailableQuantity_EqualsQuantity_MinusReserved()
    {
        var productId = Guid.NewGuid();
        var locationId = Guid.NewGuid();

        _db.Set<InventoryBalance>().Add(new InventoryBalance
        {
            ProductId = productId,
            LocationType = LocationType.Store,
            LocationId = locationId,
            Quantity = 100,
            ReservedQuantity = 30
        });
        await _db.SaveChangesAsync();

        var available = await _sut.GetAvailableQuantityAsync(productId, null, locationId);

        available.Should().Be(70);
    }

    private static CreateMovementRequest CreateMovementRequest(
        InventoryDocumentType docType, Guid productId, Guid locationId, decimal quantity, decimal unitCost)
    {
        return new CreateMovementRequest
        {
            DocumentType = docType,
            DocumentId = Guid.NewGuid(),
            DocumentNumber = $"TEST-{Guid.NewGuid():N}".Substring(0, 20),
            LocationType = LocationType.Store,
            LocationId = locationId,
            Lines = [new CreateMovementLineRequest
            {
                ProductId = productId,
                Quantity = quantity,
                UnitCost = unitCost
            }]
        };
    }

    public void Dispose() => _db.Dispose();
}

// Shared test helpers
internal class TestDbContext : DbContext
{
    public TestDbContext(DbContextOptions options) : base(options) { }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        // Register all domain entities needed by tests
        modelBuilder.Entity<InventoryMovement>();
        modelBuilder.Entity<InventoryMovementLine>();
        modelBuilder.Entity<InventoryBalance>();
        modelBuilder.Entity<InventoryFIFOLayer>();
        modelBuilder.Entity<InventoryCostHistory>();
        modelBuilder.Entity<InventoryLot>();
        modelBuilder.Entity<InventoryReservation>();
        modelBuilder.Entity<InventoryTransit>();
        modelBuilder.Entity<ProductStockPolicy>();
        modelBuilder.Entity<Product>();
    }
}

internal class FakeAsyncDisposable : IAsyncDisposable
{
    public ValueTask DisposeAsync() => ValueTask.CompletedTask;
}
