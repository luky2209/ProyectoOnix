import { Link } from "react-router-dom";
import { clasesBoton } from "../components/ui/estilos";
import { useTitulo } from "../hooks/useTitulo";

export function NotFoundPage() {
  useTitulo("Página no encontrada");
  return (
    <div className="mx-auto max-w-3xl px-4 py-24 sm:px-6">
      <p className="font-display text-[clamp(5rem,24vw,10rem)] text-text-secondary/40">404</p>
      <h1 className="font-display mt-2 text-4xl">Esta página no existe</h1>
      <p className="mt-4 text-text-secondary">Puede que el enlace esté mal escrito o que el producto ya no esté publicado.</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link to="/catalogo" className={clasesBoton("primario", "lg")}>
          Ver catálogo
        </Link>
        <Link to="/" className={clasesBoton("secundario", "lg")}>
          Ir al inicio
        </Link>
      </div>
    </div>
  );
}
