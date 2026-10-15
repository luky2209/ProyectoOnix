using System.ComponentModel.DataAnnotations.Schema;
using Onyx.Domain.Common;
using Onyx.Domain.Enums;

namespace Onyx.Domain.Entities;

/// <summary>Pedido realizado por un cliente.</summary>
public class Pedido : EntidadBase
{
    /// <summary>Numero de pedido visible (ej: ONX-000123).</summary>
    public string Numero { get; set; } = string.Empty;

    public Guid UsuarioId { get; set; }
    public Usuario Usuario { get; set; } = null!;

    public EstadoPedido Estado { get; set; } = EstadoPedido.Pendiente;

    public Guid? CuponId { get; set; }
    public Cupon? Cupon { get; set; }
    public string? CodigoCupon { get; set; }

    public decimal Subtotal { get; set; }
    public decimal Descuento { get; set; }
    public decimal Total { get; set; }

    [NotMapped]
    public decimal Neto => Impuestos.CalcularNeto(Total);

    [NotMapped]
    public decimal Iva => Impuestos.CalcularIva(Total);

    [NotMapped]
    public int IvaPorcentaje => (int)Impuestos.TasaIva;

    public DateTime Fecha { get; set; } = DateTime.UtcNow;

    // Datos de entrega (demo)
    public string NombreEnvio { get; set; } = string.Empty;
    public string Calle { get; set; } = string.Empty;
    public string Ciudad { get; set; } = string.Empty;
    public string CodigoPostal { get; set; } = string.Empty;
    public string Provincia { get; set; } = string.Empty;
    public string? Telefono { get; set; }

    // Navegacion
    public ICollection<PedidoItem> Items { get; set; } = new List<PedidoItem>();
    public Pago? Pago { get; set; }

    /// <summary>
    /// Flujo de estados permitido: Pendiente -> Pagado -> Completado.
    /// Se puede cancelar mientras no este Completado ni ya Cancelado.
    /// Estado final: Completado y Cancelado no admiten mas cambios.
    /// Fuente unica de verdad de las transiciones (evita reglas duplicadas).
    /// </summary>
    public static bool EsTransicionValida(EstadoPedido actual, EstadoPedido nuevo)
    {
        if (actual == nuevo)
        {
            return false;
        }

        return actual switch
        {
            EstadoPedido.Pendiente => nuevo is EstadoPedido.Pagado or EstadoPedido.Cancelado,
            EstadoPedido.Pagado => nuevo is EstadoPedido.Completado or EstadoPedido.Cancelado,
            _ => false
        };
    }
}
