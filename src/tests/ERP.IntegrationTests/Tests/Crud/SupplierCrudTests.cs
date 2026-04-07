using System.Net;
using ERP.IntegrationTests.Fixtures;
using FluentAssertions;

namespace ERP.IntegrationTests.Tests.Crud;

public class SupplierCrudTests : IClassFixture<CustomWebApplicationFactory>
{
    private readonly HttpClient _client;

    public SupplierCrudTests(CustomWebApplicationFactory factory)
    {
        _client = factory.CreateClient();
        _client.WithAuth();
    }

    [Fact]
    public async Task Supplier_Create_Get()
    {
        // Create
        var createResponse = await _client.PostJsonAsync("/api/v1/suppliers", new
        {
            code = $"S-{Guid.NewGuid():N}"[..10],
            name = "Test Supplier",
            taxNumber = "1234567890",
            taxOffice = "Merkez"
        });
        createResponse.StatusCode.Should().Be(HttpStatusCode.Created);

        var createJson = await createResponse.ReadJsonElementAsync();
        var supplierId = createJson.GetProperty("data").GetProperty("id").GetString();
        supplierId.Should().NotBeNullOrEmpty();

        // Get by ID
        var getResponse = await _client.GetAsync($"/api/v1/suppliers/{supplierId}");
        getResponse.StatusCode.Should().Be(HttpStatusCode.OK);
        var getJson = await getResponse.ReadJsonElementAsync();
        getJson.GetProperty("data").GetProperty("name").GetString().Should().Be("Test Supplier");

        // Get all
        var allResponse = await _client.GetAsync("/api/v1/suppliers?pageNumber=1&pageSize=10");
        allResponse.StatusCode.Should().Be(HttpStatusCode.OK);
    }
}
