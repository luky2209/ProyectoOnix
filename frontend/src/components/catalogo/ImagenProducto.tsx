import { useState } from "react";
import { config } from "../../lib/config";
import { cn } from "../../lib/utils";

type Props = {
  url: string | null | undefined;
  alt: string;
  className?: string;
};

/**
 * Imagen de producto con respaldo: si no hay URL o la carga falla,
 * muestra un recuadro con la marca (util en modo offline).
 */
export function ImagenProducto({ url, alt, className }: Props) {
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
        role="img"
        aria-label={alt}
        className={cn(
          "flex items-center justify-center bg-bg-secondary text-text-secondary",
          className
        )}
      >
        <span className="text-xl font-semibold tracking-[0.3em]">ONIX</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setError(true)}
      className={className}
    />
  );
}
