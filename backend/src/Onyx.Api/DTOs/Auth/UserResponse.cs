namespace Onyx.Api.DTOs.Auth;

public sealed record UserResponse(
    string Id,
    string Email,
    string NombreCompleto,
    string Rol,
    bool EmailVerificado
);