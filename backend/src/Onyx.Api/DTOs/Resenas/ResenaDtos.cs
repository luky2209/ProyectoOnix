namespace Onyx.Api.DTOs.Resenas;

/// <summary>Datos para dejar una resena de un producto comprado.</summary>
public sealed record CrearResenaRequest(
    Guid ProductoId,
    int Puntaje,
    string? Comentario);
