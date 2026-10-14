namespace Onyx.Api.DTOs.Catalogo;

/// <summary>Producto tal como aparece en las tarjetas del catalogo.</summary>
public sealed record ProductoResumenDto(
    Guid Id,
    string Nombre,
    string Slug,
    string Categoria,
    string Genero,
    decimal Precio,
    decimal PrecioFinal,
    int DescuentoPorcentaje,
    bool EnOferta,
    string? ImagenPrincipalUrl,
    int StockTotal,
    bool Disponible,
    double PuntajePromedio,
    int CantidadResenas);
