import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "../../lib/utils";

type Props = {
  pagina: number;
  totalPaginas: number;
  onCambiar: (pagina: number) => void;
};

/**
 * Paginacion: en movil, anterior / "pagina X de Y" / siguiente; desde 640 px, los
 * numeros. Asi nunca desborda a 360 px aunque haya muchas paginas.
 */
export function Paginacion({ pagina, totalPaginas, onCambiar }: Props) {
  if (totalPaginas <= 1) {
    return null;
  }

  const paginas = Array.from({ length: totalPaginas }, (_, i) => i + 1);
  const flecha =
    "inline-flex size-11 items-center justify-center rounded-full border border-border text-text-primary transition-colors hover:border-text-secondary disabled:opacity-35";

  return (
    <nav className="flex items-center justify-center gap-2" aria-label="Paginación">
      <button
        type="button"
        onClick={() => onCambiar(pagina - 1)}
        disabled={pagina <= 1}
        className={flecha}
        aria-label="Página anterior"
      >
        <ChevronLeft className="size-5" aria-hidden="true" />
      </button>

      <p className="cifras px-3 text-sm text-text-secondary sm:hidden">
        Página {pagina} de {totalPaginas}
      </p>

      <ul className="hidden items-center gap-1 sm:flex">
        {paginas.map((n) => (
          <li key={n}>
            <button
              type="button"
              onClick={() => onCambiar(n)}
              aria-current={n === pagina ? "page" : undefined}
              aria-label={`Página ${n}`}
              className={cn(
                "cifras size-11 rounded-full text-sm transition-colors",
                n === pagina
                  ? "bg-text-primary font-semibold text-bg-primary"
                  : "text-text-secondary hover:bg-bg-secondary hover:text-text-primary"
              )}
            >
              {n}
            </button>
          </li>
        ))}
      </ul>

      <button
        type="button"
        onClick={() => onCambiar(pagina + 1)}
        disabled={pagina >= totalPaginas}
        className={flecha}
        aria-label="Página siguiente"
      >
        <ChevronRight className="size-5" aria-hidden="true" />
      </button>
    </nav>
  );
}
