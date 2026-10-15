using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Onyx.Api.DTOs.Admin;
using Onyx.Api.Services;
using System.Text.Json;

namespace Onyx.Api.Controllers;

/// <summary>Administracion de productos, variantes, imagenes y descuentos.</summary>
[ApiController]
[Route("api/admin/productos")]
[Authorize(Roles = "Administrador")]
public class AdminProductosController : AdminControllerBase
{
    private readonly IAdminProductosService _productos;

    public AdminProductosController(IAdminProductosService productos, IAuditoriaService auditoria)
        : base(auditoria)
    {
        _productos = productos;
    }

    [HttpGet]
    [ProducesResponseType(typeof(IReadOnlyList<ProductoAdminDto>), StatusCodes.Status200OK)]
    public async Task<IActionResult> Listar(CancellationToken ct)
    {
        return Ok(await _productos.ListarAsync(ct));
    }

    [HttpGet("{id:guid}")]
    [ProducesResponseType(typeof(ProductoAdminDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Obtener(Guid id, CancellationToken ct)
    {
        var producto = await _productos.ObtenerAsync(id, ct);
        return producto is null ? NotFound() : Ok(producto);
    }

    [HttpPost]
    [ProducesResponseType(typeof(ProductoAdminDto), StatusCodes.Status201Created)]
    [ProducesResponseType(typeof(ValidationProblemDetails), StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> Crear([FromBody] CrearProductoDto dto, CancellationToken ct)
    {
        var producto = await _productos.CrearAsync(dto, ct);
        await AuditarAsync("Producto.Crear", "Producto", producto.Id.ToString(), null, JsonSerializer.Serialize(producto), ct);
        return CreatedAtAction(nameof(Obtener), new { id = producto.Id }, producto);
    }

    [HttpPut("{id:guid}")]
    [ProducesResponseType(typeof(ProductoAdminDto), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ValidationProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Actualizar(Guid id, [FromBody] ActualizarProductoDto dto, CancellationToken ct)
    {
        if (id != dto.Id)
        {
            return BadRequest(new ProblemDetails { Title = "Id invalido", Detail = "El id de la ruta no coincide con el del cuerpo." });
        }

        var antes = await _productos.ObtenerAsync(id, ct);
        if (antes is null)
        {
            return NotFound();
        }

        var producto = await _productos.ActualizarAsync(dto, ct);
        await AuditarAsync("Producto.Actualizar", "Producto", id.ToString(), JsonSerializer.Serialize(antes), JsonSerializer.Serialize(producto), ct);
        return Ok(producto);
    }

    [HttpDelete("{id:guid}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Eliminar(Guid id, CancellationToken ct)
    {
        var antes = await _productos.ObtenerAsync(id, ct);
        if (antes is null)
        {
            return NotFound();
        }

        await _productos.EliminarAsync(id, ct);
        await AuditarAsync("Producto.Eliminar", "Producto", id.ToString(), JsonSerializer.Serialize(antes), null, ct);
        return NoContent();
    }
}
