using Microsoft.EntityFrameworkCore;
using Onyx.Api.DTOs.Catalogo;
using Onyx.Api.DTOs.Resenas;
using Onyx.Domain.Common;
using Onyx.Domain.Entities;
using Onyx.Domain.Enums;
using Onyx.Infrastructure.Persistence;

namespace Onyx.Api.Services;

public interface IResenaService
{
    Task<ResenaDto> CrearAsync(Guid usuarioId, CrearResenaRequest request, CancellationToken ct);
}

/// <summary>
/// Alta de resenas. La regla de negocio: solo puede resenar quien COMPRO el producto
/// (con un pedido pagado o completado) y una sola vez por producto.
/// </summary>
public sealed class ResenaService : IResenaService
{
    private readonly OnyxDbContext _db;

    public ResenaService(OnyxDbContext db)
    {
        _db = db;
    }

    public async Task<ResenaDto> CrearAsync(Guid usuarioId, CrearResenaRequest request, CancellationToken ct)
    {
        var producto = await _db.Productos
            .Where(p => p.Id == request.ProductoId)
            .Select(p => new { p.Id, p.Nombre })
            .FirstOrDefaultAsync(ct)
            ?? throw new NoEncontradoException("Producto no encontrado");

        // Compra verificada: un pedido propio, pagado o completado, que incluya el producto.
        var pedidoId = await _db.Pedidos
            .Where(p => p.UsuarioId == usuarioId
                && (p.Estado == EstadoPedido.Pagado || p.Estado == EstadoPedido.Completado)
                && p.Items.Any(i => i.ProductoVariante.ProductoId == producto.Id))
            .OrderByDescending(p => p.Fecha)
            .Select(p => (Guid?)p.Id)
            .FirstOrDefaultAsync(ct);

        if (pedidoId is null)
        {
            throw new ConflictoException("Solo podes resenar productos que compraste.");
        }

        var yaReseno = await _db.Resenas
            .AnyAsync(r => r.ProductoId == producto.Id && r.UsuarioId == usuarioId, ct);
        if (yaReseno)
        {
            throw new ConflictoException("Ya dejaste una resena para este producto.");
        }

        var usuario = await _db.Usuarios
            .Where(u => u.Id == usuarioId)
            .Select(u => new { u.Nombre, u.Apellido })
            .FirstAsync(ct);

        var resena = new Resena
        {
            ProductoId = producto.Id,
            UsuarioId = usuarioId,
            PedidoId = pedidoId,
            Puntaje = request.Puntaje,
            Comentario = string.IsNullOrWhiteSpace(request.Comentario) ? null : request.Comentario.Trim(),
            Estado = EstadoResena.Pendiente,
            Fecha = DateTime.UtcNow
        };

        _db.Resenas.Add(resena);
        await _db.SaveChangesAsync(ct);

        return new ResenaDto(
            $"{usuario.Nombre} {usuario.Apellido}".Trim(),
            resena.Puntaje,
            resena.Comentario,
            resena.Fecha);
    }
}
