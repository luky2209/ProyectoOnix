using Microsoft.AspNetCore.Mvc;
using Onyx.Api.Services;
using System.Security.Claims;

namespace Onyx.Api.Controllers;

/// <summary>
/// Base para los controladores de administracion. Centraliza la lectura del usuario
/// autenticado y el registro de auditoria, para no repetir este codigo (y su IP)
/// en cada endpoint sensible.
/// </summary>
public abstract class AdminControllerBase : ControllerBase
{
    protected readonly IAuditoriaService Auditoria;

    protected AdminControllerBase(IAuditoriaService auditoria)
    {
        Auditoria = auditoria;
    }

    protected Guid UsuarioActualId => Guid.TryParse(
        User.FindFirst(ClaimTypes.NameIdentifier)?.Value, out var id) ? id : Guid.Empty;

    protected string? UsuarioActualEmail => User.FindFirst(ClaimTypes.Email)?.Value;

    protected string? IpActual => HttpContext.Connection.RemoteIpAddress?.ToString();

    protected string? UserAgentActual => Request.Headers.UserAgent.ToString();

    /// <summary>Registra una accion sensible en la bitacora de auditoria.</summary>
    protected Task AuditarAsync(
        string accion,
        string? entidad,
        string? entidadId,
        string? datosAntes,
        string? datosDespues,
        CancellationToken cancellationToken)
    {
        return Auditoria.RegistrarAsync(
            UsuarioActualId,
            UsuarioActualEmail,
            accion,
            entidad,
            entidadId,
            datosAntes,
            datosDespues,
            IpActual,
            UserAgentActual,
            cancellationToken);
    }
}
