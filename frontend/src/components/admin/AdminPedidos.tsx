import { useEffect, useState } from "react";
import {
  listarPedidosAdmin,
  cambiarEstadoPedido,
  type PedidoAdminDto,
  type EstadoPedido,
} from "../../lib/api/admin";
import { obtenerPedido, type PedidoDetalleDto } from "../../lib/api/pedidos";
import { formatearPrecio, formatearFecha } from "../../lib/format";
import { CabeceraSeccion, Cargando, Alerta, Boton, Chip, inputClass } from "./comun";

const ESTADOS: EstadoPedido[] = ["Pendiente", "Pagado", "Completado", "Cancelado"];

const COLOR_ESTADO: Record<EstadoPedido, "gris" | "verde" | "rojo" | "amarillo" | "azul"> = {
  Pendiente: "amarillo",
  Pagado: "azul",
  Completado: "verde",
  Cancelado: "rojo",
};

export function AdminPedidos() {
  const [pedidos, setPedidos] = useState<PedidoAdminDto[]>([]);
  const [filtro, setFiltro] = useState<EstadoPedido | "">("");
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [detalle, setDetalle] = useState<PedidoDetalleDto | null>(null);

  async function recargar() {
    setCargando(true);
    setError(null);
    try {
      setPedidos(await listarPedidosAdmin(filtro || undefined));
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudieron cargar los pedidos");
    } finally {
      setCargando(false);
    }
  }

  useEffect(() => {
    recargar();
  }, [filtro]);

  async function cambiar(p: PedidoAdminDto, estado: EstadoPedido) {
    setError(null);
    try {
      await cambiarEstadoPedido(p.id, estado);
      await recargar();
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo cambiar el estado");
    }
  }

  async function verDetalle(p: PedidoAdminDto) {
    setError(null);
    try {
      setDetalle(await obtenerPedido(p.id));
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo cargar el detalle");
    }
  }

  return (
    <div>
      <CabeceraSeccion
        titulo="Pedidos"
        descripcion="Cambia el estado de los pedidos. Al cancelar se devuelve el stock."
        acciones={
          <select aria-label="Filtrar pedidos por estado" className={`${inputClass} mt-0`} value={filtro} onChange={(e) => setFiltro(e.target.value as EstadoPedido | "")}>
            <option value="">Todos los estados</option>
            {ESTADOS.map((e) => (
              <option key={e} value={e}>
                {e}
              </option>
            ))}
          </select>
        }
      />

      {error && <div className="mb-4"><Alerta>{error}</Alerta></div>}

      {cargando ? (
        <Cargando />
      ) : pedidos.length === 0 ? (
        <p className="py-8 text-center text-sm text-text-secondary">No hay pedidos.</p>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-border">
          <table className="w-full min-w-[760px] text-sm">
            <thead className="bg-bg-secondary text-left text-text-secondary">
              <tr>
                <th className="px-3 py-2">Numero</th>
                <th className="px-3 py-2">Cliente</th>
                <th className="px-3 py-2">Fecha</th>
                <th className="px-3 py-2">Total</th>
                <th className="px-3 py-2">Estado</th>
                <th className="px-3 py-2 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {pedidos.map((p) => (
                <tr key={p.id}>
                  <td className="px-3 py-2 font-medium text-text-primary">{p.numero}</td>
                  <td className="px-3 py-2">
                    <div className="text-text-primary">{p.nombreUsuario}</div>
                    <div className="text-xs text-text-secondary">{p.emailUsuario}</div>
                  </td>
                  <td className="px-3 py-2 text-text-secondary">{formatearFecha(p.fecha)}</td>
                  <td className="px-3 py-2 text-text-primary">{formatearPrecio(p.total)}</td>
                  <td className="px-3 py-2">
                    <Chip color={COLOR_ESTADO[p.estado]}>{p.estado}</Chip>
                  </td>
                  <td className="px-3 py-2">
                    <div className="flex flex-wrap items-center justify-end gap-2">
                      <Boton variante="secundario" onClick={() => verDetalle(p)}>
                        Ver
                      </Boton>
                      {p.estadosPermitidos.map((e) => (
                        <Boton
                          key={e}
                          variante={e === "Cancelado" ? "peligro" : "primario"}
                          onClick={() => cambiar(p, e)}
                        >
                          {e}
                        </Boton>
                      ))}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {detalle && <DetallePedido detalle={detalle} onCerrar={() => setDetalle(null)} />}
    </div>
  );
}

function DetallePedido({ detalle, onCerrar }: { detalle: PedidoDetalleDto; onCerrar: () => void }) {
  return (
    <div className="mt-6 rounded-lg border border-border bg-bg-surface p-6">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-lg font-semibold text-text-primary">Pedido {detalle.numero}</h3>
        <Boton variante="secundario" onClick={onCerrar}>
          Cerrar
        </Boton>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <h4 className="mb-2 text-sm font-medium text-text-primary">Envio</h4>
          <p className="text-sm text-text-secondary">
            {detalle.envio.nombreEnvio}
            <br />
            {detalle.envio.calle}
            <br />
            {detalle.envio.ciudad}, {detalle.envio.provincia} ({detalle.envio.codigoPostal})
            <br />
            {detalle.envio.telefono && `Tel: ${detalle.envio.telefono}`}
          </p>
        </div>
        <div>
          <h4 className="mb-2 text-sm font-medium text-text-primary">Pago</h4>
          <p className="text-sm text-text-secondary">
            {detalle.pago ? `Metodo: ${detalle.pago.metodo} - ${detalle.pago.estado}` : "Sin pago registrado"}
          </p>
        </div>
      </div>

      <h4 className="mt-6 mb-2 text-sm font-medium text-text-primary">Items</h4>
      <ul className="divide-y divide-border rounded border border-border">
        {detalle.items.map((it) => (
          <li key={it.varianteId} className="flex items-center justify-between px-3 py-2 text-sm">
            <span className="text-text-primary">
              {it.productoNombre} <span className="text-text-secondary">({it.talle} / {it.color})</span> x{it.cantidad}
            </span>
            <span className="text-text-primary">{formatearPrecio(it.subtotal)}</span>
          </li>
        ))}
      </ul>

      <div className="mt-4 space-y-1 text-sm text-text-secondary">
        <div className="flex justify-between">
          <span>Subtotal</span>
          <span>{formatearPrecio(detalle.subtotal)}</span>
        </div>
        {detalle.descuento > 0 && (
          <div className="flex justify-between">
            <span>Descuento {detalle.codigoCupon ? `(${detalle.codigoCupon})` : ""}</span>
            <span>-{formatearPrecio(detalle.descuento)}</span>
          </div>
        )}
        <div className="flex justify-between">
          <span>Neto (IVA incluido)</span>
          <span>{formatearPrecio(detalle.subtotalNeto)}</span>
        </div>
        <div className="flex justify-between">
          <span>IVA</span>
          <span>{formatearPrecio(detalle.iva)}</span>
        </div>
        <div className="flex justify-between border-t border-border pt-1 text-base font-semibold text-text-primary">
          <span>Total</span>
          <span>{formatearPrecio(detalle.total)}</span>
        </div>
      </div>
    </div>
  );
}
