using Onyx.Domain.Common;

namespace Onyx.Domain.Entities;

/// <summary>
/// Linea de un pedido. Guarda una "foto" del nombre, talle, color y precio
/// al momento de la compra, para que el historial no cambie si luego se edita el producto.
/// </summary>
public class PedidoItem : EntidadBase
{
    public Guid PedidoId { get; set; }
    public Pedido Pedido { get; set; } = null!;

    public Guid ProductoVarianteId { get; set; }
    public ProductoVariante ProductoVariante { get; set; } = null!;

    public string NombreProducto { get; set; } = string.Empty;
    public string Talle { get; set; } = string.Empty;
    public string Color { get; set; } = string.Empty;

    public int Cantidad { get; set; }
    public decimal PrecioUnitario { get; set; }
    public decimal Subtotal { get; set; }
}
