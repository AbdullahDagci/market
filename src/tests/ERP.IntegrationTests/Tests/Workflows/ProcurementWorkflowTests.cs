using System.Net;
using ERP.IntegrationTests.Fixtures;
using FluentAssertions;

namespace ERP.IntegrationTests.Tests.Workflows;

public class ProcurementWorkflowTests : IClassFixture<CustomWebApplicationFactory>
{
    private readonly HttpClient _client;

    public ProcurementWorkflowTests(CustomWebApplicationFactory factory)
    {
        _client = factory.CreateClient();
        _client.WithAuth();
    }

    private async Task<string> CreateSupplierAsync()
    {
        var response = await _client.PostJsonAsync("/api/v1/suppliers", new
        {
            code = $"S-{Guid.NewGuid():N}"[..10],
            name = "PO Supplier"
        });
        response.EnsureSuccessStatusCode();
        var json = await response.ReadJsonElementAsync();
        return json.GetProperty("data").GetProperty("id").GetString()!;
    }

    private async Task<string> CreateWarehouseAsync()
    {
        var response = await _client.PostJsonAsync("/api/v1/warehouses", new
        {
            code = $"WH-{Guid.NewGuid():N}"[..10],
            name = "PO Warehouse",
            isDefault = false
        });
        response.EnsureSuccessStatusCode();
        var json = await response.ReadJsonElementAsync();
        return json.GetProperty("data").GetProperty("id").GetString()!;
    }

    private async Task<(string categoryId, string unitId)> CreateCategoryAndUnitAsync()
    {
        var catResponse = await _client.PostJsonAsync("/api/v1/categories", new
        {
            name = $"POCat-{Guid.NewGuid():N}"[..15],
            sortOrder = 0,
            isActive = true
        });
        catResponse.EnsureSuccessStatusCode();
        var catJson = await catResponse.ReadJsonElementAsync();
        var categoryId = catJson.GetProperty("data").GetProperty("id").GetString()!;

        var unitResponse = await _client.PostJsonAsync("/api/v1/product-units", new
        {
            name = $"POUnit-{Guid.NewGuid():N}"[..15],
            symbol = "kg",
            isActive = true
        });
        unitResponse.EnsureSuccessStatusCode();
        var unitJson = await unitResponse.ReadJsonElementAsync();
        var unitId = unitJson.GetProperty("data").GetProperty("id").GetString()!;

        return (categoryId, unitId);
    }

    private async Task<string> CreateProductAsync(string categoryId, string unitId)
    {
        var response = await _client.PostJsonAsync("/api/v1/products", new
        {
            name = $"PO Product {Guid.NewGuid():N}"[..20],
            productType = 0,
            categoryId,
            primaryUnitId = unitId,
            isActive = true
        });
        response.EnsureSuccessStatusCode();
        var json = await response.ReadJsonElementAsync();
        return json.GetProperty("data").GetProperty("id").GetString()!;
    }

    [Fact]
    public async Task FullFlow_CreatePO_Approve_CreateGoodsReceipt()
    {
        // Setup: create supplier, warehouse, product
        var supplierId = await CreateSupplierAsync();
        var warehouseId = await CreateWarehouseAsync();
        var (categoryId, unitId) = await CreateCategoryAndUnitAsync();
        var productId = await CreateProductAsync(categoryId, unitId);

        // 1. Create Purchase Order
        var poResponse = await _client.PostJsonAsync("/api/v1/purchase-orders", new
        {
            supplierId,
            warehouseId,
            expectedDeliveryDate = DateTime.UtcNow.AddDays(7).ToString("o"),
            notes = "Integration test PO",
            priceSource = 0, // Manual
            lines = new[]
            {
                new
                {
                    productId,
                    orderedQuantity = 100m,
                    unitPrice = 10.0m
                }
            }
        });
        poResponse.StatusCode.Should().Be(HttpStatusCode.Created);

        var poJson = await poResponse.ReadJsonElementAsync();
        var poId = poJson.GetProperty("data").GetProperty("id").GetString();
        poId.Should().NotBeNullOrEmpty();

        // 2. Approve PO
        var approveResponse = await _client.PutJsonAsync($"/api/v1/purchase-orders/{poId}/approve", new { });
        approveResponse.StatusCode.Should().BeOneOf(HttpStatusCode.OK, HttpStatusCode.NoContent);

        // 3. Get PO to find the line ID for goods receipt
        var getPoResponse = await _client.GetAsync($"/api/v1/purchase-orders/{poId}");
        getPoResponse.StatusCode.Should().Be(HttpStatusCode.OK);
        var getPoJson = await getPoResponse.ReadJsonElementAsync();
        var poData = getPoJson.GetProperty("data");
        var poLineId = poData.GetProperty("lines")[0].GetProperty("id").GetString();

        // 4. Create Goods Receipt
        var grResponse = await _client.PostJsonAsync($"/api/v1/purchase-orders/{poId}/receipts", new
        {
            notes = "Integration test GR",
            lines = new[]
            {
                new
                {
                    purchaseOrderLineId = poLineId,
                    receivedQuantity = 100m
                }
            }
        });
        grResponse.StatusCode.Should().Be(HttpStatusCode.Created);

        var grJson = await grResponse.ReadJsonElementAsync();
        grJson.GetProperty("data").GetProperty("id").GetString().Should().NotBeNullOrEmpty();

        // 5. Verify inventory balance was created
        var balanceResponse = await _client.GetAsync($"/api/v1/inventory/balances?productId={productId}&warehouseId={warehouseId}");
        balanceResponse.StatusCode.Should().Be(HttpStatusCode.OK);
    }
}
