import { Link } from "react-router-dom";
import type { ProductoResumen } from "../../lib/api/catalogo";
import { formatearPrecio } from "../../lib/format";
import { ImagenProducto } from "./ImagenProducto";

type Props = {
  producto: ProductoResumen;
};

export function ProductoCard({ producto }: Props) {
  return (
    <Link
      to={`/producto/${producto.slug}`}
      className="group flex flex-col overflow-hidden rounded-lg border border-border bg-bg-surface transition-colors hover:border-accent"
    >
      <div className="relative aspect-[3/4] overflow-hidden">
        <ImagenProducto
          url={producto.imagenPrincipalUrl}
          alt={producto.nombre}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        {producto.enOferta && (
          <span className="absolute left-3 top-3 rounded bg-accent px-2 py-1 text-xs font-semibold text-white">
            -{producto.descuentoPorcentaje}%
          </span>
        )}
        {!producto.disponible && (
          <span className="absolute right-3 top-3 rounded bg-black/70 px-2 py-1 text-xs font-semibold text-white">
            Sin stock
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-1 p-4">
        <p className="text-xs uppercase tracking-wide text-text-secondary">
          {producto.categoria} · {producto.genero === "Ninos" ? "Niños" : producto.genero}
        </p>
        <h3 className="font-medium text-text-primary">{producto.nombre}</h3>

        <div className="mt-auto flex items-center gap-2 pt-2">
          <span className="text-lg font-semibold text-text-primary">
            {formatearPrecio(producto.precioFinal)}
          </span>
          {producto.enOferta && (
            <span className="text-sm text-text-secondary line-through">
              {formatearPrecio(producto.precio)}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
