namespace Onyx.Api.Options;

/// <summary>
/// Cuentas que se crean junto con el catalogo de ejemplo. En desarrollo se usan
/// las claves demo; en produccion la clave del administrador se toma de una
/// variable de entorno (Seed__AdminPassword) y nunca se usa la clave publica.
/// </summary>
public class SeedOptions
{
    public const string SectionName = "Seed";

    /// <summary>
    /// Crea tambien las cuentas de empleado y cliente demo. En produccion queda
    /// apagado salvo que se active explicitamente.
    /// </summary>
    public bool CreateDemoUsers { get; set; }

    public string AdminEmail { get; set; } = "admin@onyx.local";

    public string AdminPassword { get; set; } = string.Empty;

    public string EmpleadoEmail { get; set; } = "empleado@onyx.local";

    public string EmpleadoPassword { get; set; } = string.Empty;

    public string ClienteEmail { get; set; } = "cliente@onyx.local";

    public string ClientePassword { get; set; } = string.Empty;
}
