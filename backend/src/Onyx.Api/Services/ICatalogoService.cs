using Onyx.Api.DTOs.Catalogo;
using Onyx.Api.DTOs.Common;

namespace Onyx.Api.Services;

/// <summary>Consultas de solo lectura del catalogo publico.</summary>
public interface ICatalogoService
{
    Task<ResultadoPaginado<ProductoResumenDto>> ListarProductosAsync(CatalogoQuery query, CancellationToken cancellationToken);
    Task<ProductoDetalleDto?> ObtenerProductoAsync(string slug, CancellationToken cancellationToken);
    Task<IReadOnlyList<CategoriaDto>> ListarCategoriasAsync(CancellationToken cancellationToken);
}
