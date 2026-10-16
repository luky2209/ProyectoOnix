import { useEffect } from "react";

const MARCA = "ÓNIX";

/**
 * Titulo de la pestana por pagina. Sin titulo propio queda el de la tienda.
 * Los buscadores que ejecutan JS lo toman, y el historial del navegador queda legible.
 */
export function useTitulo(titulo?: string | null) {
  useEffect(() => {
    document.title = titulo ? `${titulo} | ${MARCA}` : `${MARCA} | Tienda Oficial`;
  }, [titulo]);
}
