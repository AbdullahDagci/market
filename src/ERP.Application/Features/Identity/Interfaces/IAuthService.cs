using ERP.Application.Features.Identity.DTOs;

namespace ERP.Application.Features.Identity.Interfaces;

public interface IAuthService
{
    Task<LoginResponse> LoginAsync(LoginRequest request, string? ipAddress);
    Task<TokenResponse> RefreshTokenAsync(string refreshToken, string? ipAddress);
    Task RevokeTokenAsync(string refreshToken, string? ipAddress);
    Task ChangePasswordAsync(Guid userId, ChangePasswordRequest request);
}
