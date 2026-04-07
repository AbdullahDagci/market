using System.Net;
using ERP.IntegrationTests.Fixtures;
using FluentAssertions;

namespace ERP.IntegrationTests.Tests.Crud;

public class StoreCrudTests : IClassFixture<CustomWebApplicationFactory>
{
    private readonly HttpClient _client;

    public StoreCrudTests(CustomWebApplicationFactory factory)
    {
        _client = factory.CreateClient();
        _client.WithAuth();
    }

    [Fact]
    public async Task Store_Create_Get_AddCashRegister()
    {
        // Create store
        var createResponse = await _client.PostJsonAsync("/api/v1/stores", new
        {
            code = $"ST-{Guid.NewGuid():N}"[..10],
            name = "Test Store",
            city = "Istanbul",
            district = "Beyoglu",
            address = "Test Store Address",
            phone = "5551112233"
        });
        createResponse.StatusCode.Should().Be(HttpStatusCode.Created);

        var createJson = await createResponse.ReadJsonElementAsync();
        var storeId = createJson.GetProperty("data").GetProperty("id").GetString();
        storeId.Should().NotBeNullOrEmpty();

        // Get by ID
        var getResponse = await _client.GetAsync($"/api/v1/stores/{storeId}");
        getResponse.StatusCode.Should().Be(HttpStatusCode.OK);
        var getJson = await getResponse.ReadJsonElementAsync();
        getJson.GetProperty("data").GetProperty("name").GetString().Should().Be("Test Store");

        // Add cash register
        var registerResponse = await _client.PostJsonAsync($"/api/v1/stores/{storeId}/cash-registers", new
        {
            registerNumber = "REG-001",
            name = "Main Register"
        });
        registerResponse.StatusCode.Should().Be(HttpStatusCode.Created);

        // Get all stores
        var allResponse = await _client.GetAsync("/api/v1/stores?pageNumber=1&pageSize=10");
        allResponse.StatusCode.Should().Be(HttpStatusCode.OK);
    }
}
