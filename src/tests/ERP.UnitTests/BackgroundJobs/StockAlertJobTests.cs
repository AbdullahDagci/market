using ERP.Domain.Catalog.Entities;
using ERP.Domain.Features.SystemAudit.Entities;
using ERP.Domain.Inventory.Entities;
using ERP.Domain.Inventory.Enums;
using ERP.Infrastructure.BackgroundJobs;
using FluentAssertions;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Moq;

namespace ERP.UnitTests.BackgroundJobs;

public class StockAlertJobTests : IDisposable
{
    private readonly DbContext _db;
    private readonly StockAlertJob _sut;
    private readonly IServiceProvider _serviceProvider;

    public StockAlertJobTests()
    {
        var options = new DbContextOptionsBuilder<BackgroundJobTestDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;
        _db = new BackgroundJobTestDbContext(options);

        var services = new ServiceCollection();
        services.AddScoped<DbContext>(_ => _db);
        _serviceProvider = services.BuildServiceProvider();

        _sut = new StockAlertJob(
            _serviceProvider,
            Mock.Of<ILogger<StockAlertJob>>());
    }

    [Fact]
    public async Task ExecuteJobAsync_CreatesLowStockAlert()
    {
        // Arrange
        var productId = Guid.NewGuid();
        var locationId = Guid.NewGuid();

        _db.Set<ProductStockPolicy>().Add(new ProductStockPolicy
        {
            Id = Guid.NewGuid(),
            ProductId = productId,
            MinStockLevel = 50,
            ReorderPoint = 30,
            MaxStockLevel = 500,
            CreatedAt = DateTime.UtcNow,
            CreatedBy = "test"
        });

        _db.Set<InventoryBalance>().Add(new InventoryBalance
        {
            Id = Guid.NewGuid(),
            ProductId = productId,
            LocationType = LocationType.Store,
            LocationId = locationId,
            Quantity = 20, // Below MinStockLevel (50) and ReorderPoint (30)
            CreatedAt = DateTime.UtcNow,
            CreatedBy = "test"
        });

        _db.Set<BackgroundJobInfo>().Add(new BackgroundJobInfo
        {
            Id = Guid.NewGuid(),
            JobName = "StockAlertJob",
            CreatedAt = DateTime.UtcNow,
            CreatedBy = "test"
        });
        await _db.SaveChangesAsync();

        // Act
        using var scope = _serviceProvider.CreateScope();
        await InvokeExecuteJobAsync(scope);

        // Assert
        var alerts = await _db.Set<StockAlert>()
            .Where(a => a.ProductId == productId)
            .ToListAsync();

        alerts.Should().Contain(a => a.AlertType == AlertType.BelowMinStock);
        alerts.Should().Contain(a => a.AlertType == AlertType.BelowReorderPoint);
    }

    [Fact]
    public async Task ExecuteJobAsync_CreatesOverstockAlert()
    {
        // Arrange
        var productId = Guid.NewGuid();
        var locationId = Guid.NewGuid();

        _db.Set<ProductStockPolicy>().Add(new ProductStockPolicy
        {
            Id = Guid.NewGuid(),
            ProductId = productId,
            MinStockLevel = 10,
            MaxStockLevel = 100,
            CreatedAt = DateTime.UtcNow,
            CreatedBy = "test"
        });

        _db.Set<InventoryBalance>().Add(new InventoryBalance
        {
            Id = Guid.NewGuid(),
            ProductId = productId,
            LocationType = LocationType.Warehouse,
            LocationId = locationId,
            Quantity = 150, // Above MaxStockLevel (100)
            CreatedAt = DateTime.UtcNow,
            CreatedBy = "test"
        });

        _db.Set<BackgroundJobInfo>().Add(new BackgroundJobInfo
        {
            Id = Guid.NewGuid(),
            JobName = "StockAlertJob",
            CreatedAt = DateTime.UtcNow,
            CreatedBy = "test"
        });
        await _db.SaveChangesAsync();

        // Act
        using var scope = _serviceProvider.CreateScope();
        await InvokeExecuteJobAsync(scope);

        // Assert
        var alerts = await _db.Set<StockAlert>()
            .Where(a => a.ProductId == productId && a.AlertType == AlertType.Overstock)
            .ToListAsync();
        alerts.Should().HaveCount(1);
    }

