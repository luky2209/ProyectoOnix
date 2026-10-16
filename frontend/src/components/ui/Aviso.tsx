import type { ReactNode } from "react";
import { cn } from "../../lib/utils";

type Props = {
  tono?: "error" | "exito" | "info";
  children: ReactNode;
  className?: string;
};

/** Mensaje de estado. Los errores usan role="alert" para anunciarse al aparecer. */
export function Aviso({ tono = "info", children, className }: Props) {
  return (
    <div
      role={tono === "error" ? "alert" : "status"}
      className={cn(
        "rounded-xl border px-4 py-3 text-sm",
        tono === "error" && "border-accent/30 bg-accent/10 text-text-primary",
        tono === "exito" && "border-exito/30 bg-exito/10 text-text-primary",
        tono === "info" && "border-border bg-bg-surface text-text-secondary",
        className
      )}
    >
      {children}
    </div>
  );
}
