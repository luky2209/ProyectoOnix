import { Component, lazy, Suspense, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { useTheme } from "../../hooks/useThemeHook";
import { cn } from "../../lib/utils";

/*
 * Piedra ONIX del Hero. Decide entre la escena 3D y una imagen estatica de la misma
 * piedra (renderizada desde esta escena):
 *
 *  - 3D: pantallas de 768 px o mas, con WebGL y sin "reducir movimiento".
 *  - Imagen: movil, "reducir movimiento", sin WebGL o si la escena falla.
 *
 * En los casos de imagen, three.js ni siquiera se descarga. La imagen tambien hace de
 * marcador mientras carga la escena, asi el espacio nunca queda vacio ni salta.
 */

const EscenaPiedra = lazy(() => import("./EscenaPiedra"));

const IMAGEN: Record<"light" | "dark", string> = {
  dark: "/piedra/piedra-oscuro.webp",
  light: "/piedra/piedra-claro.webp",
};

function useConsultaMedia(consulta: string): boolean {
  return useSyncExternalStore(
    (avisar) => {
      const media = window.matchMedia(consulta);
      media.addEventListener("change", avisar);
      return () => media.removeEventListener("change", avisar);
    },
    () => window.matchMedia(consulta).matches,
    () => false
  );
}

let webglCache: boolean | null = null;
function soportaWebGL(): boolean {
  if (webglCache !== null) return webglCache;
  try {
    const canvas = document.createElement("canvas");
    webglCache = Boolean(canvas.getContext("webgl2") ?? canvas.getContext("webgl"));
  } catch {
    webglCache = false;
  }
  return webglCache;
}

/** Si la escena 3D falla (contexto perdido, driver, chunk que no carga), queda la imagen. */
class LimiteError extends Component<{ alFallar: () => void; children: ReactNode }, { error: boolean }> {
  state = { error: false };
  static getDerivedStateFromError() {
    return { error: true };
  }
  componentDidCatch() {
    this.props.alFallar();
  }
  render() {
    return this.state.error ? null : this.props.children;
  }
}

type Props = {
  /** Mismas clases de tamano que tenia el contenedor del Hero: el layout no cambia. */
  className?: string;
  /** Gira suavemente la imagen de respaldo en movil (sin forzar WebGL). */
  animarMovil?: boolean;
};

export function PiedraOnix({ className, animarMovil = false }: Props) {
  const { theme } = useTheme();
  const escritorio = useConsultaMedia("(min-width: 768px)");
  const reducirMovimiento = useConsultaMedia("(prefers-reduced-motion: reduce)");
  const [fallo, setFallo] = useState(false);
  const [listo, setListo] = useState(false);
  const [visible, setVisible] = useState(true);
  const contenedor = useRef<HTMLDivElement>(null);

  // "animarMovil" reutiliza exactamente la misma escena 3D que el escritorio:
  // no hay una segunda implementacion de rotacion.
  const usar3D = (escritorio || animarMovil) && !reducirMovimiento && !fallo && soportaWebGL();

  // Fuera de pantalla no se dibuja: el Hero queda arriba y se scrollea rapido.
  useEffect(() => {
    if (!usar3D || !contenedor.current) return;
    const observador = new IntersectionObserver(([entrada]) => setVisible(entrada.isIntersecting), {
      rootMargin: "120px",
    });
    observador.observe(contenedor.current);
    return () => observador.disconnect();
  }, [usar3D]);

  const imagen = (
    <img
      src={IMAGEN[theme]}
      alt=""
      aria-hidden="true"
      width={720}
      height={900}
      decoding="async"
      fetchPriority="high"
      className={cn(
        "absolute inset-0 h-full w-full object-contain transition-opacity duration-500",
        usar3D && listo ? "opacity-0" : "opacity-100"
      )}
    />
  );

  return (
    <div ref={contenedor} aria-hidden="true" className={cn("pointer-events-none relative select-none", className)}>
      {imagen}
      {usar3D && (
        <LimiteError alFallar={() => setFallo(true)}>
          <Suspense fallback={null}>
            <div
              className={cn(
                "absolute inset-0 transition-opacity duration-700",
                listo ? "opacity-100" : "opacity-0"
              )}
            >
              <EscenaPiedra
                tema={theme}
                animar={visible}
                onListo={() => setListo(true)}
                alPerderContexto={() => setFallo(true)}
              />
            </div>
          </Suspense>
        </LimiteError>
      )}
    </div>
  );
}
