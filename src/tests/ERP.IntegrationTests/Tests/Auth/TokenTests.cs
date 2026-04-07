using System.Net;
using ERP.IntegrationTests.Fixtures;
using FluentAssertions;

namespace ERP.IntegrationTests.Tests.Auth;

public class TokenTests : IClassFixture<CustomWebApplicationFactory>
{
    private readonly HttpClient _authenticatedClient;
    private readonly HttpClient _anonymousClient;

    public TokenTests(CustomWebApplicationFactory factory)
    {
        _authenticatedClient = factory.CreateClient();
        _authenticatedClient.WithAuth();

        _anonymousClient = factory.CreateClient();
    }

    [Fact]
    public async Task AccessProtectedEndpoint_WithValidToken_Returns200()
    {
        var response = await _authenticatedClient.GetAsync("/api/v1/categories");

        response.StatusCode.Should().Be(HttpStatusCode.OK);
    }

    [Fact]
    public async Task AccessProtectedEndpoint_WithoutToken_Returns401()
    {
        var response = await _anonymousClient.GetAsync("/api/v1/categories");

        response.StatusCode.Should().Be(HttpStatusCode.Unauthorized);
    }

    [Fact]
    public async Task RefreshToken_WithValidToken_ReturnsNewTokenPair()
    {
        // First login to get tokens
        var loginResponse = await _anonymousClient.PostJsonAsync("/api/v1/auth/login", new
        {
            email = "admin@erp.com",
            password = "Admin123!"
        });

        loginResponse.StatusCode.Should().Be(HttpStatusCode.OK);

        var loginJson = await loginResponse.ReadJsonElementAsync();
        var refreshToken = loginJson.GetProperty("data").GetProperty("refreshToken").GetString();
        refreshToken.Should().NotBeNullOrEmpty();

        // Use refresh token
        var refreshResponse = await _anonymousClient.PostJsonAsync("/api/v1/auth/refresh", new
        {
            refreshToken
        });

        refreshResponse.StatusCode.Should().Be(HttpStatusCode.OK);

        var refreshJson = await refreshResponse.ReadJsonElementAsync();
        var data = refreshJson.GetProperty("data");
        data.GetProperty("accessToken").GetString().Should().NotBeNullOrEmpty();
        data.GetProperty("refreshToken").GetString().Should().NotBeNullOrEmpty();
    }
}
