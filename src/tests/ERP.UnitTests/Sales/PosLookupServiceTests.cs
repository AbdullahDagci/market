using ERP.Application.Features.Sales.Services;
using ERP.Domain.Catalog.Entities;
using ERP.Domain.Catalog.Enums;
using ERP.Persistence;
using FluentAssertions;
using Microsoft.EntityFrameworkCore;

namespace ERP.UnitTests.Sales;

public class PosLookupServiceTests : IDisposable
{
    private readonly AppDbContext _db;
    private readonly PosLookupService _sut;

    public PosLookupServiceTests()
    {
        var options = new DbContextOptionsBuilder<AppDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;
        _db = new AppDbContext(options);
        _sut = new PosLookupService(_db);
    }

    [Fact]
    public async Task ParseWeightedBarcode_CorrectWeightExtraction()
    {
        // Barcode: 2 01234 50125 0 4 → prefix=2, productCode=01234, weight=01250 → 1.250 kg
        var productCode = "01234";
        var product = new Product
        {
            Code = productCode,
            Name = "Tartılı Ürün",
            ProductType = ProductType.Weighted,
            IsActive = true
        };
        _db.Products.Add(product);
        await _db.SaveChangesAsync();

        var barcode = "2012345012504"; // 2 + 01234 + 50125 + 0 + 4 wait, let me be precise
        // Actually format: 2PPPPPWWWWWC → 2 01234 01250 4
        var correctBarcode = "2012340125004"; // prefix=2, code=01234, weight=01250 → 1.250

        var result = await _sut.LookupByBarcodeAsync(correctBarcode, Guid.NewGuid());

        result.Should().NotBeNull();
        result!.IsWeighted.Should().BeTrue();
        result.ParsedWeight.Should().Be(1.250m);
        result.ProductId.Should().Be(product.Id);
    }

    [Fact]
    public async Task ParseWeightedBarcode_InvalidPrefix_ReturnsNull()
    {
        // Barcode not starting with 2 should not parse as weighted
        var barcode = "5901234123457"; // EAN-13 starting with 5

        var result = await _sut.LookupByBarcodeAsync(barcode, Guid.NewGuid());

        result.Should().BeNull();
    }

    [Fact]
    public async Task LookupByBarcode_ProductBarcode_ReturnsProduct()
    {
        var product = new Product
        {
            Code = "PRD001",
            Name = "Test Product",
            ProductType = ProductType.Standard,
            IsActive = true
        };
        _db.Products.Add(product);

        var barcode = new ProductBarcode
        {
            ProductId = product.Id,
            Barcode = "8690000000001",
            BarcodeType = BarcodeType.EAN13
        };
        _db.ProductBarcodes.Add(barcode);
        await _db.SaveChangesAsync();

        var result = await _sut.LookupByBarcodeAsync("8690000000001", Guid.NewGuid());

        result.Should().NotBeNull();
        result!.ProductId.Should().Be(product.Id);
        result.ProductName.Should().Be("Test Product");
    }

    public void Dispose() => _db.Dispose();
}
