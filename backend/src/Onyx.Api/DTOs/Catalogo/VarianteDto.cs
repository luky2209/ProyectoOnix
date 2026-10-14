namespace Onyx.Api.DTOs.Catalogo;

/// <summary>Variante de un producto (talle + color) con su stock propio.</summary>
public sealed record VarianteDto(
    Guid Id,
    string Talle,
    string Color,
    string Sku,
    decimal Precio,
    decimal PrecioFinal,
    int Stock,
    bool Disponible);
