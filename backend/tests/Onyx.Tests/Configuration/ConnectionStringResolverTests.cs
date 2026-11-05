using Npgsql;
using Onyx.Api.Configuration;

namespace Onyx.Tests.Configuration;

/// <summary>
/// La cadena de conexion llega desde variables de entorno del hosting. Estos tests
/// fijan que se acepten tanto el formato Npgsql como la URI postgresql:// de Neon,
/// que es lo que el proveedor entrega por defecto.
/// </summary>
public class ConnectionStringResolverTests
{
    [Fact]
    public void Resolve_ConUriDeNeon_DevuelveCadenaNpgsqlCompleta()
    {
        const string uri =
            "postgresql://neondb_owner:npg_AbC%40123@ep-cool-name-123456.us-east-2.aws.neon.tech/neondb" +
            "?sslmode=require&channel_binding=require";

        var resultado = ConnectionStringResolver.Resolve(uri);
        var builder = new NpgsqlConnectionStringBuilder(resultado);

        Assert.Equal("ep-cool-name-123456.us-east-2.aws.neon.tech", builder.Host);
        Assert.Equal(5432, builder.Port);
        Assert.Equal("neondb", builder.Database);
        Assert.Equal("neondb_owner", builder.Username);
        Assert.Equal("npg_AbC@123", builder.Password);
        Assert.Equal(SslMode.Require, builder.SslMode);
    }

    [Fact]
    public void Resolve_ConPuertoYsslModeExplicito_LosRespeta()
    {
        const string uri =
            "postgres://usuario:clave@db.ejemplo.com:6543/onyx?sslmode=verify-full";

        var builder = new NpgsqlConnectionStringBuilder(ConnectionStringResolver.Resolve(uri));

        Assert.Equal(6543, builder.Port);
        Assert.Equal(SslMode.VerifyFull, builder.SslMode);
    }

    [Fact]
    public void Resolve_ConCadenaNpgsql_LaDevuelveSinCambios()
    {
        const string cadena =
            "Host=localhost;Port=5432;Database=onyx;Username=onyx;Password=secreta";

        Assert.Equal(cadena, ConnectionStringResolver.Resolve(cadena));
    }

    [Fact]
    public void Resolve_ConUriSinCredenciales_Falla()
    {
        Assert.Throws<InvalidOperationException>(
            () => ConnectionStringResolver.Resolve("postgresql://db.ejemplo.com/onyx"));
    }

    [Fact]
    public void Resolve_SinValor_Falla()
    {
        Assert.Throws<InvalidOperationException>(() => ConnectionStringResolver.Resolve("  "));
    }
}
