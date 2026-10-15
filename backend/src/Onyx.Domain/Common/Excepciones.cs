namespace Onyx.Domain.Common;

/// <summary>
/// Excepcion base de reglas de negocio. El dominio NO conoce HTTP: la capa Api
/// traduce cada tipo a un codigo de estado. Evita "adivinar" el status a partir de
/// excepciones genericas de .NET (InvalidOperationException, etc.).
/// </summary>
public abstract class ExcepcionDominio : Exception
{
    protected ExcepcionDominio(string mensaje) : base(mensaje)
    {
    }
}

/// <summary>El recurso pedido no existe.</summary>
public sealed class NoEncontradoException : ExcepcionDominio
{
    public NoEncontradoException(string mensaje) : base(mensaje)
    {
    }
}

/// <summary>Conflicto con el estado actual (ej: email repetido, stock insuficiente).</summary>
public sealed class ConflictoException : ExcepcionDominio
{
    public ConflictoException(string mensaje) : base(mensaje)
    {
    }
}

/// <summary>Datos de entrada invalidos que no cubre la validacion de campos.</summary>
public sealed class SolicitudInvalidaException : ExcepcionDominio
{
    public SolicitudInvalidaException(string mensaje) : base(mensaje)
    {
    }
}

/// <summary>El usuario autenticado no tiene permiso para la operacion.</summary>
public sealed class AccesoDenegadoException : ExcepcionDominio
{
    public AccesoDenegadoException(string mensaje) : base(mensaje)
    {
    }
}
