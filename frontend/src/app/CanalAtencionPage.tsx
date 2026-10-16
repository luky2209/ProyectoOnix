import { useState } from "react";
import { enviarContacto } from "../lib/api/contacto";
import { CaptchaTurnstile } from "../components/common/CaptchaTurnstile";
import { config } from "../lib/config";
import { PaginaLegal, SeccionLegal } from "../components/common/PaginaLegal";

export function CanalAtencionPage() {
  const [datos, setDatos] = useState({
    nombre: "",
    email: "",
    categoria: "Consulta",
    mensaje: "",
    sitioWeb: "",
  });
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const [captchaReset, setCaptchaReset] = useState(0);
  const [enviado, setEnviado] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (config.turnstileSiteKey && !captchaToken) {
      setError("EsperÃ¡ a que termine la verificaciÃ³n y volvÃ© a intentar.");
      return;
    }

    setEnviando(true);
    try {
      await enviarContacto({
        nombre: datos.nombre,
        email: datos.email,
        asunto: `[${datos.categoria.toUpperCase()}] Mensaje desde el canal de atenciÃ³n`,
        mensaje: datos.mensaje,
        sitioWeb: datos.sitioWeb,
        captchaToken: captchaToken ?? undefined,
      });
      setEnviado(true);
      setDatos({ nombre: "", email: "", categoria: "Consulta", mensaje: "", sitioWeb: "" });
      setCaptchaToken(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo enviar el mensaje");
      setCaptchaReset((n) => n + 1);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <PaginaLegal
      titulo="Canal de AtenciÃ³n y Reclamos"
      descripcion="Te ayudamos con consultas, reclamos y ejercicio de derechos del consumidor."
    >
      <SeccionLegal titulo="CÃ³mo contactarnos">
        <ul className="list-disc pl-6 space-y-1">
          <li>Email: <strong>contacto@onyx.local</strong> (respuestas en hasta 48 hs hÃ¡biles).</li>
          <li>TelÃ©fono: <strong>(011) 0000-0000</strong>, lunes a viernes de 9 a 18 hs.</li>
          <li>WhatsApp: <strong>+54 9 11 0000-0000</strong>.</li>
          <li>Domicilio: Av. Ejemplo 123, CABA, Argentina.</li>
        </ul>
        <p className="mt-2 text-sm">
          Si tu reclamo no se resuelve, podÃ©s acudir a la DirecciÃ³n Nacional de Defensa del
          Consumidor o a la plataforma "Consumo Protegido" del Ministerio de ProducciÃ³n.
        </p>
      </SeccionLegal>

      {enviado ? (
        <div className="rounded-lg border border-border bg-bg-surface p-6">
          <p className="text-text-primary">
            Recibimos tu mensaje. Te responderemos por email a la brevedad.
          </p>
        </div>
      ) : (
        <form className="space-y-4" onSubmit={handleSubmit}>
          {error && (
            <div className="rounded-md bg-accent/10 px-3 py-2 text-sm text-accent">{error}</div>
          )}

          <div>
            <label className="block text-sm text-text-secondary">Nombre</label>
            <input
              required
              className="mt-1 w-full rounded-md border border-border bg-bg-primary px-3 py-2 text-text-primary"
              value={datos.nombre}
              onChange={(e) => setDatos({ ...datos, nombre: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-sm text-text-secondary">Email</label>
            <input
              type="email"
              required
              className="mt-1 w-full rounded-md border border-border bg-bg-primary px-3 py-2 text-text-primary"
              value={datos.email}
              onChange={(e) => setDatos({ ...datos, email: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-sm text-text-secondary">CategorÃ­a</label>
            <select
              className="mt-1 w-full rounded-md border border-border bg-bg-primary px-3 py-2 text-text-primary"
              value={datos.categoria}
              onChange={(e) => setDatos({ ...datos, categoria: e.target.value })}
            >
              <option value="Consulta">Consulta</option>
              <option value="Reclamo">Reclamo</option>
              <option value="Arrepentimiento">Arrepentimiento</option>
              <option value="Privacidad">Privacidad / datos personales</option>
            </select>
          </div>

          <div>
            <label className="block text-sm text-text-secondary">Mensaje</label>
            <textarea
              required
              minLength={10}
              rows={6}
              className="mt-1 w-full rounded-md border border-border bg-bg-primary px-3 py-2 text-text-primary"
              value={datos.mensaje}
              onChange={(e) => setDatos({ ...datos, mensaje: e.target.value })}
            />
          </div>

          <div className="hidden" aria-hidden="true">
            <input
              tabIndex={-1}
              autoComplete="off"
              value={datos.sitioWeb}
              onChange={(e) => setDatos({ ...datos, sitioWeb: e.target.value })}
            />
          </div>

          <CaptchaTurnstile onToken={setCaptchaToken} resetKey={captchaReset} />

          <button
            type="submit"
            disabled={enviando}
            className="w-full rounded-md bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent-hover disabled:opacity-60"
          >
            {enviando ? "Enviando..." : "Enviar mensaje"}
          </button>
        </form>
      )}
    </PaginaLegal>
  );
}

