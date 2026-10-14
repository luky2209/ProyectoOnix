namespace Onyx.Api.DTOs.Catalogo;

/// <summary>Categoria del catalogo.</summary>
public sealed record CategoriaDto(
    Guid Id,
    string Nombre,
    string Slug,
    int Orden);
