namespace Onyx.Api.DTOs.Catalogo;

/// <summary>Imagen de un producto.</summary>
public sealed record ImagenDto(
    Guid Id,
    string Url,
    string? TextoAlt,
    bool Principal,
    int Orden);
