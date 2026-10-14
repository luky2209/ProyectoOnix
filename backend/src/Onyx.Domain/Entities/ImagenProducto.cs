using Onyx.Domain.Common;

namespace Onyx.Domain.Entities;

/// <summary>Imagen asociada a un producto (ruta dentro del servidor).</summary>
public class ImagenProducto : EntidadBase
{
    public Guid ProductoId { get; set; }
    public Producto Producto { get; set; } = null!;

    public string Url { get; set; } = string.Empty;
    public string? TextoAlt { get; set; }
    public int Orden { get; set; }
    public bool Principal { get; set; }
}
