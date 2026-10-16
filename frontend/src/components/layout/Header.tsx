import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, m, useReducedMotion } from "framer-motion";
import { LayoutDashboard, LogOut, Menu, Package, ShoppingBag, User } from "lucide-react";
import { ThemeToggle } from "../common/ThemeToggle";
import { Logo } from "../ui/Logo";
import { MenuMovil } from "./MenuMovil";
import { useCart } from "../../contexts/CartContext";
import { useAuth } from "../../contexts/AuthContext";
import { cn } from "../../lib/utils";
import { ENLACES_PRINCIPALES } from "./navegacion";

const claseIcono =
  "relative inline-flex size-11 items-center justify-center rounded-full text-text-primary transition-colors hover:bg-bg-secondary";

export function Header() {
  const { totalItems, abrirPanel, pulso } = useCart();
  const { esAdmin, esEmpleado } = useAuth();
  const [menuAbierto, setMenuAbierto] = useState(false);
  const cerrarMenu = useCallback(() => setMenuAbierto(false), []);
  const reducir = useReducedMotion();
  const { search, pathname } = useLocation();

  // "Ofertas" y "Catalogo" comparten ruta: el activo depende del query string.
  function estaActivo(to: string) {
    const [ruta, query] = to.split("?");
    if (pathname !== ruta) return false;
    return query ? search.includes(query) : !search.includes("oferta=true");
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-bg-primary/85 backdrop-blur-md supports-[backdrop-filter]:bg-bg-primary/70">
      <a
        href="#contenido"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-full focus:bg-bg-surface focus:px-4 focus:py-2 focus:text-sm"
      >
        Saltar al contenido
      </a>
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-10">
          <Logo />
          <nav aria-label="Principal" className="hidden md:block">
            <ul className="flex items-center gap-1">
              {ENLACES_PRINCIPALES.map((enlace) => (
                <li key={enlace.to}>
                  <Link
                    to={enlace.to}
                    aria-current={estaActivo(enlace.to) ? "page" : undefined}
                    className={cn(
                      "relative rounded-full px-3.5 py-2 text-sm font-medium transition-colors",
                      estaActivo(enlace.to)
                        ? "text-text-primary"
                        : "text-text-secondary hover:text-text-primary"
                    )}
                  >
                    {enlace.texto}
                    {estaActivo(enlace.to) && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-3.5 -bottom-[13px] h-0.5 rounded-full bg-accent"
                      />
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="flex items-center gap-0.5">
          {(esAdmin || esEmpleado) && (
            <Link
              to="/admin"
              className="hidden rounded-full px-3 py-2 text-sm font-semibold text-accent transition-colors hover:text-accent-hover md:inline-flex"
            >
              Panel admin
            </Link>
          )}
          <ThemeToggle className="hidden md:inline-flex" />
          <MenuCuenta />

          <button
            type="button"
            onClick={abrirPanel}
            className={claseIcono}
            aria-label={totalItems > 0 ? `Abrir carrito, ${totalItems} productos` : "Abrir carrito, vacío"}
          >
            <ShoppingBag className="size-5" aria-hidden="true" />
            <AnimatePresence>
              {totalItems > 0 && (
                <m.span
                  key={pulso}
                  initial={reducir ? false : { scale: 0.4 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0 }}
                  transition={{ type: "spring", stiffness: 600, damping: 18 }}
                  className="cifras absolute right-0.5 top-0.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1 text-[11px] font-bold text-white"
                  aria-hidden="true"
                >
                  {totalItems > 99 ? "99+" : totalItems}
                </m.span>
              )}
            </AnimatePresence>
          </button>

          <button
            type="button"
            onClick={() => setMenuAbierto(true)}
            className={cn(claseIcono, "md:hidden")}
            aria-label="Abrir menú"
            aria-expanded={menuAbierto}
            aria-haspopup="dialog"
          >
            <Menu className="size-5" aria-hidden="true" />
          </button>
        </div>
      </div>

      <MenuMovil abierto={menuAbierto} onCerrar={cerrarMenu} />
    </header>
  );
}

/** Acceso a la cuenta en escritorio: "Ingresar" o un menu con pedidos, panel y salir. */
function MenuCuenta() {
  const { usuario, esAdmin, esEmpleado, logout } = useAuth();
  const [abierto, setAbierto] = useState(false);
  const contenedor = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!abierto) return;
    function fuera(evento: MouseEvent) {
      if (!contenedor.current?.contains(evento.target as Node)) setAbierto(false);
    }
    function escape(evento: KeyboardEvent) {
      if (evento.key === "Escape") setAbierto(false);
    }
    document.addEventListener("mousedown", fuera);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("mousedown", fuera);
      document.removeEventListener("keydown", escape);
    };
  }, [abierto]);

  if (!usuario) {
    return (
      <Link to="/ingresar" className={cn(claseIcono, "hidden md:inline-flex")} aria-label="Ingresar a tu cuenta">
        <User className="size-5" aria-hidden="true" />
      </Link>
    );
  }

  const claseItem =
    "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm text-text-primary hover:bg-bg-secondary";

  return (
    <div ref={contenedor} className="relative hidden md:block">
      <button
        type="button"
        onClick={() => setAbierto((v) => !v)}
        className={claseIcono}
        aria-label={`Cuenta de ${usuario.nombreCompleto}`}
        aria-expanded={abierto}
        aria-haspopup="menu"
      >
        <span className="inline-flex size-8 items-center justify-center rounded-full bg-text-primary text-xs font-bold text-bg-primary">
          {usuario.nombreCompleto.charAt(0).toUpperCase() || "?"}
        </span>
      </button>
      <AnimatePresence>
        {abierto && (
          <m.div
            role="menu"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 top-[calc(100%+0.5rem)] w-60 rounded-2xl border border-border bg-bg-surface p-2 shadow-xl"
          >
            <p className="truncate px-3 pb-2 pt-1 text-sm text-text-secondary">{usuario.nombreCompleto}</p>
            <Link role="menuitem" to="/mis-pedidos" className={claseItem} onClick={() => setAbierto(false)}>
              <Package className="size-4" aria-hidden="true" /> Mis pedidos
            </Link>
            {(esAdmin || esEmpleado) && (
              <Link role="menuitem" to="/admin" className={claseItem} onClick={() => setAbierto(false)}>
                <LayoutDashboard className="size-4" aria-hidden="true" /> Panel de administración
              </Link>
            )}
            <button
              role="menuitem"
              type="button"
              className={claseItem}
              onClick={async () => {
                setAbierto(false);
                await logout();
                navigate("/");
              }}
            >
              <LogOut className="size-4" aria-hidden="true" /> Cerrar sesión
            </button>
          </m.div>
        )}
      </AnimatePresence>
    </div>
  );
}
