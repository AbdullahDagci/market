using System.Net;
using System.Text.Json;
using ERP.IntegrationTests.Fixtures;
using FluentAssertions;

namespace ERP.IntegrationTests.Tests.Middleware;

public class ResponseEnvelopeTests : IClassFixture<CustomWebApplicationFactory>
{
    private readonly HttpClient _client;

    public ResponseEnvelopeTests(CustomWebApplicationFactory factory)
    {
        _client = factory.CreateClient();
        _client.WithAuth();
    }

    [Fact]
    public async Task SuccessResponse_WrappedInApiResponse()
    {
        // Call a known endpoint that returns 200
        var response = await _client.GetAsync("/api/v1/categories");

        response.StatusCode.Should().Be(HttpStatusCode.OK);

        var json = await response.ReadJsonElementAsync();
        json.GetProperty("success").GetBoolean().Should().BeTrue();
        json.TryGetProperty("data", out _).Should().BeTrue();
        json.TryGetProperty("errors", out _).Should().BeTrue();
    }

    [Fact]
    public async Task NonApiPath_NotWrapped()
    {
        var response = await _client.GetAsync("/health");

        response.StatusCode.Should().Be(HttpStatusCode.OK);
        var content = await response.Content.ReadAsStringAsync();
        // Health check returns "Healthy" text, not wrapped
        content.Should().NotContain("\"success\"");
    }
}
