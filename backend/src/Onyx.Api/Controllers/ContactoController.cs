using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Onyx.Api.DTOs.Contacto;
using Onyx.Api.Services;

namespace Onyx.Api.Controllers;

/// <summary>Formulario publico de contacto.</summary>
[ApiController]
[Route("api/[controller]")]
public class ContactoController : ControllerBase
{
    private readonly IContactoService _contacto;
    private readonly ITurnstileService _turnstile;

    public ContactoController(IContactoService contacto, ITurnstileService turnstile)
    {
        _contacto = contacto;
        _turnstile = turnstile;
    }

    [HttpPost]
    [EnableRateLimiting("Auth")]
    [ProducesResponseType(StatusCodes.Status202Accepted)]
    [ProducesResponseType(typeof(ValidationProblemDetails), StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> Enviar([FromBody] EnviarContactoRequest request, CancellationToken ct)
    {
        // Honeypot: un humano nunca completa este campo oculto. Si viene con datos,
        // es un bot: se responde exito "falso" para no darle senales, y se descarta.
        if (!string.IsNullOrWhiteSpace(request.SitioWeb))
        {
            return Accepted();
        }

        // Captcha: se verifica en el servidor. Si el captcha esta desactivado
        // (sin claves configuradas) el servicio devuelve true y queda el honeypot.
        var ip = HttpContext.Connection.RemoteIpAddress?.ToString();
        if (!await _turnstile.VerificarAsync(request.CaptchaToken, ip, ct))
        {
            return Problem(
                statusCode: StatusCodes.Status400BadRequest,
                title: "Captcha invalido",
                detail: "No se pudo verificar el captcha. Recarga la pagina e intenta de nuevo.");
        }

        await _contacto.EnviarAsync(request, ct);
        return Accepted();
    }
}
