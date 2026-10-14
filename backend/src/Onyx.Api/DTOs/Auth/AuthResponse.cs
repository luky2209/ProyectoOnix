namespace Onyx.Api.DTOs.Auth;

public sealed record AuthResponse(
    string AccessToken,
    string RefreshToken,
    string UserId,
    string Email,
    string NombreCompleto,
    string Rol
);