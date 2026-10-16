namespace Onyx.Api.DTOs.Auth;

// CaptchaToken: token de Cloudflare Turnstile; obligatorio solo si el captcha esta activo.
public sealed record LoginRequest(
    string Email,
    string Password,
    string? CaptchaToken = null
);