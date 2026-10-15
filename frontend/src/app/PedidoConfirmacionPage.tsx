import { useParams, Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { obtenerPedido, type PedidoDetalleDto } from "../lib/api/pedidos";
import { formatearPrecio, formatearFecha } from "../lib/format";

export function PedidoConfirmacionPage() {
  const { id } = useParams();
  const [pedido, setPedido] = useState<PedidoDetalleDto | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    obtenerPedido(id)
      .then((p) => setPedido(p))
      .catch((e) => setError(e instanceof Error ? e.message : "Error"));
  }, [id]);

  if (error) return <div className="mx-auto max-w-7xl px-6 py-16 text-accent">{error}</div>;
  if (!pedido) return <div className="mx-auto max-w-7xl px-6 py-16 text-text-secondary">Cargando...</div>;

  return (
    <div className="mx-auto max-w-3xl px-6 py-16">
      <h1 className="text-3xl font-bold text-text-primary">¡Gracias por tu compra!</h1>
      <p className="mt-2 text-text-secondary">
        Pedido {pedido.numero} • {formatearFecha(pedido.fecha)}
      </p>
      <div className="mt-8 rounded-lg border border-border bg-bg-surface p-6">
        <h2 className="text-lg font-semibold text-text-primary">Totales</h2>
        <div className="mt-4 space-y-2 text-text-secondary">
          <div className="flex justify-between">
            <span>Subtotal</span>
            <span>{formatearPrecio(pedido.subtotal)}</span>
          </div>
          <div className="flex justify-between">
            <span>Descuento</span>
            <span>-{formatearPrecio(pedido.descuento)}</span>
          </div>
          <div className="flex justify-between">
            <span>Neto (IVA incluido)</span>
            <span>{formatearPrecio(pedido.subtotalNeto)}</span>
          </div>
          <div className="flex justify-between">
            <span>IVA {pedido.iva}%</span>
            <span>{formatearPrecio(pedido.iva)}</span>
          </div>
          <div className="mt-2 flex justify-between border-t border-border pt-2 text-lg font-semibold text-text-primary">
            <span>Total</span>
            <span>{formatearPrecio(pedido.total)}</span>
          </div>
        </div>
        <Link
          to="/mis-pedidos"
          className="mt-6 block w-full rounded-md bg-accent px-4 py-2 text-center text-sm font-medium text-white hover:bg-accent-hover"
        >
          Ver mis pedidos
        </Link>
      </div>
    </div>
  );
}
