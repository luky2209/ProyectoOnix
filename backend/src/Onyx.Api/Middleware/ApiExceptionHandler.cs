using Microsoft.AspNetCore.Diagnostics;
using Microsoft.AspNetCore.Mvc;
using Onyx.Domain.Common;

namespace Onyx.Api.Middleware;

public class ApiExceptionHandler : IExceptionHandler
{
    private readonly ILogger<ApiExceptionHandler> _logger;

    public ApiExceptionHandler(ILogger<ApiExceptionHandler> logger)
    {
        _logger = logger;
    }

    public async ValueTask<bool> TryHandleAsync(
        HttpContext httpContext,
        Exception exception,
        CancellationToken cancellationToken)
    {
        var (statusCode, title, detail) = GetMapping(exception);

        if (exception is ExcepcionDominio)
        {
            // Regla de negocio esperada: no es un bug. Log conciso, sin stack trace.
            _logger.LogWarning(
                "Regla de negocio ({TraceId}): {Message}",
                httpContext.TraceIdentifier,
                exception.Message);
        }
        else
        {
            _logger.LogError(exception, "Unhandled exception occurred while processing request {TraceId}",
                httpContext.TraceIdentifier);
        }

        var problem = new ProblemDetails
        {
            Status = statusCode,
            Title = title,
            Detail = detail,
            Instance = httpContext.Request.Path,
            Type = GetTypeUrl(statusCode)
        };

        httpContext.Response.StatusCode = statusCode;
        httpContext.Response.ContentType = "application/problem+json";

        await httpContext.Response.WriteAsJsonAsync(problem, cancellationToken);

        return true;
    }

    // Solo se traducen las excepciones de dominio conocidas. Cualquier otra cosa
    // es un error inesperado (500): no se "adivina" el status de excepciones
    // genericas de .NET.
    private static (int statusCode, string title, string detail) GetMapping(Exception exception)
    {
        return exception switch
        {
            SolicitudInvalidaException => (StatusCodes.Status400BadRequest, "Bad Request", exception.Message),
            AccesoDenegadoException => (StatusCodes.Status403Forbidden, "Forbidden", exception.Message),
            NoEncontradoException => (StatusCodes.Status404NotFound, "Not Found", exception.Message),
            ConflictoException => (StatusCodes.Status409Conflict, "Conflict", exception.Message),
            _ => (StatusCodes.Status500InternalServerError, "Internal Server Error",
                "Ocurrio un error inesperado al procesar la solicitud.")
        };
    }

    private static string GetTypeUrl(int statusCode)
    {
        return statusCode switch
        {
            400 => "https://tools.ietf.org/html/rfc7231#section-6.5.1",
            401 => "https://tools.ietf.org/html/rfc7235#section-3.1",
            403 => "https://tools.ietf.org/html/rfc7231#section-6.5.3",
            404 => "https://tools.ietf.org/html/rfc7231#section-6.5.4",
            409 => "https://tools.ietf.org/html/rfc7231#section-6.5.8",
            423 => "https://tools.ietf.org/html/rfc4918#section-11.3",
            500 => "https://tools.ietf.org/html/rfc7231#section-6.6.1",
            _ => "https://tools.ietf.org/html/rfc7231#section-6.6.1"
        };
    }
}
