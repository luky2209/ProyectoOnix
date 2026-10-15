namespace Onyx.Domain.Common;

/// <summary>Constantes y calculos relacionados a impuestos para el checkout.</summary>
public static class Impuestos
{
    /// <summary>Tasa de IVA (Argentina): 21%.</summary>
    public const decimal TasaIva = 21m;

    /// <summary>
    /// Calcula el importe de IVA a partir de un total que ya incluye IVA.
    /// La formula es: IVA = TotalConIva - (TotalConIva / (1 + Tasa/100)).
    /// </summary>
    public static decimal CalcularIva(decimal totalConIva)
    {
        if (totalConIva <= 0)
        {
            return 0m;
        }

        var factor = 1m + TasaIva / 100m;
        var neto = totalConIva / factor;
        var iva = totalConIva - neto;
        return Math.Round(iva, 2, MidpointRounding.AwayFromZero);
    }

    /// <summary>Calcula el neto a partir de un total que ya incluye IVA.</summary>
    public static decimal CalcularNeto(decimal totalConIva)
    {
        if (totalConIva <= 0)
        {
            return 0m;
        }

        var factor = 1m + TasaIva / 100m;
        var neto = totalConIva / factor;
        return Math.Round(neto, 2, MidpointRounding.AwayFromZero);
    }
}
