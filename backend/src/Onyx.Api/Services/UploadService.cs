using System.Text;

namespace Onyx.Api.Services;

/// <summary>
/// Guarda imagenes de productos validando el tipo real por "magic bytes" (no por la
/// extension), el tamano maximo y el formato; el archivo se nombra con un UUID para
/// no exponer el nombre original ni permitir sobrescrituras.
/// </summary>
public sealed class UploadService : IUploadService
{
    private static readonly string[] ExtensionesPermitidas = { ".jpg", ".jpeg", ".png", ".webp", ".avif" };
    private const long MaxBytes = 5 * 1024 * 1024;

    private readonly IWebHostEnvironment _environment;

    public UploadService(IWebHostEnvironment environment)
    {
        _environment = environment;
    }

    public async Task<(bool Valido, string? RutaRelativa, string? Error)> SubirImagenAsync(
        IFormFile archivo,
        string rutaDestino,
        CancellationToken cancellationToken)
    {
        if (archivo == null || archivo.Length == 0)
            return (false, null, "Archivo vacio");

        if (archivo.Length > MaxBytes)
            return (false, null, "Archivo supera el tamano maximo (5 MB)");

        var extension = Path.GetExtension(archivo.FileName).ToLowerInvariant();
        if (string.IsNullOrEmpty(extension) || !ExtensionesPermitidas.Contains(extension))
            return (false, null, "Formato no permitido");

        await using var ms = new MemoryStream();
        await archivo.CopyToAsync(ms, cancellationToken);
        var bytes = ms.ToArray();
        if (!EsImagenValida(bytes))
            return (false, null, "El contenido no corresponde a una imagen valida");

        // La raiz de archivos estaticos la define el host: no depender del directorio
        // de trabajo del proceso (cambia segun como se lance la app).
        var webRoot = _environment.WebRootPath
            ?? Path.Combine(_environment.ContentRootPath, "wwwroot");
        var destinoRelativo = rutaDestino.TrimStart('/').Replace("/", Path.DirectorySeparatorChar.ToString());
        var directorio = Path.Combine(webRoot, destinoRelativo);
        Directory.CreateDirectory(directorio);

        var nombreArchivo = $"{Guid.NewGuid():N}{extension}";
        var rutaCompleta = Path.Combine(directorio, nombreArchivo);
        await File.WriteAllBytesAsync(rutaCompleta, bytes, cancellationToken);

        var rutaRelativa = $"/{rutaDestino.TrimStart('/')}/{nombreArchivo}";
        return (true, rutaRelativa, null);
    }

    /// <summary>Verifica la firma binaria real del archivo (no confia en la extension).</summary>
    private static bool EsImagenValida(byte[] bytes)
    {
        if (bytes.Length < 12) return false;

        // JPEG: FF D8 FF
        if (bytes[0] == 0xFF && bytes[1] == 0xD8 && bytes[2] == 0xFF) return true;

        // PNG: 89 50 4E 47 0D 0A 1A 0A
        if (bytes[0] == 0x89 && bytes[1] == 0x50 && bytes[2] == 0x4E && bytes[3] == 0x47 &&
            bytes[4] == 0x0D && bytes[5] == 0x0A && bytes[6] == 0x1A && bytes[7] == 0x0A) return true;

        // WEBP: "RIFF" .... "WEBP"
        if (bytes[0] == 0x52 && bytes[1] == 0x49 && bytes[2] == 0x46 && bytes[3] == 0x46 &&
            bytes[8] == 0x57 && bytes[9] == 0x45 && bytes[10] == 0x42 && bytes[11] == 0x50) return true;

        // AVIF: ISO-BMFF con caja "ftyp" y marca "avif"/"avis"
        if (bytes[4] == 0x66 && bytes[5] == 0x74 && bytes[6] == 0x79 && bytes[7] == 0x70)
        {
            var marca = Encoding.ASCII.GetString(bytes, 8, 4);
            if (marca is "avif" or "avis") return true;
        }

        return false;
    }
}
