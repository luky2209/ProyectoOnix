using Onyx.Domain.Entities;
using Onyx.Domain.Enums;

namespace Onyx.Tests.Domain;

/// <summary>
/// Una resena nueva nace Pendiente: solo se publica cuando el admin la aprueba.
/// </summary>
public class ResenaTests
{
    [Fact]
    public void NuevaResena_ArrancaPendiente()
    {
        var resena = new Resena();

        Assert.Equal(EstadoResena.Pendiente, resena.Estado);
    }

    [Fact]
    public void ModerarCambiaElEstado()
    {
        var resena = new Resena();

        resena.Estado = EstadoResena.Aprobada;

        Assert.Equal(EstadoResena.Aprobada, resena.Estado);
    }
}
