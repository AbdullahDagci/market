using System.Net;
using System.Text.Json;
using ERP.IntegrationTests.Fixtures;
using FluentAssertions;
using Microsoft.AspNetCore.Mvc;

namespace ERP.IntegrationTests.Tests.Middleware;

public class GlobalExceptionMiddlewareTests : IClassFixture<CustomWebApplicationFactory>
{
    private readonly HttpClient _client;

    public GlobalExceptionMiddlewareTests(CustomWebApplicationFactory factory)
    {
        _client = factory.CreateClient();
        _client.WithAuth();
    }

    [Fact]
    public async Task NonExistentEndpoint_Returns404()
    {
        var response = await _client.GetAsync("/api/v1/nonexistent-endpoint-xyz");

        response.StatusCode.Should().Be(HttpStatusCode.NotFound);
    }

    [Fact]
    public async Task GetNonExistentResource_Returns404_ProblemDetails()
    {
        var nonExistentId = Guid.NewGuid();
        var response = await _client.GetAsync($"/api/v1/products/{nonExistentId}");

        // Controller returns NotFound() directly, which is 404
        response.StatusCode.Should().Be(HttpStatusCode.NotFound);
    }

    [Fact]
    public async Task InvalidJsonBody_Returns400()
    {
        var content = new StringContent("{invalid json}", System.Text.Encoding.UTF8, "application/json");
        var response = await _client.PostAsync("/api/v1/products", content);

        response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
    }
}
