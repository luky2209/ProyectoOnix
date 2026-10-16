namespace Onyx.Api.Options;

/// <summary>
/// Claves de Cloudflare Turnstile. La SiteKey es publica (va en el front); la
/// SecretKey es un secreto y solo vive en user-secrets (dev) o variables de
/// entorno (produccion). Sin SecretKey el captcha queda desactivado.
/// </summary>
public class TurnstileOptions
{
    public const string SectionName = "Turnstile";

    public string SiteKey { get; set; } = string.Empty;

    public string SecretKey { get; set; } = string.Empty;

    /// <summary>
    /// Con SecretKey configurada el captcha se exige; sin ella el sistema queda en
    /// modo offline (solo honeypot), para que el entorno local y los tests no
    /// dependan de internet ni de las claves.
    /// </summary>
    public bool Habilitado => !string.IsNullOrWhiteSpace(SecretKey);
}
