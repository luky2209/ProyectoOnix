using Microsoft.AspNetCore.Mvc;
using Onyx.Api.DTOs.Catalogo;
using Onyx.Api.Services;

namespace Onyx.Api.Controllers;

/// <summary>Categorias del catalogo (Hombre, Mujer, Unisex, Ninos).</summary>
[ApiController]
[Route("api/[controller]")]
public class CategoriasController : ControllerBase
{
    private readonly ICatalogoService _catalogo;

    public CategoriasController(ICatalogoService catalogo)
    {
        _catalogo = catalogo;
    }

    [HttpGet]
    [ProducesResponseType(typeof(IReadOnlyList<CategoriaDto>), StatusCodes.Status200OK)]
    public async Task<IActionResult> Listar(CancellationToken cancellationToken)
    {
        var categorias = await _catalogo.ListarCategoriasAsync(cancellationToken);
        return Ok(categorias);
    }
}
