using ERP.Domain.Catalog.Entities;
using ERP.Domain.Catalog.Enums;
using ERP.Domain.Features.SystemAudit.Entities;
using ERP.Domain.Features.Waste.Entities;
using ERP.Domain.Inventory.Entities;
using ERP.Domain.Inventory.Enums;
using ERP.Infrastructure.BackgroundJobs;
using FluentAssertions;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Moq;

namespace ERP.UnitTests.BackgroundJobs;

public class ExpiryCheckJobTests : IDisposable
{
    private readonly DbContext _db;
    private readonly ExpiryCheckJob _sut;
    private readonly IServiceProvider _serviceProvider;

    public ExpiryCheckJobTests()
    {
        var options = new DbContextOptionsBuilder<BackgroundJobTestDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;
        _db = new BackgroundJobTestDbContext(options);

        var services = new ServiceCollection();
        services.AddScoped<DbContext>(_ => _db);
        _serviceProvider = services.BuildServiceProvider();

        _sut = new ExpiryCheckJob(
            _serviceProvider,
            Mock.Of<ILogger<ExpiryCheckJob>>());
    }

    [Fact]
    public async Task ExecuteJobAsync_MarksExpiredLots()
    {
        // Arrange
        var lot = new InventoryLot
        {
            Id = Guid.NewGuid(),
            ProductId = Guid.NewGuid(),
            LotNumber = "LOT-001",
            ExpiryDate = DateTime.UtcNow.AddDays(-1),
            Status = LotStatus.Active,
            CreatedAt = DateTime.UtcNow,
            CreatedBy = "test"
        };
        _db.Set<InventoryLot>().Add(lot);
        _db.Set<BackgroundJobInfo>().Add(new BackgroundJobInfo
        {
            Id = Guid.NewGuid(),
            JobName = "ExpiryCheckJob",
            CreatedAt = DateTime.UtcNow,
            CreatedBy = "test"
        });
        await _db.SaveChangesAsync();

        // Act
        using var scope = _serviceProvider.CreateScope();
        await InvokeExecuteJobAsync(scope);

        // Assert
        var updatedLot = await _db.Set<InventoryLot>().FindAsync(lot.Id);
        updatedLot!.Status.Should().Be(LotStatus.Expired);

        var alerts = await _db.Set<StockAlert>()
            .Where(a => a.ProductId == lot.ProductId && a.AlertType == AlertType.ExpiredLot)
            .ToListAsync();
        alerts.Should().HaveCount(1);
    }

    [Fact]
    public async Task ExecuteJobAsync_CreatesAutoWasteRecord()
    {
        // Arrange
        var productId = Guid.NewGuid();
        var locationId = Guid.NewGuid();

        _db.Set<ProductStockPolicy>().Add(new ProductStockPolicy
        {
            Id = Guid.NewGuid(),
            ProductId = productId,
            ExpiryAction = ExpiryAction.AutoWaste,
            ExpiryTrackingRequired = true,
            CreatedAt = DateTime.UtcNow,
            CreatedBy = "test"
        });

        var lot = new InventoryLot
        {
            Id = Guid.NewGuid(),
            ProductId = productId,
            LotNumber = "LOT-AUTO",
            ExpiryDate = DateTime.UtcNow.AddDays(-2),
            Status = LotStatus.Active,
            CreatedAt = DateTime.UtcNow,
            CreatedBy = "test"
        };
        _db.Set<InventoryLot>().Add(lot);

        _db.Set<InventoryBalance>().Add(new InventoryBalance
        {
            Id = Guid.NewGuid(),
            ProductId = productId,
            LocationType = LocationType.Warehouse,
            LocationId = locationId,
            LotId = lot.Id,
            Quantity = 25,
            AverageCost = 10m,
            CreatedAt = DateTime.UtcNow,
            CreatedBy = "test"
        });

        _db.Set<BackgroundJobInfo>().Add(new BackgroundJobInfo
        {
            Id = Guid.NewGuid(),
            JobName = "ExpiryCheckJob",
            CreatedAt = DateTime.UtcNow,
            CreatedBy = "test"
        });
        await _db.SaveChangesAsync();

        // Act
        using var scope = _serviceProvider.CreateScope();
        await InvokeExecuteJobAsync(scope);

        // Assert
        var wasteRecords = await _db.Set<WasteRecord>().Include(w => w.Items).ToListAsync();
        wasteRecords.Should().HaveCount(1);
        wasteRecords[0].Items.Should().HaveCount(1);
        wasteRecords[0].Items.First().Quantity.Should().Be(25);
        wasteRecords[0].Items.First().TotalCost.Should().Be(250);
    }

    [Fact]
    public async Task ExecuteJobAsync_CreatesExpiringLotWarnings()
    {
        // Arrange
        var productId = Guid.NewGuid();

        _db.Set<ProductStockPolicy>().Add(new ProductStockPolicy
        {
            Id = Guid.NewGuid(),
            ProductId = productId,
            ExpiryTrackingRequired = true,
            ShelfLifeWarningDays = 30,
            CreatedAt = DateTime.UtcNow,
            CreatedBy = "test"
        });

        _db.Set<InventoryLot>().Add(new InventoryLot
        {
            Id = Guid.NewGuid(),
            ProductId = productId,
            LotNumber = "LOT-WARN",
            ExpiryDate = DateTime.UtcNow.AddDays(15), // Within 30-day warning
            Status = LotStatus.Active,
            CreatedAt = DateTime.UtcNow,
            CreatedBy = "test"
        });

        _db.Set<BackgroundJobInfo>().Add(new BackgroundJobInfo
        {
            Id = Guid.NewGuid(),
            JobName = "ExpiryCheckJob",
            CreatedAt = DateTime.UtcNow,
            CreatedBy = "test"
        });
        await _db.SaveChangesAsync();

        // Act
        using var scope = _serviceProvider.CreateScope();
        await InvokeExecuteJobAsync(scope);

        // Assert
        var alerts = await _db.Set<StockAlert>()
            .Where(a => a.ProductId == productId && a.AlertType == AlertType.ExpiringLot)
            .ToListAsync();
        alerts.Should().HaveCount(1);
        alerts[0].Severity.Should().Be(AlertSeverity.Warning);
    }

    private async Task InvokeExecuteJobAsync(IServiceScope scope)
    {
        // Use reflection to call the protected method
        var method = typeof(ExpiryCheckJob).GetMethod(
            "ExecuteJobAsync",
            System.Reflection.BindingFlags.NonPublic | System.Reflection.BindingFlags.Instance);
        var task = (Task)method!.Invoke(_sut, [scope, CancellationToken.None])!;
        await task;
    }

    public void Dispose() => _db.Dispose();
}
