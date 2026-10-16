import { Link } from "react-router-dom";
import { AnimatePresence, m } from "framer-motion";
import { ShoppingBag, Trash2 } from "lucide-react";
import { PanelLateral } from "../ui/PanelLateral";
import { SelectorCantidad } from "../ui/SelectorCantidad";
import { ImagenProducto } from "../catalogo/ImagenProducto";
import { clasesBoton } from "../ui/estilos";
import { useCart } from "../../contexts/CartContext";
import { formatearPrecio } from "../../lib/format";

/** Mini carrito lateral: se abre desde el header y al agregar un producto. */
export function CarritoPanel() {
  const { items, totalItems, subtotal, panelAbierto, cerrarPanel, cambiarCantidad, quitar } = useCart();

  return (
    <PanelLateral
      abierto={panelAbierto}
      onCerrar={cerrarPanel}
      titulo="Tu carrito"
      encabezado={
        <h2 className="text-lg font-semibold">
          Tu carrito{" "}
          {totalItems > 0 && <span className="cifras font-normal text-text-secondary">({totalItems})</span>}
        </h2>
      }
      pie={
        items.length > 0 && (
          <div className="space-y-4">
            <div className="flex items-baseline justify-between">
              <span className="text-text-secondary">Subtotal</span>
              <span className="cifras text-xl font-semibold">{formatearPrecio(subtotal)}</span>
            </div>
            <p className="text-xs text-text-secondary">Los cupones se aplican en el checkout.</p>
            <div className="grid gap-2">
              <Link to="/checkout" onClick={cerrarPanel} className={clasesBoton("primario", "lg", "w-full")}>
                Ir al checkout
              </Link>
              <Link to="/carrito" onClick={cerrarPanel} className={clasesBoton("secundario", "md", "w-full")}>
                Ver carrito completo
              </Link>
            </div>
          </div>
        )
      }
    >
      {items.length === 0 ? (
        <div className="flex h-full flex-col items-center justify-center gap-4 px-8 py-16 text-center">
          <ShoppingBag className="size-10 text-text-secondary" aria-hidden="true" />
          <p className="text-text-secondary">Todavía no agregaste productos.</p>
          <Link to="/catalogo" onClick={cerrarPanel} className={clasesBoton("primario", "md")}>
            Ver catálogo
          </Link>
        </div>
      ) : (
        <ul className="divide-y divide-border px-5">
          <AnimatePresence initial={false}>
            {items.map((item) => (
              <m.li
                key={item.varianteId}
                initial={{ opacity: 0, x: 24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 24, height: 0, paddingTop: 0, paddingBottom: 0 }}
                transition={{ duration: 0.22 }}
                className="flex gap-4 py-5"
              >
                <Link
                  to={`/producto/${item.slug}`}
                  onClick={cerrarPanel}
                  className="block h-24 w-[4.5rem] shrink-0 overflow-hidden rounded-xl bg-bg-secondary"
                  tabIndex={-1}
                  aria-hidden="true"
                >
                  <ImagenProducto url={item.imagenUrl} alt="" className="h-full w-full object-cover" />
                </Link>
                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex items-start justify-between gap-2">
                    <Link
                      to={`/producto/${item.slug}`}
                      onClick={cerrarPanel}
                      className="font-medium leading-snug text-text-primary hover:underline"
                    >
                      {item.nombre}
                    </Link>
                    <button
                      type="button"
                      onClick={() => quitar(item.varianteId)}
                      className="-mr-2 -mt-2 inline-flex size-10 shrink-0 items-center justify-center rounded-full text-text-secondary hover:bg-bg-secondary hover:text-accent"
                      aria-label={`Quitar ${item.nombre} del carrito`}
                    >
                      <Trash2 className="size-4" aria-hidden="true" />
                    </button>
                  </div>
                  <p className="text-sm text-text-secondary">
                    Talle {item.talle}, {item.color.toLowerCase()}
                  </p>
                  <div className="mt-auto flex items-center justify-between gap-2 pt-2">
                    <SelectorCantidad
                      tamano="sm"
                      valor={item.cantidad}
                      onCambiar={(n) => cambiarCantidad(item.varianteId, n)}
                      min={1}
                      etiqueta={item.nombre}
                    />
                    <span className="cifras font-semibold">{formatearPrecio(item.cantidad * item.precioFinal)}</span>
                  </div>
                </div>
              </m.li>
            ))}
          </AnimatePresence>
        </ul>
      )}
    </PanelLateral>
  );
}
