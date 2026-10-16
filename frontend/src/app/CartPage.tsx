import { Link } from "react-router-dom";
import { ShoppingBag, Trash2 } from "lucide-react";
import { useCart } from "../contexts/CartContext";
import { formatearPrecio } from "../lib/format";
import { ImagenProducto } from "../components/catalogo/ImagenProducto";
import { SelectorCantidad } from "../components/ui/SelectorCantidad";
import { clasesBoton } from "../components/ui/estilos";
import { useTitulo } from "../hooks/useTitulo";

export function CartPage() {
  useTitulo("Carrito");
  const { items, totalItems, subtotal, quitar, cambiarCantidad, limpiar } = useCart();

  if (items.length === 0) {
    return (
      <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center">
        <ShoppingBag className="size-12 text-text-secondary" aria-hidden="true" />
        <h1 className="font-display mt-6 text-4xl">Tu carrito está vacío</h1>
        <p className="mt-3 text-text-secondary">Agregá productos desde el catálogo para comprarlos.</p>
        <Link to="/catalogo" className={clasesBoton("primario", "lg", "mt-8")}>
          Ver catálogo
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 pb-20 pt-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-display text-[clamp(2.5rem,9vw,4rem)]">
          Carrito <span className="cifras font-sans text-2xl font-normal text-text-secondary">({totalItems})</span>
        </h1>
        <button type="button" onClick={limpiar} className={clasesBoton("fantasma", "sm")}>
          Vaciar carrito
        </button>
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_360px]">
        <ul className="divide-y divide-border border-y border-border">
          {items.map((it) => (
            <li key={it.varianteId} className="flex gap-4 py-5 sm:gap-6">
              <Link
                to={`/producto/${it.slug}`}
                className="block h-32 w-24 shrink-0 overflow-hidden rounded-2xl bg-bg-secondary sm:h-40 sm:w-30"
                tabIndex={-1}
                aria-hidden="true"
              >
                <ImagenProducto url={it.imagenUrl} alt="" className="h-full w-full object-cover" />
              </Link>
              <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <Link to={`/producto/${it.slug}`} className="font-medium hover:underline">
                      {it.nombre}
                    </Link>
                    <p className="text-sm text-text-secondary">
                      Talle {it.talle}, {it.color.toLowerCase()}
                    </p>
                    <p className="cifras mt-1 text-sm text-text-secondary">{formatearPrecio(it.precioFinal)} c/u</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => quitar(it.varianteId)}
                    className="-mr-2 inline-flex size-11 shrink-0 items-center justify-center rounded-full text-text-secondary hover:bg-bg-secondary hover:text-accent"
                    aria-label={`Quitar ${it.nombre} del carrito`}
                  >
                    <Trash2 className="size-4" aria-hidden="true" />
                  </button>
                </div>
                <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-3">
                  <SelectorCantidad
                    tamano="sm"
                    valor={it.cantidad}
                    min={1}
                    onCambiar={(n) => cambiarCantidad(it.varianteId, n)}
                    etiqueta={it.nombre}
                  />
                  <span className="cifras font-semibold">{formatearPrecio(it.cantidad * it.precioFinal)}</span>
                </div>
              </div>
            </li>
          ))}
        </ul>

        <aside aria-label="Resumen del carrito" className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-3xl border border-border bg-bg-surface p-6">
            <div className="flex items-baseline justify-between">
              <span className="text-text-secondary">Subtotal</span>
              <span className="cifras text-2xl font-semibold">{formatearPrecio(subtotal)}</span>
            </div>
            <p className="mt-2 text-xs text-text-secondary">Los cupones se aplican en el checkout.</p>
            <Link to="/checkout" className={clasesBoton("primario", "lg", "mt-6 w-full")}>
              Ir al checkout
            </Link>
            <Link to="/catalogo" className={clasesBoton("fantasma", "md", "mt-2 w-full")}>
              Seguir comprando
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
