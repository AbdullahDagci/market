namespace ERP.Application.Features.Identity.DTOs;

public class RevokeTokenRequest
{
    public string RefreshToken { get; set; } = string.Empty;
}
