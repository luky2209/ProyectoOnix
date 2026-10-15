import { Link } from "react-router-dom";
import { useCart } from "../contexts/CartContext";
import { formatearPrecio } from "../lib/format";

export function CartPage() {
  const { items, totalItems, subtotal, quitar, cambiarCantidad, limpiar } = useCart();

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-7xl px-6 py-16">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-text-primary">Tu carrito esta vacio</h1>
          <p className="mt-4 text-text-secondary">Agrega algunos productos para continuar.</p>
          <Link
            to="/catalogo"
            className="mt-6 inline-block rounded-md bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent-hover"
          >
            Ir al catalogo
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-6 py-16">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-text-primary">Carrito ({totalItems})</h1>
        <button onClick={limpiar} className="text-sm text-text-secondary hover:text-text-primary">
          Vaciar carrito
        </button>
      </div>
      <div className="mt-8 space-y-4">
        {items.map((it) => (
          <div key={it.varianteId} className="flex items-center gap-4 rounded-lg border border-border bg-bg-surface p-4">
            <div className="flex-1">
              <Link to={`/producto/${it.slug}`} className="font-medium text-text-primary hover:text-accent">
                {it.nombre}
              </Link>
              <p className="text-sm text-text-secondary">
                Talle: {it.talle} • Color: {it.color} • {formatearPrecio(it.precioFinal)} c/u
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                className="rounded-md border border-border px-2 py-1"
                onClick={() => cambiarCantidad(it.varianteId, it.cantidad - 1)}
              >
                -
              </button>
              <span>{it.cantidad}</span>
              <button
                className="rounded-md border border-border px-2 py-1"
                onClick={() => cambiarCantidad(it.varianteId, it.cantidad + 1)}
              >
                +
              </button>
            </div>
            <div className="w-24 text-right font-medium text-text-primary">
              {formatearPrecio(it.cantidad * it.precioFinal)}
            </div>
            <button onClick={() => quitar(it.varianteId)} className="text-sm text-text-secondary hover:text-accent">
              Quitar
            </button>
          </div>
        ))}
      </div>
      <div className="mt-8 flex justify-end">
        <div className="w-full max-w-sm rounded-lg border border-border bg-bg-surface p-6">
          <div className="flex justify-between text-text-primary">
            <span>Subtotal</span>
            <span>{formatearPrecio(subtotal)}</span>
          </div>
          <Link
            to="/checkout"
            className="mt-4 block w-full rounded-md bg-accent px-4 py-2 text-center text-sm font-medium text-white hover:bg-accent-hover"
          >
            Ir al checkout
          </Link>
        </div>
      </div>
    </div>
  );
}
