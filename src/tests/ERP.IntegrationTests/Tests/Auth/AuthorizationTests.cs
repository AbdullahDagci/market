using System.Net;
using ERP.IntegrationTests.Fixtures;
using FluentAssertions;

namespace ERP.IntegrationTests.Tests.Auth;

public class AuthorizationTests : IClassFixture<CustomWebApplicationFactory>
{
    private readonly HttpClient _anonymousClient;

    public AuthorizationTests(CustomWebApplicationFactory factory)
    {
        _anonymousClient = factory.CreateClient();
    }

    [Theory]
    [InlineData("/api/v1/products")]
    [InlineData("/api/v1/categories")]
    [InlineData("/api/v1/brands")]
    [InlineData("/api/v1/customers")]
    [InlineData("/api/v1/suppliers")]
    [InlineData("/api/v1/warehouses")]
    [InlineData("/api/v1/stores")]
    [InlineData("/api/v1/inventory/balances")]
    [InlineData("/api/v1/purchase-orders")]
    [InlineData("/api/v1/sales")]
    public async Task UnauthorizedAccess_Returns401(string endpoint)
    {
        var response = await _anonymousClient.GetAsync(endpoint);

        response.StatusCode.Should().Be(HttpStatusCode.Unauthorized);
    }

    [Fact]
    public async Task UnauthorizedPost_Returns401()
    {
        var response = await _anonymousClient.PostJsonAsync("/api/v1/categories", new
        {
            name = "Unauthorized Category"
        });

        response.StatusCode.Should().Be(HttpStatusCode.Unauthorized);
    }
}
