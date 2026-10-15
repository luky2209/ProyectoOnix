using Onyx.Api.DTOs.Contacto;
using Onyx.Domain.Entities;
using Onyx.Infrastructure.Persistence;

namespace Onyx.Api.Services;

public interface IContactoService
{
    Task<MensajeContacto> EnviarAsync(EnviarContactoRequest request, CancellationToken ct);
}

public sealed class ContactoService : IContactoService
{
    private readonly OnyxDbContext _db;

    public ContactoService(OnyxDbContext db)
    {
        _db = db;
    }

    public async Task<MensajeContacto> EnviarAsync(EnviarContactoRequest request, CancellationToken ct)
    {
        var mensaje = new MensajeContacto
        {
            Nombre = request.Nombre.Trim(),
            Email = request.Email.Trim().ToLowerInvariant(),
            Asunto = request.Asunto.Trim(),
            Mensaje = request.Mensaje.Trim(),
            Leido = false,
            Fecha = DateTime.UtcNow
        };

        _db.MensajesContacto.Add(mensaje);
        await _db.SaveChangesAsync(ct);
        return mensaje;
    }
}
