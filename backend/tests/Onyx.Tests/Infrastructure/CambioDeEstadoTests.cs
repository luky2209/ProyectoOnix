using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata;
using Onyx.Domain.Common;
using Onyx.Domain.Entities;
using Onyx.Domain.Enums;
using Onyx.Infrastructure.Persistence;

namespace Onyx.Tests.Infrastructure;

/// <summary>
/// Regresion del bug "no se puede editar un producto": al agregar un hijo nuevo
/// (variante o imagen) a la coleccion de un producto ya cargado, EF debe marcarlo
/// como Added. Antes lo marcaba como Modified porque creia que el Id (Guid) era
/// generado por el almacen: generaba un UPDATE en vez de un INSERT y fallaba con
/// DbUpdateConcurrencyException. La causa raiz se corrigio en OnyxDbContext con
/// ValueGeneratedNever para las claves (EntidadBase las genera siempre).
/// </summary>
public class CambioDeEstadoTests
{
    private static OnyxDbContext Contexto() =>
        new(new DbContextOptionsBuilder<OnyxDbContext>()
            .UseInMemoryDatabase($"onyx-test-{Guid.NewGuid()}")
            .Options);

    private static Producto ProductoBase() => new()
    {
        Nombre = "Prenda de prueba",
        Slug = "prenda-de-prueba",
        CategoriaId = Guid.NewGuid(),
        Genero = Genero.Mujer,
        Precio = 1000m,
        Activo = true
    };

    [Fact]
    public void NuevaVarianteEnProductoExistenteSeMarcaComoAdded()
    {
        using var db = Contexto();

        var producto = ProductoBase();
        db.Productos.Add(producto);
        db.SaveChanges();

        // Flujo real del admin: se carga un producto que ya existe...
        var cargado = db.Productos.Include(p => p.Variantes).Single(p => p.Id == producto.Id);

        // ...y se le agrega una variante nueva.
        var variante = new ProductoVariante
        {
            Talle = "M",
            Color = "Rojo",
            Sku = "TEST-M-ROJO",
            Stock = 5,
            Activo = true
        };
        cargado.Variantes.Add(variante);
        db.ChangeTracker.DetectChanges();

        Assert.Equal(EntityState.Added, db.Entry(variante).State);

        db.SaveChanges();
        Assert.True(db.ProductoVariantes.Any(v => v.Id == variante.Id));
    }

    [Fact]
    public void NuevaImagenEnProductoExistenteSeMarcaComoAdded()
    {
        using var db = Contexto();

        var producto = ProductoBase();
        db.Productos.Add(producto);
        db.SaveChanges();

        var cargado = db.Productos.Include(p => p.Imagenes).Single(p => p.Id == producto.Id);

        var imagen = new ImagenProducto { Url = "/images/productos/prueba.svg", Principal = true, Orden = 0 };
        cargado.Imagenes.Add(imagen);
        db.ChangeTracker.DetectChanges();

        Assert.Equal(EntityState.Added, db.Entry(imagen).State);
    }

    [Fact]
    public void LasClavesPrimariasNoLasGeneraElAlmacen()
    {
        using var db = Contexto();

        var claves = db.Model.GetEntityTypes()
            .Where(t => typeof(EntidadBase).IsAssignableFrom(t.ClrType))
            .Select(t => t.FindProperty(nameof(EntidadBase.Id))!)
            .ToList();

        Assert.NotEmpty(claves);
        Assert.All(claves, p => Assert.Equal(ValueGenerated.Never, p.ValueGenerated));
    }
}
