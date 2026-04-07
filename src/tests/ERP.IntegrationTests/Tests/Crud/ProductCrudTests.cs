using System.Net;
using ERP.IntegrationTests.Fixtures;
using FluentAssertions;

namespace ERP.IntegrationTests.Tests.Crud;

public class ProductCrudTests : IClassFixture<CustomWebApplicationFactory>
{
    private readonly HttpClient _client;

    public ProductCrudTests(CustomWebApplicationFactory factory)
    {
        _client = factory.CreateClient();
        _client.WithAuth();
    }

    private async Task<string> CreateCategoryAsync()
    {
        var response = await _client.PostJsonAsync("/api/v1/categories", new
        {
            name = $"ProdCat-{Guid.NewGuid():N}",
            sortOrder = 0,
            isActive = true
        });
        response.EnsureSuccessStatusCode();
        var json = await response.ReadJsonElementAsync();
        return json.GetProperty("data").GetProperty("id").GetString()!;
    }

    private async Task<string> CreateUnitAsync()
    {
        var response = await _client.PostJsonAsync("/api/v1/product-units", new
        {
            name = $"Unit-{Guid.NewGuid():N}",
            symbol = "pc",
            isActive = true
        });
        response.EnsureSuccessStatusCode();
        var json = await response.ReadJsonElementAsync();
        return json.GetProperty("data").GetProperty("id").GetString()!;
    }

    [Fact]
    public async Task Product_Create_Get_Update_Delete_GetAll()
    {
        var categoryId = await CreateCategoryAsync();
        var unitId = await CreateUnitAsync();

        // Create
        var createResponse = await _client.PostJsonAsync("/api/v1/products", new
        {
            name = "Integration Test Product",
            description = "Test product description",
            productType = 0, // Standard
            categoryId,
            primaryUnitId = unitId,
            isActive = true
        });
        createResponse.StatusCode.Should().Be(HttpStatusCode.Created);

        var createJson = await createResponse.ReadJsonElementAsync();
        var productId = createJson.GetProperty("data").GetProperty("id").GetString();
        productId.Should().NotBeNullOrEmpty();

        // Get by ID
        var getResponse = await _client.GetAsync($"/api/v1/products/{productId}");
        getResponse.StatusCode.Should().Be(HttpStatusCode.OK);
        var getJson = await getResponse.ReadJsonElementAsync();
        getJson.GetProperty("data").GetProperty("name").GetString().Should().Be("Integration Test Product");

        // Update
        var updateResponse = await _client.PutJsonAsync($"/api/v1/products/{productId}", new
        {
            name = "Updated Product Name",
            description = "Updated description",
            productType = 0,
            categoryId,
            primaryUnitId = unitId,
            isActive = true
        });
        updateResponse.StatusCode.Should().Be(HttpStatusCode.OK);

        // Get paged (all)
        var pagedResponse = await _client.GetAsync("/api/v1/products?pageNumber=1&pageSize=10");
        pagedResponse.StatusCode.Should().Be(HttpStatusCode.OK);
        var pagedJson = await pagedResponse.ReadJsonElementAsync();
        pagedJson.GetProperty("data").GetProperty("totalCount").GetInt32().Should().BeGreaterThanOrEqualTo(1);

        // Delete
        var deleteResponse = await _client.DeleteAsync($"/api/v1/products/{productId}");
        deleteResponse.StatusCode.Should().Be(HttpStatusCode.NoContent);

        // Verify deleted (should return 404)
        var verifyResponse = await _client.GetAsync($"/api/v1/products/{productId}");
        verifyResponse.StatusCode.Should().Be(HttpStatusCode.NotFound);
    }
}
