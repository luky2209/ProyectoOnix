using Microsoft.EntityFrameworkCore;
using Onyx.Api.DTOs.Admin;
using Onyx.Domain.Common;
using Onyx.Domain.Entities;
using Onyx.Infrastructure.Persistence;

namespace Onyx.Api.Services;

public interface IAdminProductosService
{
    Task<IReadOnlyList<ProductoAdminDto>> ListarAsync(CancellationToken ct);
    Task<ProductoAdminDto?> ObtenerAsync(Guid id, CancellationToken ct);
    Task<ProductoAdminDto> CrearAsync(CrearProductoDto dto, CancellationToken ct);
    Task<ProductoAdminDto> ActualizarAsync(ActualizarProductoDto dto, CancellationToken ct);
    Task EliminarAsync(Guid id, CancellationToken ct);
}

public sealed class AdminProductosService : IAdminProductosService
{
    private readonly OnyxDbContext _db;

    public AdminProductosService(OnyxDbContext db)
    {
        _db = db;
    }

    public async Task<IReadOnlyList<ProductoAdminDto>> ListarAsync(CancellationToken ct)
    {
        // AsSplitQuery: Variantes e Imagenes son dos colecciones; cargarlas en una sola
        // consulta produce un producto cartesiano. Consultas separadas lo evitan.
        var productos = await _db.Productos
            .AsNoTracking()
            .AsSplitQuery()
            .Include(p => p.Categoria)
            .Include(p => p.Variantes)
            .Include(p => p.Imagenes)
            .OrderBy(p => p.Nombre)
            .ToListAsync(ct);

        return productos.Select(Map).ToList();
    }

    public async Task<ProductoAdminDto?> ObtenerAsync(Guid id, CancellationToken ct)
    {
        var p = await _db.Productos
            .AsNoTracking()
            .AsSplitQuery()
            .Include(x => x.Categoria)
            .Include(x => x.Variantes)
            .Include(x => x.Imagenes)
            .FirstOrDefaultAsync(x => x.Id == id, ct);

        return p is null ? null : Map(p);
    }

    public async Task<ProductoAdminDto> CrearAsync(CrearProductoDto dto, CancellationToken ct)
    {
        await ValidarAsync(dto.Slug, dto.CategoriaId, dto.Variantes, null, ct);

        var producto = new Producto
        {
            Nombre = dto.Nombre.Trim(),
            Slug = dto.Slug.Trim().ToLowerInvariant(),
            Descripcion = dto.Descripcion?.Trim(),
            CategoriaId = dto.CategoriaId,
            Genero = dto.Genero,
            Precio = dto.Precio,
            DescuentoPorcentaje = dto.DescuentoPorcentaje,
            Activo = dto.Activo,
            Destacado = dto.Destacado,
            FechaCreacion = DateTime.UtcNow,
            Variantes = dto.Variantes.Select(NuevaVariante).ToList(),
            Imagenes = dto.Imagenes.Select(NuevaImagen).ToList()
        };

        _db.Productos.Add(producto);
        await _db.SaveChangesAsync(ct);

        await _db.Entry(producto).Reference(p => p.Categoria).LoadAsync(ct);
        return Map(producto);
    }

    public async Task<ProductoAdminDto> ActualizarAsync(ActualizarProductoDto dto, CancellationToken ct)
    {
        var p = await _db.Productos
            .Include(x => x.Variantes)
            .Include(x => x.Imagenes)
            .FirstOrDefaultAsync(x => x.Id == dto.Id, ct)
            ?? throw new NoEncontradoException("Producto no encontrado");

        await ValidarAsync(dto.Slug, dto.CategoriaId, dto.Variantes, dto.Id, ct);

        p.Nombre = dto.Nombre.Trim();
        p.Slug = dto.Slug.Trim().ToLowerInvariant();
        p.Descripcion = dto.Descripcion?.Trim();
        p.CategoriaId = dto.CategoriaId;
        p.Genero = dto.Genero;
        p.Precio = dto.Precio;
        p.DescuentoPorcentaje = dto.DescuentoPorcentaje;
        p.Activo = dto.Activo;
        p.Destacado = dto.Destacado;

        // ----- Variantes: actualizar las existentes, crear las nuevas y resolver las quitadas -----
        var idsPayload = dto.Variantes.Where(v => v.Id.HasValue).Select(v => v.Id!.Value).ToHashSet();
        var existentes = p.Variantes.ToDictionary(v => v.Id);
        var idsQuitados = p.Variantes.Where(v => !idsPayload.Contains(v.Id)).Select(v => v.Id).ToList();

        foreach (var vdto in dto.Variantes)
        {
            if (vdto.Id.HasValue && existentes.TryGetValue(vdto.Id.Value, out var existente))
            {
                existente.Talle = vdto.Talle.Trim();
                existente.Color = vdto.Color.Trim();
                existente.Sku = vdto.Sku.Trim();
                existente.PrecioOverride = vdto.PrecioOverride;
                existente.Stock = vdto.Stock;
                existente.Activo = vdto.Activo;
            }
            else
            {
                p.Variantes.Add(NuevaVariante(vdto));
            }
        }

        if (idsQuitados.Count > 0)
        {
            // Una variante con pedidos NO se borra: se desactiva, para no romper el historial.
            var referenciadas = await _db.PedidoItems
                .Where(pi => idsQuitados.Contains(pi.ProductoVarianteId))
                .Select(pi => pi.ProductoVarianteId)
                .Distinct()
                .ToListAsync(ct);

            foreach (var id in idsQuitados)
            {
                var variante = existentes[id];
                if (referenciadas.Contains(id))
                {
                    variante.Activo = false;
                    variante.Stock = 0;
                }
                else
                {
                    _db.ProductoVariantes.Remove(variante);
                }
            }
        }

        // ----- Imagenes: sin referencias externas, se reemplazan -----
        _db.ImagenesProducto.RemoveRange(p.Imagenes);
        p.Imagenes = dto.Imagenes.Select(NuevaImagen).ToList();

        await _db.SaveChangesAsync(ct);

        await _db.Entry(p).Reference(x => x.Categoria).LoadAsync(ct);
        return Map(p);
    }

