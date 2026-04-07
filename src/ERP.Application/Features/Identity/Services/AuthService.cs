using ERP.Application.Features.Identity.DTOs;
using ERP.Application.Features.Identity.Interfaces;
using ERP.Domain.Identity;
using ERP.Persistence;
using ERP.Shared.Helpers;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;

namespace ERP.Application.Features.Identity.Services;

public class AuthService : IAuthService
{
    private readonly AppDbContext _db;
    private readonly IJwtTokenService _jwtTokenService;
    private readonly int _refreshTokenDays;

    public AuthService(AppDbContext db, IJwtTokenService jwtTokenService, IConfiguration configuration)
    {
        _db = db;
        _jwtTokenService = jwtTokenService;
        _refreshTokenDays = int.TryParse(configuration["Jwt:RefreshTokenDays"], out var d) ? d : 7;
    }

    public async Task<LoginResponse> LoginAsync(LoginRequest request, string? ipAddress)
    {
        var user = await _db.Set<User>()
            .Include(u => u.UserRoles).ThenInclude(ur => ur.Role).ThenInclude(r => r.RolePermissions).ThenInclude(rp => rp.Permission)
            .Include(u => u.UserStoreScopes)
            .Include(u => u.UserWarehouseScopes)
            .FirstOrDefaultAsync(u => u.Email == request.Email.ToLowerInvariant());

        if (user is null || !PasswordHasher.Verify(request.Password, user.PasswordHash))
            throw new UnauthorizedAccessException("Invalid email or password.");

        if (!user.IsActive)
            throw new UnauthorizedAccessException("Account is deactivated.");

        var roles = user.UserRoles.Select(ur => ur.Role.Name).ToList();
        var permissions = user.UserRoles
            .SelectMany(ur => ur.Role.RolePermissions)
            .Select(rp => rp.Permission.Code)
            .Distinct()
            .ToList();

        var accessToken = _jwtTokenService.GenerateAccessToken(user, roles, permissions);
        var refreshToken = CreateRefreshToken(user.Id, ipAddress);

        _db.Set<RefreshToken>().Add(refreshToken);
        user.LastLoginAt = DateTime.UtcNow;
        await _db.SaveChangesAsync();

        return new LoginResponse
        {
            AccessToken = accessToken,
            RefreshToken = refreshToken.Token,
            User = MapToUserDto(user)
        };
    }

    public async Task<TokenResponse> RefreshTokenAsync(string token, string? ipAddress)
    {
        var refreshToken = await _db.Set<RefreshToken>()
            .Include(rt => rt.User)
                .ThenInclude(u => u.UserRoles).ThenInclude(ur => ur.Role).ThenInclude(r => r.RolePermissions).ThenInclude(rp => rp.Permission)
            .FirstOrDefaultAsync(rt => rt.Token == token);

        if (refreshToken is null)
            throw new UnauthorizedAccessException("Invalid refresh token.");

        // Stolen token detection: if token is revoked, revoke entire family
        if (refreshToken.IsRevoked)
        {
            await RevokeTokenFamilyAsync(refreshToken.Family!);
            throw new UnauthorizedAccessException("Token reuse detected. All tokens revoked.");
        }

        if (refreshToken.IsExpired)
            throw new UnauthorizedAccessException("Refresh token has expired.");

        if (!refreshToken.User.IsActive)
            throw new UnauthorizedAccessException("Account is deactivated.");

        var user = refreshToken.User;
        var roles = user.UserRoles.Select(ur => ur.Role.Name).ToList();
        var permissions = user.UserRoles
            .SelectMany(ur => ur.Role.RolePermissions)
            .Select(rp => rp.Permission.Code)
            .Distinct()
            .ToList();

        // Rotate: revoke old, create new
        var newRefreshToken = CreateRefreshToken(user.Id, ipAddress, refreshToken.Family);
        refreshToken.RevokedAt = DateTime.UtcNow;
        refreshToken.RevokedByIp = ipAddress;
        refreshToken.ReplacedByToken = newRefreshToken.Token;

        _db.Set<RefreshToken>().Add(newRefreshToken);
        await _db.SaveChangesAsync();

        var accessToken = _jwtTokenService.GenerateAccessToken(user, roles, permissions);

        return new TokenResponse
        {
            AccessToken = accessToken,
            RefreshToken = newRefreshToken.Token
        };
    }

    public async Task RevokeTokenAsync(string token, string? ipAddress)
    {
        var refreshToken = await _db.Set<RefreshToken>()
            .FirstOrDefaultAsync(rt => rt.Token == token);

        if (refreshToken is null || !refreshToken.IsActive)
            return;

        refreshToken.RevokedAt = DateTime.UtcNow;
        refreshToken.RevokedByIp = ipAddress;
        await _db.SaveChangesAsync();
    }

    public async Task ChangePasswordAsync(Guid userId, ChangePasswordRequest request)
    {
        var user = await _db.Set<User>().FindAsync(userId)
            ?? throw new KeyNotFoundException("User not found.");

        if (!PasswordHasher.Verify(request.CurrentPassword, user.PasswordHash))
            throw new UnauthorizedAccessException("Current password is incorrect.");

        user.PasswordHash = PasswordHasher.Hash(request.NewPassword);

        // Revoke all refresh tokens on password change
        var tokens = await _db.Set<RefreshToken>()
            .Where(rt => rt.UserId == userId && rt.RevokedAt == null)
            .ToListAsync();

        foreach (var t in tokens)
            t.RevokedAt = DateTime.UtcNow;

        await _db.SaveChangesAsync();
    }

    private RefreshToken CreateRefreshToken(Guid userId, string? ipAddress, string? family = null)
    {
        return new RefreshToken
        {
            UserId = userId,
            Token = _jwtTokenService.GenerateRefreshToken(),
            ExpiresAt = DateTime.UtcNow.AddDays(_refreshTokenDays),
            CreatedByIp = ipAddress,
            Family = family ?? Guid.NewGuid().ToString()
        };
    }

    private async Task RevokeTokenFamilyAsync(string family)
    {
        var tokens = await _db.Set<RefreshToken>()
            .Where(rt => rt.Family == family && rt.RevokedAt == null)
            .ToListAsync();

        foreach (var t in tokens)
            t.RevokedAt = DateTime.UtcNow;

        await _db.SaveChangesAsync();
    }

    private static UserDto MapToUserDto(User user) => new()
    {
        Id = user.Id,
        Email = user.Email,
        FullName = user.FullName,
        Phone = user.Phone,
        IsActive = user.IsActive,
        LastLoginAt = user.LastLoginAt,
        CreatedAt = user.CreatedAt,
        Roles = user.UserRoles.Select(ur => ur.Role.Name).ToList(),
        StoreScopes = user.UserStoreScopes.Select(s => s.StoreId).ToList(),
        WarehouseScopes = user.UserWarehouseScopes.Select(s => s.WarehouseId).ToList()
    };
}
