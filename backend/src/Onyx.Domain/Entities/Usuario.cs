using Onyx.Domain.Common;
using Onyx.Domain.Enums;

namespace Onyx.Domain.Entities;

/// <summary>Usuario del sistema (cliente, empleado o administrador).</summary>
public class Usuario : EntidadBase
{
    public string Email { get; set; } = string.Empty;
    public string PasswordHash { get; set; } = string.Empty;
    public string Nombre { get; set; } = string.Empty;
    public string Apellido { get; set; } = string.Empty;
    public RolUsuario Rol { get; set; } = RolUsuario.Cliente;
    public bool Activo { get; set; } = true;

    // Verificacion de email
    public bool EmailVerificado { get; set; }
    public string? TokenVerificacionEmail { get; set; }
    public DateTime? TokenVerificacionExpira { get; set; }

    // Seguridad del login (bloqueo por intentos fallidos)
    public int IntentosFallidos { get; set; }
    public DateTime? BloqueadoHasta { get; set; }

    // Recuperacion de contrasena
    public string? TokenRecuperacion { get; set; }
    public DateTime? TokenRecuperacionExpira { get; set; }

    public DateTime FechaCreacion { get; set; } = DateTime.UtcNow;
    public DateTime? FechaActualizacion { get; set; }

    // Navegacion
    public ICollection<RefreshToken> RefreshTokens { get; set; } = new List<RefreshToken>();
    public ICollection<Pedido> Pedidos { get; set; } = new List<Pedido>();
    public ICollection<Resena> Resenas { get; set; } = new List<Resena>();

    public string NombreCompleto => $"{Nombre} {Apellido}".Trim();
}
