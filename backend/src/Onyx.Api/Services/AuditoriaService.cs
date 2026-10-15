using Microsoft.EntityFrameworkCore;
using Onyx.Api.DTOs.Admin;
using Onyx.Domain.Entities;
using Onyx.Infrastructure.Persistence;

namespace Onyx.Api.Services;

public interface IAuditoriaService
{
    Task RegistrarAsync(
        Guid? usuarioId,
        string? usuarioEmail,
        string accion,
        string? entidad,
        string? entidadId,
        string? datosAntes,
        string? datosDespues,
        string? ip,
        string? userAgent,
        CancellationToken cancellationToken);

    Task<IReadOnlyList<RegistroAuditoriaDto>> ListarAsync(
        string? accion,
        string? entidad,
        int limite,
        CancellationToken cancellationToken);
}

public sealed class AuditoriaService : IAuditoriaService
{
    private readonly OnyxDbContext _db;

    public AuditoriaService(OnyxDbContext db)
    {
        _db = db;
    }

    public async Task RegistrarAsync(
        Guid? usuarioId,
        string? usuarioEmail,
        string accion,
        string? entidad,
        string? entidadId,
        string? datosAntes,
        string? datosDespues,
        string? ip,
        string? userAgent,
        CancellationToken cancellationToken)
    {
        // La auditoria se guarda en su propio SaveChanges: no debe perderse si
        // luego falla otra operacion, ni arrastrar cambios ajenos.
        await _db.RegistrosAuditoria.AddAsync(new RegistroAuditoria
        {
            UsuarioId = usuarioId,
            UsuarioEmail = usuarioEmail,
            Accion = accion,
            Entidad = entidad,
            EntidadId = entidadId,
            DatosAntes = datosAntes,
            DatosDespues = datosDespues,
            Ip = ip,
            UserAgent = userAgent,
            Fecha = DateTime.UtcNow
        }, cancellationToken);

        await _db.SaveChangesAsync(cancellationToken);
    }

    public async Task<IReadOnlyList<RegistroAuditoriaDto>> ListarAsync(
        string? accion,
        string? entidad,
        int limite,
        CancellationToken cancellationToken)
    {
        var consulta = _db.RegistrosAuditoria.AsNoTracking().AsQueryable();

        if (!string.IsNullOrWhiteSpace(accion))
        {
            consulta = consulta.Where(r => r.Accion == accion);
        }

        if (!string.IsNullOrWhiteSpace(entidad))
        {
            consulta = consulta.Where(r => r.Entidad == entidad);
        }

        return await consulta
            .OrderByDescending(r => r.Fecha)
            .Take(Math.Clamp(limite, 1, 200))
            .Select(r => new RegistroAuditoriaDto(
                r.Id,
                r.UsuarioId,
                r.UsuarioEmail,
                r.Accion,
                r.Entidad,
                r.EntidadId,
                r.DatosAntes,
                r.DatosDespues,
                r.Ip,
                r.UserAgent,
                r.Fecha))
            .ToListAsync(cancellationToken);
    }
}
