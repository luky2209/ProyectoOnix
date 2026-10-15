using Onyx.Api.DTOs.Auth;

namespace Onyx.Api.Services;

public interface IAuthService
{
    Task<ResultadoAuth> RegisterAsync(RegisterRequest request, string? ipAddress, CancellationToken cancellationToken);
    Task<ResultadoAuth> LoginAsync(LoginRequest request, string? ipAddress, CancellationToken cancellationToken);
    Task<ResultadoAuth> RefreshTokenAsync(string refreshToken, string? ipAddress, CancellationToken cancellationToken);
    Task LogoutAsync(string refreshToken, string? ipAddress, CancellationToken cancellationToken);
    Task<bool> VerifyEmailAsync(string token, CancellationToken cancellationToken);
}
