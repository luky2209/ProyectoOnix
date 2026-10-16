import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { AdminProductos } from "../components/admin/AdminProductos";
import { AdminCupones } from "../components/admin/AdminCupones";
import { AdminPedidos } from "../components/admin/AdminPedidos";
import { AdminUsuarios } from "../components/admin/AdminUsuarios";
import { AdminResenas } from "../components/admin/AdminResenas";
import { AdminMensajes } from "../components/admin/AdminMensajes";
import { AdminAuditoria } from "../components/admin/AdminAuditoria";
import { Cargando } from "../components/admin/comun";
import { cn } from "../lib/utils";
import { obtenerNotificacionesAdmin, type NotificacionesAdminDto } from "../lib/api/admin";

type Pestana = "productos" | "cupones" | "pedidos" | "usuarios" | "resenas" | "mensajes" | "auditoria";

const PESTANAS: { id: Pestana; nombre: string; soloAdmin: boolean }[] = [
  { id: "productos", nombre: "Productos", soloAdmin: true },
  { id: "cupones", nombre: "Cupones", soloAdmin: true },
  { id: "pedidos", nombre: "Pedidos", soloAdmin: false },
  { id: "usuarios", nombre: "Usuarios", soloAdmin: true },
  { id: "resenas", nombre: "Reseñas", soloAdmin: true },
  { id: "mensajes", nombre: "Mensajes", soloAdmin: true },
  { id: "auditoria", nombre: "Auditoria", soloAdmin: true },
];

export function AdminPage() {
  const { usuario, cargando, esAdmin, esEmpleado } = useAuth();
  const [pestana, setPestana] = useState<Pestana>("productos");
  const [notificaciones, setNotificaciones] = useState<NotificacionesAdminDto>({
    pedidosPendientes: 0,
    mensajesNoLeidos: 0,
    resenasPendientes: 0,
  });

  async function cargarNotificaciones() {
    if (!esAdmin) return;
    try {
      const data = await obtenerNotificacionesAdmin();
      setNotificaciones(data);
    } catch {
      // Silencioso: los badges son solo informativos
    }
  }

  useEffect(() => {
    cargarNotificaciones();
    const intervalo = setInterval(cargarNotificaciones, 30_000);
    return () => clearInterval(intervalo);
  }, [esAdmin]);

  useEffect(() => {
    cargarNotificaciones();
  }, [pestana]);

  if (cargando) {
    return (
      <div className="mx-auto max-w-7xl px-6 py-16">
        <Cargando />
      </div>
    );
  }

  if (!usuario) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-24 text-center">
        <h1 className="text-2xl font-semibold text-text-primary">Panel de administracion</h1>
        <p className="mt-3 text-text-secondary">Necesitas iniciar sesion con una cuenta autorizada.</p>
        <Link
          to="/ingresar?redirect=/admin"
          className="mt-6 inline-block rounded-md bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent-hover"
        >
          Iniciar sesion
        </Link>
      </div>
    );
  }

  if (!esAdmin && !esEmpleado) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-24 text-center">
        <h1 className="text-2xl font-semibold text-text-primary">Acceso denegado</h1>
        <p className="mt-3 text-text-secondary">Tu cuenta no tiene permisos para el panel de administracion.</p>
        <Link to="/" className="mt-6 inline-block text-sm text-accent hover:opacity-80">
          Volver al inicio
        </Link>
      </div>
    );
  }

  function obtenerBadge(pestanaId: Pestana): number {
    switch (pestanaId) {
      case "pedidos":
        return notificaciones.pedidosPendientes;
      case "mensajes":
        return notificaciones.mensajesNoLeidos;
      case "resenas":
        return notificaciones.resenasPendientes;
      default:
        return 0;
    }
  }

  const disponibles = PESTANAS.filter((p) => esAdmin || !p.soloAdmin);
  const activa = disponibles.some((p) => p.id === pestana) ? pestana : disponibles[0].id;

  return (
    <div className="mx-auto max-w-7xl px-6 py-12">
      <h1 className="text-3xl font-bold tracking-tight text-text-primary">Panel de administracion</h1>
      <p className="mt-2 text-text-secondary">
        Sesion: {usuario.nombreCompleto} ({usuario.rol})
      </p>

      <div className="mt-8 overflow-x-auto pb-1">
        <div className="flex min-w-max gap-2 border-b border-border">
          {disponibles.map((p) => {
            const badge = obtenerBadge(p.id);
            return (
              <button
                key={p.id}
                onClick={() => setPestana(p.id)}
                className={cn(
                  "-mb-px inline-flex items-center gap-2 border-b-2 px-4 py-2 text-sm font-medium transition-colors",
                  activa === p.id
                    ? "border-accent text-accent"
                    : "border-transparent text-text-secondary hover:text-text-primary"
                )}
              >
                {p.nombre}
                {badge > 0 && (
                  <span className="inline-flex min-w-[18px] items-center justify-center rounded-full bg-accent px-1.5 text-xs font-semibold text-white">
                    {badge > 9 ? "9+" : badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-8">
        {activa === "productos" && <AdminProductos />}
        {activa === "cupones" && <AdminCupones />}
        {activa === "pedidos" && <AdminPedidos />}
        {activa === "usuarios" && <AdminUsuarios />}
        {activa === "resenas" && <AdminResenas />}
        {activa === "mensajes" && <AdminMensajes />}
        {activa === "auditoria" && <AdminAuditoria />}
      </div>
    </div>
  );
}
