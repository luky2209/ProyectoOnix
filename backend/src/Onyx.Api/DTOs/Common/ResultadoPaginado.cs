namespace Onyx.Api.DTOs.Common;

/// <summary>Respuesta paginada generica para listados.</summary>
public sealed record ResultadoPaginado<T>(
    IReadOnlyList<T> Items,
    int Total,
    int Pagina,
    int TamanoPagina)
{
    public int TotalPaginas => TamanoPagina <= 0
        ? 0
        : (int)Math.Ceiling(Total / (double)TamanoPagina);
}
