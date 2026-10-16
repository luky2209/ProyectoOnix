import { Link } from "react-router-dom";
import type { ProductoResumen } from "../../lib/api/catalogo";
import { formatearPrecio, nombreVisible } from "../../lib/format";
import { ImagenProducto } from "./ImagenProducto";

type Props = {
  producto: ProductoResumen;
  prioridad?: boolean;
};

/**
 * Tarjeta de producto. Al pasar el mouse o enfocar con teclado, la imagen se acerca y
 * sube una franja "Ver producto": responde a la accion, no decora.
 */
export function ProductoCard({ producto, prioridad }: Props) {
  return (
    <Link to={`/producto/${producto.slug}`} className="group block rounded-2xl focus-visible:outline-offset-4">
      <div className="relative aspect-[3/4] overflow-hidden rounded-2xl bg-bg-secondary">
        <ImagenProducto
          url={producto.imagenPrincipalUrl}
          alt={producto.nombre}
          prioridad={prioridad}
          className="h-full w-full object-cover transition-transform duration-700 ease-[var(--ease-resorte)] group-hover:scale-[1.04] group-focus-visible:scale-[1.04]"
        />

        <div className="absolute left-3 top-3 flex flex-col items-start gap-1.5">
          {producto.enOferta && (
            <span className="cifras rounded-full bg-accent px-2.5 py-1 text-xs font-bold text-white">
              −{producto.descuentoPorcentaje}%
            </span>
          )}
          {!producto.disponible && (
            <span className="rounded-full bg-bg-primary/90 px-2.5 py-1 text-xs font-semibold text-text-primary">
              Sin stock
            </span>
          )}
        </div>

        <span
          aria-hidden="true"
          className="absolute inset-x-3 bottom-3 flex h-11 translate-y-[calc(100%+1rem)] items-center justify-center rounded-full bg-bg-primary/92 text-sm font-semibold text-text-primary backdrop-blur transition-transform duration-300 ease-[var(--ease-resorte)] group-hover:translate-y-0 group-focus-visible:translate-y-0"
        >
          Ver producto
        </span>
      </div>

      <div className="mt-3 px-0.5">
        <h3 className="line-clamp-2 text-[15px] font-medium leading-snug text-text-primary">{producto.nombre}</h3>
        <p className="mt-0.5 text-sm text-text-secondary">{nombreVisible(producto.categoria)}</p>
        <p className="mt-1.5 flex flex-wrap items-baseline gap-x-2">
          <span className="cifras font-semibold text-text-primary">{formatearPrecio(producto.precioFinal)}</span>
          {producto.enOferta && (
            <span className="cifras text-sm text-text-secondary line-through">
              <span className="sr-only">Antes </span>
              {formatearPrecio(producto.precio)}
            </span>
          )}
        </p>
      </div>
    </Link>
  );
}
