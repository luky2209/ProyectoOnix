import { Link } from "react-router-dom";
import { CATEGORIAS } from "./navegacion";

const ANIO = new Date().getFullYear();

export function Footer() {
  return (
    <footer className="border-t border-border bg-bg-secondary">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr] lg:px-8">
        <div>
          <p className="font-display text-4xl leading-none">ÓNIX</p>
          <p className="mt-4 max-w-xs text-sm text-text-secondary">
            Ropa de todos los días para hombre, mujer y niños.
          </p>
        </div>

        <nav aria-label="Categorías">
          <h2 className="text-sm font-semibold">Comprar</h2>
          <ul className="mt-3 space-y-1">
            {CATEGORIAS.map((cat) => (
              <li key={cat.slug}>
                <Link
                  to={`/catalogo?categoria=${cat.slug}`}
                  className="inline-block py-1.5 text-sm text-text-secondary hover:text-text-primary"
                >
                  {cat.nombre}
                </Link>
              </li>
            ))}
            <li>
              <Link to="/catalogo?oferta=true" className="inline-block py-1.5 text-sm text-text-secondary hover:text-text-primary">
                Ofertas
              </Link>
            </li>
          </ul>
        </nav>

        <nav aria-label="Ayuda">
          <h2 className="text-sm font-semibold">Ayuda</h2>
          <ul className="mt-3 space-y-1">
            <li>
              <Link to="/contacto" className="inline-block py-1.5 text-sm text-text-secondary hover:text-text-primary">
                Contacto
              </Link>
            </li>
            <li>
              <Link to="/mis-pedidos" className="inline-block py-1.5 text-sm text-text-secondary hover:text-text-primary">
                Mis pedidos
              </Link>
            </li>
            <li>
              <Link to="/ingresar" className="inline-block py-1.5 text-sm text-text-secondary hover:text-text-primary">
                Mi cuenta
              </Link>
            </li>
          </ul>
        </nav>
      </div>
      <div className="border-t border-border">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-5 text-xs text-text-secondary sm:flex-row sm:px-6 lg:px-8">
          <p>© {ANIO} ÓNIX. Todos los derechos reservados.</p>
          <nav className="flex flex-wrap justify-center gap-x-4 gap-y-1">
            <Link to="/terminos-y-condiciones" className="hover:text-accent">
              Terminos y condiciones
            </Link>
            <Link to="/politica-de-privacidad" className="hover:text-accent">
              Privacidad
            </Link>
            <Link to="/politica-de-cookies" className="hover:text-accent">
              Cookies
            </Link>
            <Link to="/terminos-de-compra" className="hover:text-accent">
              Compra
            </Link>
            <Link to="/boton-de-arrepentimiento" className="hover:text-accent">
              Arrepentimiento
            </Link>
            <Link to="/atencion-y-reclamos" className="hover:text-accent">
              Atencion y reclamos
            </Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
