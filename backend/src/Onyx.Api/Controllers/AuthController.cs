using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Onyx.Api.DTOs.Auth;
using Onyx.Api.Services;
using System.Security.Claims;

namespace Onyx.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[EnableRateLimiting("Auth")]
public class AuthController : ControllerBase
{
    private readonly IAuthService _authService;
    private readonly ITurnstileService _turnstile;
    private readonly IWebHostEnvironment _environment;

    public AuthController(IAuthService authService, ITurnstileService turnstile, IWebHostEnvironment environment)
    {
        _authService = authService;
        _turnstile = turnstile;
        _environment = environment;
    }

    [HttpPost("registrar")]
    [ProducesResponseType(typeof(object), StatusCodes.Status201Created)]
    [ProducesResponseType(typeof(ValidationProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status409Conflict)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status429TooManyRequests)]
    public async Task<IActionResult> Registrar([FromBody] RegisterRequest request, CancellationToken cancellationToken)
    {
        // El captcha se comprueba antes de tocar la base: frena el registro masivo de bots.
        if (!await _turnstile.VerificarAsync(request.CaptchaToken, ObtenerIpAddress(), cancellationToken))
        {
            return CaptchaInvalido();
        }

        var resultado = await _authService.RegisterAsync(request, ObtenerIpAddress(), cancellationToken);
        if (!resultado.Exitoso)
        {
            return MapearError(resultado.Error!.Value);
        }

        var respuesta = resultado.Datos!;
        SetRefreshTokenCookie(respuesta.RefreshToken);
        return StatusCode(StatusCodes.Status201Created, ArmarRespuesta(respuesta));
    }

