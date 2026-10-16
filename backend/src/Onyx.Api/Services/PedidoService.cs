using Microsoft.EntityFrameworkCore;
using Onyx.Api.DTOs.Pedidos;
using Onyx.Domain.Common;
using Onyx.Domain.Entities;
using Onyx.Domain.Enums;
using Onyx.Infrastructure.Persistence;

namespace Onyx.Api.Services;

public sealed class PedidoService : IPedidoService
{
    private readonly OnyxDbContext _context;

    public PedidoService(OnyxDbContext context)
    {
        _context = context;
    }

    public async Task<ResumenPedidoDto> CalcularAsync(CalcularPedidoRequest request, CancellationToken cancellationToken)
    {
        var ahora = DateTime.UtcNow;

        // S-01: agrupar variantes repetidas para evitar sobrevender.
        var itemsAgregados = request.Items
            .GroupBy(i => i.ProductoVarianteId)
            .Select(g => new ItemCarritoRequest(g.Key, g.Sum(x => x.Cantidad)))
            .ToList();

        // Cargar cupon si existe
        Cupon? cupon = null;
        if (!string.IsNullOrWhiteSpace(request.CodigoCupon))
        {
            cupon = await _context.Cupones
                .AsNoTracking()
                .FirstOrDefaultAsync(c => c.Codigo == request.CodigoCupon.Trim(), cancellationToken);
        }

        // Cargar variantes
        var idsVariantes = itemsAgregados.Select(i => i.ProductoVarianteId).Distinct().ToList();
        var variantes = await _context.ProductoVariantes
            .AsNoTracking()
            .Include(v => v.Producto)
            .Where(v => idsVariantes.Contains(v.Id))
            .ToDictionaryAsync(v => v.Id, cancellationToken);

        var itemsCalculados = new List<ItemCarritoDto>(itemsAgregados.Count);
        decimal subtotal = 0m;

        foreach (var itemReq in itemsAgregados)
        {
            if (!variantes.TryGetValue(itemReq.ProductoVarianteId, out var v))
            {
                throw new NoEncontradoException("Una de las variantes seleccionadas no existe.");
            }

            if (!v.Activo)
            {
                throw new ConflictoException($"La variante {v.Sku} no esta activa.");
            }

            var producto = v.Producto;
            if (producto == null || !producto.Activo)
            {
                throw new ConflictoException("El producto asociado a una variante no esta disponible.");
            }

            var disponible = v.Stock >= itemReq.Cantidad;
            var precioLista = v.PrecioOverride ?? producto.Precio;
            var precioFinal = Producto.CalcularPrecioFinal(precioLista, producto.DescuentoPorcentaje);
            var subtotalItem = precioFinal * itemReq.Cantidad;
            subtotal += subtotalItem;

            itemsCalculados.Add(new ItemCarritoDto(
                v.Id,
                producto.Nombre,
                v.Talle,
                v.Color,
                itemReq.Cantidad,
                precioFinal,
                Math.Round(subtotalItem, 2, MidpointRounding.AwayFromZero),
                v.Stock,
                disponible));
        }

        // Evaluar cupon
        decimal descuento = 0m;
        bool cuponValido = false;
        string? mensajeCupon = null;
        string? codigoCuponUsado = null;

        if (cupon != null)
        {
            var evaluacion = cupon.Evaluar(ahora, subtotal);
            if (evaluacion.Valido)
            {
                descuento = evaluacion.DescuentoAplicado;
                cuponValido = true;
                codigoCuponUsado = cupon.Codigo;
            }
            else
            {
                mensajeCupon = evaluacion.Motivo switch
                {
                    MotivoCuponInvalido.Inactivo => "El cupon no esta activo.",
                    MotivoCuponInvalido.FueraDeVigencia => "El cupon no esta vigente.",
                    MotivoCuponInvalido.MontoMinimoNoAlcanzado => "El monto minimo para aplicar este cupon no se alcanza.",
                    MotivoCuponInvalido.SinUsosDisponibles => "El cupon ya no tiene usos disponibles.",
                    _ => "El cupon no es aplicable."
                };
            }
        }

        subtotal = Math.Round(subtotal, 2, MidpointRounding.AwayFromZero);
        descuento = Math.Round(descuento, 2, MidpointRounding.AwayFromZero);
        var total = Math.Round(subtotal - descuento, 2, MidpointRounding.AwayFromZero);
        if (total < 0) total = 0;

        var resumen = new ResumenPedidoDto(
            itemsCalculados,
            subtotal,
            descuento,
            codigoCuponUsado,
            cuponValido,
            mensajeCupon,
            Impuestos.CalcularNeto(total),
            Impuestos.CalcularIva(total),
            (int)Impuestos.TasaIva,
            total);

        return resumen;
    }

