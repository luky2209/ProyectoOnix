import { apiClient } from "./client";

// ---------- Enums (se serializan como texto, ej: "Pendiente") ----------
export type Genero = "Hombre" | "Mujer" | "Unisex" | "Ninos";
export type TipoCupon = "Porcentaje" | "MontoFijo";
export type RolUsuario = "Cliente" | "Empleado" | "Administrador";
export type EstadoPedido = "Pendiente" | "Pagado" | "Completado" | "Cancelado";
export type EstadoResena = "Pendiente" | "Aprobada" | "Rechazada";

// ---------- Productos ----------
export type ImagenProductoDto = {
  id: string | null;
  url: string | null;
  principal: boolean;
  orden: number;
};

export type VarianteProductoDto = {
  id: string | null;
  talle: string;
  color: string;
  sku: string;
  precioOverride: number | null;
  stock: number;
  activo: boolean;
};

export type ProductoAdminDto = {
  id: string;
  nombre: string;
  slug: string;
  descripcion: string | null;
  categoriaId: string;
  categoriaNombre: string;
  genero: Genero;
  precio: number;
  descuentoPorcentaje: number;
  precioFinal: number;
  activo: boolean;
  destacado: boolean;
  stockTotal: number;
  variantes: VarianteProductoDto[];
  imagenes: ImagenProductoDto[];
};

export type CrearProductoDto = {
  nombre: string;
  slug: string;
  descripcion: string | null;
  categoriaId: string;
  genero: Genero;
  precio: number;
  descuentoPorcentaje: number;
  activo: boolean;
  destacado: boolean;
  variantes: VarianteProductoDto[];
  imagenes: ImagenProductoDto[];
};

export type ActualizarProductoDto = CrearProductoDto & { id: string };

// ---------- Cupones ----------
export type CuponAdminDto = {
  id: string;
  codigo: string;
  tipo: TipoCupon;
  valor: number;
  montoMinimo: number;
  activo: boolean;
  fechaInicio: string | null;
  fechaExpiracion: string | null;
  usosMaximos: number | null;
  usosActuales: number;
  descripcion: string | null;
  fechaCreacion: string;
};

export type CrearCuponDto = {
  codigo: string;
  tipo: TipoCupon;
  valor: number;
  montoMinimo: number;
  activo: boolean;
  fechaInicio: string | null;
  fechaExpiracion: string | null;
  usosMaximos: number | null;
  descripcion: string | null;
};

export type ActualizarCuponDto = CrearCuponDto & { id: string };

// ---------- Pedidos ----------
export type PedidoAdminDto = {
  id: string;
  numero: string;
  usuarioId: string;
  emailUsuario: string;
  nombreUsuario: string;
  estado: EstadoPedido;
  subtotal: number;
  descuento: number;
  total: number;
  codigoCupon: string | null;
  fecha: string;
  estadosPermitidos: EstadoPedido[];
};

// ---------- Usuarios ----------
export type UsuarioAdminDto = {
  id: string;
  email: string;
  nombre: string;
  apellido: string;
  rol: RolUsuario;
  activo: boolean;
  emailVerificado: boolean;
  fechaCreacion: string;
};

// ---------- Resenas ----------
export type ResenaAdminDto = {
  id: string;
  productoId: string;
  productoNombre: string;
  usuarioId: string;
  nombreUsuario: string;
  puntaje: number;
  comentario: string | null;
  estado: EstadoResena;
  fecha: string;
};

// ---------- Mensajes de contacto ----------
export type MensajeContactoDto = {
  id: string;
  nombre: string;
  email: string;
  asunto: string;
  mensaje: string;
  leido: boolean;
  fecha: string;
};

// ---------- Auditoria ----------
export type RegistroAuditoriaDto = {
  id: string;
  usuarioId: string | null;
  usuarioEmail: string | null;
  accion: string;
  entidad: string | null;
  entidadId: string | null;
  datosAntes: string | null;
  datosDespues: string | null;
  ip: string | null;
  userAgent: string | null;
  fecha: string;
};

// ---------- Notificaciones ----------
export type NotificacionesAdminDto = {
  pedidosPendientes: number;
  mensajesNoLeidos: number;
  resenasPendientes: number;
};

const BASE = "/api/admin";

// ---------- Productos ----------
export const listarProductosAdmin = () =>
  apiClient<ProductoAdminDto[]>(`${BASE}/productos`);

