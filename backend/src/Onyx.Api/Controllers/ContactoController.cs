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

    public ContactoController(IContactoService contacto)
    {
        _contacto = contacto;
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

        await _contacto.EnviarAsync(request, ct);
        return Accepted();
    }
}
