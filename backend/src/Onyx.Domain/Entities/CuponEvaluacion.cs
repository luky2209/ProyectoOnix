namespace Onyx.Domain.Entities;

public enum MotivoCuponInvalido
{
    NoExiste,
    Inactivo,
    FueraDeVigencia,
    MontoMinimoNoAlcanzado,
    SinUsosDisponibles
}

/// <summary>Resultado de evaluar la vigencia y aplicabilidad de un cupon.</summary>
public sealed record CuponEvaluacion(
    bool Valido,
    MotivoCuponInvalido? Motivo,
    decimal DescuentoAplicado)
{
    public static CuponEvaluacion NoAplicable(MotivoCuponInvalido motivo) =>
        new(false, motivo, 0m);

    public static CuponEvaluacion Aplicable(decimal descuento) =>
        new(true, null, descuento);
}
