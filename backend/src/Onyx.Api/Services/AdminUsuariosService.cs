using Microsoft.EntityFrameworkCore;
using Onyx.Api.DTOs.Admin;
using Onyx.Domain.Common;
using Onyx.Domain.Enums;
using Onyx.Infrastructure.Persistence;

namespace Onyx.Api.Services;

public interface IAdminUsuariosService
{
    Task<IReadOnlyList<UsuarioAdminDto>> ListarAsync(CancellationToken ct);
    Task<UsuarioAdminDto?> ObtenerAsync(Guid id, CancellationToken ct);
    Task<UsuarioAdminDto> CambiarRolAsync(Guid id, RolUsuario rol, bool activo, Guid solicitanteId, CancellationToken ct);
}

public sealed class AdminUsuariosService : IAdminUsuariosService
{
    private readonly OnyxDbContext _db;

    public AdminUsuariosService(OnyxDbContext db)
    {
        _db = db;
    }

    public async Task<IReadOnlyList<UsuarioAdminDto>> ListarAsync(CancellationToken ct)
    {
        return await _db.Usuarios
            .AsNoTracking()
            .OrderBy(u => u.Email)
            .Select(u => new UsuarioAdminDto(u.Id, u.Email, u.Nombre, u.Apellido, u.Rol, u.Activo, u.EmailVerificado, u.FechaCreacion))
            .ToListAsync(ct);
    }

    public async Task<UsuarioAdminDto?> ObtenerAsync(Guid id, CancellationToken ct)
    {
        var u = await _db.Usuarios.AsNoTracking().FirstOrDefaultAsync(x => x.Id == id, ct);
        return u is null ? null : Map(u);
    }

    public async Task<UsuarioAdminDto> CambiarRolAsync(Guid id, RolUsuario rol, bool activo, Guid solicitanteId, CancellationToken ct)
    {
        var u = await _db.Usuarios.FirstOrDefaultAsync(x => x.Id == id, ct)
            ?? throw new NoEncontradoException("Usuario no encontrado");

        // Evita el auto-bloqueo: un admin no puede quitarse su propio rol ni desactivarse,
        // porque dejaria el sistema sin quien lo administre.
        if (u.Id == solicitanteId && (rol != RolUsuario.Administrador || !activo))
        {
            throw new ConflictoException("No podes quitarte tu propio rol de administrador ni desactivar tu cuenta.");
        }

        u.Rol = rol;
        u.Activo = activo;
        u.FechaActualizacion = DateTime.UtcNow;

        await _db.SaveChangesAsync(ct);
        return Map(u);
    }

    private static UsuarioAdminDto Map(Domain.Entities.Usuario u) =>
        new(u.Id, u.Email, u.Nombre, u.Apellido, u.Rol, u.Activo, u.EmailVerificado, u.FechaCreacion);
}
