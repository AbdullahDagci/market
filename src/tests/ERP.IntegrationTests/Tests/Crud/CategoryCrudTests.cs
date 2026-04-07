using System.Net;
using System.Text.Json;
using ERP.IntegrationTests.Fixtures;
using FluentAssertions;

namespace ERP.IntegrationTests.Tests.Crud;

public class CategoryCrudTests : IClassFixture<CustomWebApplicationFactory>
{
    private readonly HttpClient _client;

    public CategoryCrudTests(CustomWebApplicationFactory factory)
    {
        _client = factory.CreateClient();
        _client.WithAuth();
    }

    [Fact]
    public async Task Category_FullCrudCycle()
    {
        // Create
        var createResponse = await _client.PostJsonAsync("/api/v1/categories", new
        {
            name = "Test Category",
            sortOrder = 1,
            isActive = true
        });
        createResponse.StatusCode.Should().Be(HttpStatusCode.Created);

        var createJson = await createResponse.ReadJsonElementAsync();
        var categoryId = createJson.GetProperty("data").GetProperty("id").GetString();
        categoryId.Should().NotBeNullOrEmpty();

        // Get by ID
        var getResponse = await _client.GetAsync($"/api/v1/categories/{categoryId}");
        getResponse.StatusCode.Should().Be(HttpStatusCode.OK);

        var getJson = await getResponse.ReadJsonElementAsync();
        getJson.GetProperty("data").GetProperty("name").GetString().Should().Be("Test Category");

        // Update
        var updateResponse = await _client.PutJsonAsync($"/api/v1/categories/{categoryId}", new
        {
            name = "Updated Category",
            sortOrder = 2,
            isActive = true
        });
        updateResponse.StatusCode.Should().Be(HttpStatusCode.OK);

        // Verify update
        var verifyResponse = await _client.GetAsync($"/api/v1/categories/{categoryId}");
        var verifyJson = await verifyResponse.ReadJsonElementAsync();
        verifyJson.GetProperty("data").GetProperty("name").GetString().Should().Be("Updated Category");

        // Get tree
        var treeResponse = await _client.GetAsync("/api/v1/categories");
        treeResponse.StatusCode.Should().Be(HttpStatusCode.OK);

        // Delete
        var deleteResponse = await _client.DeleteAsync($"/api/v1/categories/{categoryId}");
        deleteResponse.StatusCode.Should().Be(HttpStatusCode.NoContent);
    }

    [Fact]
    public async Task Category_CreateWithParent_ReturnsTree()
    {
        // Create parent
        var parentResponse = await _client.PostJsonAsync("/api/v1/categories", new
        {
            name = "Parent Category",
            sortOrder = 0,
            isActive = true
        });
        parentResponse.StatusCode.Should().Be(HttpStatusCode.Created);

        var parentJson = await parentResponse.ReadJsonElementAsync();
        var parentId = parentJson.GetProperty("data").GetProperty("id").GetString();

        // Create child
        var childResponse = await _client.PostJsonAsync("/api/v1/categories", new
        {
            name = "Child Category",
            parentCategoryId = parentId,
            sortOrder = 0,
            isActive = true
        });
        childResponse.StatusCode.Should().Be(HttpStatusCode.Created);

        var childJson = await childResponse.ReadJsonElementAsync();
        childJson.GetProperty("data").GetProperty("name").GetString().Should().Be("Child Category");
    }
}
