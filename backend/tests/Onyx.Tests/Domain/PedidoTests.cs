using Onyx.Domain.Entities;
using Onyx.Domain.Enums;

namespace Onyx.Tests.Domain;

/// <summary>
/// Transiciones de estado del pedido: Pendiente -> Pagado -> Completado, con la
/// posibilidad de cancelar mientras no este completado. Completado y Cancelado son
/// estados finales. La cancelacion, ademas, devuelve el stock (probado en la API).
/// </summary>
public class PedidoTests
{
    [Theory]
    [InlineData(EstadoPedido.Pendiente, EstadoPedido.Pagado)]
    [InlineData(EstadoPedido.Pendiente, EstadoPedido.Cancelado)]
    [InlineData(EstadoPedido.Pagado, EstadoPedido.Completado)]
    [InlineData(EstadoPedido.Pagado, EstadoPedido.Cancelado)]
    public void TransicionesValidas(EstadoPedido actual, EstadoPedido nuevo)
    {
        Assert.True(Pedido.EsTransicionValida(actual, nuevo));
    }

    [Theory]
    [InlineData(EstadoPedido.Pendiente, EstadoPedido.Completado)]
    [InlineData(EstadoPedido.Completado, EstadoPedido.Cancelado)]
    [InlineData(EstadoPedido.Completado, EstadoPedido.Pagado)]
    [InlineData(EstadoPedido.Cancelado, EstadoPedido.Pagado)]
    [InlineData(EstadoPedido.Pendiente, EstadoPedido.Pendiente)]
    [InlineData(EstadoPedido.Pagado, EstadoPedido.Pagado)]
    public void TransicionesInvalidas(EstadoPedido actual, EstadoPedido nuevo)
    {
        Assert.False(Pedido.EsTransicionValida(actual, nuevo));
    }

    [Fact]
    public void NuevoPedido_ArrancaPendiente()
    {
        Assert.Equal(EstadoPedido.Pendiente, new Pedido().Estado);
    }
}
