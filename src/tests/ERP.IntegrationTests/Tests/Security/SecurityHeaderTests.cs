using ERP.IntegrationTests.Fixtures;
using FluentAssertions;

namespace ERP.IntegrationTests.Tests.Security;

public class SecurityHeaderTests : IClassFixture<CustomWebApplicationFactory>
{
    private readonly HttpClient _client;

    public SecurityHeaderTests(CustomWebApplicationFactory factory)
    {
        _client = factory.CreateClient();
    }

    [Fact]
    public async Task Response_Contains_XContentTypeOptions()
    {
        var response = await _client.GetAsync("/health");

        response.Headers.Should().ContainKey("X-Content-Type-Options");
        var value = response.Headers.GetValues("X-Content-Type-Options").First();
        value.Should().Be("nosniff");
    }

    [Fact]
    public async Task Response_Contains_XFrameOptions()
    {
        var response = await _client.GetAsync("/health");

        response.Headers.Should().ContainKey("X-Frame-Options");
        var value = response.Headers.GetValues("X-Frame-Options").First();
        value.Should().Be("DENY");
    }

    [Fact]
    public async Task Response_Contains_XXSSProtection()
    {
        var response = await _client.GetAsync("/health");

        response.Headers.Should().ContainKey("X-XSS-Protection");
    }

    [Fact]
    public async Task Response_Contains_ReferrerPolicy()
    {
        var response = await _client.GetAsync("/health");

        response.Headers.Should().ContainKey("Referrer-Policy");
    }

    [Fact]
    public async Task Response_Contains_ContentSecurityPolicy()
    {
        var response = await _client.GetAsync("/health");

        response.Headers.Should().ContainKey("Content-Security-Policy");
    }
}
