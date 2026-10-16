import { useState } from "react";
import { Link } from "react-router-dom";
import { crearResena } from "../../lib/api/catalogo";
import { Campo } from "../ui/Campo";
import { Aviso } from "../ui/Aviso";
import { claseCampo, clasesBoton } from "../ui/estilos";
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
      setError(err instanceof Error ? err.message : "No se pudo enviar la reseña.");
      setEstado("idle");
    }
  }

  if (estado === "ok") {
    return (
      <Aviso tono="exito" className="mt-8">
        Recibimos tu reseña. Se publica cuando el equipo la revise.
      </Aviso>
    );
  }

  return (
    <form onSubmit={enviar} className="mt-8 rounded-3xl border border-border bg-bg-surface p-5 sm:p-6">
      <h3 className="text-lg font-semibold">Dejar una reseña</h3>
      <p className="mt-1 text-sm text-text-secondary">
        Solo podés reseñar productos que compraste. La compra se verifica automáticamente.
      </p>

      {error && (
        <Aviso tono="error" className="mt-4">
          {error}
        </Aviso>
      )}

      <div className="mt-5 grid gap-5">
        <Campo etiqueta="Puntaje">
          {(props) => (
            <div className="flex items-center gap-3">
              <select
                {...props}
                className={`${claseCampo} w-auto`}
                value={puntaje}
                onChange={(e) => setPuntaje(Number(e.target.value))}
              >
                {[5, 4, 3, 2, 1].map((n) => (
                  <option key={n} value={n}>
                    {n} {n === 1 ? "estrella" : "estrellas"}
                  </option>
                ))}
              </select>
              <Estrellas puntaje={puntaje} />
            </div>
          )}
        </Campo>

        <Campo etiqueta="Comentario" opcional ayuda="Hasta 2000 caracteres.">
          {(props) => (
            <textarea
              {...props}
              rows={4}
              maxLength={2000}
              className={claseCampo}
              value={comentario}
              onChange={(e) => setComentario(e.target.value)}
            />
          )}
        </Campo>
      </div>

      <button type="submit" disabled={estado === "enviando"} className={clasesBoton("primario", "md", "mt-5")}>
        {estado === "enviando" ? "Enviando…" : "Enviar reseña"}
      </button>
    </form>
  );
}

/** Aviso cuando el usuario no inicio sesion. */
export function AvisoIniciarSesionParaResenar() {
  return (
    <p className="mt-8 text-sm text-text-secondary">
      <Link to="/ingresar" className="font-medium text-info underline-offset-4 hover:underline">
        Ingresá
      </Link>{" "}
      para dejar una reseña. Solo pueden hacerlo quienes compraron el producto.
    </p>
  );
}
