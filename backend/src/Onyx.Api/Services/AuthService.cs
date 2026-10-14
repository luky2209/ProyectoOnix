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
    private readonly AuthOptions _authOptions;

    public AuthService(
        OnyxDbContext context,
        IPasswordHasher passwordHasher,
        ITokenService tokenService,
        IOptions<AuthOptions> authOptions)
    {
        _context = context;
        _passwordHasher = passwordHasher;
        _tokenService = tokenService;
        _authOptions = authOptions.Value;
    }

    public async Task<AuthResponse> RegisterAsync(RegisterRequest request, string? ipAddress, CancellationToken cancellationToken)
    {
        if (await _context.Usuarios.AnyAsync(u => u.Email == request.Email, cancellationToken))
        {
            throw new InvalidOperationException("El email ya se encuentra registrado.");
        }

        var passwordHash = _passwordHasher.Hash(request.Password);
        var verificationToken = Guid.NewGuid().ToString("N");
        var expiration = DateTime.UtcNow.AddMinutes(_authOptions.EmailVerificationTokenExpirationMinutes);

        var usuario = new Usuario
        {
            Email = request.Email,
            PasswordHash = passwordHash,
            Nombre = request.Nombre,
            Apellido = request.Apellido,
            Rol = RolUsuario.Cliente,
            Activo = true,
            EmailVerificado = false,
            TokenVerificacionEmail = verificationToken,
            TokenVerificacionExpira = expiration,
            FechaCreacion = DateTime.UtcNow
        };

        _context.Usuarios.Add(usuario);

        await _context.RegistrosAuditoria.AddAsync(new RegistroAuditoria
        {
            UsuarioId = usuario.Id,
            UsuarioEmail = usuario.Email,
            Accion = "Usuario.Registrar",
            Entidad = "Usuario",
            EntidadId = usuario.Id.ToString(),
            Ip = ipAddress,
            Fecha = DateTime.UtcNow
        }, cancellationToken);

        await _context.SaveChangesAsync(cancellationToken);

        var refreshToken = _tokenService.GenerateRefreshToken();
        var refreshTokenHash = _tokenService.HashToken(refreshToken);

        await _context.RefreshTokens.AddAsync(new RefreshToken
        {
            UsuarioId = usuario.Id,
            TokenHash = refreshTokenHash,
            Expira = DateTime.UtcNow.AddDays(_authOptions.RefreshTokenExpirationDays > 0 ? _authOptions.RefreshTokenExpirationDays : 7),
            Creado = DateTime.UtcNow,
            CreadoPorIp = ipAddress
        }, cancellationToken);

        await _context.SaveChangesAsync(cancellationToken);

        var accessToken = _tokenService.GenerateAccessToken(usuario.Id, usuario.Email, usuario.Rol.ToString());

        return new AuthResponse(
            accessToken,
            refreshToken,
            usuario.Id.ToString(),
            usuario.Email,
            usuario.NombreCompleto,
            usuario.Rol.ToString()
        );
    }

    public async Task<AuthResponse> LoginAsync(LoginRequest request, string? ipAddress, CancellationToken cancellationToken)
    {
        var usuario = await _context.Usuarios
            .FirstOrDefaultAsync(u => u.Email == request.Email, cancellationToken);

        if (usuario is null || !usuario.Activo)
        {
            await RegistrarAuditoriaAsync(null, request.Email, "Login.Fallido", ipAddress, cancellationToken);
            throw new UnauthorizedAccessException("Credenciales invalidas.");
        }

        if (usuario.BloqueadoHasta.HasValue && usuario.BloqueadoHasta.Value > DateTime.UtcNow)
        {
            await RegistrarAuditoriaAsync(usuario.Id, usuario.Email, "Login.Bloqueado", ipAddress, cancellationToken);
            throw new UnauthorizedAccessException("La cuenta se encuentra bloqueada temporalmente.");
        }

        var passwordValid = _passwordHasher.Verify(usuario.PasswordHash, request.Password);
        if (!passwordValid)
        {
            usuario.IntentosFallidos++;
            if (usuario.IntentosFallidos >= _authOptions.MaxFailedLoginAttempts)
            {
                usuario.BloqueadoHasta = DateTime.UtcNow.AddMinutes(_authOptions.LockoutMinutes);
                usuario.IntentosFallidos = 0;
            }
            _context.Usuarios.Update(usuario);
            await RegistrarAuditoriaAsync(usuario.Id, usuario.Email, "Login.Fallido", ipAddress, cancellationToken);
            await _context.SaveChangesAsync(cancellationToken);
            throw new UnauthorizedAccessException("Credenciales invalidas.");
        }

        usuario.IntentosFallidos = 0;
        usuario.BloqueadoHasta = null;
        _context.Usuarios.Update(usuario);

        var refreshToken = _tokenService.GenerateRefreshToken();
        var refreshTokenHash = _tokenService.HashToken(refreshToken);

        await _context.RefreshTokens.AddAsync(new RefreshToken
        {
            UsuarioId = usuario.Id,
            TokenHash = refreshTokenHash,
            Expira = DateTime.UtcNow.AddDays(_authOptions.RefreshTokenExpirationDays > 0 ? _authOptions.RefreshTokenExpirationDays : 7),
            Creado = DateTime.UtcNow,
            CreadoPorIp = ipAddress
        }, cancellationToken);

        await RegistrarAuditoriaAsync(usuario.Id, usuario.Email, "Login.Exitoso", ipAddress, cancellationToken);
        await _context.SaveChangesAsync(cancellationToken);

        var accessToken = _tokenService.GenerateAccessToken(usuario.Id, usuario.Email, usuario.Rol.ToString());

        return new AuthResponse(
            accessToken,
            refreshToken,
            usuario.Id.ToString(),
            usuario.Email,
            usuario.NombreCompleto,
            usuario.Rol.ToString()
        );
    }

    public async Task<AuthResponse> RefreshTokenAsync(string refreshToken, string? ipAddress, CancellationToken cancellationToken)
    {
        if (string.IsNullOrWhiteSpace(refreshToken))
        {
            throw new UnauthorizedAccessException("Refresh token invalido.");
        }

        var refreshTokenHash = _tokenService.HashToken(refreshToken);

        var storedToken = await _context.RefreshTokens
            .Include(rt => rt.Usuario)
            .FirstOrDefaultAsync(rt => rt.TokenHash == refreshTokenHash, cancellationToken);

        if (storedToken is null)
        {
            throw new UnauthorizedAccessException("Refresh token invalido.");
        }

        if (!storedToken.Activo)
        {
            await RegistrarAuditoriaAsync(storedToken.UsuarioId, storedToken.Usuario?.Email, "RefreshToken.Revocado", ipAddress, cancellationToken);
            throw new UnauthorizedAccessException("Refresh token revocado o expirado.");
        }

        var usuario = storedToken.Usuario;
        if (usuario is null || !usuario.Activo)
        {
            throw new UnauthorizedAccessException("Usuario inactivo.");
        }

        var newRefreshToken = _tokenService.GenerateRefreshToken();
        var newRefreshTokenHash = _tokenService.HashToken(newRefreshToken);

        storedToken.Revocado = DateTime.UtcNow;
        storedToken.ReemplazadoPorTokenHash = newRefreshTokenHash;
        _context.RefreshTokens.Update(storedToken);

        await _context.RefreshTokens.AddAsync(new RefreshToken
        {
            UsuarioId = usuario.Id,
            TokenHash = newRefreshTokenHash,
            Expira = DateTime.UtcNow.AddDays(_authOptions.RefreshTokenExpirationDays > 0 ? _authOptions.RefreshTokenExpirationDays : 7),
            Creado = DateTime.UtcNow,
            CreadoPorIp = ipAddress
        }, cancellationToken);

        await RegistrarAuditoriaAsync(usuario.Id, usuario.Email, "RefreshToken.Rotado", ipAddress, cancellationToken);
        await _context.SaveChangesAsync(cancellationToken);

        var accessToken = _tokenService.GenerateAccessToken(usuario.Id, usuario.Email, usuario.Rol.ToString());

        return new AuthResponse(
            accessToken,
            newRefreshToken,
            usuario.Id.ToString(),
            usuario.Email,
            usuario.NombreCompleto,
            usuario.Rol.ToString()
        );
    }

    public async Task LogoutAsync(string refreshToken, string? ipAddress, CancellationToken cancellationToken)
    {
        if (string.IsNullOrWhiteSpace(refreshToken))
        {
            return;
        }

        var refreshTokenHash = _tokenService.HashToken(refreshToken);

        var storedToken = await _context.RefreshTokens
            .Include(rt => rt.Usuario)
            .FirstOrDefaultAsync(rt => rt.TokenHash == refreshTokenHash, cancellationToken);

        if (storedToken is null || !storedToken.Activo)
        {
            return;
        }

        storedToken.Revocado = DateTime.UtcNow;
        _context.RefreshTokens.Update(storedToken);

        await RegistrarAuditoriaAsync(storedToken.UsuarioId, storedToken.Usuario?.Email, "Logout", ipAddress, cancellationToken);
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
        _context.Usuarios.Update(usuario);

        await RegistrarAuditoriaAsync(usuario.Id, usuario.Email, "Email.Verificado", null, cancellationToken);
        await _context.SaveChangesAsync(cancellationToken);

        return true;
    }

    private async Task RegistrarAuditoriaAsync(Guid? usuarioId, string? usuarioEmail, string accion, string? ipAddress, CancellationToken cancellationToken)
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
}