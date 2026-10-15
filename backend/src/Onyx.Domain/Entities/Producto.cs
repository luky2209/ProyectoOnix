using System.ComponentModel.DataAnnotations.Schema;
using Onyx.Domain.Common;
using Onyx.Domain.Enums;

namespace Onyx.Domain.Entities;

/// <summary>Producto del catalogo (una prenda).</summary>
public class Producto : EntidadBase
{
    public string Nombre { get; set; } = string.Empty;
    public string Slug { get; set; } = string.Empty;
    public string? Descripcion { get; set; }

    public Guid CategoriaId { get; set; }
    public Categoria Categoria { get; set; } = null!;

    public Genero Genero { get; set; }

    /// <summary>Precio de lista. Se muestra con IVA detallado en el frontend.</summary>
    public decimal Precio { get; set; }

    /// <summary>Descuento en porcentaje (0-100) definido por el administrador.</summary>
    public int DescuentoPorcentaje { get; set; }

    public bool Activo { get; set; } = true;
    public bool Destacado { get; set; }
    public DateTime FechaCreacion { get; set; } = DateTime.UtcNow;

    // Navegacion
    public ICollection<ProductoVariante> Variantes { get; set; } = new List<ProductoVariante>();
    public ICollection<ImagenProducto> Imagenes { get; set; } = new List<ImagenProducto>();
    public ICollection<Resena> Resenas { get; set; } = new List<Resena>();

    /// <summary>Precio final con el descuento aplicado, redondeado a 2 decimales.</summary>
    [NotMapped]
    public decimal PrecioFinal => CalcularPrecioFinal(Precio, DescuentoPorcentaje);

    [NotMapped]
    public bool EnOferta => DescuentoPorcentaje > 0;

    /// <summary>Unica definicion de la formula de precio con descuento. Reutilizarla evita que se desincronice.</summary>
    public static decimal CalcularPrecioFinal(decimal precioLista, int descuentoPorcentaje) =>
        Math.Round(precioLista * (100 - descuentoPorcentaje) / 100m, 2, MidpointRounding.AwayFromZero);
}
