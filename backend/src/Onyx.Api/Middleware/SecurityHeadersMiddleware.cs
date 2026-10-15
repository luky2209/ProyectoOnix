namespace Onyx.Api.Middleware;

/// <summary>
/// Agrega las cabeceras de seguridad a todas las respuestas de la API.
/// Son defensas de navegador (clickjacking, sniffing de tipos, fugas de referer)
/// y complementan a HSTS, que se activa solo en produccion.
/// </summary>
public sealed class SecurityHeadersMiddleware
{
    private readonly RequestDelegate _next;

    public SecurityHeadersMiddleware(RequestDelegate next)
    {
        _next = next;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        var headers = context.Response.Headers;

        headers["X-Content-Type-Options"] = "nosniff";
        headers["X-Frame-Options"] = "DENY";
        headers["Referrer-Policy"] = "strict-origin-when-cross-origin";
        headers["Permissions-Policy"] = "geolocation=(), microphone=(), camera=()";

        // La API solo devuelve JSON e imagenes propias. El frontend se sirve aparte
        // y define su propia CSP; esta es la red de seguridad del backend.
        headers["Content-Security-Policy"] =
            "default-src 'none'; img-src 'self' data:; frame-ancestors 'none'; base-uri 'none'";

        await _next(context);
    }
}
