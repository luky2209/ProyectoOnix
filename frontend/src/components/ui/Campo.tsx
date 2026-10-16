import { useId, type ReactNode } from "react";
import { cn } from "../../lib/utils";
import { claseEtiqueta } from "./estilos";

export type PropsControl = {
  id: string;
  "aria-describedby"?: string;
  "aria-invalid"?: boolean;
};

type Props = {
  etiqueta: ReactNode;
  /** Texto de ayuda bajo el campo (se anuncia con aria-describedby). */
  ayuda?: ReactNode;
  /** Mensaje de error del campo (se anuncia y marca aria-invalid). */
  error?: string | null;
  opcional?: boolean;
  className?: string;
  /** Recibe id y atributos ARIA para el control: <input {...props} />. */
  children: (props: PropsControl) => ReactNode;
};

/**
 * Etiqueta + control asociados por htmlFor/id (useId garantiza ids unicos aunque el
 * formulario se renderice dos veces). Asi un lector de pantalla anuncia el nombre del
 * campo, su ayuda y su error.
 */
export function Campo({ etiqueta, ayuda, error, opcional, className, children }: Props) {
  const id = useId();
  const idAyuda = ayuda ? `${id}-ayuda` : undefined;
  const idError = error ? `${id}-error` : undefined;
  const describedBy = [idAyuda, idError].filter(Boolean).join(" ") || undefined;

  return (
    <div className={className}>
      <label htmlFor={id} className={claseEtiqueta}>
        {etiqueta}
        {opcional && <span className="font-normal text-text-secondary"> (opcional)</span>}
      </label>
      {children({ id, "aria-describedby": describedBy, "aria-invalid": error ? true : undefined })}
      {ayuda && (
        <p id={idAyuda} className="mt-1.5 text-xs text-text-secondary">
          {ayuda}
        </p>
      )}
      {error && (
        <p id={idError} className={cn("mt-1.5 text-xs text-accent")}>
          {error}
        </p>
      )}
    </div>
  );
}
