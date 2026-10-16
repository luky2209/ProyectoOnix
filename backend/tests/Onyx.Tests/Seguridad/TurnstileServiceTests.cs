using System.Net;
using System.Text;
using Microsoft.Extensions.Logging.Abstractions;
using Microsoft.Extensions.Options;
using Onyx.Api.Options;
using Onyx.Api.Services;

namespace Onyx.Tests.Seguridad;

/// <summary>
/// El captcha es una defensa de seguridad: estos tests fijan el contrato del
/// servicio (modo offline, token vacio y fallo de red = rechazo) sin depender
/// de internet, usando un handler HTTP falso.
/// </summary>
public class TurnstileServiceTests
{
    private sealed class HandlerFalso : HttpMessageHandler
    {
        private readonly Func<HttpRequestMessage, Task<HttpResponseMessage>> _responder;

        public int Llamadas { get; private set; }

        public HandlerFalso(Func<HttpRequestMessage, Task<HttpResponseMessage>> responder)
        {
            _responder = responder;
        }

        protected override Task<HttpResponseMessage> SendAsync(HttpRequestMessage request, CancellationToken cancellationToken)
        {
            Llamadas++;
            return _responder(request);
        }
    }

    private static HttpResponseMessage Respuesta(string json, HttpStatusCode codigo = HttpStatusCode.OK)
        => new(codigo) { Content = new StringContent(json, Encoding.UTF8, "application/json") };

    private static TurnstileService Crear(HandlerFalso handler, string secretKey)
        => new(
            new HttpClient(handler),
            Options.Create(new TurnstileOptions { SecretKey = secretKey }),
            NullLogger<TurnstileService>.Instance);

    [Fact]
    public async Task SinClaveSecreta_AceptaSinLlamarACloudflare()
    {
        var handler = new HandlerFalso(_ => throw new InvalidOperationException("No deberia llamar a Cloudflare."));
        var servicio = Crear(handler, secretKey: string.Empty);

        var resultado = await servicio.VerificarAsync(token: null, ip: "127.0.0.1", CancellationToken.None);

        Assert.True(resultado);
        Assert.Equal(0, handler.Llamadas);
    }

    [Fact]
    public async Task ConClaveSecreta_TokenVacio_Rechaza()
    {
        var handler = new HandlerFalso(_ => throw new InvalidOperationException("No deberia llamar a Cloudflare."));
        var servicio = Crear(handler, "clave-de-prueba");

        Assert.False(await servicio.VerificarAsync(null, "127.0.0.1", CancellationToken.None));
        Assert.False(await servicio.VerificarAsync("   ", "127.0.0.1", CancellationToken.None));
        Assert.Equal(0, handler.Llamadas);
    }

    [Fact]
    public async Task ConClaveSecreta_TokenValido_Acepta()
    {
        var handler = new HandlerFalso(_ => Task.FromResult(Respuesta("{\"success\":true}")));
        var servicio = Crear(handler, "clave-de-prueba");

        Assert.True(await servicio.VerificarAsync("token-valido", "127.0.0.1", CancellationToken.None));
        Assert.Equal(1, handler.Llamadas);
    }

    [Fact]
    public async Task ConClaveSecreta_CuandoCloudflareRechaza_Rechaza()
    {
        var handler = new HandlerFalso(_ =>
            Task.FromResult(Respuesta("{\"success\":false,\"error-codes\":[\"invalid-input-response\"]}")));
        var servicio = Crear(handler, "clave-de-prueba");

        Assert.False(await servicio.VerificarAsync("token-invalido", "127.0.0.1", CancellationToken.None));
    }

    [Fact]
    public async Task ConClaveSecreta_SinConexion_Rechaza()
    {
        // Fail closed: si no se puede verificar, no se deja pasar.
        var handler = new HandlerFalso(_ => throw new HttpRequestException("sin red"));
        var servicio = Crear(handler, "clave-de-prueba");

        Assert.False(await servicio.VerificarAsync("token-valido", "127.0.0.1", CancellationToken.None));
    }

    [Fact]
    public async Task ConClaveSecreta_ErrorDeServidor_Rechaza()
    {
        var handler = new HandlerFalso(_ =>
            Task.FromResult(Respuesta("", HttpStatusCode.InternalServerError)));
        var servicio = Crear(handler, "clave-de-prueba");

        Assert.False(await servicio.VerificarAsync("token-valido", "127.0.0.1", CancellationToken.None));
    }
}
