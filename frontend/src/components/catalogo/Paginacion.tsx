import { cn } from "../../lib/utils";

type Props = {
  pagina: number;
  totalPaginas: number;
  onCambiar: (pagina: number) => void;
};

export function Paginacion({ pagina, totalPaginas, onCambiar }: Props) {
  if (totalPaginas <= 1) {
    return null;
  }

  const paginas = Array.from({ length: totalPaginas }, (_, i) => i + 1);

  return (
    <nav className="flex items-center justify-center gap-2" aria-label="Paginación">
      <button
        type="button"
        onClick={() => onCambiar(pagina - 1)}
        disabled={pagina <= 1}
        className="rounded-md border border-border px-3 py-1 text-sm text-text-primary transition-colors hover:border-accent disabled:cursor-not-allowed disabled:opacity-40"
      >
        Anterior
      </button>

      {paginas.map((n) => (
        <button
          key={n}
          type="button"
          onClick={() => onCambiar(n)}
          aria-current={n === pagina ? "page" : undefined}
          className={cn(
            "h-9 w-9 rounded-md border text-sm transition-colors",
            n === pagina
              ? "border-accent bg-accent text-white"
              : "border-border text-text-secondary hover:border-accent hover:text-text-primary"
          )}
        >
          {n}
        </button>
      ))}

      <button
        type="button"
        onClick={() => onCambiar(pagina + 1)}
        disabled={pagina >= totalPaginas}
        className="rounded-md border border-border px-3 py-1 text-sm text-text-primary transition-colors hover:border-accent disabled:cursor-not-allowed disabled:opacity-40"
      >
        Siguiente
      </button>
    </nav>
  );
}
