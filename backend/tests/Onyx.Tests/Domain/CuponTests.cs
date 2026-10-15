using Onyx.Domain.Entities;
using Onyx.Domain.Enums;

namespace Onyx.Tests.Domain;

/// <summary>
/// Reglas de cupones: vigencia, minimo, usos y tope del descuento. La evaluacion
/// devuelve un motivo cuando no aplica, para poder explicarlo al cliente.
/// </summary>
public class CuponTests
{
    private static readonly DateTime Ahora = new(2026, 6, 15, 12, 0, 0, DateTimeKind.Utc);

    private static Cupon CuponPorcentaje(decimal valor) => new()
    {
        Codigo = "TEST10",
        Tipo = TipoCupon.Porcentaje,
        Valor = valor,
        Activo = true
    };

    private static Cupon CuponFijo(decimal valor) => new()
    {
        Codigo = "TESTFIJO",
        Tipo = TipoCupon.MontoFijo,
        Valor = valor,
        Activo = true
    };

    [Fact]
    public void Porcentaje_AplicaSobreElSubtotal()
    {
        var cupon = CuponPorcentaje(10m);

        var evaluacion = cupon.Evaluar(Ahora, 1000m);

        Assert.True(evaluacion.Valido);
        Assert.Null(evaluacion.Motivo);
        Assert.Equal(100m, evaluacion.DescuentoAplicado);
    }

    [Fact]
    public void MontoFijo_NoSuperaElSubtotal()
    {
        var cupon = CuponFijo(50000m);

        var evaluacion = cupon.Evaluar(Ahora, 20000m);

        Assert.True(evaluacion.Valido);
        Assert.Equal(20000m, evaluacion.DescuentoAplicado);
    }

    [Fact]
    public void Inactivo_NoAplica()
    {
        var cupon = CuponPorcentaje(10m);
        cupon.Activo = false;

        var evaluacion = cupon.Evaluar(Ahora, 1000m);

        Assert.False(evaluacion.Valido);
        Assert.Equal(MotivoCuponInvalido.Inactivo, evaluacion.Motivo);
    }

    [Fact]
    public void AntesDelInicio_NoAplica()
    {
        var cupon = CuponPorcentaje(10m);
        cupon.FechaInicio = Ahora.AddDays(1);

        Assert.Equal(MotivoCuponInvalido.FueraDeVigencia, cupon.Evaluar(Ahora, 1000m).Motivo);
    }

    [Fact]
    public void Vencido_NoAplica()
    {
        var cupon = CuponPorcentaje(10m);
        cupon.FechaExpiracion = Ahora.AddDays(-1);

        Assert.Equal(MotivoCuponInvalido.FueraDeVigencia, cupon.Evaluar(Ahora, 1000m).Motivo);
    }

    [Fact]
    public void SinUsosDisponibles_NoAplica()
    {
        var cupon = CuponPorcentaje(10m);
        cupon.UsosMaximos = 3;
        cupon.UsosActuales = 3;

        Assert.Equal(MotivoCuponInvalido.SinUsosDisponibles, cupon.Evaluar(Ahora, 1000m).Motivo);
    }

    [Fact]
    public void BajoElMontoMinimo_NoAplica()
    {
        var cupon = CuponPorcentaje(10m);
        cupon.MontoMinimo = 5000m;

        Assert.Equal(MotivoCuponInvalido.MontoMinimoNoAlcanzado, cupon.Evaluar(Ahora, 4999m).Motivo);
    }

    [Fact]
    public void JustoEnElMontoMinimo_Aplica()
    {
        var cupon = CuponPorcentaje(10m);
        cupon.MontoMinimo = 5000m;

        Assert.True(cupon.Evaluar(Ahora, 5000m).Valido);
    }

    [Fact]
    public void PorcentajeCien_DescuentaTodoElSubtotal()
    {
        var cupon = CuponPorcentaje(100m);

        Assert.Equal(1000m, cupon.Evaluar(Ahora, 1000m).DescuentoAplicado);
    }

    [Fact]
    public void SubtotalNoPositivo_DescuentoCero()
    {
        Assert.Equal(0m, CuponPorcentaje(10m).CalcularDescuento(0m));
    }
}
