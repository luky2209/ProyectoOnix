using Npgsql;

namespace Onyx.Api.Configuration;

/// <summary>
/// Acepta la cadena de conexion en formato Npgsql o la URI estandar de PostgreSQL
/// (postgresql://...) que entregan Neon, Supabase y Railway. Normalizarla aca evita
/// que el despliegue dependa de convertir el texto a mano y que un error de tipeo
/// deje la app sin base de datos.
/// </summary>
public static class ConnectionStringResolver
{
    private const string EsquemaPostgres = "postgres://";
    private const string EsquemaPostgresql = "postgresql://";

    public static string Resolve(string? valor)
    {
        if (string.IsNullOrWhiteSpace(valor))
        {
            throw new InvalidOperationException(
                "Falta la cadena de conexion de PostgreSQL.");
        }

        var limpio = valor.Trim();

        // El formato Npgsql (Host=...;Port=...) se usa tal cual.
        if (!EsUriPostgres(limpio))
        {
            return limpio;
        }

        return DesdeUri(new Uri(limpio));
    }

    private static bool EsUriPostgres(string valor) =>
        valor.StartsWith(EsquemaPostgres, StringComparison.OrdinalIgnoreCase)
        || valor.StartsWith(EsquemaPostgresql, StringComparison.OrdinalIgnoreCase);

    private static string DesdeUri(Uri uri)
    {
        var credenciales = uri.UserInfo.Split(':', 2);
        if (credenciales.Length != 2 || string.IsNullOrWhiteSpace(credenciales[0]))
        {
            throw new InvalidOperationException(
                "La URI de PostgreSQL debe incluir usuario y contrasena.");
        }

        var builder = new NpgsqlConnectionStringBuilder
        {
            Host = uri.Host,
            Port = uri.IsDefaultPort ? 5432 : uri.Port,
            Database = Uri.UnescapeDataString(uri.AbsolutePath.TrimStart('/')),
            Username = Uri.UnescapeDataString(credenciales[0]),
            Password = Uri.UnescapeDataString(credenciales[1]),
            // Neon, Supabase y Railway exigen TLS; sin esto rechazan la conexion.
            SslMode = SslMode.Require
        };

        // Solo se traduce sslmode. El resto de los parametros que agregan los
        // proveedores (channel_binding, options, ...) los negocia el driver y
        // ignorarlos es mas seguro que fallar si cambian.
        foreach (var parametro in uri.Query.TrimStart('?')
                     .Split('&', StringSplitOptions.RemoveEmptyEntries))
        {
            var partes = parametro.Split('=', 2);
            if (partes.Length == 2
                && partes[0].Equals("sslmode", StringComparison.OrdinalIgnoreCase)
                && Enum.TryParse<SslMode>(
                    partes[1].Replace("-", string.Empty),
                    ignoreCase: true,
                    out var sslMode))
            {
                builder.SslMode = sslMode;
            }
        }

        return builder.ConnectionString;
    }
}
