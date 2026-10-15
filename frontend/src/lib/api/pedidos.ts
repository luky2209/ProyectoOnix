import { apiClient } from "./client";

export type ItemCarritoRequest = {
  productoVarianteId: string;
  cantidad: number;
};

export type DatosEnvioRequest = {
  nombreEnvio: string;
  calle: string;
  ciudad: string;
  codigoPostal: string;
  provincia: string;
  telefono?: string | null;
};

export type DatosPagoRequest = {
  numeroTarjeta?: string | null;
  titular?: string | null;
  vencimiento?: string | null;
  cvv?: string | null;
};

export type CalcularPedidoRequest = {
  items: ItemCarritoRequest[];
  codigoCupon?: string | null;
};

export type CrearPedidoRequest = {
  items: ItemCarritoRequest[];
  codigoCupon?: string | null;
  envio: DatosEnvioRequest;
  metodoPago: 0 | 1 | 2 | 3; // Tarjeta=0, Transferencia=1, Efectivo=2, MercadoPago=3
  pago?: DatosPagoRequest | null;
};

export type ItemCarritoDto = {
  varianteId: string;
  productoNombre: string;
  talle: string;
  color: string;
  cantidad: number;
  precioUnitario: number;
  subtotal: number;
  stockDisponible: number;
  disponible: boolean;
};

export type ResumenPedidoDto = {
  items: ItemCarritoDto[];
  subtotal: number;
  descuento: number;
  codigoCupon?: string | null;
  cuponValido: boolean;
  mensajeCupon?: string | null;
  subtotalNeto: number;
  iva: number;
  ivaPorcentaje: number;
  total: number;
};

export type PagoDto = {
  metodo: number;
  estado: string;
  monto: number;
  referencia?: string | null;
};

export type PedidoResumenDto = {
  id: string;
  numero: string;
  fecha: string;
  estado: string;
  total: number;
  cantidadItems: number;
};

export type PedidoDetalleDto = {
  id: string;
  numero: string;
  fecha: string;
  estado: string;
  subtotal: number;
  descuento: number;
  subtotalNeto: number;
  iva: number;
  total: number;
  codigoCupon?: string | null;
  envio: DatosEnvioRequest;
  pago?: PagoDto | null;
  items: ItemCarritoDto[];
};

export async function calcularPedido(req: CalcularPedidoRequest) {
  return apiClient<ResumenPedidoDto>("/api/pedidos/calcular", { method: "POST", body: JSON.stringify(req) });
}

export async function crearPedido(req: CrearPedidoRequest) {
  return apiClient<PedidoResumenDto>("/api/pedidos", { method: "POST", body: JSON.stringify(req) });
}

export async function listarMisPedidos() {
  return apiClient<PedidoResumenDto[]>("/api/pedidos");
}

export async function obtenerPedido(id: string) {
  return apiClient<PedidoDetalleDto>(`/api/pedidos/${id}`);
}
