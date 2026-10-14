using Microsoft.AspNetCore.Mvc;
using Onyx.Api.DTOs.Catalogo;
using Onyx.Api.DTOs.Common;
using Onyx.Api.Services;

namespace Onyx.Api.Controllers;

/// <summary>Catalogo publico de productos (solo lectura).</summary>
[ApiController]
[Route("api/[controller]")]
public class ProductosController : ControllerBase
{
    private readonly ICatalogoService _catalogo;

    public ProductosController(ICatalogoService catalogo)
    {
        _catalogo = catalogo;
    }

    /// <summary>Lista productos con busqueda, filtros, orden y paginacion.</summary>
    [HttpGet]
    [ProducesResponseType(typeof(ResultadoPaginado<ProductoResumenDto>), StatusCodes.Status200OK)]
    public async Task<IActionResult> Listar([FromQuery] CatalogoQuery query, CancellationToken cancellationToken)
    {
        var resultado = await _catalogo.ListarProductosAsync(query, cancellationToken);
        return Ok(resultado);
    }

    /// <summary>Devuelve el detalle de un producto por su slug.</summary>
    [HttpGet("{slug}")]
    [ProducesResponseType(typeof(ProductoDetalleDto), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Detalle(string slug, CancellationToken cancellationToken)
    {
        var producto = await _catalogo.ObtenerProductoAsync(slug, cancellationToken);
        return producto is null ? NotFound() : Ok(producto);
    }
}
