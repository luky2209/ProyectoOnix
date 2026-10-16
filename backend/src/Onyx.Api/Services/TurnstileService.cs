using Microsoft.Extensions.Options;
using Onyx.Api.Options;
using System.Net.Http.Json;
using System.Text.Json.Serialization;

namespace Onyx.Api.Services;

/// <summary>
/// Verifica los tokens de Turnstile contra la API de Cloudflare. La validacion
/// ocurre SIEMPRE en el servidor: el token que manda el front es un dato mas que
/// hay que comprobar, nunca una prueba de que el usuario sea humano.
/// </summary>
public sealed class TurnstileService : ITurnstileService
{
    private const string UrlSiteVerify = "https://challenges.cloudflare.com/turnstile/v0/siteverify";

    private readonly HttpClient _http;
    private readonly TurnstileOptions _opciones;
    private readonly ILogger<TurnstileService> _logger;

    public TurnstileService(HttpClient http, IOptions<TurnstileOptions> opciones, ILogger<TurnstileService> logger)
    {
        _http = http;
        _opciones = opciones.Value;
        _logger = logger;
    }

    public async Task<bool> VerificarAsync(string? token, string? ip, CancellationToken cancellationToken)
    {
        // Modo offline (sin claves): no hay nada que verificar; el honeypot del
        // controlador sigue siendo la defensa.
        if (!_opciones.Habilitado)
        {
            return true;
        }

        if (string.IsNullOrWhiteSpace(token))
        {
            return false;
        }

        var formulario = new Dictionary<string, string>
        {
            ["secret"] = _opciones.SecretKey,
            ["response"] = token
        };

        if (!string.IsNullOrWhiteSpace(ip))
        {
            formulario["remoteip"] = ip;
        }

        try
        {
            using var respuesta = await _http.PostAsync(
                UrlSiteVerify,
                new FormUrlEncodedContent(formulario),
                cancellationToken);

            if (!respuesta.IsSuccessStatusCode)
            {
                _logger.LogWarning("Turnstile respondio {Codigo} al verificar un token.", (int)respuesta.StatusCode);
                return false;
            }

            var resultado = await respuesta.Content.ReadFromJsonAsync<RespuestaSiteVerify>(cancellationToken);
            return resultado?.Success ?? false;
        }
        catch (OperationCanceledException) when (cancellationToken.IsCancellationRequested)
        {
            // El cliente cancelo la peticion: se propaga, no es un fallo del captcha.
            throw;
        }
        catch (Exception ex)
        {
            // Sin conexion con Cloudflare no se puede verificar: se rechaza (fail closed).
            _logger.LogWarning(ex, "No se pudo verificar el captcha contra Cloudflare. Se rechaza la solicitud.");
            return false;
        }
    }

    /// <summary>Respuesta de siteverify: solo interesa el resultado.</summary>
    private sealed class RespuestaSiteVerify
    {
        [JsonPropertyName("success")]
        public bool Success { get; set; }
    }
}
