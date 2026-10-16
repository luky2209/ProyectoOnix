using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Onyx.Api.DTOs.Admin;
using Onyx.Api.Services;
using Onyx.Domain.Enums;

namespace Onyx.Api.Controllers;

/// <summary>Gestion de pedidos. Administrador y Empleado pueden verlos y cambiar estados.</summary>
[ApiController]
[Route("api/admin/pedidos")]
[Authorize(Roles = "Administrador,Empleado")]
public class AdminPedidosController : AdminControllerBase
{
    private readonly IAdminPedidosService _pedidos;

    public AdminPedidosController(IAdminPedidosService pedidos, IAuditoriaService auditoria)
        : base(auditoria)
    {
        _pedidos = pedidos;
    }

    [HttpGet]
    [ProducesResponseType(typeof(IReadOnlyList<PedidoAdminDto>), StatusCodes.Status200OK)]
    public async Task<IActionResult> Listar([FromQuery] EstadoPedido? estado, CancellationToken ct)
    {
        return Ok(await _pedidos.ListarAsync(estado, ct));
    }

    [HttpGet("{id:guid}")]
    [ProducesResponseType(typeof(PedidoAdminDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Obtener(Guid id, CancellationToken ct)
    {
        var pedido = await _pedidos.ObtenerAsync(id, ct);
        return pedido is null ? NotFound() : Ok(pedido);
    }

    [HttpPatch("{id:guid}/estado")]
    [ProducesResponseType(typeof(PedidoAdminDto), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ValidationProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status409Conflict)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> CambiarEstado(Guid id, [FromBody] CambiarEstadoPedidoDto dto, CancellationToken ct)
    {
        if (id != dto.Id)
        {
            return BadRequest(new ProblemDetails { Title = "Id invalido", Detail = "El id de la ruta no coincide con el del cuerpo." });
        }

        var antes = await _pedidos.ObtenerAsync(id, ct);
        if (antes is null)
        {
            return NotFound();
        }

        var pedido = await _pedidos.CambiarEstadoAsync(id, dto.Estado, ct);
        await AuditarAsync("Pedido.CambiarEstado", "Pedido", id.ToString(), antes.Estado.ToString(), pedido.Estado.ToString(), ct);
        return Ok(pedido);
    }

    [HttpGet("contar-pendientes")]
    [ProducesResponseType(typeof(int), StatusCodes.Status200OK)]
    public async Task<IActionResult> ContarPendientes(CancellationToken ct)
    {
        var count = await _pedidos.ContarPendientesAsync(ct);
        return Ok(count);
    }
}
