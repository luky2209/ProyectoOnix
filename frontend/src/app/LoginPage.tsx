import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { Campo } from "../components/ui/Campo";
import { Aviso } from "../components/ui/Aviso";
import { PiedraOnix } from "../components/piedra/PiedraOnix";
import { claseCampo, clasesBoton } from "../components/ui/estilos";
import { useTitulo } from "../hooks/useTitulo";
import { CaptchaTurnstile } from "../components/common/CaptchaTurnstile";
import { config } from "../lib/config";

/** Solo se permite volver a rutas internas (evita redirecciones abiertas). */
function destinoSeguro(valor: string | null): string {
  return valor && valor.startsWith("/") && !valor.startsWith("//") ? valor : "/";
}

export function LoginPage() {
  const [searchParams] = useSearchParams();
  const redirect = destinoSeguro(searchParams.get("redirect"));
  const [modo, setModo] = useState<"login" | "registro">("login");
  const [error, setError] = useState<string | null>(null);
  const [cargando, setCargando] = useState(false);
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const [captchaReset, setCaptchaReset] = useState(0);
  const { login, registrar } = useAuth();
  const navigate = useNavigate();
  useTitulo(modo === "login" ? "Ingresar" : "Crear cuenta");

  const [datos, setDatos] = useState({
    nombre: "",
    apellido: "",
    email: "",
    password: "",
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (config.turnstileSiteKey && !captchaToken) {
      setError("Esperá a que termine la verificación y volvé a intentar.");
      return;
    }

    setCargando(true);
    try {
      if (modo === "login") {
        await login({ email: datos.email, password: datos.password, captchaToken: captchaToken ?? undefined });
      } else {
        await registrar({
          nombre: datos.nombre,
          apellido: datos.apellido,
          email: datos.email,
          password: datos.password,
          captchaToken: captchaToken ?? undefined,
        });
      }
      navigate(redirect);
    } catch (err) {
      setError(err instanceof Error ? err.message : "No pudimos validar tus datos.");
      setCaptchaReset((n) => n + 1);
    } finally {
      setCargando(false);
    }
  }

  return (
    <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-12 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-20">
      <PiedraOnix animarMovil className="hidden aspect-[4/5] w-full max-w-[320px] justify-self-center lg:block" />

      <div className="mx-auto w-full max-w-md">
        <h1 className="font-display text-[clamp(2.5rem,9vw,3.5rem)]">
          {modo === "login" ? "Ingresar" : "Crear cuenta"}
        </h1>
        <p className="mt-3 text-text-secondary">
          {modo === "login"
            ? "Con tu cuenta seguís tus pedidos y comprás más rápido."
            : "Te enviamos un email para confirmar tu dirección antes de la primera compra."}
        </p>

        {error && (
          <Aviso tono="error" className="mt-6">
            {error}
          </Aviso>
        )}

        <form className="mt-8 grid gap-4" onSubmit={handleSubmit}>
          {modo === "registro" && (
            <div className="grid gap-4 sm:grid-cols-2">
              <Campo etiqueta="Nombre">
                {(props) => (
                  <input
                    {...props}
                    autoComplete="given-name"
                    className={claseCampo}
                    value={datos.nombre}
                    onChange={(e) => setDatos({ ...datos, nombre: e.target.value })}
                    required
                    maxLength={100}
                  />
                )}
              </Campo>
              <Campo etiqueta="Apellido">
                {(props) => (
                  <input
                    {...props}
                    autoComplete="family-name"
                    className={claseCampo}
                    value={datos.apellido}
                    onChange={(e) => setDatos({ ...datos, apellido: e.target.value })}
                    required
                    maxLength={100}
                  />
                )}
              </Campo>
            </div>
          )}
          <Campo etiqueta="Email">
            {(props) => (
              <input
                {...props}
                type="email"
                autoComplete="email"
                inputMode="email"
                className={claseCampo}
                value={datos.email}
                onChange={(e) => setDatos({ ...datos, email: e.target.value })}
                required
                maxLength={256}
              />
            )}
          </Campo>
          <Campo etiqueta="Contraseña" ayuda={modo === "registro" ? "Mínimo 8 caracteres." : undefined}>
            {(props) => (
              <input
                {...props}
                type="password"
                autoComplete={modo === "login" ? "current-password" : "new-password"}
                minLength={modo === "registro" ? 8 : undefined}
                maxLength={100}
                className={claseCampo}
                value={datos.password}
                onChange={(e) => setDatos({ ...datos, password: e.target.value })}
                required
              />
            )}
          </Campo>
          {modo === "registro" && (
            <p className="text-xs text-text-secondary">
              Al registrarte aceptas los{" "}
              <a href="/terminos-y-condiciones" className="text-info hover:underline">Terminos y Condiciones</a>{" "}
              y la{" "}
              <a href="/politica-de-privacidad" className="text-info hover:underline">Politica de Privacidad</a>.
            </p>
          )}

          <CaptchaTurnstile onToken={setCaptchaToken} resetKey={captchaReset} />

          <button type="submit" disabled={cargando} className={clasesBoton("primario", "lg", "mt-2 w-full")}>
            {cargando ? "Un momento…" : modo === "login" ? "Ingresar" : "Crear cuenta"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-text-secondary">
          {modo === "login" ? "¿No tenés cuenta?" : "¿Ya tenés cuenta?"}{" "}
          <button
            type="button"
            className="min-h-11 font-medium text-info underline-offset-4 hover:underline"
            onClick={() => {
              setError(null);
              setModo(modo === "login" ? "registro" : "login");
            }}
          >
            {modo === "login" ? "Creá una" : "Ingresá"}
          </button>
        </p>
      </div>
    </div>
  );
}
