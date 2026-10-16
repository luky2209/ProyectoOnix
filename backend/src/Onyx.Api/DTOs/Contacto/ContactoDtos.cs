namespace Onyx.Api.DTOs.Contacto;

/// <summary>
/// Datos del formulario de contacto. El campo <c>SitioWeb</c> es un honeypot:
/// los humanos no lo ven ni lo completan; los bots automaticos si, y se descartan.
/// </summary>
public sealed record EnviarContactoRequest(
    string Nombre,
    string Email,
    string Asunto,
    string Mensaje,
    string? SitioWeb,
    // Token de Cloudflare Turnstile; obligatorio solo si el captcha esta activo.
    string? CaptchaToken = null);