    public async Task<PedidoResumenDto> CrearAsync(CrearPedidoRequest request, Guid usuarioId, CancellationToken cancellationToken)
    {
        // Obtener usuario y verificar email verificado
        var usuario = await _context.Usuarios
            .FirstOrDefaultAsync(u => u.Id == usuarioId, cancellationToken);
        if (usuario is null || !usuario.Activo)
        {
            throw new AccesoDenegadoException("Usuario inactivo.");
        }
        if (!usuario.EmailVerificado)
        {
            throw new AccesoDenegadoException("Para comprar es necesario verificar tu email.");
        }

        // Recalcular para obtener datos confiables (root-cause: nunca confiar en front)
        var resumen = await CalcularAsync(new CalcularPedidoRequest(request.Items, request.CodigoCupon), cancellationToken);
        if (resumen.Items.Any(i => !i.Disponible))
        {
            throw new ConflictoException("Hay productos sin stock suficiente.");
        }

        Cupon? cupon = null;
        if (!string.IsNullOrWhiteSpace(resumen.CodigoCupon) && resumen.CuponValido)
        {
            cupon = await _context.Cupones
                .FirstOrDefaultAsync(c => c.Codigo == resumen.CodigoCupon, cancellationToken);
            // Incrementar usos de forma segura (S-07): validar limite antes de guardar.
            if (cupon != null)
            {
                if (cupon.UsosMaximos > 0 && cupon.UsosActuales + 1 > cupon.UsosMaximos)
                {
                    throw new ConflictoException("El cupon ya no tiene usos disponibles.");
                }
                cupon.UsosActuales++;
            }
        }

        // Cargar variantes para decrementar stock (tracking)
        var idsVariantes = resumen.Items.Select(i => i.VarianteId).Distinct().ToList();
        var variantes = await _context.ProductoVariantes
            .Where(v => idsVariantes.Contains(v.Id))
            .Include(v => v.Producto)
            .ToListAsync(cancellationToken);
        var dictVariantes = variantes.ToDictionary(v => v.Id);

        // Crear pedido
        var pedido = new Pedido
        {
            UsuarioId = usuarioId,
            Numero = await ObtenerSiguienteNumeroAsync(cancellationToken),
            Estado = EstadoPedido.Pendiente,
            CuponId = cupon?.Id,
            CodigoCupon = cupon?.Codigo,
            Subtotal = resumen.Subtotal,
            Descuento = resumen.Descuento,
            Total = resumen.Total,
            NombreEnvio = request.Envio.NombreEnvio,
            Calle = request.Envio.Calle,
            Ciudad = request.Envio.Ciudad,
            CodigoPostal = request.Envio.CodigoPostal,
            Provincia = request.Envio.Provincia,
            Telefono = request.Envio.Telefono,
            Fecha = DateTime.UtcNow
        };
        _context.Pedidos.Add(pedido);

        // Items y decremento stock
        foreach (var it in resumen.Items)
        {
            var v = dictVariantes[it.VarianteId];
            if (v.Stock < it.Cantidad)
            {
                throw new ConflictoException("El stock cambio mientras procesabas el pedido. Reintenta.");
            }
            v.Stock -= it.Cantidad;
            pedido.Items.Add(new PedidoItem
            {
                ProductoVarianteId = v.Id,
                NombreProducto = it.ProductoNombre,
                Talle = it.Talle,
                Color = it.Color,
                Cantidad = it.Cantidad,
                PrecioUnitario = it.PrecioUnitario,
                Subtotal = it.Subtotal
            });
        }

        // Pago simulado
        EstadoPago estadoPago;
        switch (request.MetodoPago)
        {
            case MetodoPago.Tarjeta:
            case MetodoPago.MercadoPago:
                estadoPago = EstadoPago.Aprobado;
                pedido.Estado = EstadoPedido.Pagado;
                break;
            case MetodoPago.Transferencia:
            case MetodoPago.Efectivo:
                estadoPago = EstadoPago.Pendiente;
                break;
            default:
                estadoPago = EstadoPago.Pendiente;
                break;
        }

        var referencia = GenerarReferenciaPago(request.MetodoPago);
        _context.Pagos.Add(new Pago
        {
            PedidoId = pedido.Id,
            Metodo = request.MetodoPago,
            Estado = estadoPago,
            Monto = resumen.Total,
            Referencia = referencia,
            Fecha = DateTime.UtcNow
        });

        try
        {
            await _context.SaveChangesAsync(cancellationToken);
        }
        catch (DbUpdateConcurrencyException)
        {
            throw new ConflictoException("El stock cambio mientras procesabas el pedido. Reintentá.");
        }

        return new PedidoResumenDto(
            pedido.Id,
            pedido.Numero,
            pedido.Fecha,
            pedido.Estado.ToString(),
            pedido.Total,
            pedido.Items.Sum(i => i.Cantidad));
    }

