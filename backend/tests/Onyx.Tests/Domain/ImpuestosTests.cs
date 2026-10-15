using Onyx.Domain.Common;

namespace Onyx.Tests.Domain;

/// <summary>
/// IVA: el total del pedido ya lo incluye. Se deriva el neto y el IVA con la formula
/// Total - (Total / (1 + 21/100)), redondeando a 2 decimales.
/// </summary>
public class ImpuestosTests
{
    [Fact]
    public void TasaIva_Es21()
    {
        Assert.Equal(21m, Impuestos.TasaIva);
    }

    [Fact]
    public void CalcularIva_De121_Es21()
    {
        Assert.Equal(21m, Impuestos.CalcularIva(121m));
    }

    [Fact]
    public void CalcularNeto_De121_Es100()
    {
        Assert.Equal(100m, Impuestos.CalcularNeto(121m));
    }

    [Fact]
    public void NetoMasIva_ReconstruyeElTotal()
    {
        const decimal total = 12345.67m;

        var neto = Impuestos.CalcularNeto(total);
        var iva = Impuestos.CalcularIva(total);

        Assert.Equal(total, neto + iva);
    }

    [Theory]
    [InlineData(0)]
    [InlineData(-100)]
    public void TotalNoPositivo_DevuelveCero(decimal total)
    {
        Assert.Equal(0m, Impuestos.CalcularIva(total));
        Assert.Equal(0m, Impuestos.CalcularNeto(total));
    }
}
