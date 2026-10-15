import { apiClient } from "./client";

export type ProductoResumen = {
  id: string;
  nombre: string;
  slug: string;
  categoria: string;
  genero: string;
  precio: number;
  precioFinal: number;
  descuentoPorcentaje: number;
  enOferta: boolean;
  imagenPrincipalUrl: string | null;
  stockTotal: number;
  disponible: boolean;
  puntajePromedio: number;
  cantidadResenas: number;
};

export type ImagenProducto = {
  id: string;
  url: string;
  textoAlt: string | null;
  principal: boolean;
  orden: number;
};

export type VarianteProducto = {
  id: string;
  talle: string;
  color: string;
  sku: string;
  precio: number;
  precioFinal: number;
  stock: number;
  disponible: boolean;
};

export type ResenaProducto = {
  nombreUsuario: string;
  puntaje: number;
  comentario: string | null;
  fecha: string;
};

export type ProductoDetalle = {
  id: string;
  nombre: string;
  slug: string;
  descripcion: string | null;
  categoria: string;
  genero: string;
  precio: number;
  precioFinal: number;
  descuentoPorcentaje: number;
  enOferta: boolean;
  imagenes: ImagenProducto[];
  variantes: VarianteProducto[];
  talles: string[];
  colores: string[];
  puntajePromedio: number;
  cantidadResenas: number;
  resenas: ResenaProducto[];
};

export type Categoria = {
  id: string;
  nombre: string;
  slug: string;
  orden: number;
};

export type ResultadoPaginado<T> = {
  items: T[];
  total: number;
  pagina: number;
  tamanoPagina: number;
  totalPaginas: number;
};

export type FiltrosCatalogo = {
  busqueda?: string;
  categoria?: string;
  genero?: string;
  talle?: string;
  color?: string;
  precioMin?: number;
  precioMax?: number;
  oferta?: boolean;
  orden?: string;
  pagina?: number;
  tamanoPagina?: number;
};

export function listarProductos(
  filtros: FiltrosCatalogo = {}
): Promise<ResultadoPaginado<ProductoResumen>> {
  const params = new URLSearchParams();
  Object.entries(filtros).forEach(([clave, valor]) => {
    if (valor === undefined || valor === null || valor === "" || valor === false) {
      return;
    }
    params.set(clave, String(valor));
  });

  const query = params.toString();
  return apiClient<ResultadoPaginado<ProductoResumen>>(
    `/api/productos${query ? `?${query}` : ""}`
  );
}

export function obtenerProducto(slug: string): Promise<ProductoDetalle> {
  return apiClient<ProductoDetalle>(`/api/productos/${encodeURIComponent(slug)}`);
}

export function listarCategorias(): Promise<Categoria[]> {
  return apiClient<Categoria[]>("/api/categorias");
}

export type CrearResenaRequest = {
  productoId: string;
  puntaje: number;
  comentario: string | null;
};

export function crearResena(request: CrearResenaRequest): Promise<ResenaProducto> {
  return apiClient<ResenaProducto>("/api/resenas", {
    method: "POST",
    body: JSON.stringify(request),
  });
}
