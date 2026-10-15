using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Onyx.Api.DTOs.Admin;
using Onyx.Api.Services;
using System.Text.Json;

namespace Onyx.Api.Controllers;

/// <summary>Administracion de cupones de descuento.</summary>
[ApiController]
[Route("api/admin/cupones")]
[Authorize(Roles = "Administrador")]
public class AdminCuponesController : AdminControllerBase
{
    private readonly IAdminCuponesService _cupones;

    public AdminCuponesController(IAdminCuponesService cupones, IAuditoriaService auditoria)
        : base(auditoria)
    {
        _cupones = cupones;
    }

    [HttpGet]
    [ProducesResponseType(typeof(IReadOnlyList<CuponAdminDto>), StatusCodes.Status200OK)]
    public async Task<IActionResult> Listar(CancellationToken ct)
    {
        return Ok(await _cupones.ListarAsync(ct));
    }

    [HttpPost]
    [ProducesResponseType(typeof(CuponAdminDto), StatusCodes.Status201Created)]
    [ProducesResponseType(typeof(ValidationProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status409Conflict)]
    public async Task<IActionResult> Crear([FromBody] CrearCuponDto dto, CancellationToken ct)
    {
        var cupon = await _cupones.CrearAsync(dto, ct);
        await AuditarAsync("Cupon.Crear", "Cupon", cupon.Id.ToString(), null, JsonSerializer.Serialize(cupon), ct);
        return CreatedAtAction(nameof(Listar), new { }, cupon);
    }

    [HttpPut("{id:guid}")]
    [ProducesResponseType(typeof(CuponAdminDto), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ValidationProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Actualizar(Guid id, [FromBody] ActualizarCuponDto dto, CancellationToken ct)
    {
        if (id != dto.Id)
        {
            return BadRequest(new ProblemDetails { Title = "Id invalido", Detail = "El id de la ruta no coincide con el del cuerpo." });
        }

        var antes = await _cupones.ObtenerAsync(id, ct);
        if (antes is null)
        {
            return NotFound();
        }

        var cupon = await _cupones.ActualizarAsync(dto, ct);
        await AuditarAsync("Cupon.Actualizar", "Cupon", id.ToString(), JsonSerializer.Serialize(antes), JsonSerializer.Serialize(cupon), ct);
        return Ok(cupon);
    }

    [HttpDelete("{id:guid}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Eliminar(Guid id, CancellationToken ct)
    {
        var antes = await _cupones.ObtenerAsync(id, ct);
        if (antes is null)
        {
            return NotFound();
        }

        await _cupones.EliminarAsync(id, ct);
        await AuditarAsync("Cupon.Eliminar", "Cupon", id.ToString(), JsonSerializer.Serialize(antes), null, ct);
        return NoContent();
    }
}
