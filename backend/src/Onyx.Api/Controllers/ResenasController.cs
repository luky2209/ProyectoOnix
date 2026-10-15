using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Onyx.Api.DTOs.Catalogo;
using Onyx.Api.DTOs.Resenas;
using Onyx.Api.Services;
using System.Security.Claims;

namespace Onyx.Api.Controllers;

/// <summary>Alta de resenas por parte de compradores verificados.</summary>
[ApiController]
[Route("api/[controller]")]
public class ResenasController : ControllerBase
{
    private readonly IResenaService _resenas;

    public ResenasController(IResenaService resenas)
    {
        _resenas = resenas;
    }

    [HttpPost]
    [Authorize]
    [ProducesResponseType(typeof(ResenaDto), StatusCodes.Status201Created)]
    [ProducesResponseType(typeof(ValidationProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status409Conflict)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Crear([FromBody] CrearResenaRequest request, CancellationToken ct)
    {
        var usuarioId = Guid.Parse(User.FindFirst(ClaimTypes.NameIdentifier)!.Value);
        var resena = await _resenas.CrearAsync(usuarioId, request, ct);
        return StatusCode(StatusCodes.Status201Created, resena);
    }
}
