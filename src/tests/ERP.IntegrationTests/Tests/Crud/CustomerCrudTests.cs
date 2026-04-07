using System.Net;
using ERP.IntegrationTests.Fixtures;
using FluentAssertions;

namespace ERP.IntegrationTests.Tests.Crud;

public class CustomerCrudTests : IClassFixture<CustomWebApplicationFactory>
{
    private readonly HttpClient _client;

    public CustomerCrudTests(CustomWebApplicationFactory factory)
    {
        _client = factory.CreateClient();
        _client.WithAuth();
    }

    [Fact]
    public async Task Customer_Create_Get_Update()
    {
        // Create
        var createResponse = await _client.PostJsonAsync("/api/v1/customers", new
        {
            code = $"C-{Guid.NewGuid():N}"[..10],
            name = "Test Customer",
            customerType = 1, // Individual
            phone = "5551234567",
            email = "test@customer.com"
        });
        createResponse.StatusCode.Should().Be(HttpStatusCode.Created);

        var createJson = await createResponse.ReadJsonElementAsync();
        var customerId = createJson.GetProperty("data").GetProperty("id").GetString();
        customerId.Should().NotBeNullOrEmpty();

        // Get by ID
        var getResponse = await _client.GetAsync($"/api/v1/customers/{customerId}");
        getResponse.StatusCode.Should().Be(HttpStatusCode.OK);
        var getJson = await getResponse.ReadJsonElementAsync();
        getJson.GetProperty("data").GetProperty("name").GetString().Should().Be("Test Customer");

        // Update
        var updateResponse = await _client.PutJsonAsync($"/api/v1/customers/{customerId}", new
        {
            code = $"C-{Guid.NewGuid():N}"[..10],
            name = "Updated Customer",
            customerType = 1,
            phone = "5559876543",
            email = "updated@customer.com"
        });
        updateResponse.StatusCode.Should().Be(HttpStatusCode.OK);

        // Verify update
        var verifyResponse = await _client.GetAsync($"/api/v1/customers/{customerId}");
        var verifyJson = await verifyResponse.ReadJsonElementAsync();
        verifyJson.GetProperty("data").GetProperty("name").GetString().Should().Be("Updated Customer");

        // Get all
        var allResponse = await _client.GetAsync("/api/v1/customers?pageNumber=1&pageSize=10");
        allResponse.StatusCode.Should().Be(HttpStatusCode.OK);
    }
}
