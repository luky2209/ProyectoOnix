namespace Onyx.Api.DTOs.Auth;

/// <summary>
/// Resultado de una operacion de autenticacion: o trae los datos, o trae un codigo
/// de fallo esperado. Nunca los dos.
/// </summary>
public sealed record ResultadoAuth
{
    public AuthResponse? Datos { get; private init; }
    public CodigoResultadoAuth? Error { get; private init; }

    public bool Exitoso => Error is null;

    public static ResultadoAuth Ok(AuthResponse datos) => new() { Datos = datos };

    public static ResultadoAuth Falla(CodigoResultadoAuth error) => new() { Error = error };
}
