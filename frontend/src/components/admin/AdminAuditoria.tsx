import { useEffect, useState } from "react";
import { listarAuditoria, type RegistroAuditoriaDto } from "../../lib/api/admin";
import { formatearFecha } from "../../lib/format";
import { CabeceraSeccion, Cargando, Alerta, Boton, inputClass } from "./comun";

// Acciones tecnicas (guardadas en la base) traducidas a un lenguaje mas claro.
const ACCIONES_LEGIBLES: Record<string, string> = {
  "Cupon.Actualizar": "Actualizo un cupon",
  "Cupon.Crear": "Creo un cupon",
  "Cupon.Eliminar": "Elimino un cupon",
  "Email.Verificado": "Verifico un email",
  "Login.Bloqueado": "Bloqueo de cuenta por intentos fallidos",
  "Login.Exitoso": "Ingreso exitoso",
  "Login.Fallido": "Intento de ingreso fallido",
  "Logout": "Cierre de sesion",
  "Pedido.CambiarEstado": "Cambio el estado de un pedido",
  "Producto.Actualizar": "Actualizo un producto",
  "Producto.Crear": "Creo un producto",
  "Producto.Eliminar": "Elimino un producto",
  "RefreshToken.Reuso": "Detecto reuso de token (posible robo de sesion)",
  "RefreshToken.Rotado": "Renovo la sesion",
  "Resena.Eliminar": "Elimino una resena",
  "Resena.Moderar": "Moderó una resena",
  "Usuario.CambiarRol": "Cambio el rol o estado de un usuario",
  "Usuario.Registrar": "Registro de un usuario nuevo",
};

function etiquetaAccion(accion: string): string {
  return ACCIONES_LEGIBLES[accion] ?? accion.replace(/\./g, " ");
}

export function AdminAuditoria() {
  const [registros, setRegistros] = useState<RegistroAuditoriaDto[]>([]);
  const [accion, setAccion] = useState("");
  const [entidad, setEntidad] = useState("");
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [abierto, setAbierto] = useState<string | null>(null);

  async function recargar() {
    setCargando(true);
    setError(null);
    try {
      setRegistros(await listarAuditoria({ accion: accion.trim() || undefined, entidad: entidad.trim() || undefined, limite: 200 }));
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo cargar la auditoria");
    } finally {
      setCargando(false);
    }
  }

  useEffect(() => {
    recargar();
  }, []);

  return (
    <div>
      <CabeceraSeccion titulo="Auditoria" descripcion="Bitacora de acciones sensibles del sistema." />

      <form
        className="mb-4 flex flex-wrap items-end gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          recargar();
        }}
      >
        <div>
          <label htmlFor="aud-accion" className="block text-sm text-text-secondary">Accion</label>
          <input id="aud-accion" className={`${inputClass} mt-0`} placeholder="Producto.Crear" value={accion} onChange={(e) => setAccion(e.target.value)} />
        </div>
        <div>
          <label htmlFor="aud-entidad" className="block text-sm text-text-secondary">Entidad</label>
          <input id="aud-entidad" className={`${inputClass} mt-0`} placeholder="Producto" value={entidad} onChange={(e) => setEntidad(e.target.value)} />
        </div>
        <Boton type="submit">Filtrar</Boton>
      </form>

      {error && <div className="mb-4"><Alerta>{error}</Alerta></div>}

      {cargando ? (
        <Cargando />
      ) : registros.length === 0 ? (
        <p className="py-8 text-center text-sm text-text-secondary">No hay registros.</p>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-border">
          <table className="w-full min-w-[820px] text-sm">
            <thead className="bg-bg-secondary text-left text-text-secondary">
              <tr>
                <th className="px-3 py-2">Fecha</th>
                <th className="px-3 py-2">Usuario</th>
                <th className="px-3 py-2">Accion</th>
                <th className="px-3 py-2">Entidad</th>
                <th className="px-3 py-2">IP</th>
                <th className="px-3 py-2"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {registros.map((r) => (
                <tr key={r.id} className="align-top">
                  <td className="px-3 py-2 whitespace-nowrap text-text-secondary">{formatearFecha(r.fecha)}</td>
                  <td className="px-3 py-2 text-text-secondary">{r.usuarioEmail ?? "anonimo"}</td>
                  <td className="px-3 py-2 font-medium text-text-primary" title={r.accion}>{etiquetaAccion(r.accion)}</td>
                  <td className="px-3 py-2 text-text-secondary">
                    {r.entidad ?? "-"}
                    {r.entidadId ? <span className="block text-xs">{r.entidadId}</span> : null}
                  </td>
                  <td className="px-3 py-2 text-text-secondary">{r.ip ?? "-"}</td>
                  <td className="px-3 py-2 text-right">
                    {(r.datosAntes || r.datosDespues) && (
                      <Boton variante="secundario" onClick={() => setAbierto(abierto === r.id ? null : r.id)}>
                        {abierto === r.id ? "Ocultar" : "Datos"}
                      </Boton>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {abierto && (
        <div className="mt-4 rounded-lg border border-border bg-bg-surface p-4 text-xs">
          {(() => {
            const r = registros.find((x) => x.id === abierto);
            if (!r) return null;
            return (
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <div className="mb-1 font-medium text-text-primary">Antes</div>
                  <pre className="whitespace-pre-wrap break-all text-text-secondary">{formatearJson(r.datosAntes)}</pre>
                </div>
                <div>
                  <div className="mb-1 font-medium text-text-primary">Despues</div>
                  <pre className="whitespace-pre-wrap break-all text-text-secondary">{formatearJson(r.datosDespues)}</pre>
                </div>
              </div>
            );
          })()}
        </div>
      )}
    </div>
  );
}

function formatearJson(valor: string | null): string {
  if (!valor) return "-";
  try {
    return JSON.stringify(JSON.parse(valor), null, 2);
  } catch {
    return valor;
  }
}
