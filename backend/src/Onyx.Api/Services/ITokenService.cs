namespace Onyx.Api.Services;

public interface ITokenService
{
    string GenerateAccessToken(Guid userId, string email, string rol, string nombreCompleto, bool emailVerificado);
    string GenerateRefreshToken();
    string HashToken(string token);
}
