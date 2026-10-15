using Onyx.Api.DTOs.Pedidos;
using Onyx.Domain.Enums;

namespace Onyx.Api.Services;

public interface IPedidoService
{
    Task<ResumenPedidoDto> CalcularAsync(CalcularPedidoRequest request, CancellationToken cancellationToken);
    Task<PedidoResumenDto> CrearAsync(CrearPedidoRequest request, Guid usuarioId, CancellationToken cancellationToken);
    Task<IReadOnlyList<PedidoResumenDto>> ListarPorUsuarioAsync(Guid usuarioId, CancellationToken cancellationToken);
    Task<PedidoDetalleDto?> ObtenerPorIdAsync(Guid id, Guid usuarioId, bool esAdminOEmpleado, CancellationToken cancellationToken);
}
