using Onyx.Domain.Common;

namespace Onyx.Domain.Entities;

/// <summary>
/// Registro de auditoria (bitacora). Guarda quien hizo que, cuando y desde donde.
/// Nunca se borra: es la prueba de los cambios sensibles del sistema.
/// </summary>
public class RegistroAuditoria : EntidadBase
{
    /// <summary>Usuario que realizo la accion (puede ser null si fue anonimo).</summary>
    public Guid? UsuarioId { get; set; }
    public string? UsuarioEmail { get; set; }

    /// <summary>Accion realizada (ej: Producto.Crear, Usuario.Login, Pedido.CambiarEstado).</summary>
    public string Accion { get; set; } = string.Empty;

    /// <summary>Entidad afectada (ej: Producto, Pedido).</summary>
    public string? Entidad { get; set; }
    public string? EntidadId { get; set; }

    public string? DatosAntes { get; set; }
    public string? DatosDespues { get; set; }

    public string? Ip { get; set; }
    public string? UserAgent { get; set; }

    public DateTime Fecha { get; set; } = DateTime.UtcNow;
}
