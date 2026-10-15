import { useState } from "react";
import { Link } from "react-router-dom";
import { crearResena } from "../../lib/api/catalogo";
import { Estrellas } from "./Estrellas";

/**
 * Formulario para que un comprador verificado deje una resena. El servidor vuelve
 * a verificar la compra y deja la resena pendiente de moderacion.
 */
export function FormResena({ productoId }: { productoId: string }) {
  const [puntaje, setPuntaje] = useState(5);
  const [comentario, setComentario] = useState("");
  const [estado, setEstado] = useState<"idle" | "enviando" | "ok">("idle");
  const [error, setError] = useState<string | null>(null);

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setEstado("enviando");
    try {
      await crearResena({ productoId, puntaje, comentario: comentario.trim() || null });
      setEstado("ok");
      setComentario("");
      setPuntaje(5);
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo enviar la reseña");
      setEstado("idle");
    }
  }

  if (estado === "ok") {
    return (
      <div className="mt-6 rounded-lg border border-border bg-bg-surface p-5 text-sm text-text-secondary">
        Gracias. Tu reseña quedó pendiente de aprobación y se publicará cuando el equipo la revise.
      </div>
    );
  }

  return (
    <form onSubmit={enviar} className="mt-6 rounded-lg border border-border bg-bg-surface p-5">
      <h3 className="text-sm font-semibold text-text-primary">Dejar una reseña</h3>
      <p className="mt-1 text-xs text-text-secondary">
        Solo podés reseñar productos que compraste. Tu compra se verifica automáticamente.
      </p>

      {error && <div className="mt-3 rounded-md bg-accent/10 px-3 py-2 text-sm text-accent">{error}</div>}

      <div className="mt-4">
        <label className="block text-sm text-text-secondary">Puntaje</label>
        <div className="mt-1 flex items-center gap-2">
          <select
            className="rounded-md border border-border bg-bg-primary px-3 py-2 text-text-primary"
            value={puntaje}
            onChange={(e) => setPuntaje(Number(e.target.value))}
          >
            {[5, 4, 3, 2, 1].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
          <Estrellas puntaje={puntaje} />
        </div>
      </div>

      <div className="mt-4">
        <label className="block text-sm text-text-secondary">Comentario (opcional)</label>
        <textarea
          rows={4}
          maxLength={2000}
          className="mt-1 w-full rounded-md border border-border bg-bg-primary px-3 py-2 text-text-primary"
          value={comentario}
          onChange={(e) => setComentario(e.target.value)}
        />
      </div>

      <button
        type="submit"
        disabled={estado === "enviando"}
        className="mt-4 rounded-md bg-accent px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-accent-hover disabled:opacity-60"
      >
        {estado === "enviando" ? "Enviando..." : "Enviar reseña"}
      </button>
    </form>
  );
}

/** Aviso cuando el usuario no ha iniciado sesion. */
export function AvisoIniciarSesionParaResenar() {
  return (
    <p className="mt-6 text-sm text-text-secondary">
      <Link to="/ingresar" className="text-accent hover:opacity-80">
        Iniciá sesión
      </Link>{" "}
      para dejar una reseña (solo compradores verificados).
    </p>
  );
}
