namespace Onyx.Api.DTOs.Catalogo;

/// <summary>Filtros y paginacion del listado de productos.</summary>
public sealed class CatalogoQuery
{
    public string? Busqueda { get; set; }
    public string? Categoria { get; set; }
    public string? Genero { get; set; }
    public string? Talle { get; set; }
    public string? Color { get; set; }
    public decimal? PrecioMin { get; set; }
    public decimal? PrecioMax { get; set; }

    /// <summary>Si es true, solo productos con DescuentoPorcentaje mayor a 0 (filtro "Ofertas").</summary>
    public bool? Oferta { get; set; }

    /// <summary>precio-asc | precio-desc | nombre | recientes | destacados</summary>
    public string? Orden { get; set; }

    public int Pagina { get; set; } = 1;
    public int TamanoPagina { get; set; } = 12;
}
