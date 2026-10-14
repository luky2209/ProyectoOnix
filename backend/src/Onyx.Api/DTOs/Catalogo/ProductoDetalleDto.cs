namespace Onyx.Api.DTOs.Catalogo;

/// <summary>Detalle completo de un producto: imagenes, variantes y resenas aprobadas.</summary>
public sealed record ProductoDetalleDto(
    Guid Id,
    string Nombre,
    string Slug,
    string? Descripcion,
    string Categoria,
    string Genero,
    decimal Precio,
    decimal PrecioFinal,
    int DescuentoPorcentaje,
    bool EnOferta,
    IReadOnlyList<ImagenDto> Imagenes,
    IReadOnlyList<VarianteDto> Variantes,
    IReadOnlyList<string> Talles,
    IReadOnlyList<string> Colores,
    double PuntajePromedio,
    int CantidadResenas,
    IReadOnlyList<ResenaDto> Resenas);
