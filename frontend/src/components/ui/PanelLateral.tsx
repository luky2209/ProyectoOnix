import { useEffect, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, m, useReducedMotion } from "framer-motion";
import { X } from "lucide-react";
import { cn } from "../../lib/utils";

type Props = {
  abierto: boolean;
  onCerrar: () => void;
  titulo: string;
  /** "derecha": panel lateral (menu, carrito). "abajo": hoja inferior (filtros en movil). */
  lado?: "derecha" | "abajo";
  /** Mostrar el titulo visible o solo para lectores de pantalla. */
  tituloVisible?: boolean;
  encabezado?: ReactNode;
  pie?: ReactNode;
  className?: string;
  children: ReactNode;
};

const FOCO =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Dialogo modal deslizante. Atrapa el foco, cierra con Esc o tocando el fondo,
 * bloquea el scroll de la pagina y devuelve el foco al boton que lo abrio.
 */
export function PanelLateral({
  abierto,
  onCerrar,
  titulo,
  lado = "derecha",
  tituloVisible = true,
  encabezado,
  pie,
  className,
  children,
}: Props) {
  const panelRef = useRef<HTMLDivElement>(null);
  const reducir = useReducedMotion();
  // Ref para no reiniciar el efecto (y robar el foco) si el padre pasa una funcion nueva.
  const cerrarRef = useRef(onCerrar);
  useEffect(() => {
    cerrarRef.current = onCerrar;
  }, [onCerrar]);

  useEffect(() => {
    if (!abierto) return;

    const anterior = document.activeElement as HTMLElement | null;
    const overflowAnterior = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    // Enfocar el primer control del panel cuando ya esta montado.
    const temporizador = window.setTimeout(() => {
      const primero = panelRef.current?.querySelector<HTMLElement>(FOCO);
      (primero ?? panelRef.current)?.focus();
    }, 30);

    function alTeclear(evento: KeyboardEvent) {
      if (evento.key === "Escape") {
        evento.preventDefault();
        cerrarRef.current();
        return;
      }
      if (evento.key !== "Tab" || !panelRef.current) return;

      const enfocables = Array.from(panelRef.current.querySelectorAll<HTMLElement>(FOCO));
      if (enfocables.length === 0) return;
      const primero = enfocables[0];
      const ultimo = enfocables[enfocables.length - 1];

      if (evento.shiftKey && document.activeElement === primero) {
        evento.preventDefault();
        ultimo.focus();
      } else if (!evento.shiftKey && document.activeElement === ultimo) {
        evento.preventDefault();
        primero.focus();
      }
    }

    document.addEventListener("keydown", alTeclear);
    return () => {
      window.clearTimeout(temporizador);
      document.removeEventListener("keydown", alTeclear);
      document.body.style.overflow = overflowAnterior;
      anterior?.focus?.();
    };
  }, [abierto]);

  const desdeDerecha = lado === "derecha";
  const transicion = reducir
    ? { duration: 0 }
    : { type: "spring" as const, stiffness: 380, damping: 38, mass: 0.9 };

  return createPortal(
    <AnimatePresence>
      {abierto && (
        <div className="fixed inset-0 z-50">
          <m.div
            className="absolute inset-0 bg-[rgb(10_11_13/0.55)] backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reducir ? 0 : 0.2 }}
            onClick={onCerrar}
          />
          <m.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label={titulo}
            tabIndex={-1}
            className={cn(
              "absolute flex flex-col bg-bg-primary text-text-primary shadow-2xl outline-none",
              desdeDerecha
                ? "inset-y-0 right-0 w-full max-w-md border-l border-border"
                : "inset-x-0 bottom-0 max-h-[88dvh] rounded-t-[1.75rem] border-t border-border",
              className
            )}
            initial={desdeDerecha ? { x: "100%" } : { y: "100%" }}
            animate={desdeDerecha ? { x: 0 } : { y: 0 }}
            exit={desdeDerecha ? { x: "100%" } : { y: "100%" }}
            transition={transicion}
          >
            <div className="flex min-h-16 items-center justify-between gap-4 border-b border-border px-5">
              {encabezado ?? (
                <h2 className={cn("text-lg font-semibold", !tituloVisible && "sr-only")}>{titulo}</h2>
              )}
              <button
                type="button"
                onClick={onCerrar}
                className="-mr-2 inline-flex size-11 items-center justify-center rounded-full text-text-primary transition-colors hover:bg-bg-secondary"
                aria-label={`Cerrar ${titulo.toLowerCase()}`}
              >
                <X className="size-5" aria-hidden="true" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto overscroll-contain">{children}</div>
            {pie && <div className="border-t border-border p-5">{pie}</div>}
          </m.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
}
