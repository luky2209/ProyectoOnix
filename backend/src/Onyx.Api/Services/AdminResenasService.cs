using Microsoft.EntityFrameworkCore;
using Onyx.Api.DTOs.Admin;
using Onyx.Domain.Common;
using Onyx.Domain.Enums;
using Onyx.Infrastructure.Persistence;

namespace Onyx.Api.Services;

public interface IAdminResenasService
{
    Task<IReadOnlyList<ResenaAdminDto>> ListarAsync(EstadoResena? estado, CancellationToken ct);
    Task<ResenaAdminDto> ModerarAsync(Guid id, EstadoResena estado, CancellationToken ct);
    Task EliminarAsync(Guid id, CancellationToken ct);
    Task<int> ContarPendientesAsync(CancellationToken ct);
}

public sealed class AdminResenasService : IAdminResenasService
{
    private readonly OnyxDbContext _db;

    public AdminResenasService(OnyxDbContext db)
    {
        _db = db;
    }

    public async Task<IReadOnlyList<ResenaAdminDto>> ListarAsync(EstadoResena? estado, CancellationToken ct)
    {
        var consulta = _db.Resenas.AsNoTracking().Include(r => r.Producto).Include(r => r.Usuario).AsQueryable();
        if (estado.HasValue)
        {
            consulta = consulta.Where(r => r.Estado == estado.Value);
        }

        return await consulta
            .OrderByDescending(r => r.Fecha)
            .Select(r => new ResenaAdminDto(
                r.Id,
                r.ProductoId,
                r.Producto.Nombre,
                r.UsuarioId,
                (r.Usuario.Nombre + " " + r.Usuario.Apellido).Trim(),
                r.Puntaje,
                r.Comentario,
                r.Estado,
                r.Fecha))
            .ToListAsync(ct);
    }

    public async Task<ResenaAdminDto> ModerarAsync(Guid id, EstadoResena estado, CancellationToken ct)
    {
        var r = await _db.Resenas.Include(x => x.Producto).Include(x => x.Usuario)
            .FirstOrDefaultAsync(x => x.Id == id, ct)
            ?? throw new NoEncontradoException("Resena no encontrada");

        r.Estado = estado;
        await _db.SaveChangesAsync(ct);

        return new ResenaAdminDto(
            r.Id,
            r.ProductoId,
            r.Producto.Nombre,
            r.UsuarioId,
            (r.Usuario.Nombre + " " + r.Usuario.Apellido).Trim(),
            r.Puntaje,
            r.Comentario,
            r.Estado,
            r.Fecha);
    }

    public async Task EliminarAsync(Guid id, CancellationToken ct)
    {
        var r = await _db.Resenas.FindAsync(new object[] { id }, ct)
            ?? throw new NoEncontradoException("Resena no encontrada");
        _db.Resenas.Remove(r);
        await _db.SaveChangesAsync(ct);
    }

    public async Task<int> ContarPendientesAsync(CancellationToken ct)
    {
        return await _db.Resenas
            .AsNoTracking()
            .Where(r => r.Estado == EstadoResena.Pendiente)
            .CountAsync(ct);
    }
}