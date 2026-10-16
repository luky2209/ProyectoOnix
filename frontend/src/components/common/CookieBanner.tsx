import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

const CLAVE = "onyx_cookie_consent";

export function CookieBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const valor = window.localStorage.getItem(CLAVE);
    if (!valor) setVisible(true);
  }, []);

  if (!visible) return null;

  function aceptar() {
    window.localStorage.setItem(CLAVE, "aceptado");
    setVisible(false);
  }

  return (
    <div className="fixed inset-x-0 bottom-0 z-50 border-t border-border bg-bg-surface p-4 shadow-lg">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-text-secondary">
          ÓNIX usa cookies estrictamente necesarias para mantener tu sesión y el carrito.
          No utilizamos cookies de seguimiento. Leé la{" "}
          <Link to="/politica-de-cookies" className="text-accent hover:underline">
            política de cookies
          </Link>{" "}
          y la{" "}
          <Link to="/politica-de-privacidad" className="text-accent hover:underline">
            política de privacidad
          </Link>
          .
        </p>
        <button
          onClick={aceptar}
          className="shrink-0 rounded-md bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent-hover"
        >
          Aceptar
        </button>
      </div>
    </div>
  );
}
