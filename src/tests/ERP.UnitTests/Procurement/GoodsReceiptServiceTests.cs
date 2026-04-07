using ERP.Application.Features.Inventory.DTOs;
using ERP.Application.Features.Inventory.Services;
using ERP.Application.Features.Procurement.DTOs;
using ERP.Application.Features.Procurement.Services;
using ERP.Domain.Features.Procurement.Entities;
using ERP.Domain.Features.Procurement.Enums;
using FluentAssertions;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using Moq;

namespace ERP.UnitTests.Procurement;

public class GoodsReceiptServiceTests : IDisposable
{
    private readonly DbContext _db;
    private readonly Mock<IInventoryService> _inventoryService;
    private readonly GoodsReceiptService _sut;

    public GoodsReceiptServiceTests()
    {
        var options = new DbContextOptionsBuilder<ProcurementTestDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;
        _db = new ProcurementTestDbContext(options);

        _inventoryService = new Mock<IInventoryService>();
        _inventoryService.Setup(x => x.CreateMovementAsync(It.IsAny<CreateMovementRequest>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync(default(InventoryMovementDto)!);

        var logger = Mock.Of<ILogger<GoodsReceiptService>>();
        _sut = new GoodsReceiptService(_db, _inventoryService.Object, logger);
    }

    [Fact]
    public async Task Create_ExceedsTolerance_Throws()
    {
        var (poId, poLineId) = await SeedApprovedPO(orderedQty: 100, receivedQty: 0);

        var request = new CreateGoodsReceiptRequest
        {
            Lines = [new CreateGoodsReceiptLineRequest
            {
                PurchaseOrderLineId = poLineId,
                ReceivedQuantity = 120 // 120 > 100 * 1.10 = 110
            }]
        };

        var act = () => _sut.CreateAsync(poId, request, CancellationToken.None);

        await act.Should().ThrowAsync<InvalidOperationException>()
            .WithMessage("*Tolerance exceeded*");
    }

    [Fact]
    public async Task Create_WithinTolerance_Succeeds()
    {
        var (poId, poLineId) = await SeedApprovedPO(orderedQty: 100, receivedQty: 0);

        var request = new CreateGoodsReceiptRequest
        {
            Lines = [new CreateGoodsReceiptLineRequest
            {
                PurchaseOrderLineId = poLineId,
                ReceivedQuantity = 105 // 105 <= 100 * 1.10 = 110
            }]
        };

        var result = await _sut.CreateAsync(poId, request, CancellationToken.None);

        result.Should().NotBeNull();
        result.Lines.Should().HaveCount(1);
    }

    [Fact]
    public async Task Create_UpdatesPurchaseOrderStatus()
    {
        var (poId, poLineId) = await SeedApprovedPO(orderedQty: 100, receivedQty: 0);

        var request = new CreateGoodsReceiptRequest
        {
            Lines = [new CreateGoodsReceiptLineRequest
            {
                PurchaseOrderLineId = poLineId,
                ReceivedQuantity = 100
            }]
        };

        await _sut.CreateAsync(poId, request, CancellationToken.None);

        var po = await _db.Set<PurchaseOrder>().FindAsync(poId);
        po!.Status.Should().Be(PurchaseOrderStatus.FullyReceived);
    }

    [Fact]
    public async Task Create_CreatesInventoryMovement()
    {
        var (poId, poLineId) = await SeedApprovedPO(orderedQty: 100, receivedQty: 0);

        var request = new CreateGoodsReceiptRequest
        {
            Lines = [new CreateGoodsReceiptLineRequest
            {
                PurchaseOrderLineId = poLineId,
                ReceivedQuantity = 50
            }]
        };

        await _sut.CreateAsync(poId, request, CancellationToken.None);

        _inventoryService.Verify(
            x => x.CreateMovementAsync(It.Is<CreateMovementRequest>(r =>
                r.DocumentType == ERP.Domain.Inventory.Enums.InventoryDocumentType.GoodsReceipt),
                It.IsAny<CancellationToken>()),
            Times.Once);
    }

    private async Task<(Guid poId, Guid poLineId)> SeedApprovedPO(decimal orderedQty, decimal receivedQty)
    {
        var po = new PurchaseOrder
        {
            OrderNumber = "PO-TEST-001",
            SupplierId = Guid.NewGuid(),
            WarehouseId = Guid.NewGuid(),
            Status = PurchaseOrderStatus.Approved,
            OrderDate = DateTime.UtcNow
        };

        var poLine = new PurchaseOrderLine
        {
            PurchaseOrderId = po.Id,
            ProductId = Guid.NewGuid(),
            OrderedQuantity = orderedQty,
            ReceivedQuantity = receivedQty,
            UnitPrice = 10m,
            LineTotal = orderedQty * 10m
        };
        po.Lines.Add(poLine);

        _db.Set<PurchaseOrder>().Add(po);
        await _db.SaveChangesAsync();

        return (po.Id, poLine.Id);
    }

    public void Dispose() => _db.Dispose();
}

internal class ProcurementTestDbContext : DbContext
{
    public ProcurementTestDbContext(DbContextOptions options) : base(options) { }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<PurchaseOrder>();
        modelBuilder.Entity<PurchaseOrderLine>();
        modelBuilder.Entity<GoodsReceipt>();
        modelBuilder.Entity<GoodsReceiptLine>();
        modelBuilder.Entity<SupplierInvoiceReference>();
    }
}
