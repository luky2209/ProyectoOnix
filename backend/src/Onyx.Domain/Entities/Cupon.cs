using System.ComponentModel.DataAnnotations.Schema;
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

    public DateTime? FechaInicio { get; set; }
    public DateTime? FechaExpiracion { get; set; }

    /// <summary>Monto minimo de compra para aplicar el cupon.</summary>
    public decimal MontoMinimo { get; set; }

    public int? UsosMaximos { get; set; }
    public int UsosActuales { get; set; }

    public string? Descripcion { get; set; }
    public DateTime FechaCreacion { get; set; } = DateTime.UtcNow;

    /// <summary>Evalua si el cupon es vigente para un subtotal dado, en la fecha indicada.</summary>
    public CuponEvaluacion Evaluar(DateTime ahora, decimal subtotal)
    {
        if (!Activo)
        {
            return CuponEvaluacion.NoAplicable(MotivoCuponInvalido.Inactivo);
        }

        if (FechaInicio.HasValue && ahora < FechaInicio.Value)
        {
            return CuponEvaluacion.NoAplicable(MotivoCuponInvalido.FueraDeVigencia);
        }

        if (FechaExpiracion.HasValue && ahora > FechaExpiracion.Value)
        {
            return CuponEvaluacion.NoAplicable(MotivoCuponInvalido.FueraDeVigencia);
        }

        if (UsosMaximos.HasValue && UsosActuales >= UsosMaximos.Value)
        {
            return CuponEvaluacion.NoAplicable(MotivoCuponInvalido.SinUsosDisponibles);
        }

        if (subtotal < MontoMinimo)
        {
            return CuponEvaluacion.NoAplicable(MotivoCuponInvalido.MontoMinimoNoAlcanzado);
        }

        var descuento = CalcularDescuento(subtotal);
        if (descuento < 0)
        {
            descuento = 0;
        }

        return CuponEvaluacion.Aplicable(Math.Round(descuento, 2, MidpointRounding.AwayFromZero));
    }

    /// <summary>Calcula el descuento bruto sin validar vigencia (solo formula).</summary>
    public decimal CalcularDescuento(decimal subtotal)
    {
        if (subtotal <= 0)
        {
            return 0m;
        }

        return Tipo switch
        {
            TipoCupon.Porcentaje => Math.Min(subtotal * (Valor / 100m), subtotal),
            TipoCupon.MontoFijo => Math.Min(Valor, subtotal),
            _ => 0m
        };
    }
}