    public async Task EliminarAsync(Guid id, CancellationToken ct)
    {
        var p = await _db.Productos
            .Include(x => x.Variantes)
            .FirstOrDefaultAsync(x => x.Id == id, ct)
            ?? throw new NoEncontradoException("Producto no encontrado");

        var tienePedidos = await _db.PedidoItems
            .AnyAsync(pi => pi.ProductoVariante.ProductoId == id, ct);

        if (tienePedidos)
        {
            throw new ConflictoException(
                "El producto tiene pedidos asociados y no se puede eliminar. Desactivalo para ocultarlo del catalogo.");
        }

        _db.Productos.Remove(p);
        await _db.SaveChangesAsync(ct);
    }

    private async Task ValidarAsync(
        string slug,
        Guid categoriaId,
        List<VarianteProductoDto> variantes,
        Guid? productoIdExcluir,
        CancellationToken ct)
    {
        if (!await _db.Categorias.AnyAsync(c => c.Id == categoriaId, ct))
        {
            throw new SolicitudInvalidaException("La categoria indicada no existe.");
        }

        var slugNormalizado = slug.Trim().ToLowerInvariant();
        var slugOcupado = await _db.Productos
            .AnyAsync(p => p.Slug == slugNormalizado && (!productoIdExcluir.HasValue || p.Id != productoIdExcluir.Value), ct);
        if (slugOcupado)
        {
            throw new ConflictoException("Ya existe un producto con ese slug.");
        }

        var skus = variantes.Select(v => v.Sku.Trim()).ToList();
        if (skus.Count != skus.Distinct(StringComparer.OrdinalIgnoreCase).Count())
        {
            throw new SolicitudInvalidaException("Hay SKUs repetidos en las variantes.");
        }

        // El SKU es unico en todo el sistema. Se excluye las variantes del propio producto
        // (que se estan actualizando, no duplicando).
        var idsVariantesPropias = productoIdExcluir.HasValue
            ? await _db.ProductoVariantes.Where(v => v.ProductoId == productoIdExcluir.Value).Select(v => v.Id).ToListAsync(ct)
            : new List<Guid>();

        var skuOcupado = await _db.ProductoVariantes
            .AnyAsync(v => skus.Contains(v.Sku) && !idsVariantesPropias.Contains(v.Id), ct);
        if (skuOcupado)
        {
            throw new ConflictoException("Uno de los SKU ya esta en uso por otra variante.");
        }
    }

    private static ProductoVariante NuevaVariante(VarianteProductoDto v) => new()
    {
        Talle = v.Talle.Trim(),
        Color = v.Color.Trim(),
        Sku = v.Sku.Trim(),
        PrecioOverride = v.PrecioOverride,
        Stock = v.Stock,
        Activo = v.Activo
    };

    private static ImagenProducto NuevaImagen(ImagenProductoDto i) => new()
    {
        Url = i.Url!.Trim(),
        Principal = i.Principal,
        Orden = i.Orden
    };

    private static ProductoAdminDto Map(Producto p)
    {
        var precioFinal = Producto.CalcularPrecioFinal(p.Precio, p.DescuentoPorcentaje);
        var stockTotal = p.Variantes.Where(v => v.Activo).Sum(v => v.Stock);

        return new ProductoAdminDto(
            p.Id,
            p.Nombre,
            p.Slug,
            p.Descripcion,
            p.CategoriaId,
            p.Categoria?.Nombre ?? string.Empty,
            p.Genero,
            p.Precio,
            p.DescuentoPorcentaje,
            precioFinal,
            p.Activo,
            p.Destacado,
            stockTotal,
            p.Variantes
                .OrderBy(v => v.Talle).ThenBy(v => v.Color)
                .Select(v => new VarianteProductoDto(v.Id, v.Talle, v.Color, v.Sku, v.PrecioOverride, v.Stock, v.Activo))
                .ToList(),
            p.Imagenes
                .OrderBy(i => i.Orden)
                .Select(i => new ImagenProductoDto(i.Id, i.Url, i.Principal, i.Orden))
                .ToList());
    }
}
