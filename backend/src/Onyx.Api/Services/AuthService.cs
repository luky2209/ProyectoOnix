using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;
using Onyx.Api.DTOs.Auth;
using Onyx.Api.Options;
using Onyx.Domain.Entities;
using Onyx.Domain.Enums;
using Onyx.Infrastructure.Persistence;

namespace Onyx.Api.Services;

public sealed class AuthService : IAuthService
{
    private readonly OnyxDbContext _context;
    private readonly IPasswordHasher _passwordHasher;
    private readonly ITokenService _tokenService;
    private readonly IEmailSender _emailSender;
    private readonly AuthOptions _authOptions;

    public AuthService(
        OnyxDbContext context,
        IPasswordHasher passwordHasher,
        ITokenService tokenService,
        IEmailSender emailSender,
        IOptions<AuthOptions> authOptions)
    {
        _context = context;
        _passwordHasher = passwordHasher;
        _tokenService = tokenService;
        _emailSender = emailSender;
        _authOptions = authOptions.Value;
    }

    private int RefreshTokenDias =>
        _authOptions.RefreshTokenExpirationDays > 0 ? _authOptions.RefreshTokenExpirationDays : 7;

    public async Task<ResultadoAuth> RegisterAsync(RegisterRequest request, string? ipAddress, CancellationToken cancellationToken)
    {
        var emailNormalizado = request.Email.Trim().ToLowerInvariant();
        if (await _context.Usuarios.AnyAsync(u => u.Email == emailNormalizado, cancellationToken))
        {
            return ResultadoAuth.Falla(CodigoResultadoAuth.EmailYaRegistrado);
        }

        var verificationToken = Guid.NewGuid().ToString("N");

        var usuario = new Usuario
        {
            Email = emailNormalizado,
            PasswordHash = _passwordHasher.Hash(request.Password),
            Nombre = request.Nombre,
            Apellido = request.Apellido,
            Rol = RolUsuario.Cliente,
            Activo = true,
            EmailVerificado = false,
            TokenVerificacionEmail = verificationToken,
            TokenVerificacionExpira = DateTime.UtcNow.AddMinutes(_authOptions.EmailVerificationTokenExpirationMinutes),
            FechaCreacion = DateTime.UtcNow
        };

        _context.Usuarios.Add(usuario);

        // Usuario, refresh token y auditoria se guardan en una sola transaccion.
        var refreshToken = await CrearRefreshTokenAsync(usuario.Id, ipAddress, cancellationToken);
        await AgregarAuditoriaAsync(usuario.Id, usuario.Email, "Usuario.Registrar", ipAddress, cancellationToken);
        await _context.SaveChangesAsync(cancellationToken);

        await EnviarVerificacionAsync(usuario, verificationToken, cancellationToken);

        return ResultadoAuth.Ok(CrearRespuesta(usuario, refreshToken));
    }

    public async Task<ResultadoAuth> LoginAsync(LoginRequest request, string? ipAddress, CancellationToken cancellationToken)
    {
        var emailLogin = request.Email.Trim().ToLowerInvariant();
        var usuario = await _context.Usuarios
            .FirstOrDefaultAsync(u => u.Email == emailLogin, cancellationToken);

        if (usuario is null || !usuario.Activo)
        {
            await AuditarYGuardarAsync(null, emailLogin, "Login.Fallido", ipAddress, cancellationToken);
            return ResultadoAuth.Falla(CodigoResultadoAuth.CredencialesInvalidas);
        }

        if (usuario.BloqueadoHasta.HasValue && usuario.BloqueadoHasta.Value > DateTime.UtcNow)
        {
            await AuditarYGuardarAsync(usuario.Id, usuario.Email, "Login.Bloqueado", ipAddress, cancellationToken);
            return ResultadoAuth.Falla(CodigoResultadoAuth.CuentaBloqueada);
        }

        // Mitigacion S-02: rehashear hashes legacy (parametros fijos, formato PHC).
        var contrasenaValida = _passwordHasher.Verify(usuario.PasswordHash, request.Password);
        if (_passwordHasher.IsLegacyHash(usuario.PasswordHash) && contrasenaValida)
        {
            usuario.PasswordHash = _passwordHasher.Hash(request.Password);
        }

        if (!contrasenaValida)
        {
            usuario.IntentosFallidos++;
            if (usuario.IntentosFallidos >= _authOptions.MaxFailedLoginAttempts)
            {
                usuario.BloqueadoHasta = DateTime.UtcNow.AddMinutes(_authOptions.LockoutMinutes);
                usuario.IntentosFallidos = 0;
            }
            usuario.FechaActualizacion = DateTime.UtcNow;

            await AgregarAuditoriaAsync(usuario.Id, usuario.Email, "Login.Fallido", ipAddress, cancellationToken);
            await _context.SaveChangesAsync(cancellationToken);
            return ResultadoAuth.Falla(CodigoResultadoAuth.CredencialesInvalidas);
        }

        usuario.IntentosFallidos = 0;
        usuario.BloqueadoHasta = null;
        usuario.FechaActualizacion = DateTime.UtcNow;

        var refreshToken = await CrearRefreshTokenAsync(usuario.Id, ipAddress, cancellationToken);
        await AgregarAuditoriaAsync(usuario.Id, usuario.Email, "Login.Exitoso", ipAddress, cancellationToken);
        await _context.SaveChangesAsync(cancellationToken);

        return ResultadoAuth.Ok(CrearRespuesta(usuario, refreshToken));
    }

