using Microsoft.EntityFrameworkCore;
using Onyx.Api.DTOs.Catalogo;
using Onyx.Api.DTOs.Common;
using Onyx.Domain.Enums;
using Onyx.Infrastructure.Persistence;

namespace Onyx.Api.Services;

/// <summary>
/// Lecturas del catalogo. Se proyecta directo a DTOs y se usa AsNoTracking:
/// el catalogo es de solo lectura y no necesita seguir entidades.
/// </summary>
public sealed class CatalogoService : ICatalogoService
{
    private const int TamanoPaginaDefecto = 12;
    private const int TamanoPaginaMaximo = 48;

    private readonly OnyxDbContext _context;

    public CatalogoService(OnyxDbContext context)
    {
        _context = context;
    }

    public async Task<ResultadoPaginado<ProductoResumenDto>> ListarProductosAsync(
        CatalogoQuery query,
        CancellationToken cancellationToken)
    {
        var pagina = query.Pagina < 1 ? 1 : query.Pagina;
        var tamanoPagina = query.TamanoPagina <= 0
            ? TamanoPaginaDefecto
            : Math.Min(query.TamanoPagina, TamanoPaginaMaximo);

        var productos = _context.Productos
            .AsNoTracking()
            .Where(p => p.Activo);

        if (!string.IsNullOrWhiteSpace(query.Busqueda))
        {
            var termino = query.Busqueda.Trim().ToLower();
            productos = productos.Where(p =>
                p.Nombre.ToLower().Contains(termino) ||
                (p.Descripcion != null && p.Descripcion.ToLower().Contains(termino)));
        }

        if (!string.IsNullOrWhiteSpace(query.Categoria))
        {
            var slug = query.Categoria.Trim().ToLower();
            productos = productos.Where(p => p.Categoria.Slug == slug);
        }

        if (!string.IsNullOrWhiteSpace(query.Genero) &&
            Enum.TryParse<Genero>(query.Genero, ignoreCase: true, out var genero))
        {
            productos = productos.Where(p => p.Genero == genero);
        }

        if (!string.IsNullOrWhiteSpace(query.Talle))
        {
            var talle = query.Talle.Trim();
            productos = productos.Where(p => p.Variantes.Any(v => v.Activo && v.Talle == talle));
        }

        if (!string.IsNullOrWhiteSpace(query.Color))
        {
            var color = query.Color.Trim();
            productos = productos.Where(p => p.Variantes.Any(v => v.Activo && v.Color == color));
        }

        // El precio se compara contra el precio final (con descuento aplicado).
        if (query.PrecioMin.HasValue)
        {
            var minimo = query.PrecioMin.Value;
            productos = productos.Where(p => p.Precio * (100 - p.DescuentoPorcentaje) / 100m >= minimo);
        }

        if (query.PrecioMax.HasValue)
        {
            var maximo = query.PrecioMax.Value;
            productos = productos.Where(p => p.Precio * (100 - p.DescuentoPorcentaje) / 100m <= maximo);
        }

        if (query.Oferta == true)
        {
            productos = productos.Where(p => p.DescuentoPorcentaje > 0);
        }

        productos = (query.Orden?.Trim().ToLower()) switch
        {
            "precio-asc" => productos.OrderBy(p => p.Precio * (100 - p.DescuentoPorcentaje) / 100m),
            "precio-desc" => productos.OrderByDescending(p => p.Precio * (100 - p.DescuentoPorcentaje) / 100m),
            "nombre" => productos.OrderBy(p => p.Nombre),
            "recientes" => productos.OrderByDescending(p => p.FechaCreacion),
            _ => productos.OrderByDescending(p => p.Destacado).ThenByDescending(p => p.FechaCreacion)
        };

        var total = await productos.CountAsync(cancellationToken);

        var filas = await productos
            .Skip((pagina - 1) * tamanoPagina)
            .Take(tamanoPagina)
            .Select(p => new
            {
                p.Id,
                p.Nombre,
                p.Slug,
                Categoria = p.Categoria.Nombre,
                p.Genero,
                p.Precio,
                p.DescuentoPorcentaje,
                Imagen = p.Imagenes.OrderBy(i => i.Orden).Select(i => i.Url).FirstOrDefault(),
                StockTotal = p.Variantes.Where(v => v.Activo).Sum(v => (int?)v.Stock) ?? 0,
                Disponible = p.Variantes.Any(v => v.Activo && v.Stock > 0),
                Puntaje = p.Resenas.Where(r => r.Aprobada).Select(r => (double?)r.Puntaje).Average() ?? 0,
                Cantidad = p.Resenas.Count(r => r.Aprobada)
            })
            .ToListAsync(cancellationToken);

        var items = filas
            .Select(f => new ProductoResumenDto(
                f.Id,
                f.Nombre,
                f.Slug,
                f.Categoria,
                f.Genero.ToString(),
                f.Precio,
                Math.Round(f.Precio * (100 - f.DescuentoPorcentaje) / 100m, 2, MidpointRounding.AwayFromZero),
                f.DescuentoPorcentaje,
                f.DescuentoPorcentaje > 0,
                f.Imagen,
                f.StockTotal,
                f.Disponible,
                Math.Round(f.Puntaje, 1),
                f.Cantidad))
            .ToList();

        return new ResultadoPaginado<ProductoResumenDto>(items, total, pagina, tamanoPagina);
    }