    [Fact]
    public async Task ExecuteJobAsync_CreatesNegativeStockCriticalAlert()
    {
        // Arrange
        var productId = Guid.NewGuid();
        var locationId = Guid.NewGuid();

        _db.Set<ProductStockPolicy>().Add(new ProductStockPolicy
        {
            Id = Guid.NewGuid(),
            ProductId = productId,
            MinStockLevel = 10,
            CreatedAt = DateTime.UtcNow,
            CreatedBy = "test"
        });

        _db.Set<InventoryBalance>().Add(new InventoryBalance
        {
            Id = Guid.NewGuid(),
            ProductId = productId,
            LocationType = LocationType.Store,
            LocationId = locationId,
            Quantity = -5,
            CreatedAt = DateTime.UtcNow,
            CreatedBy = "test"
        });

        _db.Set<BackgroundJobInfo>().Add(new BackgroundJobInfo
        {
            Id = Guid.NewGuid(),
            JobName = "StockAlertJob",
            CreatedAt = DateTime.UtcNow,
            CreatedBy = "test"
        });
        await _db.SaveChangesAsync();

        // Act
        using var scope = _serviceProvider.CreateScope();
        await InvokeExecuteJobAsync(scope);

        // Assert
        var alerts = await _db.Set<StockAlert>()
            .Where(a => a.ProductId == productId && a.AlertType == AlertType.NegativeStock)
            .ToListAsync();
        alerts.Should().HaveCount(1);
        alerts[0].Severity.Should().Be(AlertSeverity.Critical);
    }

    [Fact]
    public async Task ExecuteJobAsync_CreatesReorderSuggestion()
    {
        // Arrange
        var productId = Guid.NewGuid();
        var locationId = Guid.NewGuid();

        _db.Set<ProductStockPolicy>().Add(new ProductStockPolicy
        {
            Id = Guid.NewGuid(),
            ProductId = productId,
            MinStockLevel = 50,
            ReorderPoint = 30,
            ReorderQuantity = 100,
            LeadTimeDays = 7,
            CreatedAt = DateTime.UtcNow,
            CreatedBy = "test"
        });

        _db.Set<InventoryBalance>().Add(new InventoryBalance
        {
            Id = Guid.NewGuid(),
            ProductId = productId,
            LocationType = LocationType.Store,
            LocationId = locationId,
            Quantity = 20, // Below ReorderPoint (30)
            CreatedAt = DateTime.UtcNow,
            CreatedBy = "test"
        });

        _db.Set<BackgroundJobInfo>().Add(new BackgroundJobInfo
        {
            Id = Guid.NewGuid(),
            JobName = "StockAlertJob",
            CreatedAt = DateTime.UtcNow,
            CreatedBy = "test"
        });
        await _db.SaveChangesAsync();

        // Act
        using var scope = _serviceProvider.CreateScope();
        await InvokeExecuteJobAsync(scope);

        // Assert
        var suggestions = await _db.Set<ReorderSuggestion>()
            .Where(r => r.ProductId == productId)
            .ToListAsync();
        suggestions.Should().HaveCount(1);
        suggestions[0].SuggestedQuantity.Should().Be(100);
        suggestions[0].Status.Should().Be(ReorderStatus.Pending);
    }

    private async Task InvokeExecuteJobAsync(IServiceScope scope)
    {
        var method = typeof(StockAlertJob).GetMethod(
            "ExecuteJobAsync",
            System.Reflection.BindingFlags.NonPublic | System.Reflection.BindingFlags.Instance);
        var task = (Task)method!.Invoke(_sut, [scope, CancellationToken.None])!;
        await task;
    }

    public void Dispose() => _db.Dispose();
}
