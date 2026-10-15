import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { listarProductos, type ProductoResumen } from "../lib/api/catalogo";
import { ProductoCard } from "../components/catalogo/ProductoCard";

export function HomePage() {
  const [destacados, setDestacados] = useState<ProductoResumen[]>([]);

  useEffect(() => {
    let activo = true;
    listarProductos({ tamanoPagina: 4 })
      .then((datos) => {
        if (activo) {
          setDestacados(datos.items);
        }
      })
      .catch(() => {
        /* si la API no esta disponible, la home se muestra igual */
      });

    return () => {
      activo = false;
    };
  }, []);

  return (
    <div className="relative isolate overflow-hidden">
      <div className="mx-auto max-w-7xl px-6 py-24 sm:py-32 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h1 className="text-4xl font-bold tracking-tight text-text-primary sm:text-6xl">
            ONIX
          </h1>
          <p className="mt-6 text-lg leading-8 text-text-secondary">
            Tienda de ropa online. Proyecto full-stack con enfoque en seguridad.
          </p>
          <div className="mt-10 flex items-center justify-center gap-x-6">
            <Link
              to="/catalogo"
              className="rounded-md bg-accent px-3.5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-accent-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              Ver catálogo
            </Link>
            <Link
              to="/contacto"
              className="text-sm font-semibold leading-6 text-text-primary"
            >
              Contacto <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </div>

      {destacados.length > 0 && (
        <div className="mx-auto max-w-7xl px-6 pb-24 lg:px-8">
          <div className="mb-6 flex items-end justify-between">
            <h2 className="text-2xl font-bold tracking-tight text-text-primary">
              Destacados
            </h2>
            <Link
              to="/catalogo"
              className="text-sm font-medium text-accent hover:underline"
            >
              Ver todo <span aria-hidden="true">→</span>
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {destacados.map((producto) => (
              <ProductoCard key={producto.id} producto={producto} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
