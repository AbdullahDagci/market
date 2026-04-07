using ERP.Application.Features.Inventory.Services;
using ERP.Application.Features.Sales.DTOs;
using ERP.Application.Features.Sales.Services;
using ERP.Domain.Catalog.Enums;
using ERP.Domain.Common;
using ERP.Domain.Entities;
using ERP.Domain.Sales.Entities;
using ERP.Domain.Sales.Enums;
using ERP.Persistence;
using FluentAssertions;
using Microsoft.EntityFrameworkCore;
using Moq;

namespace ERP.UnitTests.Sales;

public class SaleServiceTests : IDisposable
{
    private readonly AppDbContext _db;
    private readonly Mock<IInventoryService> _inventoryService;
    private readonly SaleService _sut;

    public SaleServiceTests()
    {
        var options = new DbContextOptionsBuilder<AppDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;
        _db = new AppDbContext(options);

        var currentUser = new Mock<ICurrentUserService>();
        currentUser.Setup(x => x.UserName).Returns("testuser");

        _inventoryService = new Mock<IInventoryService>();
        _inventoryService.Setup(x => x.GetAvailableQuantityAsync(
                It.IsAny<Guid>(), It.IsAny<Guid?>(), It.IsAny<Guid>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync(1000m);

        var posLookup = new Mock<IPosLookupService>();

        _sut = new SaleService(_db, currentUser.Object, _inventoryService.Object, posLookup.Object);
    }

    [Fact]
    public async Task Complete_InsufficientPayment_Throws()
    {
        var (sale, _) = await CreateDraftSaleWithItem(grandTotal: 100m);

        var request = new CompleteSaleRequest
        {
            Payments = [new PaymentLineRequest { PaymentMethod = PaymentMethod.Cash, Amount = 50 }]
        };

        var act = () => _sut.CompleteAsync(sale.Id, request);

        await act.Should().ThrowAsync<InvalidOperationException>()
            .WithMessage("*Ödeme toplamı*az olamaz*");
    }

    [Fact]
    public async Task Complete_PaymentTotal_MustEqualOrExceedGrandTotal()
    {
        var (sale, _) = await CreateDraftSaleWithItem(grandTotal: 100m);

        var request = new CompleteSaleRequest
        {
            Payments = [new PaymentLineRequest { PaymentMethod = PaymentMethod.Cash, Amount = 100 }]
        };

        var result = await _sut.CompleteAsync(sale.Id, request);

        result.Should().NotBeNull();
        result.Status.Should().Be(SaleStatus.Completed);
    }

    [Fact]
    public async Task Complete_DeductsInventory()
    {
        var (sale, _) = await CreateDraftSaleWithItem(grandTotal: 50m);

        var request = new CompleteSaleRequest
        {
            Payments = [new PaymentLineRequest { PaymentMethod = PaymentMethod.Cash, Amount = 50 }]
        };

        await _sut.CompleteAsync(sale.Id, request);

        _inventoryService.Verify(
            x => x.CreateMovementAsync(It.IsAny<Application.Features.Inventory.DTOs.CreateMovementRequest>(), It.IsAny<CancellationToken>()),
            Times.Once);
    }

    [Fact]
    public async Task Complete_WithBundle_DeductsBundleComponents()
    {
        var productId = Guid.NewGuid();
        var componentProductId = Guid.NewGuid();
        var (store, register) = await SeedStoreAndRegister();

        var session = new CashSession
        {
            StoreId = store.Id,
            RegisterId = register.Id,
            OpenedBy = "test",
            OpenedAt = DateTime.UtcNow,
            Status = CashSessionStatus.Open,
            OpeningBalance = 0
        };
        _db.CashSessions.Add(session);

        var sale = new Sale
        {
            SaleNumber = "SL-TEST-BUNDLE",
            StoreId = store.Id,
            RegisterId = register.Id,
            CashSessionId = session.Id,
            SaleDate = DateTime.UtcNow,
            Status = SaleStatus.Draft,
            SoldBy = "testuser",
            GrandTotal = 200m
        };
        _db.Sales.Add(sale);

        var item = new SaleItem
        {
            SaleId = sale.Id,
            ProductId = productId,
            ProductName = "Bundle Product",
            ProductType = ProductType.Bundle,
            Quantity = 2,
            UnitPrice = 100m,
            LineTotal = 200m,
            TaxRate = 0
        };
        _db.SaleItems.Add(item);

        var bundleDetail = new SaleItemBundleDetail
        {
            SaleItemId = item.Id,
            ComponentProductId = componentProductId,
            ComponentQuantity = 4,
            ComponentUnitCost = 10m
        };
        _db.Set<SaleItemBundleDetail>().Add(bundleDetail);
        await _db.SaveChangesAsync();

        var request = new CompleteSaleRequest
        {
            Payments = [new PaymentLineRequest { PaymentMethod = PaymentMethod.Cash, Amount = 200 }]
        };

        await _sut.CompleteAsync(sale.Id, request);

        _inventoryService.Verify(
            x => x.GetAvailableQuantityAsync(componentProductId, It.IsAny<Guid?>(), store.Id, It.IsAny<CancellationToken>()),
            Times.Once);
    }

    private async Task<(Store store, StoreCashRegister register)> SeedStoreAndRegister()
    {
        var store = new Store { Code = "S01", Name = "Test Store", IsActive = true };
        _db.Stores.Add(store);

        var register = new StoreCashRegister
        {
            StoreId = store.Id,
            RegisterNumber = "R01",
            Name = "Register 1",
            IsActive = true
        };
        _db.StoreCashRegisters.Add(register);
        await _db.SaveChangesAsync();

        return (store, register);
    }

    private async Task<(Sale sale, CashSession session)> CreateDraftSaleWithItem(decimal grandTotal)
    {
        var (store, register) = await SeedStoreAndRegister();

        var session = new CashSession
        {
            StoreId = store.Id,
            RegisterId = register.Id,
            OpenedBy = "test",
            OpenedAt = DateTime.UtcNow,
            Status = CashSessionStatus.Open,
            OpeningBalance = 0
        };
        _db.CashSessions.Add(session);

        var sale = new Sale
        {
            SaleNumber = $"SL-TEST-{Guid.NewGuid():N}".Substring(0, 20),
            StoreId = store.Id,
            RegisterId = register.Id,
            CashSessionId = session.Id,
            SaleDate = DateTime.UtcNow,
            Status = SaleStatus.Draft,
            SoldBy = "testuser",
            GrandTotal = grandTotal
        };
        _db.Sales.Add(sale);

        _db.SaleItems.Add(new SaleItem
        {
            SaleId = sale.Id,
            ProductId = Guid.NewGuid(),
            ProductName = "Test Product",
            ProductType = ProductType.Standard,
            Quantity = 1,
            UnitPrice = grandTotal,
            LineTotal = grandTotal,
            TaxRate = 0,
            UnitCost = 5m
        });

        await _db.SaveChangesAsync();
        return (sale, session);
    }

    public void Dispose() => _db.Dispose();
}
