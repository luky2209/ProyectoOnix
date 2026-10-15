using Onyx.Domain.Enums;

namespace Onyx.Api.DTOs.Pedidos;

public sealed record ItemCarritoRequest(
    Guid ProductoVarianteId,
    int Cantidad);

public sealed record DatosEnvioRequest(
    string NombreEnvio,
    string Calle,
    string Ciudad,
    string CodigoPostal,
    string Provincia,
    string? Telefono);

public sealed record DatosPagoRequest(
    string? NumeroTarjeta,
    string? Titular,
    string? Vencimiento,
    string? Cvv);

public sealed record CalcularPedidoRequest(
    List<ItemCarritoRequest> Items,
    string? CodigoCupon);

public sealed record CrearPedidoRequest(
    List<ItemCarritoRequest> Items,
    string? CodigoCupon,
    DatosEnvioRequest Envio,
    MetodoPago MetodoPago,
    DatosPagoRequest? Pago);

public sealed record ItemCarritoDto(
    Guid VarianteId,
    string ProductoNombre,
    string Talle,
    string Color,
    int Cantidad,
    decimal PrecioUnitario,
    decimal Subtotal,
    int StockDisponible,
    bool Disponible);

public sealed record ResumenPedidoDto(
    IReadOnlyList<ItemCarritoDto> Items,
    decimal Subtotal,
    decimal Descuento,
    string? CodigoCupon,
    bool CuponValido,
    string? MensajeCupon,
    decimal SubtotalNeto,
    decimal Iva,
    int IvaPorcentaje,
    decimal Total);

public sealed record PagoDto(
    MetodoPago Metodo,
    string Estado,
    decimal Monto,
    string? Referencia);

public sealed record PedidoResumenDto(
    Guid Id,
    string Numero,
    DateTime Fecha,
    string Estado,
    decimal Total,
    int CantidadItems);

public sealed record PedidoDetalleDto(
    Guid Id,
    string Numero,
    DateTime Fecha,
    string Estado,
    decimal Subtotal,
    decimal Descuento,
    decimal SubtotalNeto,
    decimal Iva,
    decimal Total,
    string? CodigoCupon,
    DatosEnvioRequest Envio,
    PagoDto? Pago,
    IReadOnlyList<ItemCarritoDto> Items);