    public async Task<ResultadoAuth> RefreshTokenAsync(string refreshToken, string? ipAddress, CancellationToken cancellationToken)
    {
        if (string.IsNullOrWhiteSpace(refreshToken))
        {
            return ResultadoAuth.Falla(CodigoResultadoAuth.RefreshTokenInvalido);
        }

        var storedToken = await _context.RefreshTokens
            .Include(rt => rt.Usuario)
            .FirstOrDefaultAsync(rt => rt.TokenHash == _tokenService.HashToken(refreshToken), cancellationToken);

        if (storedToken is null)
        {
            return ResultadoAuth.Falla(CodigoResultadoAuth.RefreshTokenInvalido);
        }

        // Reuso: un token ya revocado no deberia volver a usarse. Si ocurre, la
        // sesion pudo haber sido robada: se revocan TODOS los tokens del usuario.
        if (storedToken.Revocado is not null)
        {
            await RevocarTodosLosTokensAsync(storedToken.UsuarioId, cancellationToken);
            await AgregarAuditoriaAsync(storedToken.UsuarioId, storedToken.Usuario?.Email, "RefreshToken.Reuso", ipAddress, cancellationToken);
            await _context.SaveChangesAsync(cancellationToken);
            return ResultadoAuth.Falla(CodigoResultadoAuth.RefreshTokenInvalido);
        }

        if (DateTime.UtcNow >= storedToken.Expira)
        {
            return ResultadoAuth.Falla(CodigoResultadoAuth.RefreshTokenInvalido);
        }

        var usuario = storedToken.Usuario;
        if (usuario is null || !usuario.Activo)
        {
            return ResultadoAuth.Falla(CodigoResultadoAuth.UsuarioInactivo);
        }

        var nuevoRefreshToken = _tokenService.GenerateRefreshToken();
        var nuevoHash = _tokenService.HashToken(nuevoRefreshToken);

        await using var transaction = await _context.Database.BeginTransactionAsync(cancellationToken);

        // Revocado condicional (compare-and-set): si otra peticion ya lo revoco,
        // ninguna fila se actualiza y lo tratamos como reuso.
        var filasRevocadas = await _context.RefreshTokens
            .Where(rt => rt.Id == storedToken.Id && rt.Revocado == null)
            .ExecuteUpdateAsync(setters => setters
                .SetProperty(rt => rt.Revocado, DateTime.UtcNow)
                .SetProperty(rt => rt.ReemplazadoPorTokenHash, nuevoHash), cancellationToken);

        if (filasRevocadas == 0)
        {
            await RevocarTodosLosTokensAsync(usuario.Id, cancellationToken);
            await AgregarAuditoriaAsync(usuario.Id, usuario.Email, "RefreshToken.Reuso", ipAddress, cancellationToken);
            await _context.SaveChangesAsync(cancellationToken);
            await transaction.CommitAsync(cancellationToken);
            return ResultadoAuth.Falla(CodigoResultadoAuth.RefreshTokenInvalido);
        }

        await AgregarRefreshTokenAsync(usuario.Id, nuevoRefreshToken, ipAddress, cancellationToken);
        await AgregarAuditoriaAsync(usuario.Id, usuario.Email, "RefreshToken.Rotado", ipAddress, cancellationToken);
        await _context.SaveChangesAsync(cancellationToken);
        await transaction.CommitAsync(cancellationToken);

        return ResultadoAuth.Ok(CrearRespuesta(usuario, nuevoRefreshToken));
    }

