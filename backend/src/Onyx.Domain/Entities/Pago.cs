using Onyx.Domain.Common;
using Onyx.Domain.Enums;

namespace Onyx.Domain.Entities;

/// <summary>Pago simulado asociado a un pedido.</summary>
public class Pago : EntidadBase
{
    public Guid PedidoId { get; set; }
    public Pedido Pedido { get; set; } = null!;

    public MetodoPago Metodo { get; set; }
    public EstadoPago Estado { get; set; } = EstadoPago.Pendiente;
    public decimal Monto { get; set; }

    /// <summary>Referencia externa del pago (ej: id de la pasarela simulada).</summary>
    public string? Referencia { get; set; }

    public DateTime Fecha { get; set; } = DateTime.UtcNow;
}
