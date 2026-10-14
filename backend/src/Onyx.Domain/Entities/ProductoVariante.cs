using Onyx.Domain.Common;

namespace Onyx.Domain.Entities;

/// <summary>Variante de un producto: combinacion de talle y color con su propio stock.</summary>
public class ProductoVariante : EntidadBase
{
    public Guid ProductoId { get; set; }
    public Producto Producto { get; set; } = null!;

    public string Talle { get; set; } = string.Empty;
    public string Color { get; set; } = string.Empty;

    /// <summary>Codigo unico de la variante (Stock Keeping Unit).</summary>
    public string Sku { get; set; } = string.Empty;

    /// <summary>Precio propio de la variante. Si es null, se usa el del producto.</summary>
    public decimal? PrecioOverride { get; set; }

    public int Stock { get; set; }
    public bool Activo { get; set; } = true;
}