    public async Task<IReadOnlyList<PedidoResumenDto>> ListarPorUsuarioAsync(Guid usuarioId, CancellationToken cancellationToken)
    {
        return await _context.Pedidos
            .AsNoTracking()
            .Where(p => p.UsuarioId == usuarioId)
            .OrderByDescending(p => p.Fecha)
            .Select(p => new PedidoResumenDto(
                p.Id,
                p.Numero,
                p.Fecha,
                p.Estado.ToString(),
                p.Total,
                p.Items.Sum(i => (int?)i.Cantidad) ?? 0))
            .ToListAsync(cancellationToken);
    }

    public async Task<PedidoDetalleDto?> ObtenerPorIdAsync(Guid id, Guid usuarioId, bool esAdminOEmpleado, CancellationToken cancellationToken)
    {
        var pedido = await _context.Pedidos
            .AsNoTracking()
            .Include(p => p.Items)
            .Include(p => p.Pago)
            .FirstOrDefaultAsync(p => p.Id == id, cancellationToken);
        if (pedido == null) return null;
        if (!esAdminOEmpleado && pedido.UsuarioId != usuarioId)
        {
            throw new AccesoDenegadoException("No tenes permiso para ver este pedido.");
        }

        var items = pedido.Items.Select(i => new ItemCarritoDto(
            i.ProductoVarianteId,
            i.NombreProducto,
            i.Talle,
            i.Color,
            i.Cantidad,
            i.PrecioUnitario,
            i.Subtotal,
            0,
            true)).ToList();

        var envio = new DatosEnvioRequest(
            pedido.NombreEnvio,
            pedido.Calle,
            pedido.Ciudad,
            pedido.CodigoPostal,
            pedido.Provincia,
            pedido.Telefono);

        PagoDto? pago = null;
        if (pedido.Pago != null)
        {
            pago = new PagoDto(
                pedido.Pago.Metodo,
                pedido.Pago.Estado.ToString(),
                pedido.Pago.Monto,
                pedido.Pago.Referencia);
        }

        return new PedidoDetalleDto(
            pedido.Id,
            pedido.Numero,
            pedido.Fecha,
            pedido.Estado.ToString(),
            pedido.Subtotal,
            pedido.Descuento,
            pedido.Neto,
            pedido.Iva,
            pedido.Total,
            pedido.CodigoCupon,
            envio,
            pago,
            items);
    }

    private async Task<string> ObtenerSiguienteNumeroAsync(CancellationToken cancellationToken)
    {
        var valor = await _context.Database.SqlQuery<long>($"SELECT nextval('pedido_numero_seq') AS \"Value\"")
            .SingleAsync(cancellationToken);
        return $"ONX-{valor:D6}";
    }

    private static string GenerarReferenciaPago(MetodoPago metodo)
    {
        var sufijo = Guid.NewGuid().ToString("N")[..8].ToUpperInvariant();
        return metodo switch
        {
            MetodoPago.Tarjeta => $"TAR-{DateTime.UtcNow:yyMMdd}-{sufijo}",
            MetodoPago.MercadoPago => $"MP-{DateTime.UtcNow:yyMMdd}-{sufijo}",
            MetodoPago.Transferencia => $"TRA-{DateTime.UtcNow:yyMMdd}-{sufijo}",
            MetodoPago.Efectivo => $"EFE-{DateTime.UtcNow:yyMMdd}-{sufijo}",
            _ => $"PAY-{DateTime.UtcNow:yyMMdd}-{sufijo}"
        };
    }
}
