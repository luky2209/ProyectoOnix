import { useEffect, useRef, useState } from "react";
import { config } from "../../lib/config";

/**
 * Captcha de Cloudflare Turnstile.
 *
 * Muestra el widget y devuelve el token al formulario. El token NO alcanza como
 * prueba de humanidad: el backend lo vuelve a verificar contra Cloudflare.
 * Si no hay site key configurada no se renderiza nada y el backend queda en modo
 * honeypot, asi que la app sigue funcionando sin internet ni claves.
 */

type OpcionesRender = {
  sitekey: string;
  theme: "auto";
  callback: (token: string) => void;
  "expired-callback": () => void;
  "error-callback": () => void;
};

type TurnstileApi = {
  render: (el: HTMLElement, opciones: OpcionesRender) => string;
  reset: (widgetId: string) => void;
};

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

// El script se carga una sola vez para toda la app, aunque haya varios formularios.
let scriptEnCurso: Promise<void> | null = null;

function cargarScriptTurnstile(): Promise<void> {
  if (!scriptEnCurso) {
    scriptEnCurso = new Promise<void>((resolver, rechazar) => {
      if (window.turnstile) {
        resolver();
        return;
      }
      const script = document.createElement("script");
      script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      script.async = true;
      script.onload = () => resolver();
      script.onerror = () => rechazar(new Error("No se pudo cargar el captcha"));
      document.head.appendChild(script);
    });
  }
  return scriptEnCurso;
}

type Props = {
  /** Recibe el token al resolver el captcha, y null cuando no hay token valido. */
  onToken: (token: string | null) => void;
  /** Cambiar este numero pide un token nuevo: los tokens son de un solo uso. */
  resetKey?: number;
};

export function CaptchaTurnstile({ onToken, resetKey = 0 }: Props) {
  const contenedor = useRef<HTMLDivElement | null>(null);
  const widgetId = useRef<string | null>(null);
  const onTokenRef = useRef(onToken);
  const [error, setError] = useState<string | null>(null);

  // El callback vive en un ref para no re-renderizar el widget en cada render.
  useEffect(() => {
    onTokenRef.current = onToken;
  }, [onToken]);

  const siteKey = config.turnstileSiteKey;

  useEffect(() => {
    if (!siteKey) return;
    let vivo = true;

    cargarScriptTurnstile()
      .then(() => {
        if (!vivo || !contenedor.current || !window.turnstile || widgetId.current) return;
        widgetId.current = window.turnstile.render(contenedor.current, {
          sitekey: siteKey,
          theme: "auto",
          callback: (token) => {
            setError(null);
            onTokenRef.current(token);
          },
          "expired-callback": () => onTokenRef.current(null),
          "error-callback": () => {
            setError("No se pudo completar la verificacion. Recarga la pagina.");
            onTokenRef.current(null);
          },
        });
      })
      .catch(() => {
        if (vivo) {
          setError("No se pudo cargar el captcha. Revisa tu conexion y recarga la pagina.");
        }
      });

    return () => {
      vivo = false;
    };
  }, [siteKey]);

  // Tras cada envio se descarta el token usado y se pide uno nuevo.
  useEffect(() => {
    if (resetKey === 0 || !widgetId.current || !window.turnstile) return;
    onTokenRef.current(null);
    window.turnstile.reset(widgetId.current);
  }, [resetKey]);

  if (!siteKey) return null;

  return (
    <div className="mt-1">
      <div ref={contenedor} />
      {error && <p className="mt-2 text-sm text-accent">{error}</p>}
    </div>
  );
}
