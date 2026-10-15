using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Onyx.Api.Services;

namespace Onyx.Api.Controllers;

/// <summary>Subida de imagenes de productos (solo Administrador).</summary>
[ApiController]
[Route("api/admin/uploads")]
[Authorize(Roles = "Administrador")]
public class AdminUploadsController : ControllerBase
{
    private readonly IUploadService _upload;

    public AdminUploadsController(IUploadService upload)
    {
        _upload = upload;
    }

    /// <summary>
    /// Recibe una imagen y la guarda con nombre UUID previa validacion de
    /// tipo real (magic bytes), extension permitida y tamano maximo.
    /// </summary>
    [HttpPost("imagen")]
    [RequestSizeLimit(5 * 1024 * 1024)]
    [ProducesResponseType(typeof(object), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> SubirImagen(IFormFile archivo, CancellationToken ct)
    {
        var resultado = await _upload.SubirImagenAsync(archivo, "images/productos", ct);
        if (!resultado.Valido)
        {
            return BadRequest(new ProblemDetails
            {
                Title = "Archivo invalido",
                Detail = resultado.Error ?? "No se pudo procesar el archivo."
            });
        }

        return Ok(new { url = resultado.RutaRelativa });
    }
}
