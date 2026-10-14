import { Link } from "react-router-dom";
import { ThemeToggle } from "../common/ThemeToggle";

export function Header() {
  return (
    <header className="sticky top-0 z-10 border-b border-border bg-bg-primary/95 backdrop-blur supports-[backdrop-filter]:bg-bg-primary/60">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-8">
          <Link to="/" className="flex items-center gap-2">
            <span className="text-xl font-semibold text-text-primary">ONIX</span>
          </Link>
          <nav className="hidden items-center gap-6 md:flex">
            <Link
              to="/catalogo"
              className="text-sm font-medium text-text-secondary transition-colors hover:text-text-primary"
            >
              Catalogo
            </Link>
            <Link
              to="/catalogo?oferta=true"
              className="text-sm font-medium text-accent transition-colors hover:opacity-80"
            >
              Ofertas
            </Link>
            <Link
              to="/contacto"
              className="text-sm font-medium text-text-secondary transition-colors hover:text-text-primary"
            >
              Contacto
            </Link>
            <Link
              to="/admin"
              className="text-sm font-medium text-text-secondary transition-colors hover:text-text-primary"
            >
              Admin
            </Link>
          </nav>
        </div>
        <div className="flex items-center gap-4">
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}