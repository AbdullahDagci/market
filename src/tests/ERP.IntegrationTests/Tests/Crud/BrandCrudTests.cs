using System.Net;
using ERP.IntegrationTests.Fixtures;
using FluentAssertions;

namespace ERP.IntegrationTests.Tests.Crud;

public class BrandCrudTests : IClassFixture<CustomWebApplicationFactory>
{
    private readonly HttpClient _client;

    public BrandCrudTests(CustomWebApplicationFactory factory)
    {
        _client = factory.CreateClient();
        _client.WithAuth();
    }

    [Fact]
    public async Task Brand_FullCrudCycle()
    {
        // Create
        var createResponse = await _client.PostJsonAsync("/api/v1/brands", new
        {
            name = "Test Brand",
            isActive = true
        });
        createResponse.StatusCode.Should().Be(HttpStatusCode.Created);

        var createJson = await createResponse.ReadJsonElementAsync();
        var brandId = createJson.GetProperty("data").GetProperty("id").GetString();
        brandId.Should().NotBeNullOrEmpty();

        // Get by ID
        var getResponse = await _client.GetAsync($"/api/v1/brands/{brandId}");
        getResponse.StatusCode.Should().Be(HttpStatusCode.OK);
        var getJson = await getResponse.ReadJsonElementAsync();
        getJson.GetProperty("data").GetProperty("name").GetString().Should().Be("Test Brand");

        // Update
        var updateResponse = await _client.PutJsonAsync($"/api/v1/brands/{brandId}", new
        {
            name = "Updated Brand",
            isActive = true
        });
        updateResponse.StatusCode.Should().Be(HttpStatusCode.OK);

        // Get paged
        var pagedResponse = await _client.GetAsync("/api/v1/brands?pageNumber=1&pageSize=10");
        pagedResponse.StatusCode.Should().Be(HttpStatusCode.OK);

        // Delete
        var deleteResponse = await _client.DeleteAsync($"/api/v1/brands/{brandId}");
        deleteResponse.StatusCode.Should().Be(HttpStatusCode.NoContent);
    }
}
