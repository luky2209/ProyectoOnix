import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { enviarContacto } from "../lib/api/contacto";
import { CaptchaTurnstile } from "../components/common/CaptchaTurnstile";
import { config } from "../lib/config";
import { PaginaLegal, SeccionLegal } from "../components/common/PaginaLegal";

export function BotonArrepentimientoPage() {
  const navigate = useNavigate();
  const [datos, setDatos] = useState({
    nombre: "",
    email: "",
    numeroPedido: "",
    motivo: "",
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
        asunto: `[ARREPENTIMIENTO] Pedido ${datos.numeroPedido}`,
        mensaje: `NÃºmero de pedido: ${datos.numeroPedido}\nMotivo: ${datos.motivo}`,
        sitioWeb: datos.sitioWeb,
        captchaToken: captchaToken ?? undefined,
      });
      setEnviado(true);
      setDatos({ nombre: "", email: "", numeroPedido: "", motivo: "", sitioWeb: "" });
      setCaptchaToken(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo enviar la solicitud");
      setCaptchaReset((n) => n + 1);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <PaginaLegal
      titulo="BotÃ³n de Arrepentimiento"
      descripcion="Si te arrepentÃ­s de tu compra, podÃ©s revocarla dentro de los 10 dÃ­as corridos desde la recepciÃ³n."
    >
      <SeccionLegal titulo="Derecho de arrepentimiento">
        <p>
          Conforme a la Ley 24.240 y normativa aplicable, tenÃ©s derecho a arrepentirte de
          tu compra dentro de los 10 dÃ­as corridos desde que recibÃ­s el producto o desde la
          contrataciÃ³n del servicio, sin necesidad de expresar causa. Te reintegraremos el
          dinero por el mismo medio de pago, en un plazo de hasta 14 dÃ­as hÃ¡biles, una vez
          recibida la devoluciÃ³n o el producto.
        </p>
      </SeccionLegal>

      {enviado ? (
        <div className="space-y-4 rounded-lg border border-border bg-bg-surface p-6">
          <p className="text-text-primary">
            Solicitud recibida. Nos comunicaremos con vos para coordinar la devoluciÃ³n.
          </p>
          <button
            onClick={() => navigate("/")}
            className="rounded-md border border-border px-4 py-2 text-sm text-text-primary hover:border-accent"
          >
            Volver al inicio
          </button>
        </div>
      ) : (
        <form className="space-y-4" onSubmit={handleSubmit}>
          {error && (
            <div className="rounded-md bg-accent/10 px-3 py-2 text-sm text-accent">{error}</div>
          )}

          <div>
            <label className="block text-sm text-text-secondary">Nombre completo</label>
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
            <label className="block text-sm text-text-secondary">NÃºmero de pedido</label>
            <input
              required
              className="mt-1 w-full rounded-md border border-border bg-bg-primary px-3 py-2 text-text-primary"
              value={datos.numeroPedido}
              onChange={(e) => setDatos({ ...datos, numeroPedido: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-sm text-text-secondary">Motivo</label>
            <textarea
              required
              minLength={10}
              rows={4}
              className="mt-1 w-full rounded-md border border-border bg-bg-primary px-3 py-2 text-text-primary"
              value={datos.motivo}
              onChange={(e) => setDatos({ ...datos, motivo: e.target.value })}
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
            {enviando ? "Enviando..." : "Solicitar arrepentimiento"}
          </button>
        </form>
      )}

      <SeccionLegal titulo="Contacto directo">
        <p>
          TambiÃ©n podÃ©s comunicarte a <strong>reclamos@onyx.local</strong> o al (011) 0000-0000
          de lunes a viernes de 9 a 18 hs.
        </p>
      </SeccionLegal>
    </PaginaLegal>
  );
}

