import { useEffect, useState } from "react";
import {
  listarMensajesAdmin,
  marcarMensajeLeido,
  eliminarMensaje,
  type MensajeContactoDto,
} from "../../lib/api/admin";
import { formatearFecha } from "../../lib/format";
import { CabeceraSeccion, Cargando, Alerta, Boton, Chip, inputClass } from "./comun";

export function AdminMensajes() {
  const [mensajes, setMensajes] = useState<MensajeContactoDto[]>([]);
  const [filtro, setFiltro] = useState<"" | "no-leidos" | "leidos">("");
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function recargar() {
    setCargando(true);
    setError(null);
    try {
      const leido = filtro === "no-leidos" ? false : filtro === "leidos" ? true : undefined;
      setMensajes(await listarMensajesAdmin(leido));
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudieron cargar los mensajes");
    } finally {
      setCargando(false);
    }
  }

  useEffect(() => {
    recargar();
  }, [filtro]);

  async function marcar(m: MensajeContactoDto, leido: boolean) {
    setError(null);
    try {
      await marcarMensajeLeido(m.id, leido);
      await recargar();
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo actualizar el mensaje");
    }
  }

  async function eliminar(m: MensajeContactoDto) {
    if (!confirm("Eliminar este mensaje?")) return;
    setError(null);
    try {
      await eliminarMensaje(m.id);
      await recargar();
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo eliminar");
    }
  }

  return (
    <div>
      <CabeceraSeccion
        titulo="Mensajes de contacto"
        descripcion="Bandeja de entrada del formulario de contacto."
        acciones={
          <select aria-label="Filtrar mensajes por estado" className={`${inputClass} mt-0`} value={filtro} onChange={(e) => setFiltro(e.target.value as typeof filtro)}>
            <option value="">Todos</option>
            <option value="no-leidos">No leidos</option>
            <option value="leidos">Leidos</option>
          </select>
        }
      />

      {error && <div className="mb-4"><Alerta>{error}</Alerta></div>}

      {cargando ? (
        <Cargando />
      ) : mensajes.length === 0 ? (
        <p className="py-8 text-center text-sm text-text-secondary">No hay mensajes.</p>
      ) : (
        <div className="space-y-3">
          {mensajes.map((m) => (
            <div key={m.id} className="rounded-lg border border-border bg-bg-surface p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-medium text-text-primary">{m.asunto}</span>
                  <span className="ml-2 text-sm text-text-secondary">
                    {m.nombre} &lt;{m.email}&gt; - {formatearFecha(m.fecha)}
                  </span>
                </div>
                {m.leido ? <Chip color="gris">Leido</Chip> : <Chip color="amarillo">Nuevo</Chip>}
              </div>
              <p className="mt-2 whitespace-pre-wrap text-sm text-text-secondary">{m.mensaje}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {m.leido ? (
                  <Boton variante="secundario" onClick={() => marcar(m, false)}>
                    Marcar como no leido
                  </Boton>
                ) : (
                  <Boton onClick={() => marcar(m, true)}>Marcar como leido</Boton>
                )}
                <Boton variante="peligro" onClick={() => eliminar(m)}>
                  Eliminar
                </Boton>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