    public async Task<ProductoDetalleDto?> ObtenerProductoAsync(string slug, CancellationToken cancellationToken)
    {
        if (string.IsNullOrWhiteSpace(slug))
        {
            return null;
        }

        var slugNormalizado = slug.Trim().ToLower();

        var producto = await _context.Productos
            .AsNoTracking()
            .AsSplitQuery()
            .Include(p => p.Categoria)
            .Include(p => p.Imagenes)
            .Include(p => p.Variantes)
            .Include(p => p.Resenas).ThenInclude(r => r.Usuario)
            .FirstOrDefaultAsync(p => p.Slug == slugNormalizado && p.Activo, cancellationToken);

        if (producto is null)
        {
            return null;
        }

        var resenasAprobadas = producto.Resenas
            .Where(r => r.Aprobada)
            .OrderByDescending(r => r.Fecha)
            .ToList();

        var puntajePromedio = resenasAprobadas.Count > 0
            ? Math.Round(resenasAprobadas.Average(r => r.Puntaje), 1)
            : 0;

        var imagenes = producto.Imagenes
            .OrderByDescending(i => i.Principal)
            .ThenBy(i => i.Orden)
            .Select(i => new ImagenDto(i.Id, i.Url, i.TextoAlt, i.Principal, i.Orden))
            .ToList();

        var variantes = producto.Variantes
            .Where(v => v.Activo)
            .OrderBy(v => v.Talle)
            .ThenBy(v => v.Color)
            .Select(v =>
            {
                var precioLista = v.PrecioOverride ?? producto.Precio;
                var precioFinal = Math.Round(
                    precioLista * (100 - producto.DescuentoPorcentaje) / 100m,
                    2,
                    MidpointRounding.AwayFromZero);
                return new VarianteDto(v.Id, v.Talle, v.Color, v.Sku, precioLista, precioFinal, v.Stock, v.Stock > 0);
            })
            .ToList();

        var talles = variantes.Select(v => v.Talle).Distinct().ToList();
        var colores = variantes.Select(v => v.Color).Distinct().ToList();

        var resenas = resenasAprobadas
            .Select(r => new ResenaDto(
                ObtenerNombreVisible(r.Usuario),
                r.Puntaje,
                r.Comentario,
                r.Fecha))
            .ToList();

        return new ProductoDetalleDto(
            producto.Id,
            producto.Nombre,
            producto.Slug,
            producto.Descripcion,
            producto.Categoria.Nombre,
            producto.Genero.ToString(),
            producto.Precio,
            Math.Round(producto.Precio * (100 - producto.DescuentoPorcentaje) / 100m, 2, MidpointRounding.AwayFromZero),
            producto.DescuentoPorcentaje,
            producto.DescuentoPorcentaje > 0,
            imagenes,
            variantes,
            talles,
            colores,
            puntajePromedio,
            resenasAprobadas.Count,
            resenas);
    }

    public async Task<IReadOnlyList<CategoriaDto>> ListarCategoriasAsync(CancellationToken cancellationToken)
    {
        return await _context.Categorias
            .AsNoTracking()
            .Where(c => c.Activo)
            .OrderBy(c => c.Orden)
            .Select(c => new CategoriaDto(c.Id, c.Nombre, c.Slug, c.Orden))
            .ToListAsync(cancellationToken);
    }

    /// <summary>Muestra "Nombre A." para no exponer el apellido completo del comprador.</summary>
    private static string ObtenerNombreVisible(Domain.Entities.Usuario? usuario)
    {
        if (usuario is null || string.IsNullOrWhiteSpace(usuario.Nombre))
        {
            return "Cliente";
        }

        var inicial = string.IsNullOrWhiteSpace(usuario.Apellido)
            ? string.Empty
            : $" {usuario.Apellido.Trim()[0]}.";

        return $"{usuario.Nombre.Trim()}{inicial}";
    }
}
