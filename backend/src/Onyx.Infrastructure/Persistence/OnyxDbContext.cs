using Microsoft.EntityFrameworkCore;
using Onyx.Domain.Common;
using Onyx.Domain.Entities;

namespace Onyx.Infrastructure.Persistence;

/// <summary>
/// Contexto de Entity Framework Core para la base PostgreSQL de ONIX.
/// </summary>
public class OnyxDbContext : DbContext
{
    public OnyxDbContext(DbContextOptions<OnyxDbContext> options) : base(options)
    {
    }

    public DbSet<Usuario> Usuarios => Set<Usuario>();
    public DbSet<RefreshToken> RefreshTokens => Set<RefreshToken>();
    public DbSet<Categoria> Categorias => Set<Categoria>();
    public DbSet<Producto> Productos => Set<Producto>();
    public DbSet<ProductoVariante> ProductoVariantes => Set<ProductoVariante>();
    public DbSet<ImagenProducto> ImagenesProducto => Set<ImagenProducto>();
    public DbSet<Cupon> Cupones => Set<Cupon>();
    public DbSet<Pedido> Pedidos => Set<Pedido>();
    public DbSet<PedidoItem> PedidoItems => Set<PedidoItem>();
    public DbSet<Pago> Pagos => Set<Pago>();
    public DbSet<Resena> Resenas => Set<Resena>();
    public DbSet<MensajeContacto> MensajesContacto => Set<MensajeContacto>();
    public DbSet<RegistroAuditoria> RegistrosAuditoria => Set<RegistroAuditoria>();