    [HttpPost("login")]
    [ProducesResponseType(typeof(object), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status423Locked)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status429TooManyRequests)]
    public async Task<IActionResult> Login([FromBody] LoginRequest request, CancellationToken cancellationToken)
    {
        // El captcha corta los ataques de fuerza bruta automatizados antes de gastar
        // tiempo hasheando el password con Argon2.
        if (!await _turnstile.VerificarAsync(request.CaptchaToken, ObtenerIpAddress(), cancellationToken))
        {
            return CaptchaInvalido();
        }

        var resultado = await _authService.LoginAsync(request, ObtenerIpAddress(), cancellationToken);
        if (!resultado.Exitoso)
        {
            return MapearError(resultado.Error!.Value);
        }

        var respuesta = resultado.Datos!;
        SetRefreshTokenCookie(respuesta.RefreshToken);
        return Ok(ArmarRespuesta(respuesta));
    }

    [HttpPost("refresh")]
    [ProducesResponseType(typeof(object), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status401Unauthorized)]
    public async Task<IActionResult> Refresh([FromBody] RefreshTokenRequest? request, CancellationToken cancellationToken)
    {
        var refreshToken = request?.RefreshToken ?? Request.Cookies["refreshToken"];
        var resultado = await _authService.RefreshTokenAsync(refreshToken ?? string.Empty, ObtenerIpAddress(), cancellationToken);
        if (!resultado.Exitoso)
        {
            ClearRefreshTokenCookie();
            return MapearError(resultado.Error!.Value);
        }

        var respuesta = resultado.Datos!;
        SetRefreshTokenCookie(respuesta.RefreshToken);
        return Ok(ArmarRespuesta(respuesta));
    }

    [HttpPost("logout")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    public async Task<IActionResult> Logout(CancellationToken cancellationToken)
    {
        var refreshToken = Request.Cookies["refreshToken"];
        await _authService.LogoutAsync(refreshToken ?? string.Empty, ObtenerIpAddress(), cancellationToken);
        ClearRefreshTokenCookie();
        return NoContent();
    }

    [HttpGet("verificar-email")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> VerificarEmail([FromQuery] string token, CancellationToken cancellationToken)
    {
        var result = await _authService.VerifyEmailAsync(token, cancellationToken);
        if (!result)
        {
            return BadRequest("Token de verificacion invalido o expirado.");
        }
        return Ok("Email verificado correctamente.");
    }

    [HttpGet("me")]
    [Authorize]
    [ProducesResponseType(typeof(UserResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    public IActionResult Me()
    {
        var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        var email = User.FindFirst(ClaimTypes.Email)?.Value;
        var rol = User.FindFirst(ClaimTypes.Role)?.Value;
        var nombre = User.FindFirst(ClaimTypes.Name)?.Value;
        var emailVerificado = User.FindFirst("email_verificado")?.Value == "true";

        return Ok(new UserResponse(
            userId ?? string.Empty,
            email ?? string.Empty,
            nombre ?? string.Empty,
            rol ?? string.Empty,
            emailVerificado));
    }

    private string? ObtenerIpAddress()
    {
        return Request.HttpContext.Connection.RemoteIpAddress?.ToString();
    }

    /// <summary>
    /// Respuesta unica cuando el captcha no valida. El detalle es generico a proposito:
    /// no se revela si el token falto, expiro o Cloudflare no respondio.
    /// </summary>
    private IActionResult CaptchaInvalido()
    {
        return Problem(
            statusCode: StatusCodes.Status400BadRequest,
            title: "Captcha invalido",
            detail: "No se pudo verificar el captcha. Recarga la pagina e intenta de nuevo.");
    }

    private static object ArmarRespuesta(AuthResponse respuesta)
    {
        // El refresh token NUNCA viaja en el cuerpo: se entrega en cookie httpOnly.
        return new
        {
            respuesta.AccessToken,
            respuesta.UserId,
            respuesta.Email,
            respuesta.NombreCompleto,
            respuesta.Rol
        };
    }

    private IActionResult MapearError(CodigoResultadoAuth codigo)
    {
        return codigo switch
        {
            CodigoResultadoAuth.CredencialesInvalidas => Problem(
                statusCode: StatusCodes.Status401Unauthorized,
                title: "No autorizado",
                detail: "Credenciales invalidas."),
            CodigoResultadoAuth.CuentaBloqueada => Problem(
                statusCode: StatusCodes.Status423Locked,
                title: "Cuenta bloqueada",
                detail: "La cuenta esta bloqueada temporalmente. Intenta mas tarde."),
            CodigoResultadoAuth.UsuarioInactivo => Problem(
                statusCode: StatusCodes.Status403Forbidden,
                title: "Acceso denegado",
                detail: "La cuenta esta inactiva."),
            CodigoResultadoAuth.EmailYaRegistrado => Problem(
                statusCode: StatusCodes.Status409Conflict,
                title: "Conflicto",
                detail: "El email ya se encuentra registrado."),
            CodigoResultadoAuth.RefreshTokenInvalido => Problem(
                statusCode: StatusCodes.Status401Unauthorized,
                title: "No autorizado",
                detail: "Refresh token invalido o expirado."),
            _ => Problem(
                statusCode: StatusCodes.Status400BadRequest,
                title: "Solicitud invalida",
                detail: "No se pudo procesar la solicitud.")
        };
    }

    private CookieOptions CrearCookieOptions(DateTime expires)
    {
        return new CookieOptions
        {
            HttpOnly = true,
            // En desarrollo la API corre por http; en produccion la cookie es Secure.
            Secure = !_environment.IsDevelopment(),
            SameSite = SameSiteMode.Strict,
            Path = "/",
            Expires = expires
        };
    }

    private void SetRefreshTokenCookie(string refreshToken)
    {
        Response.Cookies.Append("refreshToken", refreshToken, CrearCookieOptions(DateTime.UtcNow.AddDays(7)));
    }

    private void ClearRefreshTokenCookie()
    {
        Response.Cookies.Append("refreshToken", string.Empty, CrearCookieOptions(DateTime.UtcNow.AddDays(-1)));
    }
}
