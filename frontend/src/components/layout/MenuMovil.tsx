import { Link, useNavigate } from "react-router-dom";
import { LayoutDashboard, LogOut, Package, User } from "lucide-react";
import { PanelLateral } from "../ui/PanelLateral";
import { Logo } from "../ui/Logo";
import { ThemeToggle } from "../common/ThemeToggle";
import { useAuth } from "../../contexts/AuthContext";
import { CATEGORIAS, ENLACES_PRINCIPALES } from "./navegacion";

type Props = {
  abierto: boolean;
  onCerrar: () => void;
};

/** Menu de navegacion para pantallas menores a 768 px. */
export function MenuMovil({ abierto, onCerrar }: Props) {
  const { usuario, esAdmin, esEmpleado, logout } = useAuth();
  const navigate = useNavigate();

  const claseCuenta =
    "flex min-h-12 items-center gap-3 rounded-xl px-1 text-base text-text-primary";

  return (
    <PanelLateral
      abierto={abierto}
      onCerrar={onCerrar}
      titulo="Menú"
      encabezado={<Logo onClick={onCerrar} />}
      className="max-w-none"
    >
      <nav aria-label="Menú móvil" className="flex min-h-full flex-col px-5 pb-8 pt-6">
        <ul className="space-y-1">
          {ENLACES_PRINCIPALES.map((enlace) => (
            <li key={enlace.to}>
              <Link
                to={enlace.to}
                onClick={onCerrar}
                className="font-display block py-2 text-[2.5rem] leading-none text-text-primary"
              >
                {enlace.texto}
              </Link>
            </li>
          ))}
        </ul>

        <p className="mt-8 text-sm text-text-secondary">Comprar por categoría</p>
        <ul className="mt-3 flex flex-wrap gap-2">
          {CATEGORIAS.map((cat) => (
            <li key={cat.slug}>
              <Link
                to={`/catalogo?categoria=${cat.slug}`}
                onClick={onCerrar}
                className="inline-flex min-h-11 items-center rounded-full border border-border px-4 text-sm text-text-primary"
              >
                {cat.nombre}
              </Link>
            </li>
          ))}
        </ul>

        <div className="mt-auto space-y-1 border-t border-border pt-5">
          {usuario ? (
            <>
              <p className="truncate pb-1 text-sm text-text-secondary">{usuario.nombreCompleto}</p>
              <Link to="/mis-pedidos" onClick={onCerrar} className={claseCuenta}>
                <Package className="size-5 text-text-secondary" aria-hidden="true" /> Mis pedidos
              </Link>
              {(esAdmin || esEmpleado) && (
                <Link to="/admin" onClick={onCerrar} className={claseCuenta}>
                  <LayoutDashboard className="size-5 text-text-secondary" aria-hidden="true" /> Panel de
                  administración
                </Link>
              )}
              <button
                type="button"
                className={`${claseCuenta} w-full`}
                onClick={async () => {
                  onCerrar();
                  await logout();
                  navigate("/");
                }}
              >
                <LogOut className="size-5 text-text-secondary" aria-hidden="true" /> Cerrar sesión
              </button>
            </>
          ) : (
            <Link to="/ingresar" onClick={onCerrar} className={claseCuenta}>
              <User className="size-5 text-text-secondary" aria-hidden="true" /> Ingresar o crear cuenta
            </Link>
          )}
          <ThemeToggle variante="fila" />
        </div>
      </nav>
    </PanelLateral>
  );
}
