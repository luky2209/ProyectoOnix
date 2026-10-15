using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Onyx.Api.DTOs.Admin;
using Onyx.Api.Services;
using System.Text.Json;

namespace Onyx.Api.Controllers;

/// <summary>Gestion de usuarios y roles (solo Administrador).</summary>
[ApiController]
[Route("api/admin/usuarios")]
[Authorize(Roles = "Administrador")]
public class AdminUsuariosController : AdminControllerBase
{
    private readonly IAdminUsuariosService _usuarios;

    public AdminUsuariosController(IAdminUsuariosService usuarios, IAuditoriaService auditoria)
        : base(auditoria)
    {
        _usuarios = usuarios;
    }

    [HttpGet]
    [ProducesResponseType(typeof(IReadOnlyList<UsuarioAdminDto>), StatusCodes.Status200OK)]
    public async Task<IActionResult> Listar(CancellationToken ct)
    {
        return Ok(await _usuarios.ListarAsync(ct));
    }

    [HttpPatch("{id:guid}")]
    [ProducesResponseType(typeof(UsuarioAdminDto), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ValidationProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status409Conflict)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> CambiarRol(Guid id, [FromBody] CambiarRolUsuarioDto dto, CancellationToken ct)
    {
        if (id != dto.Id)
        {
            return BadRequest(new ProblemDetails { Title = "Id invalido", Detail = "El id de la ruta no coincide con el del cuerpo." });
        }

        var antes = await _usuarios.ObtenerAsync(id, ct);
        if (antes is null)
        {
            return NotFound();
        }

        var usuario = await _usuarios.CambiarRolAsync(id, dto.Rol, dto.Activo, UsuarioActualId, ct);
        await AuditarAsync("Usuario.CambiarRol", "Usuario", id.ToString(), JsonSerializer.Serialize(antes), JsonSerializer.Serialize(usuario), ct);
        return Ok(usuario);
    }
}
