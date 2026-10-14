using Onyx.Domain.Common;

namespace Onyx.Domain.Entities;

/// <summary>Resena de un producto. Solo pueden dejarla compradores, y la modera el admin.</summary>
public class Resena : EntidadBase
{
    public Guid ProductoId { get; set; }
    public Producto Producto { get; set; } = null!;

    public Guid UsuarioId { get; set; }
    public Usuario Usuario { get; set; } = null!;

    /// <summary>Pedido que comprueba que el usuario compro el producto.</summary>
    public Guid? PedidoId { get; set; }

    /// <summary>Puntaje de 1 a 5.</summary>
    public int Puntaje { get; set; }

    public string? Comentario { get; set; }

    /// <summary>El admin debe aprobarla para que se publique.</summary>
    public bool Aprobada { get; set; }

    public DateTime Fecha { get; set; } = DateTime.UtcNow;
}
