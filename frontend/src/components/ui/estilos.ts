import { cn } from "../../lib/utils";

/*
 * Estilos compartidos como funciones (no componentes) para poder aplicarlos tanto a
 * <button> como a <Link>. Viven aparte para no mezclar exports en archivos de
 * componentes (fast refresh de Vite).
 */

export type VarianteBoton = "primario" | "secundario" | "fantasma" | "peligro";
export type TamanoBoton = "sm" | "md" | "lg";

const base =
  "inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-[background-color,border-color,color,transform] duration-200 ease-[var(--ease-resorte)] active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50";

const variantes: Record<VarianteBoton, string> = {
  primario: "bg-accent text-white hover:bg-accent-hover",
  secundario: "border border-border bg-bg-surface text-text-primary hover:border-text-secondary",
  fantasma: "text-text-primary hover:bg-bg-secondary",
  peligro: "border border-accent/40 text-accent hover:bg-accent/10",
};

const tamanos: Record<TamanoBoton, string> = {
  sm: "h-9 px-4 text-sm",
  md: "h-11 px-5 text-sm",
  lg: "h-12 px-7 text-base",
};

export function clasesBoton(
  variante: VarianteBoton = "primario",
  tamano: TamanoBoton = "md",
  extra?: string
): string {
  return cn(base, variantes[variante], tamanos[tamano], extra);
}

/** Campo de formulario: 44 px de alto minimo para uso tactil. */
export const claseCampo =
  "block min-h-11 w-full rounded-xl border border-border bg-bg-surface px-3.5 py-2.5 text-[15px] text-text-primary placeholder:text-text-secondary/70 transition-colors hover:border-text-secondary/60 focus:border-info focus:outline-none focus:ring-2 focus:ring-info/25 aria-[invalid=true]:border-accent";

export const claseEtiqueta = "mb-1.5 block text-sm font-medium text-text-primary";

/** Chip seleccionable (talle, color, categoria). */
export function clasesChip(activo: boolean, extra?: string): string {
  return cn(
    "inline-flex min-h-10 items-center justify-center rounded-full border px-4 text-sm transition-colors",
    activo
      ? "border-text-primary bg-text-primary text-bg-primary"
      : "border-border text-text-secondary hover:border-text-secondary hover:text-text-primary",
    extra
  );
}
