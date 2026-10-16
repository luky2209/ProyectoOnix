using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Onyx.Api.DTOs.Admin;
using Onyx.Api.Services;

namespace Onyx.Api.Controllers;

/// <summary>Conteo de notificaciones para el panel de admin (badge en pestañas).</summary>
[ApiController]
[Route("api/admin/notificaciones")]
[Authorize(Roles = "Administrador")]
public class AdminNotificacionesController : ControllerBase
{
    private readonly IAdminPedidosService _pedidos;
    private readonly IAdminMensajesService _mensajes;
    private readonly IAdminResenasService _resenas;

    public AdminNotificacionesController(
        IAdminPedidosService pedidos,
        IAdminMensajesService mensajes,
        IAdminResenasService resenas)
    {
        _pedidos = pedidos;
        _mensajes = mensajes;
        _resenas = resenas;
    }

    [HttpGet]
    [ProducesResponseType(typeof(NotificacionesAdminDto), StatusCodes.Status200OK)]
    public async Task<IActionResult> Obtener(CancellationToken ct)
    {
        var pedidosPendientes = await _pedidos.ContarPendientesAsync(ct);
        var mensajesNoLeidos = await _mensajes.ContarNoLeidosAsync(ct);
        var resenasPendientes = await _resenas.ContarPendientesAsync(ct);
        var dto = new NotificacionesAdminDto(pedidosPendientes, mensajesNoLeidos, resenasPendientes);
        return Ok(dto);
    }
}