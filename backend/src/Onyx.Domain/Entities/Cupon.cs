using Onyx.Domain.Common;
using Onyx.Domain.Enums;

namespace Onyx.Domain.Entities;

/// <summary>Cupon de descuento creado por el administrador.</summary>
public class Cupon : EntidadBase
{
    public string Codigo { get; set; } = string.Empty;
    public TipoCupon Tipo { get; set; }

    /// <summary>Porcentaje (0-100) o monto fijo en pesos, segun el Tipo.</summary>
    public decimal Valor { get; set; }

    public bool Activo { get; set; } = true;
    public DateTime FechaCreacion { get; set; } = DateTime.UtcNow;
}
