using System.Net;
using ERP.IntegrationTests.Fixtures;
using FluentAssertions;

namespace ERP.IntegrationTests.Tests.Crud;

public class WarehouseCrudTests : IClassFixture<CustomWebApplicationFactory>
{
    private readonly HttpClient _client;

    public WarehouseCrudTests(CustomWebApplicationFactory factory)
    {
        _client = factory.CreateClient();
        _client.WithAuth();
    }

    [Fact]
    public async Task Warehouse_Create_AddZone_AddLocation()
    {
        // Create warehouse
        var createResponse = await _client.PostJsonAsync("/api/v1/warehouses", new
        {
            code = $"WH-{Guid.NewGuid():N}"[..10],
            name = "Test Warehouse",
            city = "Istanbul",
            district = "Kadikoy",
            address = "Test Address",
            isDefault = false
        });
        createResponse.StatusCode.Should().Be(HttpStatusCode.Created);

        var createJson = await createResponse.ReadJsonElementAsync();
        var warehouseId = createJson.GetProperty("data").GetProperty("id").GetString();
        warehouseId.Should().NotBeNullOrEmpty();

        // Get by ID
        var getResponse = await _client.GetAsync($"/api/v1/warehouses/{warehouseId}");
        getResponse.StatusCode.Should().Be(HttpStatusCode.OK);

        // Add zone
        var zoneResponse = await _client.PostJsonAsync($"/api/v1/warehouses/{warehouseId}/zones", new
        {
            code = "Z-01",
            name = "Storage Zone",
            zoneType = 2 // Storage
        });
        zoneResponse.StatusCode.Should().Be(HttpStatusCode.Created);

        var zoneJson = await zoneResponse.ReadJsonElementAsync();
        var zoneId = zoneJson.GetProperty("data").GetProperty("id").GetString();
        zoneId.Should().NotBeNullOrEmpty();

        // Add location to zone
        var locationResponse = await _client.PostJsonAsync(
            $"/api/v1/warehouses/{warehouseId}/zones/{zoneId}/locations", new
            {
                code = "A-01-01",
                aisle = "A",
                rack = "01",
                shelf = "01"
            });
        locationResponse.StatusCode.Should().Be(HttpStatusCode.Created);

        var locationJson = await locationResponse.ReadJsonElementAsync();
        locationJson.GetProperty("data").GetProperty("code").GetString().Should().Be("A-01-01");
    }

    [Fact]
    public async Task Warehouse_GetAll_ReturnsPaged()
    {
        var allResponse = await _client.GetAsync("/api/v1/warehouses?pageNumber=1&pageSize=10");
        allResponse.StatusCode.Should().Be(HttpStatusCode.OK);
    }
}
