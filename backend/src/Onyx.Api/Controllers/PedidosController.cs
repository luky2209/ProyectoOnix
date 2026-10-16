using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Onyx.Api.DTOs.Pedidos;
using Onyx.Api.Services;
using System.Security.Claims;

namespace Onyx.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class PedidosController : ControllerBase
{
    private readonly IPedidoService _pedidoService;

    public PedidosController(IPedidoService pedidoService)
    {
        _pedidoService = pedidoService;
    }

    private Guid ObtenerUsuarioId()
    {
        var id = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (Guid.TryParse(id, out var guid)) return guid;
        throw new UnauthorizedAccessException("Usuario no autenticado.");
    }

    private bool EsAdminOEmpleado()
    {
        var rol = User.FindFirst(ClaimTypes.Role)?.Value;
        return rol == "Administrador" || rol == "Empleado";
    }

    [HttpPost("calcular")]
    [AllowAnonymous]
    [EnableRateLimiting("Calculo")]
    [ProducesResponseType(typeof(ResumenPedidoDto), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ValidationProblemDetails), StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> Calcular([FromBody] CalcularPedidoRequest request, CancellationToken cancellationToken)
    {
        var resumen = await _pedidoService.CalcularAsync(request, cancellationToken);
        return Ok(resumen);
    }

    [HttpPost]
    [Authorize]
    [EnableRateLimiting("Pedidos")]
    [ProducesResponseType(typeof(PedidoResumenDto), StatusCodes.Status201Created)]
    [ProducesResponseType(typeof(ValidationProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status403Forbidden)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status409Conflict)]
    public async Task<IActionResult> Crear([FromBody] CrearPedidoRequest request, CancellationToken cancellationToken)
    {
        var pedido = await _pedidoService.CrearAsync(request, ObtenerUsuarioId(), cancellationToken);
        return CreatedAtAction(nameof(ObtenerPorId), new { id = pedido.Id }, pedido);
    }

    [HttpGet]
    [Authorize]
    [ProducesResponseType(typeof(IReadOnlyList<PedidoResumenDto>), StatusCodes.Status200OK)]
    public async Task<IActionResult> MisPedidos(CancellationToken cancellationToken)
    {
        var pedidos = await _pedidoService.ListarPorUsuarioAsync(ObtenerUsuarioId(), cancellationToken);
        return Ok(pedidos);
    }

    [HttpGet("{id:guid}")]
    [Authorize]
    [ProducesResponseType(typeof(PedidoDetalleDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status403Forbidden)]
    public async Task<IActionResult> ObtenerPorId(Guid id, CancellationToken cancellationToken)
    {
        var detalle = await _pedidoService.ObtenerPorIdAsync(id, ObtenerUsuarioId(), EsAdminOEmpleado(), cancellationToken);
        if (detalle == null) return NotFound();
        return Ok(detalle);
    }
}
