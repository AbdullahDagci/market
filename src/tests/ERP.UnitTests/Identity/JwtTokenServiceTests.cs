using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using ERP.Application.Features.Identity.Services;
using ERP.Domain.Identity;
using FluentAssertions;
using Microsoft.Extensions.Configuration;

namespace ERP.UnitTests.Identity;

public class JwtTokenServiceTests
{
    private readonly JwtTokenService _sut;
    private readonly IConfiguration _config;

    public JwtTokenServiceTests()
    {
        var inMemorySettings = new Dictionary<string, string?>
        {
            ["Jwt:Secret"] = "TestSecretKey_MustBeAtLeast32Characters_Long!",
            ["Jwt:Issuer"] = "TestIssuer",
            ["Jwt:Audience"] = "TestAudience",
            ["Jwt:ExpiresMinutes"] = "15"
        };
        _config = new ConfigurationBuilder()
            .AddInMemoryCollection(inMemorySettings)
            .Build();

        _sut = new JwtTokenService(_config);
    }

    [Fact]
    public void GenerateAccessToken_ContainsExpectedClaims()
    {
        var user = new User
        {
            Id = Guid.NewGuid(),
            Email = "test@example.com",
            FullName = "Test User"
        };
        var roles = new List<string> { "Admin", "Manager" };
        var permissions = new List<string> { "inventory.read", "sales.write" };

        var token = _sut.GenerateAccessToken(user, roles, permissions);

        token.Should().NotBeNullOrEmpty();

        var handler = new JwtSecurityTokenHandler();
        var jwt = handler.ReadJwtToken(token);

        jwt.Claims.Should().Contain(c => c.Type == ClaimTypes.NameIdentifier && c.Value == user.Id.ToString());
        jwt.Claims.Should().Contain(c => c.Type == ClaimTypes.Email && c.Value == "test@example.com");
        jwt.Claims.Should().Contain(c => c.Type == ClaimTypes.Name && c.Value == "Test User");
        jwt.Claims.Should().Contain(c => c.Type == ClaimTypes.Role && c.Value == "Admin");
        jwt.Claims.Should().Contain(c => c.Type == ClaimTypes.Role && c.Value == "Manager");
        jwt.Claims.Should().Contain(c => c.Type == "permission" && c.Value == "inventory.read");
        jwt.Claims.Should().Contain(c => c.Type == "permission" && c.Value == "sales.write");
        jwt.Issuer.Should().Be("TestIssuer");
        jwt.Audiences.Should().Contain("TestAudience");
    }

    [Fact]
    public void GenerateAccessToken_ExpiresIn15Minutes()
    {
        var user = new User
        {
            Id = Guid.NewGuid(),
            Email = "test@example.com",
            FullName = "Test User"
        };

        var token = _sut.GenerateAccessToken(user, [], []);

        var handler = new JwtSecurityTokenHandler();
        var jwt = handler.ReadJwtToken(token);

        var expectedExpiry = DateTime.UtcNow.AddMinutes(15);
        jwt.ValidTo.Should().BeCloseTo(expectedExpiry, TimeSpan.FromSeconds(30));
    }

    [Fact]
    public void GenerateRefreshToken_ReturnsBase64String()
    {
        var refreshToken = _sut.GenerateRefreshToken();

        refreshToken.Should().NotBeNullOrEmpty();

        // Should be valid base64
        var act = () => Convert.FromBase64String(refreshToken);
        act.Should().NotThrow();

        // 64 bytes → base64 → should be ~88 chars
        var bytes = Convert.FromBase64String(refreshToken);
        bytes.Should().HaveCount(64);
    }
}
