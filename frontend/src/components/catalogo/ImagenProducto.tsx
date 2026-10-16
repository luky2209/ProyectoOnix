import { useState } from "react";
import { config } from "../../lib/config";
import { cn } from "../../lib/utils";

type Props = {
  url: string | null | undefined;
  alt: string;
  className?: string;
  /** La imagen principal de una pagina se pide sin demora. */
  prioridad?: boolean;
};

/**
 * Imagen de producto con respaldo: si no hay URL o la carga falla, muestra un bloque
 * con la marca (util en modo offline). width/height reservan el espacio 3:4 y evitan
 * saltos de diseno mientras carga.
 */
export function ImagenProducto({ url, alt, className, prioridad = false }: Props) {
  const [error, setError] = useState(false);

  const src =
    url && !error
      ? url.startsWith("http")
        ? url
        : `${config.apiBaseUrl}${url}`
      : null;

  if (!src) {
    return (
      <div
        role={alt ? "img" : undefined}
        aria-label={alt || undefined}
        aria-hidden={alt ? undefined : true}
        className={cn("flex items-center justify-center bg-bg-secondary text-text-secondary", className)}
      >
        <span className="font-display text-lg opacity-60">ÓNIX</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      width={600}
      height={800}
      loading={prioridad ? "eager" : "lazy"}
      decoding="async"
      fetchPriority={prioridad ? "high" : undefined}
      onError={() => setError(true)}
      className={className}
    />
  );
}