    public async Task LogoutAsync(string refreshToken, string? ipAddress, CancellationToken cancellationToken)
    {
        if (string.IsNullOrWhiteSpace(refreshToken))
        {
            return;
        }

        var storedToken = await _context.RefreshTokens
            .Include(rt => rt.Usuario)
            .FirstOrDefaultAsync(rt => rt.TokenHash == _tokenService.HashToken(refreshToken), cancellationToken);

        if (storedToken is null || storedToken.Revocado is not null)
        {
            return;
        }

        storedToken.Revocado = DateTime.UtcNow;

        await AgregarAuditoriaAsync(storedToken.UsuarioId, storedToken.Usuario?.Email, "Logout", ipAddress, cancellationToken);
        await _context.SaveChangesAsync(cancellationToken);
    }

    public async Task<bool> VerifyEmailAsync(string token, CancellationToken cancellationToken)
    {
        if (string.IsNullOrWhiteSpace(token))
        {
            return false;
        }

        var usuario = await _context.Usuarios
            .FirstOrDefaultAsync(u => u.TokenVerificacionEmail == token, cancellationToken);

        if (usuario is null)
        {
            return false;
        }

        if (usuario.EmailVerificado)
        {
            return true;
        }

        if (usuario.TokenVerificacionExpira.HasValue && usuario.TokenVerificacionExpira.Value < DateTime.UtcNow)
        {
            return false;
        }

        usuario.EmailVerificado = true;
        usuario.TokenVerificacionEmail = null;
        usuario.TokenVerificacionExpira = null;
        usuario.FechaActualizacion = DateTime.UtcNow;

        await AgregarAuditoriaAsync(usuario.Id, usuario.Email, "Email.Verificado", null, cancellationToken);
        await _context.SaveChangesAsync(cancellationToken);

        return true;
    }

    private AuthResponse CrearRespuesta(Usuario usuario, string refreshToken)
    {
        var accessToken = _tokenService.GenerateAccessToken(
            usuario.Id,
            usuario.Email,
            usuario.Rol.ToString(),
            usuario.NombreCompleto,
            usuario.EmailVerificado);

        return new AuthResponse(
            accessToken,
            refreshToken,
            usuario.Id.ToString(),
            usuario.Email,
            usuario.NombreCompleto,
            usuario.Rol.ToString());
    }

    private async Task<string> CrearRefreshTokenAsync(Guid usuarioId, string? ipAddress, CancellationToken cancellationToken)
    {
        var token = _tokenService.GenerateRefreshToken();
        await AgregarRefreshTokenAsync(usuarioId, token, ipAddress, cancellationToken);
        return token;
    }

    private async Task AgregarRefreshTokenAsync(Guid usuarioId, string token, string? ipAddress, CancellationToken cancellationToken)
    {
        await _context.RefreshTokens.AddAsync(new RefreshToken
        {
            UsuarioId = usuarioId,
            TokenHash = _tokenService.HashToken(token),
            Expira = DateTime.UtcNow.AddDays(RefreshTokenDias),
            Creado = DateTime.UtcNow,
            CreadoPorIp = ipAddress
        }, cancellationToken);
    }

    private async Task RevocarTodosLosTokensAsync(Guid usuarioId, CancellationToken cancellationToken)
    {
        var activos = await _context.RefreshTokens
            .Where(rt => rt.UsuarioId == usuarioId && rt.Revocado == null && rt.Expira > DateTime.UtcNow)
            .ToListAsync(cancellationToken);

        foreach (var token in activos)
        {
            token.Revocado = DateTime.UtcNow;
        }
    }

    private async Task EnviarVerificacionAsync(Usuario usuario, string token, CancellationToken cancellationToken)
    {
        var enlace = $"{_authOptions.FrontendOrigin.TrimEnd('/')}/verificar-email?token={token}";
        await _emailSender.EnviarVerificacionEmailAsync(usuario.Email, usuario.Nombre, enlace, cancellationToken);
    }

    private async Task AgregarAuditoriaAsync(Guid? usuarioId, string? usuarioEmail, string accion, string? ipAddress, CancellationToken cancellationToken)
    {
        await _context.RegistrosAuditoria.AddAsync(new RegistroAuditoria
        {
            UsuarioId = usuarioId,
            UsuarioEmail = usuarioEmail,
            Accion = accion,
            Entidad = "Auth",
            Ip = ipAddress,
            Fecha = DateTime.UtcNow
        }, cancellationToken);
    }

    /// <summary>Agrega y persiste la auditoria en el acto (para caminos que no guardan otra cosa).</summary>
    private async Task AuditarYGuardarAsync(Guid? usuarioId, string? usuarioEmail, string accion, string? ipAddress, CancellationToken cancellationToken)
    {
        await AgregarAuditoriaAsync(usuarioId, usuarioEmail, accion, ipAddress, cancellationToken);
        await _context.SaveChangesAsync(cancellationToken);
    }
}
