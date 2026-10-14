using Onyx.Domain.Common;

namespace Onyx.Domain.Entities;

/// <summary>
/// Refresh token de una sesion. Se guarda solo el HASH del token,
/// nunca el token en claro (igual que con las contrasenas).
/// </summary>
public class RefreshToken : EntidadBase
{
    public Guid UsuarioId { get; set; }
    public Usuario Usuario { get; set; } = null!;

    public string TokenHash { get; set; } = string.Empty;
    public DateTime Expira { get; set; }
    public DateTime Creado { get; set; } = DateTime.UtcNow;
    public DateTime? Revocado { get; set; }
    public string? ReemplazadoPorTokenHash { get; set; }
    public string? CreadoPorIp { get; set; }

    public bool Activo => Revocado is null && DateTime.UtcNow < Expira;
}
