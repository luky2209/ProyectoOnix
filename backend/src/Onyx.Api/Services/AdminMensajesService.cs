using Microsoft.EntityFrameworkCore;
using Onyx.Api.DTOs.Admin;
using Onyx.Domain.Common;
using Onyx.Infrastructure.Persistence;

namespace Onyx.Api.Services;

public interface IAdminMensajesService
{
    Task<IReadOnlyList<MensajeContactoDto>> ListarAsync(bool? leido, CancellationToken ct);
    Task<MensajeContactoDto> MarcarLeidoAsync(Guid id, bool leido, CancellationToken ct);
    Task EliminarAsync(Guid id, CancellationToken ct);
    Task<int> ContarNoLeidosAsync(CancellationToken ct);
}

public sealed class AdminMensajesService : IAdminMensajesService
{
    private readonly OnyxDbContext _db;

    public AdminMensajesService(OnyxDbContext db)
    {
        _db = db;
    }

    public async Task<IReadOnlyList<MensajeContactoDto>> ListarAsync(bool? leido, CancellationToken ct)
    {
        var consulta = _db.MensajesContacto.AsNoTracking().AsQueryable();
        if (leido.HasValue)
        {
            consulta = consulta.Where(m => m.Leido == leido.Value);
        }

        return await consulta
            .OrderByDescending(m => m.Fecha)
            .Select(m => new MensajeContactoDto(m.Id, m.Nombre, m.Email, m.Asunto, m.Mensaje, m.Leido, m.Fecha))
            .ToListAsync(ct);
    }

    public async Task<MensajeContactoDto> MarcarLeidoAsync(Guid id, bool leido, CancellationToken ct)
    {
        var m = await _db.MensajesContacto.FirstOrDefaultAsync(x => x.Id == id, ct)
            ?? throw new NoEncontradoException("Mensaje no encontrado");
        m.Leido = leido;
        await _db.SaveChangesAsync(ct);
        return new MensajeContactoDto(m.Id, m.Nombre, m.Email, m.Asunto, m.Mensaje, m.Leido, m.Fecha);
    }

    public async Task EliminarAsync(Guid id, CancellationToken ct)
    {
        var m = await _db.MensajesContacto.FindAsync(new object[] { id }, ct)
            ?? throw new NoEncontradoException("Mensaje no encontrado");
        _db.MensajesContacto.Remove(m);
        await _db.SaveChangesAsync(ct);
    }

    public async Task<int> ContarNoLeidosAsync(CancellationToken ct)
    {
        return await _db.MensajesContacto
            .AsNoTracking()
            .Where(m => !m.Leido)
            .CountAsync(ct);
    }
}