    protected override void OnModelCreating(ModelBuilder b)
    {
        base.OnModelCreating(b);

        // ---------- Usuario ----------
        b.Entity<Usuario>(e =>
        {
            e.ToTable("usuarios");
            e.HasIndex(x => x.Email).IsUnique();
            e.Property(x => x.Email).HasMaxLength(256).IsRequired();
            e.Property(x => x.Nombre).HasMaxLength(100);
            e.Property(x => x.Apellido).HasMaxLength(100);
            e.Property(x => x.PasswordHash).IsRequired();
            e.Ignore(x => x.NombreCompleto);
        });

        // ---------- RefreshToken ----------
        b.Entity<RefreshToken>(e =>
        {
            e.ToTable("refresh_tokens");
            e.HasIndex(x => x.TokenHash).IsUnique();
            e.Property(x => x.TokenHash).HasMaxLength(200).IsRequired();
            e.Property(x => x.CreadoPorIp).HasMaxLength(60);
            e.HasOne(x => x.Usuario)
                .WithMany(u => u.RefreshTokens)
                .HasForeignKey(x => x.UsuarioId)
                .OnDelete(DeleteBehavior.Cascade);
            e.Ignore(x => x.Activo);
        });

        // ---------- Categoria ----------
        b.Entity<Categoria>(e =>
        {
            e.ToTable("categorias");
            e.HasIndex(x => x.Slug).IsUnique();
            e.Property(x => x.Nombre).HasMaxLength(80).IsRequired();
            e.Property(x => x.Slug).HasMaxLength(80).IsRequired();
        });

        // ---------- Producto ----------
        b.Entity<Producto>(e =>
        {
            e.ToTable("productos");
            e.HasIndex(x => x.Slug).IsUnique();
            e.Property(x => x.Nombre).HasMaxLength(200).IsRequired();
            e.Property(x => x.Slug).HasMaxLength(200).IsRequired();
            e.Property(x => x.Descripcion).HasMaxLength(4000);
            e.Property(x => x.Precio).HasPrecision(18, 2);
            e.HasOne(x => x.Categoria)
                .WithMany(c => c.Productos)
                .HasForeignKey(x => x.CategoriaId)
                .OnDelete(DeleteBehavior.Restrict);
            e.Ignore(x => x.PrecioFinal);
            e.Ignore(x => x.EnOferta);
        });

        // ---------- ProductoVariante ----------
        b.Entity<ProductoVariante>(e =>
        {
            e.ToTable("producto_variantes");
            e.HasIndex(x => x.Sku).IsUnique();
            e.Property(x => x.Talle).HasMaxLength(20).IsRequired();
            e.Property(x => x.Color).HasMaxLength(40).IsRequired();
            e.Property(x => x.Sku).HasMaxLength(60).IsRequired();
            e.Property(x => x.PrecioOverride).HasPrecision(18, 2);
            e.HasOne(x => x.Producto)
                .WithMany(p => p.Variantes)
                .HasForeignKey(x => x.ProductoId)
                .OnDelete(DeleteBehavior.Cascade);

            // Concurrencia optimista con la columna de sistema xmin de PostgreSQL:
            // evita vender de mas cuando dos compras tocan el mismo stock a la vez.
            e.Property<uint>("xmin")
                .HasColumnName("xmin")
                .HasColumnType("xid")
                .ValueGeneratedOnAddOrUpdate()
                .IsConcurrencyToken();
        });

        // ---------- ImagenProducto ----------
        b.Entity<ImagenProducto>(e =>
        {
            e.ToTable("imagenes_producto");
            e.Property(x => x.Url).HasMaxLength(500).IsRequired();
            e.Property(x => x.TextoAlt).HasMaxLength(200);
            e.HasOne(x => x.Producto)
                .WithMany(p => p.Imagenes)
                .HasForeignKey(x => x.ProductoId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        // ---------- Cupon ----------
        b.Entity<Cupon>(e =>
        {
            e.ToTable("cupones");
            e.HasIndex(x => x.Codigo).IsUnique();
            e.Property(x => x.Codigo).HasMaxLength(40).IsRequired();
            e.Property(x => x.Valor).HasPrecision(18, 2);
            e.Property(x => x.MontoMinimo).HasPrecision(18, 2);
            e.Property(x => x.Descripcion).HasMaxLength(200);
        });

        // ---------- Pedido ----------
        b.Entity<Pedido>(e =>
        {
            e.ToTable("pedidos");
            e.HasIndex(x => x.Numero).IsUnique();
            e.Property(x => x.Numero).HasMaxLength(20).IsRequired();
            e.Property(x => x.Subtotal).HasPrecision(18, 2);
            e.Property(x => x.Descuento).HasPrecision(18, 2);
            e.Property(x => x.Total).HasPrecision(18, 2);
            e.Property(x => x.CodigoCupon).HasMaxLength(40);
            e.Property(x => x.NombreEnvio).HasMaxLength(150);
            e.Property(x => x.Calle).HasMaxLength(200);
            e.Property(x => x.Ciudad).HasMaxLength(100);
            e.Property(x => x.CodigoPostal).HasMaxLength(20);
            e.Property(x => x.Provincia).HasMaxLength(100);
            e.Property(x => x.Telefono).HasMaxLength(40);
            e.Ignore(x => x.Neto);
            e.Ignore(x => x.Iva);
            e.Ignore(x => x.IvaPorcentaje);
            e.HasOne(x => x.Usuario)
                .WithMany(u => u.Pedidos)
                .HasForeignKey(x => x.UsuarioId)
                .OnDelete(DeleteBehavior.Restrict);
            e.HasOne(x => x.Cupon)
                .WithMany()
                .HasForeignKey(x => x.CuponId)
                .OnDelete(DeleteBehavior.SetNull);
        });

        // ---------- PedidoItem ----------
        b.Entity<PedidoItem>(e =>
        {
            e.ToTable("pedido_items");
            e.Property(x => x.NombreProducto).HasMaxLength(200).IsRequired();
            e.Property(x => x.Talle).HasMaxLength(20);
            e.Property(x => x.Color).HasMaxLength(40);
            e.Property(x => x.PrecioUnitario).HasPrecision(18, 2);
            e.Property(x => x.Subtotal).HasPrecision(18, 2);
            e.HasOne(x => x.Pedido)
                .WithMany(p => p.Items)
                .HasForeignKey(x => x.PedidoId)
                .OnDelete(DeleteBehavior.Cascade);
            e.HasOne(x => x.ProductoVariante)
                .WithMany()
                .HasForeignKey(x => x.ProductoVarianteId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        // ---------- Pago ----------
        b.Entity<Pago>(e =>
        {
            e.ToTable("pagos");
            e.Property(x => x.Monto).HasPrecision(18, 2);
            e.Property(x => x.Referencia).HasMaxLength(100);
            e.HasOne(x => x.Pedido)
                .WithOne(p => p.Pago)
                .HasForeignKey<Pago>(x => x.PedidoId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        // ---------- Resena ----------
        b.Entity<Resena>(e =>
        {
            e.ToTable("resenas");
            e.Property(x => x.Comentario).HasMaxLength(2000);
            e.HasOne(x => x.Producto)
                .WithMany(p => p.Resenas)
                .HasForeignKey(x => x.ProductoId)
                .OnDelete(DeleteBehavior.Cascade);
            e.HasOne(x => x.Usuario)
                .WithMany(u => u.Resenas)
                .HasForeignKey(x => x.UsuarioId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        // ---------- MensajeContacto ----------
        b.Entity<MensajeContacto>(e =>
        {
            e.ToTable("mensajes_contacto");
            e.Property(x => x.Nombre).HasMaxLength(150).IsRequired();
            e.Property(x => x.Email).HasMaxLength(256).IsRequired();
            e.Property(x => x.Asunto).HasMaxLength(200);
            e.Property(x => x.Mensaje).HasMaxLength(4000).IsRequired();
        });

        // ---------- RegistroAuditoria ----------
        b.Entity<RegistroAuditoria>(e =>
        {
            e.ToTable("registros_auditoria");
            e.Property(x => x.Accion).HasMaxLength(100).IsRequired();
            e.Property(x => x.Entidad).HasMaxLength(100);
            e.Property(x => x.EntidadId).HasMaxLength(100);
            e.Property(x => x.UsuarioEmail).HasMaxLength(256);
            e.Property(x => x.Ip).HasMaxLength(60);
            e.Property(x => x.UserAgent).HasMaxLength(300);
            e.HasIndex(x => x.Fecha);
        });

        // ---------- Enums como texto (mas legibles en la base) ----------
        var enumsAMapear = (from tipo in b.Model.GetEntityTypes()
                            from prop in tipo.GetProperties()
                            let subyacente = Nullable.GetUnderlyingType(prop.ClrType) ?? prop.ClrType
                            where subyacente.IsEnum
                            select new { Tipo = tipo.ClrType, prop.Name }).ToList();

        foreach (var item in enumsAMapear)
        {
            b.Entity(item.Tipo)
                .Property(item.Name)
                .HasConversion<string>()
                .HasMaxLength(50);
        }

        // ---------- Claves primarias: las genera SIEMPRE la aplicacion ----------
        // EntidadBase asigna Guid.NewGuid() al construir cada entidad, asi que EF
        // nunca debe "generar" el Id. Con ValueGeneratedNever, al agregar un hijo
        // nuevo (variante, imagen, etc.) a la coleccion de un padre ya cargado, EF
        // lo marca como Added e inserta. Si EF cree que el Id es generado por el
        // almacen, al ver el Guid ya seteado asume que la fila existe, genera un
        // UPDATE en vez de un INSERT y falla con DbUpdateConcurrencyException.
        foreach (var entidad in b.Model.GetEntityTypes()
                     .Where(t => typeof(EntidadBase).IsAssignableFrom(t.ClrType))
                     .Select(t => t.ClrType))
        {
            b.Entity(entidad).Property(nameof(EntidadBase.Id)).ValueGeneratedNever();
        }

        b.HasSequence<long>("pedido_numero_seq").StartsAt(1);

        // ---------- Datos iniciales: categorias ----------
        // "Ofertas" NO es categoria: es un filtro (productos con descuento > 0).
        b.Entity<Categoria>().HasData(
            new Categoria { Id = Guid.Parse("11111111-1111-1111-1111-111111111111"), Nombre = "Hombre", Slug = "hombre", Orden = 1, Activo = true },
            new Categoria { Id = Guid.Parse("22222222-2222-2222-2222-222222222222"), Nombre = "Mujer", Slug = "mujer", Orden = 2, Activo = true },
            new Categoria { Id = Guid.Parse("33333333-3333-3333-3333-333333333333"), Nombre = "Unisex", Slug = "unisex", Orden = 3, Activo = true },
            new Categoria { Id = Guid.Parse("44444444-4444-4444-4444-444444444444"), Nombre = "Ninos", Slug = "ninos", Orden = 4, Activo = true }
        );
    }
}
