using ERP.Domain.Identity;

namespace ERP.Application.Features.Identity.Interfaces;

public interface IJwtTokenService
{
    string GenerateAccessToken(User user, IList<string> roles, IList<string> permissions);
    string GenerateRefreshToken();
}
