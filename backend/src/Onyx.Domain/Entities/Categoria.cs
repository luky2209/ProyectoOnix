using Onyx.Domain.Common;

namespace Onyx.Domain.Entities;

/// <summary>Categoria del catalogo (Hombre, Mujer, Unisex, Ninos...).</summary>
public class Categoria : EntidadBase
{
    public string Nombre { get; set; } = string.Empty;
    public string Slug { get; set; } = string.Empty;
    public int Orden { get; set; }
    public bool Activo { get; set; } = true;

    public ICollection<Producto> Productos { get; set; } = new List<Producto>();
}
