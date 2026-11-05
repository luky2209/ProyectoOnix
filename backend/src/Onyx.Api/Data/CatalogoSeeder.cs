using Microsoft.EntityFrameworkCore;
using Onyx.Api.Options;
using Onyx.Api.Services;
using Onyx.Domain.Entities;
using Onyx.Domain.Enums;
using Onyx.Infrastructure.Persistence;

namespace Onyx.Api.Data;

/// <summary>
/// Datos de ejemplo: usuarios, cupones y productos con variantes e imagenes.
/// Se ejecuta solo cuando Program lo decide (desarrollo o demo con bandera) y
/// no duplica filas si la seccion ya tiene datos.
/// </summary>
public static class CatalogoSeeder
{
    private static readonly Guid CategoriaHombre = Guid.Parse("11111111-1111-1111-1111-111111111111");
    private static readonly Guid CategoriaMujer = Guid.Parse("22222222-2222-2222-2222-222222222222");
    private static readonly Guid CategoriaUnisex = Guid.Parse("33333333-3333-3333-3333-333333333333");
    private static readonly Guid CategoriaNinos = Guid.Parse("44444444-4444-4444-4444-444444444444");

    private static readonly string[] TallesAdulto = { "S", "M", "L", "XL" };
    private static readonly string[] TallesNinos = { "4", "6", "8", "10" };

