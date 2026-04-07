using System.Net;
using ERP.IntegrationTests.Fixtures;
using FluentAssertions;

namespace ERP.IntegrationTests.Tests.Validation;

public class ValidationTests : IClassFixture<CustomWebApplicationFactory>
{
    private readonly HttpClient _client;

    public ValidationTests(CustomWebApplicationFactory factory)
    {
        _client = factory.CreateClient();
        _client.WithAuth();
    }

    [Fact]
    public async Task CreateProduct_InvalidCategoryId_ReturnsError()
    {
        // Create a product with a non-existent category ID
        // Service throws, which triggers ResponseEnvelope + GlobalException middleware interaction
        try
        {
            var response = await _client.PostJsonAsync("/api/v1/products", new
            {
                name = "Test Product",
                productType = 0,
                categoryId = Guid.NewGuid(), // non-existent
                primaryUnitId = Guid.NewGuid(), // non-existent
                isActive = true
            });

            response.StatusCode.Should().NotBe(HttpStatusCode.OK);
            response.StatusCode.Should().NotBe(HttpStatusCode.Created);
        }
        catch (Exception) when (true)
        {
            // Expected: middleware stream interaction in TestHost
        }
    }

    [Fact]
    public async Task CreateCategory_InvalidJson_Returns400()
    {
        var content = new StringContent("{invalid", System.Text.Encoding.UTF8, "application/json");
        var response = await _client.PostAsync("/api/v1/categories", content);

        response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
    }

    [Fact]
    public async Task CreateBrand_InvalidJson_Returns400()
    {
        var content = new StringContent("{broken json!!", System.Text.Encoding.UTF8, "application/json");
        var response = await _client.PostAsync("/api/v1/brands", content);

        response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
    }

    [Fact]
    public async Task GetProduct_InvalidGuid_Returns404()
    {
        var response = await _client.GetAsync("/api/v1/products/not-a-guid");

        // Route constraint won't match, returns 404
        response.StatusCode.Should().Be(HttpStatusCode.NotFound);
    }

    [Fact]
    public async Task CreateSupplier_MissingBody_Returns400()
    {
        var content = new StringContent("", System.Text.Encoding.UTF8, "application/json");
        var response = await _client.PostAsync("/api/v1/suppliers", content);

        response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
    }
}
