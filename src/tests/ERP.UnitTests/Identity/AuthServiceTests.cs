using ERP.Application.Features.Identity.DTOs;
using ERP.Application.Features.Identity.Interfaces;
using ERP.Application.Features.Identity.Services;
using ERP.Domain.Identity;
using ERP.Persistence;
using ERP.Shared.Helpers;
using FluentAssertions;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Moq;

namespace ERP.UnitTests.Identity;

public class AuthServiceTests : IDisposable
{
    private readonly AppDbContext _db;
    private readonly Mock<IJwtTokenService> _jwtTokenService;
    private readonly AuthService _sut;

    public AuthServiceTests()
    {
        var options = new DbContextOptionsBuilder<AppDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;
        _db = new AppDbContext(options);

        _jwtTokenService = new Mock<IJwtTokenService>();
        _jwtTokenService.Setup(x => x.GenerateAccessToken(It.IsAny<User>(), It.IsAny<IList<string>>(), It.IsAny<IList<string>>()))
            .Returns("test-access-token");
        _jwtTokenService.Setup(x => x.GenerateRefreshToken())
            .Returns("test-refresh-token");

        var config = new ConfigurationBuilder()
            .AddInMemoryCollection(new Dictionary<string, string?>
            {
                ["Jwt:RefreshTokenDays"] = "7"
            })
            .Build();

        _sut = new AuthService(_db, _jwtTokenService.Object, config);
    }

    [Fact]
    public async Task Login_InvalidPassword_ThrowsUnauthorized()
    {
        var user = new User
        {
            Email = "admin@test.com",
            PasswordHash = PasswordHasher.Hash("correctpassword"),
            FullName = "Admin User",
            IsActive = true
        };
        _db.Set<User>().Add(user);
        await _db.SaveChangesAsync();

        var request = new LoginRequest { Email = "admin@test.com", Password = "wrongpassword" };

        var act = () => _sut.LoginAsync(request, "127.0.0.1");

        await act.Should().ThrowAsync<UnauthorizedAccessException>()
            .WithMessage("*Invalid email or password*");
    }

    [Fact]
    public async Task Login_ValidCredentials_ReturnsTokens()
    {
        var user = new User
        {
            Email = "admin@test.com",
            PasswordHash = PasswordHasher.Hash("correctpassword"),
            FullName = "Admin User",
            IsActive = true
        };
        _db.Set<User>().Add(user);
        await _db.SaveChangesAsync();

        var request = new LoginRequest { Email = "admin@test.com", Password = "correctpassword" };

        var result = await _sut.LoginAsync(request, "127.0.0.1");

        result.AccessToken.Should().Be("test-access-token");
        result.RefreshToken.Should().Be("test-refresh-token");
        result.User.Email.Should().Be("admin@test.com");
    }

    [Fact]
    public async Task RefreshToken_Rotation_InvalidatesOldToken()
    {
        var user = new User
        {
            Email = "admin@test.com",
            PasswordHash = PasswordHasher.Hash("password"),
            FullName = "Admin User",
            IsActive = true
        };
        _db.Set<User>().Add(user);

        var oldToken = new RefreshToken
        {
            UserId = user.Id,
            Token = "old-refresh-token",
            ExpiresAt = DateTime.UtcNow.AddDays(7),
            Family = Guid.NewGuid().ToString(),
            User = user
        };
        _db.Set<RefreshToken>().Add(oldToken);
        await _db.SaveChangesAsync();

        var result = await _sut.RefreshTokenAsync("old-refresh-token", "127.0.0.1");

        result.AccessToken.Should().Be("test-access-token");
        result.RefreshToken.Should().Be("test-refresh-token");

        // Old token should be revoked
        var revokedToken = await _db.Set<RefreshToken>()
            .FirstAsync(rt => rt.Token == "old-refresh-token");
        revokedToken.RevokedAt.Should().NotBeNull();
        revokedToken.ReplacedByToken.Should().Be("test-refresh-token");
    }

    [Fact]
    public async Task RefreshToken_RevokedToken_ThrowsAndRevokesFamily()
    {
        var user = new User
        {
            Email = "admin@test.com",
            PasswordHash = PasswordHasher.Hash("password"),
            FullName = "Admin User",
            IsActive = true
        };
        _db.Set<User>().Add(user);

        var family = Guid.NewGuid().ToString();
        var revokedToken = new RefreshToken
        {
            UserId = user.Id,
            Token = "stolen-token",
            ExpiresAt = DateTime.UtcNow.AddDays(7),
            Family = family,
            RevokedAt = DateTime.UtcNow.AddMinutes(-5),
            User = user
        };
        var activeToken = new RefreshToken
        {
            UserId = user.Id,
            Token = "active-sibling",
            ExpiresAt = DateTime.UtcNow.AddDays(7),
            Family = family,
            User = user
        };
        _db.Set<RefreshToken>().AddRange(revokedToken, activeToken);
        await _db.SaveChangesAsync();

        var act = () => _sut.RefreshTokenAsync("stolen-token", "127.0.0.1");

        await act.Should().ThrowAsync<UnauthorizedAccessException>()
            .WithMessage("*Token reuse detected*");

        // Entire family should be revoked
        var siblingToken = await _db.Set<RefreshToken>()
            .FirstAsync(rt => rt.Token == "active-sibling");
        siblingToken.RevokedAt.Should().NotBeNull();
    }

    public void Dispose() => _db.Dispose();
}