    public static async Task SeedAsync(
        OnyxDbContext db,
        IPasswordHasher hasher,
        SeedOptions options,
        CancellationToken cancellationToken = default)
    {
        if (!await db.Usuarios.AnyAsync(cancellationToken))
        {
            if (string.IsNullOrWhiteSpace(options.AdminPassword))
            {
                throw new InvalidOperationException(
                    "Falta la clave del administrador para sembrar la base (Seed:AdminPassword).");
            }

            var usuarios = new List<Usuario>
            {
                CrearUsuario("Admin", "Onix", options.AdminEmail, hasher.Hash(options.AdminPassword), RolUsuario.Administrador)
            };

            if (options.CreateDemoUsers)
            {
                if (string.IsNullOrWhiteSpace(options.EmpleadoPassword) || string.IsNullOrWhiteSpace(options.ClientePassword))
                {
                    throw new InvalidOperationException(
                        "Seed:CreateDemoUsers requiere Seed:EmpleadoPassword y Seed:ClientePassword.");
                }

                usuarios.Add(CrearUsuario("Empleado", "Onix", options.EmpleadoEmail, hasher.Hash(options.EmpleadoPassword), RolUsuario.Empleado));
                usuarios.Add(CrearUsuario("Cliente", "Demo", options.ClienteEmail, hasher.Hash(options.ClientePassword), RolUsuario.Cliente));
            }

            db.Usuarios.AddRange(usuarios);
            await db.SaveChangesAsync(cancellationToken);
        }

        var ahora = DateTime.UtcNow;

        // Los cupones se siembran aparte de los productos: una base ya poblada de
        // productos igual debe recibir los cupones demo (siembra por seccion).
        if (!await db.Cupones.AnyAsync(cancellationToken))
        {
            db.Cupones.AddRange(
                new Cupon
                {
                    Codigo = "ONIX10",
                    Tipo = TipoCupon.Porcentaje,
                    Valor = 10m,
                    MontoMinimo = 0m,
                    Activo = true,
                    Descripcion = "10% de descuento",
                    FechaCreacion = ahora
                },
                new Cupon
                {
                    Codigo = "ONIX5000",
                    Tipo = TipoCupon.MontoFijo,
                    Valor = 5000m,
                    MontoMinimo = 25000m,
                    Activo = true,
                    Descripcion = "$5000 de descuento sobre $25000",
                    FechaCreacion = ahora
                });

            await db.SaveChangesAsync(cancellationToken);
        }

        if (await db.Productos.AnyAsync(cancellationToken))
        {
            return;
        }

        var productos = new List<Producto>();
        var numeroSku = 1;

        void Agregar(
            string nombre,
            string slug,
            string descripcion,
            Guid categoriaId,
            Genero genero,
            decimal precio,
            int descuento,
            bool destacado,
            string[] colores,
            string[] talles,
            int stockBase)
        {
            var producto = new Producto
            {
                Nombre = nombre,
                Slug = slug,
                Descripcion = descripcion,
                CategoriaId = categoriaId,
                Genero = genero,
                Precio = precio,
                DescuentoPorcentaje = descuento,
                Activo = true,
                Destacado = destacado,
                FechaCreacion = DateTime.UtcNow
            };

            producto.Imagenes.Add(new ImagenProducto
            {
                Url = $"/images/productos/{slug}.svg",
                TextoAlt = nombre,
                Orden = 0,
                Principal = true
            });

            var indice = 0;
            foreach (var color in colores)
            {
                foreach (var talle in talles)
                {
                    producto.Variantes.Add(new ProductoVariante
                    {
                        Talle = talle,
                        Color = color,
                        Sku = $"ONX-{numeroSku:D3}-{talle}-{CodigoColor(color)}",
                        Stock = stockBase + indice,
                        Activo = true
                    });

                    numeroSku++;
                    indice++;
                }
            }

            productos.Add(producto);
        }

        // ---------- Hombre ----------
        Agregar("Remera Basica Negra", "remera-basica-negra",
            "Remera de algodon peinado, calce regular. Un basico que combina con todo.",
            CategoriaHombre, Genero.Hombre, 15999m, 0, true,
            new[] { "Negro", "Blanco" }, TallesAdulto, 8);

        Agregar("Buzo Canguro Grafito", "buzo-canguro-grafito",
            "Buzo con capucha y bolsillo canguro. Frisa de algodon, ideal para media estacion.",
            CategoriaHombre, Genero.Hombre, 42999m, 15, true,
            new[] { "Gris", "Negro" }, TallesAdulto, 6);

        Agregar("Campera Rompeviento Azul", "campera-rompeviento-azul",
            "Campera liviana resistente al viento y a la lluvia fina. Con capucha desmontable.",
            CategoriaHombre, Genero.Hombre, 68999m, 0, false,
            new[] { "Azul" }, TallesAdulto, 4);

        Agregar("Jean Slim Negro", "jean-slim-negro",
            "Jean de corte slim con elastano, comodo y duradero. Lavado negro.",
            CategoriaHombre, Genero.Hombre, 39999m, 20, true,
            new[] { "Negro" }, new[] { "38", "40", "42", "44" }, 5);

        // ---------- Mujer ----------
        Agregar("Blusa Satin Roja", "blusa-satin-roja",
            "Blusa de satin con caida suave. Elegante y versatil.",
            CategoriaMujer, Genero.Mujer, 27999m, 0, true,
            new[] { "Rojo", "Blanco" }, TallesAdulto, 7);

        Agregar("Vestido Midi Negro", "vestido-midi-negro",
            "Vestido midi de punto, entallado y comodo. Para dia o noche.",
            CategoriaMujer, Genero.Mujer, 54999m, 25, true,
            new[] { "Negro", "Azul" }, TallesAdulto, 5);

        Agregar("Campera de Jean", "campera-de-jean",
            "Campera de denim con botones metalicos. Un clasico atemporal.",
            CategoriaMujer, Genero.Mujer, 62999m, 0, false,
            new[] { "Azul" }, TallesAdulto, 4);

        Agregar("Pollera Plisada Azul", "pollera-plisada-azul",
            "Pollera plisada con cintura elastica. Movimiento y confort.",
            CategoriaMujer, Genero.Mujer, 32999m, 10, false,
            new[] { "Azul", "Negro" }, new[] { "S", "M", "L" }, 6);

        // ---------- Unisex ----------
        Agregar("Hoodie Oversize Gris", "hoodie-oversize-gris",
            "Hoodie de calce amplio, frisa premium. Unisex.",
            CategoriaUnisex, Genero.Unisex, 49999m, 0, true,
            new[] { "Gris", "Negro" }, TallesAdulto, 7);

        Agregar("Gorra Onix", "gorra-onix",
            "Gorra de gabardina con bordado ONIX y cierre regulable.",
            CategoriaUnisex, Genero.Unisex, 12999m, 30, false,
            new[] { "Negro", "Rojo", "Azul" }, new[] { "Unico" }, 10);

        // ---------- Ninos ----------
        Agregar("Remera Infantil Estampada", "remera-infantil-estampada",
            "Remera de algodon con estampa frontal. Suave y resistente al lavado.",
            CategoriaNinos, Genero.Ninos, 11999m, 0, false,
            new[] { "Blanco", "Azul" }, TallesNinos, 9);

        Agregar("Buzo Infantil Rojo", "buzo-infantil-rojo",
            "Buzo con capucha y orejitas. Abrigado y divertido.",
            CategoriaNinos, Genero.Ninos, 24999m, 15, true,
            new[] { "Rojo" }, TallesNinos, 8);

        db.Productos.AddRange(productos);
        await db.SaveChangesAsync(cancellationToken);
    }

    private static Usuario CrearUsuario(string nombre, string apellido, string email, string passwordHash, RolUsuario rol)
    {
        return new Usuario
        {
            Nombre = nombre,
            Apellido = apellido,
            Email = email,
            PasswordHash = passwordHash,
            Rol = rol,
            Activo = true,
            EmailVerificado = true,
            IntentosFallidos = 0,
            FechaCreacion = DateTime.UtcNow
        };
    }

    private static string CodigoColor(string color)
    {
        return color.Trim().ToUpperInvariant() switch
        {
            "NEGRO" => "NEG",
            "BLANCO" => "BLA",
            "GRIS" => "GRI",
            "ROJO" => "ROJ",
            "AZUL" => "AZU",
            "VERDE" => "VER",
            "BEIGE" => "BEI",
            "CAMEL" => "CAM",
            "MARINO" => "MAR",
            "ROSA" => "ROS",
            _ => new string(color.Trim().ToUpperInvariant().Where(char.IsLetterOrDigit).Take(3).ToArray())
        };
    }
}
