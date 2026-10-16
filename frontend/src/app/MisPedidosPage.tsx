import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronRight, Package } from "lucide-react";
import { listarMisPedidos, type PedidoResumenDto } from "../lib/api/pedidos";
import { formatearPrecio, formatearFecha } from "../lib/format";
import { cn } from "../lib/utils";
import { Aviso } from "../components/ui/Aviso";
import { clasesBoton } from "../components/ui/estilos";
import { useTitulo } from "../hooks/useTitulo";

const COLOR_ESTADO: Record<string, string> = {
  Pendiente: "bg-info/12 text-info",
  Pagado: "bg-exito/12 text-exito",
  Completado: "bg-text-primary/10 text-text-primary",
  Cancelado: "bg-accent/12 text-accent",
};

export function MisPedidosPage() {
  useTitulo("Mis pedidos");
  const [pedidos, setPedidos] = useState<PedidoResumenDto[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    listarMisPedidos()
      .then(setPedidos)
      .catch((e) => setError(e instanceof Error ? e.message : "No pudimos cargar tus pedidos."))
      .finally(() => setCargando(false));
  }, []);

  return (
    <div className="mx-auto max-w-3xl px-4 pb-20 pt-10 sm:px-6 lg:px-8">
      <h1 className="font-display text-[clamp(2.5rem,9vw,4rem)]">Mis pedidos</h1>

      {cargando && <p className="mt-6 text-text-secondary">Cargando pedidos…</p>}
      {error && (
        <Aviso tono="error" className="mt-6">
          {error}. Si no ingresaste, <Link to="/ingresar?redirect=/mis-pedidos" className="underline">ingresá</Link>.
        </Aviso>
      )}

      {!cargando && !error && pedidos.length === 0 && (
        <div className="mt-10 flex flex-col items-start gap-4">
          <Package className="size-10 text-text-secondary" aria-hidden="true" />
          <p className="text-text-secondary">Todavía no hiciste pedidos.</p>
          <Link to="/catalogo" className={clasesBoton("primario", "md")}>
            Ver catálogo
          </Link>
        </div>
      )}

      {pedidos.length > 0 && (
        <ul className="mt-8 divide-y divide-border border-y border-border">
          {pedidos.map((p) => (
            <li key={p.id}>
              <Link to={`/pedido/${p.id}`} className="group flex items-center gap-4 py-5">
                <div className="min-w-0 flex-1">
                  <p className="cifras font-semibold">{p.numero}</p>
                  <p className="text-sm text-text-secondary">
                    {formatearFecha(p.fecha)} · {p.cantidadItems} {p.cantidadItems === 1 ? "prenda" : "prendas"}
                  </p>
                </div>
                <div className="text-right">
                  <p className="cifras font-semibold">{formatearPrecio(p.total)}</p>
                  <span
                    className={cn(
                      "mt-1 inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium",
                      COLOR_ESTADO[p.estado] ?? "bg-bg-secondary text-text-secondary"
                    )}
                  >
                    {p.estado}
                  </span>
                </div>
                <ChevronRight
                  className="size-5 text-text-secondary transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
