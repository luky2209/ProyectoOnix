using Onyx.Domain.Entities;

namespace Onyx.Tests.Domain;

/// <summary>
/// Reglas de precio del catalogo: el precio final aplica el descuento del producto
/// y se redondea a 2 decimales (alejandose de cero).
/// </summary>
public class ProductoTests
{
    [Fact]
    public void PrecioFinal_SinDescuento_EsIgualAlPrecioDeLista()
    {
        var producto = new Producto { Precio = 15999m, DescuentoPorcentaje = 0 };

        Assert.Equal(15999m, producto.PrecioFinal);
    }

    [Fact]
    public void PrecioFinal_ConDescuento_AplicaElPorcentaje()
    {
        var producto = new Producto { Precio = 54999m, DescuentoPorcentaje = 25 };

        Assert.Equal(41249.25m, producto.PrecioFinal);
    }

    [Fact]
    public void PrecioFinal_RedondeaADosDecimales()
    {
        var producto = new Producto { Precio = 100.01m, DescuentoPorcentaje = 10 };

        // 100.01 * 0.90 = 90.009 -> 90.01
        Assert.Equal(90.01m, producto.PrecioFinal);
    }

    [Fact]
    public void EnOferta_EsVerdaderoSoloConDescuentoMayorACero()
    {
        Assert.False(new Producto { DescuentoPorcentaje = 0 }.EnOferta);
        Assert.True(new Producto { DescuentoPorcentaje = 1 }.EnOferta);
    }

    [Fact]
    public void CalcularPrecioFinal_EsLaUnicaFuenteDeLaFormula()
    {
        var producto = new Producto { Precio = 20000m, DescuentoPorcentaje = 15 };

        Assert.Equal(Producto.CalcularPrecioFinal(20000m, 15), producto.PrecioFinal);
    }

    [Fact]
    public void CalcularPrecioFinal_SinDescuento_DevuelveElPrecioDeLista()
    {
        Assert.Equal(9999.99m, Producto.CalcularPrecioFinal(9999.99m, 0));
    }

    [Fact]
    public void CalcularPrecioFinal_ConDescuentoCien_EsCero()
    {
        Assert.Equal(0m, Producto.CalcularPrecioFinal(19999m, 100));
    }
}