export const crearProducto = (dto: CrearProductoDto) =>
  apiClient<ProductoAdminDto>(`${BASE}/productos`, { method: "POST", body: JSON.stringify(dto) });

export const actualizarProducto = (dto: ActualizarProductoDto) =>
  apiClient<ProductoAdminDto>(`${BASE}/productos/${dto.id}`, { method: "PUT", body: JSON.stringify(dto) });

export const eliminarProducto = (id: string) =>
  apiClient<void>(`${BASE}/productos/${id}`, { method: "DELETE" });

// ---------- Cupones ----------
export const listarCuponesAdmin = () =>
  apiClient<CuponAdminDto[]>(`${BASE}/cupones`);

export const crearCupon = (dto: CrearCuponDto) =>
  apiClient<CuponAdminDto>(`${BASE}/cupones`, { method: "POST", body: JSON.stringify(dto) });

export const actualizarCupon = (dto: ActualizarCuponDto) =>
  apiClient<CuponAdminDto>(`${BASE}/cupones/${dto.id}`, { method: "PUT", body: JSON.stringify(dto) });

export const eliminarCupon = (id: string) =>
  apiClient<void>(`${BASE}/cupones/${id}`, { method: "DELETE" });

// ---------- Pedidos ----------
export const listarPedidosAdmin = (estado?: EstadoPedido) =>
  apiClient<PedidoAdminDto[]>(`${BASE}/pedidos${estado ? `?estado=${estado}` : ""}`);

export const cambiarEstadoPedido = (id: string, estado: EstadoPedido) =>
  apiClient<PedidoAdminDto>(`${BASE}/pedidos/${id}/estado`, {
    method: "PATCH",
    body: JSON.stringify({ id, estado }),
  });

// ---------- Usuarios ----------
export const listarUsuariosAdmin = () =>
  apiClient<UsuarioAdminDto[]>(`${BASE}/usuarios`);

export const cambiarRolUsuario = (id: string, rol: RolUsuario, activo: boolean) =>
  apiClient<UsuarioAdminDto>(`${BASE}/usuarios/${id}`, {
    method: "PATCH",
    body: JSON.stringify({ id, rol, activo }),
  });

// ---------- Resenas ----------
export const listarResenasAdmin = (estado?: EstadoResena) =>
  apiClient<ResenaAdminDto[]>(`${BASE}/resenas${estado ? `?estado=${estado}` : ""}`);

export const moderarResena = (id: string, estado: EstadoResena) =>
  apiClient<ResenaAdminDto>(`${BASE}/resenas/${id}`, {
    method: "PATCH",
    body: JSON.stringify({ id, estado }),
  });

export const eliminarResena = (id: string) =>
  apiClient<void>(`${BASE}/resenas/${id}`, { method: "DELETE" });

// ---------- Mensajes ----------
export const listarMensajesAdmin = (leido?: boolean) =>
  apiClient<MensajeContactoDto[]>(`${BASE}/mensajes${leido === undefined ? "" : `?leido=${leido}`}`);

export const marcarMensajeLeido = (id: string, leido: boolean) =>
  apiClient<MensajeContactoDto>(`${BASE}/mensajes/${id}`, {
    method: "PATCH",
    body: JSON.stringify({ id, leido }),
  });

export const eliminarMensaje = (id: string) =>
  apiClient<void>(`${BASE}/mensajes/${id}`, { method: "DELETE" });

// ---------- Auditoria ----------
export const listarAuditoria = (filtros: { accion?: string; entidad?: string; limite?: number } = {}) => {
  const params = new URLSearchParams();
  if (filtros.accion) params.set("accion", filtros.accion);
  if (filtros.entidad) params.set("entidad", filtros.entidad);
  params.set("limite", String(filtros.limite ?? 100));
  return apiClient<RegistroAuditoriaDto[]>(`${BASE}/auditoria?${params.toString()}`);
};

export const obtenerNotificacionesAdmin = () =>
  apiClient<NotificacionesAdminDto>(`${BASE}/notificaciones`);

// ---------- Subida de imagenes ----------
export const subirImagen = async (archivo: File): Promise<{ url: string }> => {
  const form = new FormData();
  form.append("archivo", archivo);
  return apiClient<{ url: string }>(`${BASE}/uploads/imagen`, { method: "POST", body: form });
};
