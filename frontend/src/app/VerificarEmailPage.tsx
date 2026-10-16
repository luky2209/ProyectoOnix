import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { CheckCircle2, XCircle } from "lucide-react";
import { verificarEmail } from "../lib/api/auth";
import { useAuth } from "../contexts/AuthContext";
import { clasesBoton } from "../components/ui/estilos";
import { useTitulo } from "../hooks/useTitulo";

/**
 * Destino del enlace que la API manda por email ({FrontendOrigin}/verificar-email?token=...).
 * Antes esta ruta no existia y el enlace mostraba una pagina vacia.
 */
export function VerificarEmailPage() {
  useTitulo("Verificar email");
  const [params] = useSearchParams();
  const token = params.get("token") ?? "";
  const { actualizarUsuario } = useAuth();
  const [estado, setEstado] = useState<"verificando" | "ok" | "error">(token ? "verificando" : "error");
  const pedido = useRef(false);

  useEffect(() => {
    // StrictMode monta dos veces en desarrollo: el token se consume una sola vez.
    if (!token || pedido.current) return;
    pedido.current = true;
    verificarEmail(token)
      .then(async () => {
        setEstado("ok");
        await actualizarUsuario();
      })
      .catch(() => setEstado("error"));
  }, [token, actualizarUsuario]);

  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center sm:px-6" aria-live="polite">
      {estado === "verificando" && <p className="text-text-secondary">Verificando tu email…</p>}

      {estado === "ok" && (
        <>
          <CheckCircle2 className="mx-auto size-12 text-exito" aria-hidden="true" />
          <h1 className="font-display mt-6 text-4xl">Email verificado</h1>
          <p className="mt-3 text-text-secondary">Ya podés comprar con tu cuenta.</p>
          <Link to="/catalogo" className={clasesBoton("primario", "lg", "mt-8")}>
            Ver catálogo
          </Link>
        </>
      )}

      {estado === "error" && (
        <>
          <XCircle className="mx-auto size-12 text-accent" aria-hidden="true" />
          <h1 className="font-display mt-6 text-4xl">El enlace no es válido</h1>
          <p className="mt-3 text-text-secondary">
            Puede haber vencido (dura 60 minutos) o ya fue usado. Si no podés comprar, escribinos desde
            contacto.
          </p>
          <Link to="/contacto" className={clasesBoton("secundario", "lg", "mt-8")}>
            Ir a contacto
          </Link>
        </>
      )}
    </div>
  );
}
