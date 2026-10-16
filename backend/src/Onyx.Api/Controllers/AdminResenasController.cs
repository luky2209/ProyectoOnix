using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Onyx.Api.DTOs.Admin;
using Onyx.Api.Services;
using Onyx.Domain.Enums;

namespace Onyx.Api.Controllers;

/// <summary>Moderacion de resenas (solo Administrador).</summary>
[ApiController]
[Route("api/admin/resenas")]
[Authorize(Roles = "Administrador")]
public class AdminResenasController : AdminControllerBase
{
    private readonly IAdminResenasService _resenas;

    public AdminResenasController(IAdminResenasService resenas, IAuditoriaService auditoria)
        : base(auditoria)
    {
        _resenas = resenas;
    }

    [HttpGet]
    [ProducesResponseType(typeof(IReadOnlyList<ResenaAdminDto>), StatusCodes.Status200OK)]
    public async Task<IActionResult> Listar([FromQuery] EstadoResena? estado, CancellationToken ct)
    {
        return Ok(await _resenas.ListarAsync(estado, ct));
    }

    [HttpPatch("{id:guid}")]
    [ProducesResponseType(typeof(ResenaAdminDto), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ValidationProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Moderar(Guid id, [FromBody] ModerarResenaDto dto, CancellationToken ct)
    {
        if (id != dto.Id)
        {
            return BadRequest(new ProblemDetails { Title = "Id invalido", Detail = "El id de la ruta no coincide con el del cuerpo." });
        }

        var resena = await _resenas.ModerarAsync(id, dto.Estado, ct);
        await AuditarAsync("Resena.Moderar", "Resena", id.ToString(), null, resena.Estado.ToString(), ct);
        return Ok(resena);
    }

    [HttpDelete("{id:guid}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Eliminar(Guid id, CancellationToken ct)
    {
        await _resenas.EliminarAsync(id, ct);
        await AuditarAsync("Resena.Eliminar", "Resena", id.ToString(), null, null, ct);
        return NoContent();
    }

    [HttpGet("contar-pendientes")]
    [ProducesResponseType(typeof(int), StatusCodes.Status200OK)]
    public async Task<IActionResult> ContarPendientes(CancellationToken ct)
    {
        var count = await _resenas.ContarPendientesAsync(ct);
        return Ok(count);
    }
}
