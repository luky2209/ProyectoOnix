namespace Onyx.Api.Middleware;

/// <summary>
/// Agrega las cabeceras de seguridad a todas las respuestas. La API usa una CSP
/// estricta (solo JSON e imagenes propias); cuando el mismo servicio entrega el
/// frontend compilado, las rutas HTML necesitan la CSP de la aplicacion React.
/// </summary>
public sealed class SecurityHeadersMiddleware
{
    private const string ApiCsp =
        "default-src 'none'; img-src 'self' data:; frame-ancestors 'none'; base-uri 'none'";

    // Debe coincidir con la meta CSP de frontend/index.html.
    private const string FrontendCsp =
        "default-src 'self'; script-src 'self' https://challenges.cloudflare.com; " +
        "style-src 'self' 'unsafe-inline'; img-src 'self' data: http://localhost:* https:; " +
        "font-src 'self' data:; connect-src 'self' http://localhost:* https:; " +
        "frame-src https://challenges.cloudflare.com; frame-ancestors 'none'; " +
        "base-uri 'self'; form-action 'self';";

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

        var esRutaApi = context.Request.Path.StartsWithSegments("/api")
            || context.Request.Path.StartsWithSegments("/health")
            || context.Request.Path.StartsWithSegments("/openapi");

        headers["Content-Security-Policy"] = esRutaApi ? ApiCsp : FrontendCsp;

        await _next(context);
    }
}
