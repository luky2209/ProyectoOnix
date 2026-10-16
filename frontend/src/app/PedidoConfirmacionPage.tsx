import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { CheckCircle2 } from "lucide-react";
import { obtenerPedido, type PedidoDetalleDto } from "../lib/api/pedidos";
import { formatearPrecio, formatearFecha } from "../lib/format";
import { Aviso } from "../components/ui/Aviso";
import { clasesBoton } from "../components/ui/estilos";
import { useTitulo } from "../hooks/useTitulo";

export function PedidoConfirmacionPage() {
  const { id } = useParams();
  const [pedido, setPedido] = useState<PedidoDetalleDto | null>(null);
  const [error, setError] = useState<string | null>(null);
  useTitulo(pedido ? `Pedido ${pedido.numero}` : "Pedido");

  useEffect(() => {
    if (!id) return;
    obtenerPedido(id)
      .then((p) => setPedido(p))
      .catch((e) => setError(e instanceof Error ? e.message : "No pudimos cargar el pedido."));
  }, [id]);

  if (error) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <Aviso tono="error">{error}</Aviso>
      </div>
    );
  }
  if (!pedido) {
    return <div className="mx-auto max-w-3xl px-4 py-16 text-text-secondary">Cargando pedido…</div>;
  }

  return (
    <div className="mx-auto max-w-3xl px-4 pb-20 pt-12 sm:px-6">
      <CheckCircle2 className="size-12 text-exito" aria-hidden="true" />
      <h1 className="font-display mt-6 text-[clamp(2.5rem,9vw,4rem)]">Gracias por tu compra</h1>
      <p className="cifras mt-3 text-text-secondary">
        Pedido {pedido.numero} del {formatearFecha(pedido.fecha)} · Estado: {pedido.estado}
      </p>

      <div className="mt-10 rounded-3xl border border-border bg-bg-surface p-6">
        <h2 className="text-lg font-semibold">Detalle</h2>
        <ul className="mt-3 divide-y divide-border text-sm">
          {pedido.items.map((it) => (
            <li key={`${it.varianteId}-${it.talle}`} className="flex justify-between gap-4 py-3">
              <span>
                <span className="block font-medium">{it.productoNombre}</span>
                <span className="text-text-secondary">
                  Talle {it.talle}, {it.color.toLowerCase()} · {it.cantidad} u.
                </span>
              </span>
              <span className="cifras shrink-0">{formatearPrecio(it.subtotal)}</span>
            </li>
          ))}
        </ul>

        <dl className="cifras mt-3 space-y-2 border-t border-border pt-4 text-sm text-text-secondary">
          <div className="flex justify-between">
            <dt>Subtotal</dt>
            <dd>{formatearPrecio(pedido.subtotal)}</dd>
          </div>
          {pedido.descuento > 0 && (
            <div className="flex justify-between text-exito">
              <dt>Descuento{pedido.codigoCupon ? ` (${pedido.codigoCupon})` : ""}</dt>
              <dd>−{formatearPrecio(pedido.descuento)}</dd>
            </div>
          )}
          <div className="flex justify-between">
            <dt>Neto sin IVA</dt>
            <dd>{formatearPrecio(pedido.subtotalNeto)}</dd>
          </div>
          <div className="flex justify-between">
            <dt>IVA</dt>
            <dd>{formatearPrecio(pedido.iva)}</dd>
          </div>
          <div className="flex items-baseline justify-between border-t border-border pt-3 text-text-primary">
            <dt className="font-semibold">Total</dt>
            <dd className="text-2xl font-semibold">{formatearPrecio(pedido.total)}</dd>
          </div>
        </dl>

        <p className="mt-5 text-sm text-text-secondary">
          Envío a {pedido.envio.nombreEnvio}, {pedido.envio.calle}, {pedido.envio.ciudad} ({pedido.envio.codigoPostal}),{" "}
          {pedido.envio.provincia}.
        </p>
      </div>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link to="/mis-pedidos" className={clasesBoton("primario", "lg")}>
          Ver mis pedidos
        </Link>
        <Link to="/catalogo" className={clasesBoton("secundario", "lg")}>
          Seguir comprando
        </Link>
      </div>
    </div>
  );
}
