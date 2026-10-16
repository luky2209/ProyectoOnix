using Microsoft.EntityFrameworkCore;
using Onyx.Api.DTOs.Admin;
using Onyx.Domain.Common;
using Onyx.Domain.Entities;
using Onyx.Domain.Enums;
using Onyx.Infrastructure.Persistence;

namespace Onyx.Api.Services;

public interface IAdminPedidosService
{
    Task<IReadOnlyList<PedidoAdminDto>> ListarAsync(EstadoPedido? estado, CancellationToken ct);
    Task<PedidoAdminDto?> ObtenerAsync(Guid id, CancellationToken ct);
    Task<PedidoAdminDto> CambiarEstadoAsync(Guid id, EstadoPedido estado, CancellationToken ct);
    Task<int> ContarPendientesAsync(CancellationToken ct);
}

public sealed class AdminPedidosService : IAdminPedidosService
{
    private readonly OnyxDbContext _db;

    public AdminPedidosService(OnyxDbContext db)
    {
        _db = db;
    }

    public async Task<IReadOnlyList<PedidoAdminDto>> ListarAsync(EstadoPedido? estado, CancellationToken ct)
    {
        var consulta = _db.Pedidos.AsNoTracking().Include(p => p.Usuario).AsQueryable();
        if (estado.HasValue)
        {
            consulta = consulta.Where(p => p.Estado == estado.Value);
        }

        var pedidos = await consulta.OrderByDescending(p => p.Fecha).ToListAsync(ct);
        return pedidos.Select(Map).ToList();
    }

    public async Task<PedidoAdminDto?> ObtenerAsync(Guid id, CancellationToken ct)
    {
        var p = await _db.Pedidos.AsNoTracking().Include(x => x.Usuario).FirstOrDefaultAsync(x => x.Id == id, ct);
        return p is null ? null : Map(p);
    }

    public async Task<PedidoAdminDto> CambiarEstadoAsync(Guid id, EstadoPedido estado, CancellationToken ct)
    {
        var p = await _db.Pedidos
            .Include(x => x.Usuario)
            .Include(x => x.Items)
            .FirstOrDefaultAsync(x => x.Id == id, ct)
            ?? throw new NoEncontradoException("Pedido no encontrado");

        if (!Pedido.EsTransicionValida(p.Estado, estado))
        {
            throw new ConflictoException($"No se puede pasar de {p.Estado} a {estado}.");
        }

        // Al cancelar, se devuelve el stock reservado en la creacion del pedido.
        // Se usa la transicion como guarda: Cancelado es estado final, no se repite.
        if (estado == EstadoPedido.Cancelado)
        {
            var idsVariantes = p.Items.Select(i => i.ProductoVarianteId).Distinct().ToList();
            var variantes = await _db.ProductoVariantes
                .Where(v => idsVariantes.Contains(v.Id))
                .ToDictionaryAsync(v => v.Id, ct);

            foreach (var item in p.Items)
            {
                if (variantes.TryGetValue(item.ProductoVarianteId, out var variante))
                {
                    variante.Stock += item.Cantidad;
                }
            }
        }

        p.Estado = estado;

        try
        {
            await _db.SaveChangesAsync(ct);
        }
        catch (DbUpdateConcurrencyException)
        {
            throw new ConflictoException("El stock cambio mientras se actualizaba el pedido. Reintenta.");
        }

        return Map(p);
    }

    private static PedidoAdminDto Map(Pedido p) => new(
        p.Id,
        p.Numero,
        p.UsuarioId,
        p.Usuario.Email,
        (p.Usuario.Nombre + " " + p.Usuario.Apellido).Trim(),
        p.Estado,
        p.Subtotal,
        p.Descuento,
        p.Total,
        p.CodigoCupon,
        p.Fecha,
        EstadosPermitidos: Enum.GetValues<EstadoPedido>()
            .Where(e => Pedido.EsTransicionValida(p.Estado, e))
            .ToList());

    public async Task<int> ContarPendientesAsync(CancellationToken ct)
    {
        return await _db.Pedidos
            .AsNoTracking()
            .Where(p => p.Estado == EstadoPedido.Pendiente)
            .CountAsync(ct);
    }
}
