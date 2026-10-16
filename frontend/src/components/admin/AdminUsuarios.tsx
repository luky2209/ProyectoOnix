import { useEffect, useState } from "react";
import { listarUsuariosAdmin, cambiarRolUsuario, type UsuarioAdminDto, type RolUsuario } from "../../lib/api/admin";
import { formatearFecha } from "../../lib/format";
import { CabeceraSeccion, Cargando, Alerta, Chip } from "./comun";

const ROLES: RolUsuario[] = ["Cliente", "Empleado", "Administrador"];

export function AdminUsuarios() {
  const [usuarios, setUsuarios] = useState<UsuarioAdminDto[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [exito, setExito] = useState<string | null>(null);

  async function recargar() {
    setCargando(true);
    setError(null);
    try {
      setUsuarios(await listarUsuariosAdmin());
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudieron cargar los usuarios");
    } finally {
      setCargando(false);
    }
  }

  useEffect(() => {
    recargar();
  }, []);

  async function cambiar(u: UsuarioAdminDto, rol: RolUsuario, activo: boolean) {
    setError(null);
    setExito(null);
    try {
      await cambiarRolUsuario(u.id, rol, activo);
      setExito(`Usuario ${u.email} actualizado.`);
      await recargar();
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo actualizar el usuario");
    }
  }

  return (
    <div>
      <CabeceraSeccion titulo="Usuarios" descripcion="Roles y estado de las cuentas." />

      {error && <div className="mb-4"><Alerta>{error}</Alerta></div>}
      {exito && <div className="mb-4"><Alerta tono="exito">{exito}</Alerta></div>}

      {cargando ? (
        <Cargando />
      ) : (
        <div className="overflow-x-auto rounded-lg border border-border">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="bg-bg-secondary text-left text-text-secondary">
              <tr>
                <th className="px-3 py-2">Nombre</th>
                <th className="px-3 py-2">Email</th>
                <th className="px-3 py-2">Registro</th>
                <th className="px-3 py-2">Email verif.</th>
                <th className="px-3 py-2">Rol</th>
                <th className="px-3 py-2">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {usuarios.map((u) => (
                <tr key={u.id}>
                  <td className="px-3 py-2 text-text-primary">
                    {u.nombre} {u.apellido}
                  </td>
                  <td id={`usuario-${u.id}-email`} className="px-3 py-2 text-text-secondary">{u.email}</td>
                  <td className="px-3 py-2 text-text-secondary">{formatearFecha(u.fechaCreacion)}</td>
                  <td className="px-3 py-2">
                    {u.emailVerificado ? <Chip color="verde">Si</Chip> : <Chip color="amarillo">No</Chip>}
                  </td>
                  <td className="px-3 py-2">
                    <select
                      aria-label={`Rol de ${u.email}`}
                      className="min-h-10 rounded-md border border-border bg-bg-primary px-2 py-1 text-text-primary"
                      value={u.rol}
                      onChange={(e) => cambiar(u, e.target.value as RolUsuario, u.activo)}
                    >
                      {ROLES.map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-3 py-2">
                    <label htmlFor={`usuario-${u.id}-activo`} className="flex min-h-10 items-center gap-2 text-sm text-text-primary">
                      <input
                        id={`usuario-${u.id}-activo`}
                        aria-describedby={`usuario-${u.id}-email`}
                        type="checkbox"
                        checked={u.activo}
                        onChange={(e) => cambiar(u, u.rol, e.target.checked)}
                      />
                      {u.activo ? "Activo" : "Inactivo"}
                    </label>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
