namespace Onyx.Api.DTOs.Auth;

public sealed record RegisterRequest(
    string Email,
    string Password,
    string Nombre,
    string Apellido
);