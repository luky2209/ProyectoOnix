using Onyx.Domain.Enums;

namespace Onyx.Api.DTOs.Admin;

public sealed record ImagenProductoDto(
    Guid? Id,
    string? Url,
    bool Principal,
    int Orden);

public sealed record VarianteProductoDto(
    Guid? Id,
    string Talle,
    string Color,
    string Sku,
    decimal? PrecioOverride,
    int Stock,
    bool Activo);

public sealed record CrearProductoDto(
    string Nombre,
    string Slug,
    string? Descripcion,
    Guid CategoriaId,
    Genero Genero,
    decimal Precio,
    int DescuentoPorcentaje,
    bool Activo,
    bool Destacado,
    List<VarianteProductoDto> Variantes,
    List<ImagenProductoDto> Imagenes);

public sealed record ActualizarProductoDto(
    Guid Id,
    string Nombre,
    string Slug,
    string? Descripcion,
    Guid CategoriaId,
    Genero Genero,
    decimal Precio,
    int DescuentoPorcentaje,
    bool Activo,
    bool Destacado,
    List<VarianteProductoDto> Variantes,
    List<ImagenProductoDto> Imagenes);

public sealed record ProductoAdminDto(
    Guid Id,
    string Nombre,
    string Slug,
    string? Descripcion,
    Guid CategoriaId,
    string CategoriaNombre,
    Genero Genero,
    decimal Precio,
    int DescuentoPorcentaje,
    decimal PrecioFinal,
    bool Activo,
    bool Destacado,
    int StockTotal,
    List<VarianteProductoDto> Variantes,
    List<ImagenProductoDto> Imagenes);

public sealed record CrearCuponDto(
    string Codigo,
    TipoCupon Tipo,
    decimal Valor,
    decimal MontoMinimo,
    bool Activo,
    DateTime? FechaInicio,
    DateTime? FechaExpiracion,
    int? UsosMaximos,
    string? Descripcion);

public sealed record ActualizarCuponDto(
    Guid Id,
    string Codigo,
    TipoCupon Tipo,
    decimal Valor,
    decimal MontoMinimo,
    bool Activo,
    DateTime? FechaInicio,
    DateTime? FechaExpiracion,
    int? UsosMaximos,
    string? Descripcion);

public sealed record CuponAdminDto(
    Guid Id,
    string Codigo,
    TipoCupon Tipo,
    decimal Valor,
    decimal MontoMinimo,
    bool Activo,
    DateTime? FechaInicio,
    DateTime? FechaExpiracion,
    int? UsosMaximos,
    int UsosActuales,
    string? Descripcion,
    DateTime FechaCreacion);

public sealed record CambiarEstadoPedidoDto(
    Guid Id,
    EstadoPedido Estado);

public sealed record PedidoAdminDto(
    Guid Id,
    string Numero,
    Guid UsuarioId,
    string EmailUsuario,
    string NombreUsuario,
    EstadoPedido Estado,
    decimal Subtotal,
    decimal Descuento,
    decimal Total,
    string? CodigoCupon,
    DateTime Fecha,
    IReadOnlyList<EstadoPedido> EstadosPermitidos);

public sealed record UsuarioAdminDto(
    Guid Id,
    string Email,
    string Nombre,
    string Apellido,
    RolUsuario Rol,
    bool Activo,
    bool EmailVerificado,
    DateTime FechaCreacion);

public sealed record CambiarRolUsuarioDto(
    Guid Id,
    RolUsuario Rol,
    bool Activo);

public sealed record ResenaAdminDto(
    Guid Id,
    Guid ProductoId,
    string ProductoNombre,
    Guid UsuarioId,
    string NombreUsuario,
    int Puntaje,
    string? Comentario,
    EstadoResena Estado,
    DateTime Fecha);

public sealed record ModerarResenaDto(
    Guid Id,
    EstadoResena Estado);

public sealed record MensajeContactoDto(
    Guid Id,
    string Nombre,
    string Email,
    string Asunto,
    string Mensaje,
    bool Leido,
    DateTime Fecha);

public sealed record MarcarLeidoMensajeDto(
    Guid Id,
    bool Leido);

public sealed record RegistroAuditoriaDto(
    Guid Id,
    Guid? UsuarioId,
    string? UsuarioEmail,
    string Accion,
    string? Entidad,
    string? EntidadId,
    string? DatosAntes,
    string? DatosDespues,
    string? Ip,
    string? UserAgent,
    DateTime Fecha);

public sealed record NotificacionesAdminDto(
    int PedidosPendientes,
    int MensajesNoLeidos,
    int ResenasPendientes);

