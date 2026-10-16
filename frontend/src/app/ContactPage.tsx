import { useId, useState } from "react";
import { enviarContacto } from "../lib/api/contacto";
import { Campo } from "../components/ui/Campo";
import { Aviso } from "../components/ui/Aviso";
import { claseCampo, clasesBoton } from "../components/ui/estilos";
import { useTitulo } from "../hooks/useTitulo";
import { CaptchaTurnstile } from "../components/common/CaptchaTurnstile";
import { config } from "../lib/config";

export function ContactPage() {
  useTitulo("Contacto");
  const idHoneypot = useId();
  const [datos, setDatos] = useState({
    nombre: "",
    email: "",
    asunto: "",
    mensaje: "",
    sitioWeb: "", // honeypot: oculto, debe quedar vacio
  });
  const [enviado, setEnviado] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const [captchaReset, setCaptchaReset] = useState(0);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (config.turnstileSiteKey && !captchaToken) {
      setError("Esperá a que termine la verificación y volvé a intentar.");
      return;
    }

    setEnviando(true);
    try {
      await enviarContacto({
        nombre: datos.nombre,
        email: datos.email,
        asunto: datos.asunto,
        mensaje: datos.mensaje,
        sitioWeb: datos.sitioWeb,
        captchaToken: captchaToken ?? undefined,
      });
      setEnviado(true);
      setDatos({ nombre: "", email: "", asunto: "", mensaje: "", sitioWeb: "" });
      setCaptchaToken(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo enviar el mensaje.");
      setCaptchaReset((n) => n + 1);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="mx-auto grid max-w-6xl gap-12 px-4 pb-20 pt-10 sm:px-6 lg:grid-cols-[1fr_1.2fr] lg:px-8 lg:pt-16">
      <div>
        <h1 className="font-display text-[clamp(2.75rem,10vw,4.5rem)]">Contacto</h1>
        <p className="mt-5 max-w-sm text-lg text-text-secondary">
          Consultas sobre talles o pedidos. Respondemos por email.
        </p>
      </div>

      {enviado ? (
        <div className="self-start rounded-3xl border border-border bg-bg-surface p-8">
          <p className="text-lg font-medium">Recibimos tu mensaje.</p>
          <p className="mt-2 text-text-secondary">Te respondemos al email que dejaste.</p>
          <button type="button" onClick={() => setEnviado(false)} className={clasesBoton("secundario", "md", "mt-6")}>
            Enviar otro mensaje
          </button>
        </div>
      ) : (
        <form className="grid gap-4" onSubmit={handleSubmit}>
          {error && <Aviso tono="error">{error}</Aviso>}

          <div className="grid gap-4 sm:grid-cols-2">
            <Campo etiqueta="Nombre">
              {(props) => (
                <input
                  {...props}
                  required
                  maxLength={150}
                  autoComplete="name"
                  className={claseCampo}
                  value={datos.nombre}
                  onChange={(e) => setDatos({ ...datos, nombre: e.target.value })}
                />
              )}
            </Campo>
            <Campo etiqueta="Email">
              {(props) => (
                <input
                  {...props}
                  type="email"
                  required
                  maxLength={256}
                  autoComplete="email"
                  inputMode="email"
                  className={claseCampo}
                  value={datos.email}
                  onChange={(e) => setDatos({ ...datos, email: e.target.value })}
                />
              )}
            </Campo>
          </div>

          <Campo etiqueta="Asunto">
            {(props) => (
              <input
                {...props}
                required
                maxLength={200}
                className={claseCampo}
                value={datos.asunto}
                onChange={(e) => setDatos({ ...datos, asunto: e.target.value })}
              />
            )}
          </Campo>

          <Campo etiqueta="Mensaje" ayuda="Entre 10 y 4000 caracteres.">
            {(props) => (
              <textarea
                {...props}
                required
                minLength={10}
                maxLength={4000}
                rows={6}
                className={claseCampo}
                value={datos.mensaje}
                onChange={(e) => setDatos({ ...datos, mensaje: e.target.value })}
              />
            )}
          </Campo>

          {/* Honeypot anti-spam: invisible para humanos y lectores de pantalla. */}
          <div className="hidden" aria-hidden="true">
            <label htmlFor={idHoneypot}>Sitio web</label>
            <input
              id={idHoneypot}
              tabIndex={-1}
              autoComplete="off"
              value={datos.sitioWeb}
              onChange={(e) => setDatos({ ...datos, sitioWeb: e.target.value })}
            />
          </div>

          <CaptchaTurnstile onToken={setCaptchaToken} resetKey={captchaReset} />

          <button type="submit" disabled={enviando} className={clasesBoton("primario", "lg", "mt-2 sm:justify-self-start")}>
            {enviando ? "Enviando…" : "Enviar mensaje"}
          </button>
        </form>
      )}
    </div>
  );
}
