namespace Onyx.Api.Services;
public interface IUploadService
{
    Task<(bool Valido, string? RutaRelativa, string? Error)> SubirImagenAsync(
        IFormFile archivo,
        string rutaDestino,
        CancellationToken cancellationToken);
}

