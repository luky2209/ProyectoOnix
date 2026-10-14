import { Link } from "react-router-dom";

export function HomePage() {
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
              Ver catalogo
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
    </div>
  );
}