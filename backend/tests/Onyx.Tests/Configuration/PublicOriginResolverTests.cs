using Onyx.Api.Configuration;

namespace Onyx.Tests.Configuration;

/// <summary>
/// El origen del frontend alimenta CORS y la cookie SameSite=Strict. Si no coincide
/// con el dominio real, el login se rompe; por eso Render lo deduce de
/// RENDER_EXTERNAL_URL en vez de depender de copiar la URL a mano.
/// </summary>
public class PublicOriginResolverTests
{
    [Fact]
    public void Resolve_EnDesarrollo_MantieneLocalhost()
    {
        var origen = PublicOriginResolver.Resolve("http://localhost:5173", null);

        Assert.Equal("http://localhost:5173", origen);
    }

    [Fact]
    public void Resolve_EnRender_UsaLaUrlDeLaPlataforma()
    {
        var origen = PublicOriginResolver.Resolve(
            "http://localhost:5173",
            "https://onyx-demo.onrender.com/");

        Assert.Equal("https://onyx-demo.onrender.com", origen);
    }

    [Fact]
    public void Resolve_ConDominioPropio_RespetaElValorExplicito()
    {
        var origen = PublicOriginResolver.Resolve(
            "https://tienda.onix.com",
            "https://onyx-demo.onrender.com");

        Assert.Equal("https://tienda.onix.com", origen);
    }

    [Fact]
    public void Resolve_SinNingunOrigen_Falla()
    {
        Assert.Throws<InvalidOperationException>(
            () => PublicOriginResolver.Resolve(null, null));
    }

    [Fact]
    public void Resolve_ConUrlInvalida_Falla()
    {
        Assert.Throws<InvalidOperationException>(
            () => PublicOriginResolver.Resolve("onyx-sin-esquema", null));
    }
}
