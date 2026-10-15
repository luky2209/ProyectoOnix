namespace Onyx.Api.DTOs.Auth;

/// <summary>
/// Motivos de fallo ESPERADOS en el flujo de autenticacion. Se modelan como datos
/// (no como excepciones) porque no son errores del sistema: son resultados validos
/// del negocio que la capa HTTP traduce a un status. Asi un login fallido no se
/// registra como error 500 en los logs ni contamina la observabilidad.
/// </summary>
public enum CodigoResultadoAuth
{
    CredencialesInvalidas,
    CuentaBloqueada,
    UsuarioInactivo,
    EmailYaRegistrado,
    RefreshTokenInvalido
}
