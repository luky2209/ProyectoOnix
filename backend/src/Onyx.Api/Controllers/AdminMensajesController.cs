using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Onyx.Api.DTOs.Admin;
using Onyx.Api.Services;

namespace Onyx.Api.Controllers;

/// <summary>Bandeja de mensajes de contacto (solo Administrador).</summary>
[ApiController]
[Route("api/admin/mensajes")]
[Authorize(Roles = "Administrador")]
public class AdminMensajesController : AdminControllerBase
{
    private readonly IAdminMensajesService _mensajes;

    public AdminMensajesController(IAdminMensajesService mensajes, IAuditoriaService auditoria)
        : base(auditoria)
    {
        _mensajes = mensajes;
    }

    [HttpGet]
    [ProducesResponseType(typeof(IReadOnlyList<MensajeContactoDto>), StatusCodes.Status200OK)]
    public async Task<IActionResult> Listar([FromQuery] bool? leido, CancellationToken ct)
    {
        return Ok(await _mensajes.ListarAsync(leido, ct));
    }

    [HttpPatch("{id:guid}")]
    [ProducesResponseType(typeof(MensajeContactoDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> MarcarLeido(Guid id, [FromBody] MarcarLeidoMensajeDto dto, CancellationToken ct)
    {
        if (id != dto.Id)
        {
            return BadRequest(new ProblemDetails { Title = "Id invalido", Detail = "El id de la ruta no coincide con el del cuerpo." });
        }

        var mensaje = await _mensajes.MarcarLeidoAsync(id, dto.Leido, ct);
        return Ok(mensaje);
    }

    [HttpDelete("{id:guid}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Eliminar(Guid id, CancellationToken ct)
    {
        await _mensajes.EliminarAsync(id, ct);
        return NoContent();
    }

    [HttpGet("contar-no-leidos")]
    [ProducesResponseType(typeof(int), StatusCodes.Status200OK)]
    public async Task<IActionResult> ContarNoLeidos(CancellationToken ct)
    {
        var count = await _mensajes.ContarNoLeidosAsync(ct);
        return Ok(count);
    }
}
