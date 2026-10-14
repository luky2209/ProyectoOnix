namespace Onyx.Domain.Common;

/// <summary>Base de todas las entidades: identidad por GUID.</summary>
public abstract class EntidadBase
{
    public Guid Id { get; set; } = Guid.NewGuid();
}
