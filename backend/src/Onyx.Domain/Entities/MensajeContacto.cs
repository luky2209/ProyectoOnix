using Onyx.Domain.Common;

namespace Onyx.Domain.Entities;

/// <summary>Mensaje enviado desde el formulario de contacto.</summary>
public class MensajeContacto : EntidadBase
{
    public string Nombre { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Asunto { get; set; } = string.Empty;
    public string Mensaje { get; set; } = string.Empty;
    public bool Leido { get; set; }
    public DateTime Fecha { get; set; } = DateTime.UtcNow;
}
