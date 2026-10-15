import { useEffect, useState } from "react";
import { listarMisPedidos, type PedidoResumenDto } from "../lib/api/pedidos";
import { formatearPrecio, formatearFecha } from "../lib/format";
import { Link } from "react-router-dom";

export function MisPedidosPage() {
  const [pedidos, setPedidos] = useState<PedidoResumenDto[]>([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    listarMisPedidos()
      .then(setPedidos)
      .finally(() => setCargando(false));
  }, []);

  return (
    <div className="mx-auto max-w-7xl px-6 py-16">
      <h1 className="text-3xl font-bold text-text-primary">Mis pedidos</h1>
      {cargando && <p className="mt-4 text-text-secondary">Cargando...</p>}
      <div className="mt-8 space-y-4">
        {pedidos.map((p) => (
          <Link
            key={p.id}
            to={`/pedido/${p.id}`}
            className="block rounded-lg border border-border bg-bg-surface p-4 hover:border-accent"
          >
            <div className="flex justify-between">
              <div>
                <p className="font-medium text-text-primary">{p.numero}</p>
                <p className="text-sm text-text-secondary">
                  {formatearFecha(p.fecha)} • {p.cantidadItems} items
                </p>
              </div>
              <div className="text-right">
                <p className="font-medium text-text-primary">{formatearPrecio(p.total)}</p>
                <p className="text-sm text-text-secondary">{p.estado}</p>
              </div>
            </div>
          </Link>
        ))}
        {pedidos.length === 0 && !cargando && (
          <p className="text-text-secondary">Todavia no tenes pedidos.</p>
        )}
      </div>
    </div>
  );
}
