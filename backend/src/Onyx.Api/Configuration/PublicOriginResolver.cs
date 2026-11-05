namespace Onyx.Api.Configuration;

/// <summary>
/// Resuelve la URL publica del frontend. En Render la plataforma expone
/// RENDER_EXTERNAL_URL con el dominio real del servicio: usarla evita cargar la
/// URL a mano y que un dominio distinto rompa CORS y la cookie SameSite=Strict.
/// Un valor explicito distinto de localhost siempre tiene prioridad (por ejemplo,
/// un dominio propio).
/// </summary>
public static class PublicOriginResolver
{
    public static string Resolve(string? configurado, string? urlPlataforma)
    {
        var origenConfigurado = Normalizar(configurado, "Auth:FrontendOrigin");
        var origenPlataforma = Normalizar(urlPlataforma, "RENDER_EXTERNAL_URL");

        // appsettings trae localhost para desarrollo: en un hosting ese valor no
        // sirve, asi que se usa la URL que publica la plataforma.
        var elegido = origenConfigurado is null || EsLocal(origenConfigurado)
            ? origenPlataforma ?? origenConfigurado
            : origenConfigurado;

        if (elegido is null)
        {
            throw new InvalidOperationException(
                "Falta 'Auth:FrontendOrigin': configura la URL publica del frontend " +
                "(por ejemplo https://tu-servicio.onrender.com).");
        }

        return elegido;
    }

    private static string? Normalizar(string? valor, string clave)
    {
        if (string.IsNullOrWhiteSpace(valor))
        {
            return null;
        }

        var limpio = valor.Trim().TrimEnd('/');

        if (!Uri.TryCreate(limpio, UriKind.Absolute, out var uri)
            || (uri.Scheme != Uri.UriSchemeHttp && uri.Scheme != Uri.UriSchemeHttps))
        {
            throw new InvalidOperationException(
                $"'{clave}' debe ser una URL absoluta http o https (valor recibido: {valor}).");
        }

        return limpio;
    }

    private static bool EsLocal(string url) => new Uri(url).IsLoopback;
}
