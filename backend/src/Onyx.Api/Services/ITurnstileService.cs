namespace Onyx.Api.Services;

/// <summary>Verificacion server-side de los tokens de Cloudflare Turnstile.</summary>
public interface ITurnstileService
{
    /// <summary>
    /// Devuelve true si el token es valido. Sin SecretKey configurada (modo offline)
    /// siempre devuelve true y la defensa queda en el honeypot del formulario.
    /// </summary>
    Task<bool> VerificarAsync(string? token, string? ip, CancellationToken cancellationToken);
}
