import type { ReactNode } from "react";
import { cn } from "../../lib/utils";

/** Barra superior con titulo y acciones para cada seccion del panel. */
export function CabeceraSeccion({
  titulo,
  descripcion,
  acciones,
}: {
  titulo: string;
  descripcion?: string;
  acciones?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
      <div>
        <h2 className="text-xl font-semibold text-text-primary">{titulo}</h2>
        {descripcion && <p className="mt-1 text-sm text-text-secondary">{descripcion}</p>}
      </div>
      {acciones}
    </div>
  );
}

export function Cargando({ texto = "Cargando..." }: { texto?: string }) {
  return <p className="py-8 text-center text-sm text-text-secondary">{texto}</p>;
}

export function Alerta({ children, tono = "error" }: { children: ReactNode; tono?: "error" | "exito" | "info" }) {
  const estilos = {
    error: "bg-accent/10 text-accent",
    exito: "bg-green-500/10 text-green-600",
    info: "bg-bg-secondary text-text-secondary",
  } as const;

  return <div className={cn("rounded-md px-3 py-2 text-sm", estilos[tono])}>{children}</div>;
}

type BotonProps = {
  children: ReactNode;
  variante?: "primario" | "secundario" | "peligro";
  className?: string;
} & React.ButtonHTMLAttributes<HTMLButtonElement>;

export function Boton({ children, variante = "primario", className, ...props }: BotonProps) {
  const estilos = {
    primario: "bg-accent text-white hover:bg-accent-hover",
    secundario: "border border-border text-text-primary hover:border-accent",
    peligro: "border border-accent/40 text-accent hover:bg-accent/10",
  } as const;

  return (
    <button
      {...props}
      className={cn(
        "rounded-md px-3 py-2 text-sm font-medium transition-colors disabled:opacity-60",
        estilos[variante],
        className
      )}
    >
      {children}
    </button>
  );
}

export const inputClass =
  "mt-1 w-full rounded-md border border-border bg-bg-primary px-3 py-2 text-text-primary";

export const etiquetaClass = "block text-sm text-text-secondary";

/** Chip de estado con color segun el valor. */
export function Chip({ children, color = "gris" }: { children: ReactNode; color?: "gris" | "verde" | "rojo" | "amarillo" | "azul" }) {
  const estilos = {
    gris: "bg-bg-secondary text-text-secondary",
    verde: "bg-green-500/15 text-green-600",
    rojo: "bg-accent/15 text-accent",
    amarillo: "bg-yellow-500/15 text-yellow-700",
    azul: "bg-blue-500/15 text-blue-600",
  } as const;

  return (
    <span className={cn("inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium", estilos[color])}>
      {children}
    </span>
  );
}
