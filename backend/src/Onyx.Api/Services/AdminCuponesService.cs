using Microsoft.EntityFrameworkCore;
using Onyx.Api.DTOs.Admin;
using Onyx.Domain.Common;
using Onyx.Domain.Entities;
using Onyx.Infrastructure.Persistence;

namespace Onyx.Api.Services;

public interface IAdminCuponesService
{
    Task<IReadOnlyList<CuponAdminDto>> ListarAsync(CancellationToken ct);
    Task<CuponAdminDto?> ObtenerAsync(Guid id, CancellationToken ct);
    Task<CuponAdminDto> CrearAsync(CrearCuponDto dto, CancellationToken ct);
    Task<CuponAdminDto> ActualizarAsync(ActualizarCuponDto dto, CancellationToken ct);
    Task EliminarAsync(Guid id, CancellationToken ct);
}

public sealed class AdminCuponesService : IAdminCuponesService
{
    private readonly OnyxDbContext _db;

    public AdminCuponesService(OnyxDbContext db)
    {
        _db = db;
    }

    public async Task<IReadOnlyList<CuponAdminDto>> ListarAsync(CancellationToken ct)
    {
        var data = await _db.Cupones.AsNoTracking().OrderBy(c => c.Codigo).ToListAsync(ct);
        return data.Select(Map).ToList();
    }

    public async Task<CuponAdminDto?> ObtenerAsync(Guid id, CancellationToken ct)
    {
        var c = await _db.Cupones.AsNoTracking().FirstOrDefaultAsync(x => x.Id == id, ct);
        return c is null ? null : Map(c);
    }

    public async Task<CuponAdminDto> CrearAsync(CrearCuponDto dto, CancellationToken ct)
    {
        var codigo = dto.Codigo.Trim().ToUpperInvariant();
        if (await _db.Cupones.AnyAsync(c => c.Codigo == codigo, ct))
        {
            throw new ConflictoException("Ya existe un cupon con ese codigo.");
        }

        var c = new Cupon
        {
            Codigo = codigo,
            Tipo = dto.Tipo,
            Valor = dto.Valor,
            MontoMinimo = dto.MontoMinimo,
            Activo = dto.Activo,
            FechaInicio = dto.FechaInicio,
            FechaExpiracion = dto.FechaExpiracion,
            UsosMaximos = dto.UsosMaximos,
            UsosActuales = 0,
            Descripcion = dto.Descripcion?.Trim(),
            FechaCreacion = DateTime.UtcNow
        };

        _db.Cupones.Add(c);
        await _db.SaveChangesAsync(ct);
        return Map(c);
    }

    public async Task<CuponAdminDto> ActualizarAsync(ActualizarCuponDto dto, CancellationToken ct)
    {
        var c = await _db.Cupones.FirstOrDefaultAsync(x => x.Id == dto.Id, ct)
            ?? throw new NoEncontradoException("Cupon no encontrado");

        var codigo = dto.Codigo.Trim().ToUpperInvariant();
        if (await _db.Cupones.AnyAsync(x => x.Codigo == codigo && x.Id != dto.Id, ct))
        {
            throw new ConflictoException("Ya existe un cupon con ese codigo.");
        }

        c.Codigo = codigo;
        c.Tipo = dto.Tipo;
        c.Valor = dto.Valor;
        c.MontoMinimo = dto.MontoMinimo;
        c.Activo = dto.Activo;
        c.FechaInicio = dto.FechaInicio;
        c.FechaExpiracion = dto.FechaExpiracion;
        c.UsosMaximos = dto.UsosMaximos;
        c.Descripcion = dto.Descripcion?.Trim();

        await _db.SaveChangesAsync(ct);
        return Map(c);
    }

    public async Task EliminarAsync(Guid id, CancellationToken ct)
    {
        var c = await _db.Cupones.FindAsync(new object[] { id }, ct)
            ?? throw new NoEncontradoException("Cupon no encontrado");

        // Pedido.CuponId usa OnDelete(SetNull): borrar el cupon no rompe los pedidos.
        _db.Cupones.Remove(c);
        await _db.SaveChangesAsync(ct);
    }

    private static CuponAdminDto Map(Cupon c) => new(
        c.Id,
        c.Codigo,
        c.Tipo,
        c.Valor,
        c.MontoMinimo,
        c.Activo,
        c.FechaInicio,
        c.FechaExpiracion,
        c.UsosMaximos,
        c.UsosActuales,
        c.Descripcion,
        c.FechaCreacion);
}
