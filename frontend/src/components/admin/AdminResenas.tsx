import { useEffect, useState } from "react";
import {
  listarResenasAdmin,
  moderarResena,
  eliminarResena,
  type ResenaAdminDto,
  type EstadoResena,
} from "../../lib/api/admin";
import { formatearFecha } from "../../lib/format";
import { CabeceraSeccion, Cargando, Alerta, Boton, Chip, inputClass } from "./comun";

const ESTADOS: EstadoResena[] = ["Pendiente", "Aprobada", "Rechazada"];

const COLOR_ESTADO: Record<EstadoResena, "gris" | "verde" | "rojo" | "amarillo"> = {
  Pendiente: "amarillo",
  Aprobada: "verde",
  Rechazada: "rojo",
};

export function AdminResenas() {
  const [resenas, setResenas] = useState<ResenaAdminDto[]>([]);
  const [filtro, setFiltro] = useState<EstadoResena | "">("");
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function recargar() {
    setCargando(true);
    setError(null);
    try {
      setResenas(await listarResenasAdmin(filtro || undefined));
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudieron cargar las resenas");
    } finally {
      setCargando(false);
    }
  }

  useEffect(() => {
    recargar();
  }, [filtro]);

  async function moderar(r: ResenaAdminDto, estado: EstadoResena) {
    setError(null);
    try {
      await moderarResena(r.id, estado);
      await recargar();
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo moderar la resena");
    }
  }

  async function eliminar(r: ResenaAdminDto) {
    if (!confirm("Eliminar esta resena?")) return;
    setError(null);
    try {
      await eliminarResena(r.id);
      await recargar();
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo eliminar");
    }
  }

  return (
    <div>
      <CabeceraSeccion
        titulo="Resenas"
        descripcion="Aprueba o rechaza las resenas de compradores verificados."
        acciones={
          <select aria-label="Filtrar reseñas por estado" className={`${inputClass} mt-0`} value={filtro} onChange={(e) => setFiltro(e.target.value as EstadoResena | "")}>
            <option value="">Todos los estados</option>
            {ESTADOS.map((e) => (
              <option key={e} value={e}>
                {e}
              </option>
            ))}
          </select>
        }
      />

      {error && <div className="mb-4"><Alerta>{error}</Alerta></div>}

      {cargando ? (
        <Cargando />
      ) : resenas.length === 0 ? (
        <p className="py-8 text-center text-sm text-text-secondary">No hay resenas.</p>
      ) : (
        <div className="space-y-3">
          {resenas.map((r) => (
            <div key={r.id} className="rounded-lg border border-border bg-bg-surface p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-medium text-text-primary">{r.productoNombre}</span>
                  <span className="ml-2 text-sm text-text-secondary">
                    {r.nombreUsuario} - {r.puntaje}/5 - {formatearFecha(r.fecha)}
                  </span>
                </div>
                <Chip color={COLOR_ESTADO[r.estado]}>{r.estado}</Chip>
              </div>
              {r.comentario && <p className="mt-2 text-sm text-text-secondary">{r.comentario}</p>}
              <div className="mt-3 flex flex-wrap gap-2">
                {r.estado !== "Aprobada" && (
                  <Boton onClick={() => moderar(r, "Aprobada")}>Aprobar</Boton>
                )}
                {r.estado !== "Rechazada" && (
                  <Boton variante="secundario" onClick={() => moderar(r, "Rechazada")}>
                    Rechazar
                  </Boton>
                )}
                <Boton variante="peligro" onClick={() => eliminar(r)}>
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
