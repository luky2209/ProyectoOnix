import { Moon, Sun } from "lucide-react";
import { useTheme } from "../../hooks/useThemeHook";
import { cn } from "../../lib/utils";

type Props = {
  /** "icono": boton redondo del header. "fila": opcion con texto (menu movil). */
  variante?: "icono" | "fila";
  className?: string;
};

export function ThemeToggle({ variante = "icono", className }: Props) {
  const { theme, toggleTheme } = useTheme();
  const oscuro = theme === "dark";
  const Icono = oscuro ? Sun : Moon;
  const accion = oscuro ? "Usar tema claro" : "Usar tema oscuro";

  if (variante === "fila") {
    return (
      <button
        type="button"
        onClick={toggleTheme}
        className={cn(
          "flex min-h-12 w-full items-center justify-between rounded-xl px-1 text-base text-text-primary",
          className
        )}
      >
        <span>{accion}</span>
        <Icono className="size-5 text-text-secondary" aria-hidden="true" />
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={accion}
      title={accion}
      className={cn(
        "inline-flex size-11 items-center justify-center rounded-full text-text-primary transition-colors hover:bg-bg-secondary",
        className
      )}
    >
      <Icono className="size-5" aria-hidden="true" />
    </button>
  );
}
