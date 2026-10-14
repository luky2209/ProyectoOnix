namespace Onyx.Api.DTOs.Catalogo;

/// <summary>Resena publica (aprobada) de un producto.</summary>
public sealed record ResenaDto(
    string NombreUsuario,
    int Puntaje,
    string? Comentario,
    DateTime Fecha);
