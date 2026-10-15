import { useState } from "react";
import { enviarContacto } from "../lib/api/contacto";

export function ContactPage() {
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

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setEnviando(true);
    try {
      await enviarContacto({
        nombre: datos.nombre,
        email: datos.email,
        asunto: datos.asunto,
        mensaje: datos.mensaje,
        sitioWeb: datos.sitioWeb,
      });
      setEnviado(true);
      setDatos({ nombre: "", email: "", asunto: "", mensaje: "", sitioWeb: "" });
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo enviar el mensaje");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-6 py-16 sm:py-24">
      <h1 className="text-3xl font-bold tracking-tight text-text-primary sm:text-4xl">Contacto</h1>
      <p className="mt-4 text-lg text-text-secondary">
        Escribinos y te respondemos a la brevedad.
      </p>

      {enviado ? (
        <div className="mt-8 rounded-lg border border-border bg-bg-surface p-8 text-center">
          <p className="text-text-primary">
            Gracias por escribirnos. Recibimos tu mensaje y te vamos a responder por email.
          </p>
          <button
            onClick={() => setEnviado(false)}
            className="mt-4 rounded-md border border-border px-4 py-2 text-sm text-text-primary hover:border-accent"
          >
            Enviar otro mensaje
          </button>
        </div>
      ) : (
        <form className="mt-8 space-y-4" onSubmit={handleSubmit}>
          {error && (
            <div className="rounded-md bg-accent/10 px-3 py-2 text-sm text-accent">{error}</div>
          )}

          <div>
            <label className="block text-sm text-text-secondary">Nombre</label>
            <input
              required
              maxLength={150}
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
              maxLength={256}
              className="mt-1 w-full rounded-md border border-border bg-bg-primary px-3 py-2 text-text-primary"
              value={datos.email}
              onChange={(e) => setDatos({ ...datos, email: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-sm text-text-secondary">Asunto</label>
            <input
              required
              maxLength={200}
              className="mt-1 w-full rounded-md border border-border bg-bg-primary px-3 py-2 text-text-primary"
              value={datos.asunto}
              onChange={(e) => setDatos({ ...datos, asunto: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-sm text-text-secondary">Mensaje</label>
            <textarea
              required
              minLength={10}
              maxLength={4000}
              rows={6}
              className="mt-1 w-full rounded-md border border-border bg-bg-primary px-3 py-2 text-text-primary"
              value={datos.mensaje}
              onChange={(e) => setDatos({ ...datos, mensaje: e.target.value })}
            />
          </div>

          {/* Honeypot anti-spam: invisible para humanos, tentador para bots. */}
          <div className="hidden" aria-hidden="true">
            <label>Sitio web</label>
            <input
              tabIndex={-1}
              autoComplete="off"
              value={datos.sitioWeb}
              onChange={(e) => setDatos({ ...datos, sitioWeb: e.target.value })}
            />
          </div>

          <button
            type="submit"
            disabled={enviando}
            className="w-full rounded-md bg-accent px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-accent-hover disabled:opacity-60"
          >
            {enviando ? "Enviando..." : "Enviar mensaje"}
          </button>
        </form>
      )}
    </div>
  );
}
