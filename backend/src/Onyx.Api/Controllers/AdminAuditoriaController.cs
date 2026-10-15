using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Onyx.Api.DTOs.Admin;
using Onyx.Api.Services;

namespace Onyx.Api.Controllers;

/// <summary>Bitacora de auditoria (solo Administrador).</summary>
[ApiController]
[Route("api/admin/auditoria")]
[Authorize(Roles = "Administrador")]
public class AdminAuditoriaController : AdminControllerBase
{
    public AdminAuditoriaController(IAuditoriaService auditoria)
        : base(auditoria)
    {
    }

    [HttpGet]
    [ProducesResponseType(typeof(IReadOnlyList<RegistroAuditoriaDto>), StatusCodes.Status200OK)]
    public async Task<IActionResult> Listar(
        [FromQuery] string? accion,
        [FromQuery] string? entidad,
        [FromQuery] int limite,
        CancellationToken ct)
    {
        var registros = await Auditoria.ListarAsync(accion, entidad, limite, ct);
        return Ok(registros);
    }
}
