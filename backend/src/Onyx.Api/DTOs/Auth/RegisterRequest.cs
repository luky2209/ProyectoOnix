namespace Onyx.Api.DTOs.Auth;

// CaptchaToken: token de Cloudflare Turnstile; obligatorio solo si el captcha esta activo.
public sealed record RegisterRequest(
    string Email,
    string Password,
    string Nombre,
    string Apellido,
    string? CaptchaToken = null
);