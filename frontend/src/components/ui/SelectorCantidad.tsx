import { Minus, Plus } from "lucide-react";
import { cn } from "../../lib/utils";

type Props = {
  valor: number;
  onCambiar: (valor: number) => void;
  min?: number;
  max?: number;
  /** Nombre del producto, para que los botones digan de que cantidad hablan. */
  etiqueta: string;
  tamano?: "sm" | "md";
  className?: string;
};

/** Selector de cantidad con botones de 44 px (36 en "sm") y valor anunciado. */
export function SelectorCantidad({ valor, onCambiar, min = 1, max, etiqueta, tamano = "md", className }: Props) {
  const boton = cn(
    "inline-flex items-center justify-center rounded-full text-text-primary transition-colors hover:bg-bg-secondary disabled:opacity-35",
    tamano === "md" ? "size-11" : "size-9"
  );

  return (
    <div
      role="group"
      aria-label={`Cantidad de ${etiqueta}`}
      className={cn("inline-flex items-center rounded-full border border-border bg-bg-surface", className)}
    >
      <button
        type="button"
        className={boton}
        onClick={() => onCambiar(valor - 1)}
        disabled={valor <= min}
        aria-label="Restar uno"
      >
        <Minus className="size-4" aria-hidden="true" />
      </button>
      <output aria-live="polite" className="cifras min-w-8 text-center text-sm font-semibold">
        {valor}
      </output>
      <button
        type="button"
        className={boton}
        onClick={() => onCambiar(valor + 1)}
        disabled={max !== undefined && valor >= max}
        aria-label="Sumar uno"
      >
        <Plus className="size-4" aria-hidden="true" />
      </button>
    </div>
  );
}
