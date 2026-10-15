import { useEffect, useState } from "react";
import {
  listarProductosAdmin,
  crearProducto,
  actualizarProducto,
  eliminarProducto,
  subirImagen,
  type ProductoAdminDto,
  type CrearProductoDto,
  type ImagenProductoDto,
  type VarianteProductoDto,
  type Genero,
} from "../../lib/api/admin";
import { listarCategorias, type Categoria } from "../../lib/api/catalogo";
import { ImagenProducto } from "../catalogo/ImagenProducto";
import { slugify } from "../../lib/utils";
import { formatearPrecio } from "../../lib/format";
import { CabeceraSeccion, Cargando, Alerta, Boton, Chip, inputClass, etiquetaClass } from "./comun";

const GENEROS: Genero[] = ["Hombre", "Mujer", "Unisex", "Ninos"];

/** Etiqueta visible de cada genero (el valor 'Ninos' del dominio se muestra "Niños"). */
const ETIQUETA_GENERO: Record<Genero, string> = {
  Hombre: "Hombre",
  Mujer: "Mujer",
  Unisex: "Unisex",
  Ninos: "Niños",
};

/** Genera un codigo interno (SKU) legible cuando el usuario no escribe uno. */
function generarSku(nombre: string, talle: string, color: string, indice: number): string {
  const base = slugify(nombre).toUpperCase().replace(/-/g, "").slice(0, 10) || "ONIX";
  const t = slugify(talle).toUpperCase().replace(/-/g, "").slice(0, 6) || `V${indice + 1}`;
  const c = slugify(color).toUpperCase().replace(/-/g, "").slice(0, 6);
  return [base, t, c].filter(Boolean).join("-");
}

type VarianteForm = {
  id: string | null;
  talle: string;
  color: string;
  sku: string;
  precioOverride: string;
  stock: string;
  activo: boolean;
};

type ImagenForm = {
  id: string | null;
  url: string;
  principal: boolean;
  orden: number;
};

type FormState = {
  id: string | null;
  nombre: string;
  slug: string;
  descripcion: string;
  categoriaId: string;
  genero: Genero;
  precio: string;
  descuentoPorcentaje: string;
  activo: boolean;
  destacado: boolean;
  variantes: VarianteForm[];
  imagenes: ImagenForm[];
};

function varianteVacia(): VarianteForm {
  return { id: null, talle: "", color: "", sku: "", precioOverride: "", stock: "0", activo: true };
}

function formVacio(): FormState {
  return {
    id: null,
    nombre: "",
    slug: "",
    descripcion: "",
    categoriaId: "",
    genero: "Unisex",
    precio: "",
    descuentoPorcentaje: "0",
    activo: true,
    destacado: false,
    variantes: [varianteVacia()],
    imagenes: [],
  };
}

function formDesdeProducto(p: ProductoAdminDto): FormState {
  return {
    id: p.id,
    nombre: p.nombre,
    slug: p.slug,
    descripcion: p.descripcion ?? "",
    categoriaId: p.categoriaId,
    genero: p.genero,
    precio: String(p.precio),
    descuentoPorcentaje: String(p.descuentoPorcentaje),
    activo: p.activo,
    destacado: p.destacado,
    variantes: p.variantes.map((v) => ({
      id: v.id,
      talle: v.talle,
      color: v.color,
      sku: v.sku,
      precioOverride: v.precioOverride === null ? "" : String(v.precioOverride),
      stock: String(v.stock),
      activo: v.activo,
    })),
    imagenes: p.imagenes.map((i) => ({ id: i.id, url: i.url ?? "", principal: i.principal, orden: i.orden })),
  };
}

export function AdminProductos() {
  const [productos, setProductos] = useState<ProductoAdminDto[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState<FormState | null>(null);

  async function recargar() {
    setCargando(true);
    setError(null);
    try {
      const [lista, cats] = await Promise.all([listarProductosAdmin(), listarCategorias()]);
      setProductos(lista);
      setCategorias(cats);
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudieron cargar los productos");
    } finally {
      setCargando(false);
    }
  }

  useEffect(() => {
    recargar();
  }, []);

  async function eliminar(p: ProductoAdminDto) {
    if (!confirm(`¿Eliminar el producto "${p.nombre}"?`)) return;
    setError(null);
    try {
      await eliminarProducto(p.id);
      await recargar();
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo eliminar");
    }
  }

  if (form) {
    return (
      <FormProducto
        inicial={form}
        categorias={categorias}
        onCancelar={() => setForm(null)}
        onGuardado={async () => {
          setForm(null);
          await recargar();
        }}
      />
    );
  }

  return (
    <div>
      <CabeceraSeccion
        titulo="Productos"
        descripcion="Crea, edita y desactiva productos, sus variantes e imágenes."
        acciones={<Boton onClick={() => setForm(formVacio())}>Nuevo producto</Boton>}
      />

      {error && <div className="mb-4"><Alerta>{error}</Alerta></div>}

      {cargando ? (
        <Cargando />
      ) : productos.length === 0 ? (
        <p className="py-8 text-center text-sm text-text-secondary">No hay productos cargados.</p>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-border">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="bg-bg-secondary text-left text-text-secondary">
              <tr>
                <th className="px-3 py-2">Producto</th>
                <th className="px-3 py-2">Categoría</th>
                <th className="px-3 py-2">Precio final</th>
                <th className="px-3 py-2">Stock</th>
                <th className="px-3 py-2">Estado</th>
                <th className="px-3 py-2 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {productos.map((p) => (
                <tr key={p.id}>
                  <td className="px-3 py-2">
                    <div className="flex items-center gap-3">
                      <ImagenProducto
                        url={p.imagenes[0]?.url ?? null}
                        alt={p.nombre}
                        className="h-10 w-10 shrink-0 rounded object-cover"
                      />
                      <div>
                        <div className="font-medium text-text-primary">{p.nombre}</div>
                        <div className="text-xs text-text-secondary">{p.slug}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-2 text-text-secondary">{p.categoriaNombre}</td>
                  <td className="px-3 py-2 text-text-primary">{formatearPrecio(p.precioFinal)}</td>
                  <td className="px-3 py-2 text-text-secondary">{p.stockTotal}</td>
                  <td className="px-3 py-2">
                    {p.activo ? <Chip color="verde">Activo</Chip> : <Chip color="gris">Inactivo</Chip>}
                    {p.destacado && <span className="ml-1"><Chip color="azul">Destacado</Chip></span>}
                  </td>
                  <td className="px-3 py-2">
                    <div className="flex justify-end gap-2">
                      <Boton variante="secundario" onClick={() => setForm(formDesdeProducto(p))}>
                        Editar
                      </Boton>
                      <Boton variante="peligro" onClick={() => eliminar(p)}>
                        Eliminar
                      </Boton>
                    </div>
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

function FormProducto({
  inicial,
  categorias,
  onCancelar,
  onGuardado,
}: {
  inicial: FormState;
  categorias: Categoria[];
  onCancelar: () => void;
  onGuardado: () => void;
}) {
  const [form, setForm] = useState<FormState>(inicial);
  const [error, setError] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [subiendo, setSubiendo] = useState(false);

  const esEdicion = form.id !== null;

  function set<K extends keyof FormState>(clave: K, valor: FormState[K]) {
    setForm((f) => ({ ...f, [clave]: valor }));
  }

  function actualizarVariante(idx: number, cambios: Partial<VarianteForm>) {
    setForm((f) => ({
      ...f,
      variantes: f.variantes.map((v, i) => (i === idx ? { ...v, ...cambios } : v)),
    }));
  }

  async function subirArchivo(archivo: File) {
    setSubiendo(true);
    setError(null);
    try {
      const { url } = await subirImagen(archivo);
      setForm((f) => ({
        ...f,
        imagenes: [
          ...f.imagenes,
          { id: null, url, principal: f.imagenes.length === 0, orden: f.imagenes.length },
        ],
      }));
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo subir la imagen");
    } finally {
      setSubiendo(false);
    }
  }

  async function guardar(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setGuardando(true);
    try {
      const dto: CrearProductoDto = {
        nombre: form.nombre.trim(),
        slug: form.slug.trim() || slugify(form.nombre),
        descripcion: form.descripcion.trim() || null,
        categoriaId: form.categoriaId,
        genero: form.genero,
        precio: Number(form.precio),
        descuentoPorcentaje: Number(form.descuentoPorcentaje),
        activo: form.activo,
        destacado: form.destacado,
        variantes: form.variantes.map<VarianteProductoDto>((v, idx) => ({
          id: v.id,
          talle: v.talle.trim(),
          color: v.color.trim(),
          sku: v.sku.trim() || generarSku(form.nombre, v.talle, v.color, idx),
          precioOverride: v.precioOverride.trim() === "" ? null : Number(v.precioOverride),
          stock: Number(v.stock),
          activo: v.activo,
        })),
        imagenes: form.imagenes
          .filter((i) => i.url.trim() !== "")
          .map<ImagenProductoDto>((i) => ({ id: i.id, url: i.url.trim(), principal: i.principal, orden: i.orden })),
      };

      if (esEdicion && form.id) {
        await actualizarProducto({ ...dto, id: form.id });
      } else {
        await crearProducto(dto);
      }
      onGuardado();
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo guardar el producto");
    } finally {
      setGuardando(false);
    }
  }

  return (
    <form onSubmit={guardar} className="space-y-6">
      <CabeceraSeccion
        titulo={esEdicion ? "Editar producto" : "Nuevo producto"}
        acciones={
          <div className="flex gap-2">
            <Boton type="button" variante="secundario" onClick={onCancelar}>
              Cancelar
            </Boton>
            <Boton type="submit" disabled={guardando}>
              {guardando ? "Guardando..." : "Guardar"}
            </Boton>
          </div>
        }
      />

      {error && <Alerta>{error}</Alerta>}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className={etiquetaClass}>Nombre</label>
          <input
            required
            className={inputClass}
            value={form.nombre}
            onChange={(e) => {
              const nombre = e.target.value;
              setForm((f) => ({ ...f, nombre, slug: f.id ? f.slug : slugify(nombre) }));
            }}
          />
        </div>
        <div>
          <label className={etiquetaClass}>Enlace de la página</label>
          <input required className={inputClass} value={form.slug} onChange={(e) => set("slug", e.target.value)} />
          <p className="mt-1 text-xs text-text-secondary">
            Es la dirección web del producto. Se completa solo con el nombre; no hace falta cambiarlo.
          </p>
        </div>
        <div>
          <label className={etiquetaClass}>Categoría</label>
          <select required className={inputClass} value={form.categoriaId} onChange={(e) => set("categoriaId", e.target.value)}>
            <option value="">Elegir...</option>
            {categorias.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nombre}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={etiquetaClass}>Género</label>
          <select className={inputClass} value={form.genero} onChange={(e) => set("genero", e.target.value as Genero)}>
            {GENEROS.map((g) => (
              <option key={g} value={g}>
                {ETIQUETA_GENERO[g]}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={etiquetaClass}>Precio de lista</label>
          <input
            required
            type="number"
            min="0"
            step="0.01"
            className={inputClass}
            value={form.precio}
            onChange={(e) => set("precio", e.target.value)}
          />
        </div>
        <div>
          <label className={etiquetaClass}>Descuento (%)</label>
          <input
            type="number"
            min="0"
            max="100"
            className={inputClass}
            value={form.descuentoPorcentaje}
            onChange={(e) => set("descuentoPorcentaje", e.target.value)}
          />
        </div>
        <div className="sm:col-span-2">
          <label className={etiquetaClass}>Descripción</label>
          <textarea
            rows={3}
            className={inputClass}
            value={form.descripcion}
            onChange={(e) => set("descripcion", e.target.value)}
          />
        </div>
        <label className="flex items-center gap-2 text-sm text-text-primary">
          <input type="checkbox" checked={form.activo} onChange={(e) => set("activo", e.target.checked)} />
          Activo (visible en el catálogo)
        </label>
        <label className="flex items-center gap-2 text-sm text-text-primary">
          <input type="checkbox" checked={form.destacado} onChange={(e) => set("destacado", e.target.checked)} />
          Destacado
        </label>
      </div>

      {/* Variantes */}
      <section className="rounded-lg border border-border p-4">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="font-medium text-text-primary">Variantes (talle, color, stock)</h3>
          <Boton type="button" variante="secundario" onClick={() => set("variantes", [...form.variantes, varianteVacia()])}>
            Agregar variante
          </Boton>
        </div>
        <div className="space-y-3">
          {form.variantes.map((v, idx) => (
            <div key={idx} className="grid gap-3 rounded-md border border-border p-3 sm:grid-cols-12">
              <div className="sm:col-span-2">
                <label className={etiquetaClass}>Talle</label>
                <input
                  placeholder="Ej: M"
                  className={inputClass}
                  value={v.talle}
                  onChange={(e) => actualizarVariante(idx, { talle: e.target.value })}
                />
              </div>
              <div className="sm:col-span-2">
                <label className={etiquetaClass}>Color</label>
                <input
                  placeholder="Ej: Rojo"
                  className={inputClass}
                  value={v.color}
                  onChange={(e) => actualizarVariante(idx, { color: e.target.value })}
                />
              </div>
              <div className="sm:col-span-3">
                <label className={etiquetaClass}>Código interno</label>
                <input
                  placeholder="Se completa solo"
                  className={inputClass}
                  value={v.sku}
                  onChange={(e) => actualizarVariante(idx, { sku: e.target.value })}
                />
              </div>
              <div className="sm:col-span-2">
                <label className={etiquetaClass}>Precio (opcional)</label>
                <input
                  type="number"
                  min="0"
                  placeholder="Usa el del producto"
                  className={inputClass}
                  value={v.precioOverride}
                  onChange={(e) => actualizarVariante(idx, { precioOverride: e.target.value })}
                />
              </div>
              <div className="sm:col-span-2">
                <label className={etiquetaClass}>Stock (unidades)</label>
                <input
                  type="number"
                  min="0"
                  placeholder="Cantidad"
                  className={inputClass}
                  value={v.stock}
                  onChange={(e) => actualizarVariante(idx, { stock: e.target.value })}
                />
              </div>
              <div className="flex items-end gap-2 sm:col-span-1">
                <label className="mb-2 flex items-center gap-1 text-xs text-text-secondary">
                  <input
                    type="checkbox"
                    checked={v.activo}
                    onChange={(e) => actualizarVariante(idx, { activo: e.target.checked })}
                  />
                  Activa
                </label>
              </div>
              <div className="sm:col-span-12">
                <button
                  type="button"
                  className="text-xs text-accent hover:opacity-80"
                  onClick={() => set("variantes", form.variantes.filter((_, i) => i !== idx))}
                  disabled={form.variantes.length === 1}
                >
                  Quitar variante
                </button>
              </div>
            </div>
          ))}
        </div>
        <p className="mt-3 text-xs text-text-secondary">
          El código interno sirve para identificar cada variante; si lo dejás vacío se genera solo.
        </p>
      </section>

      {/* Imagenes */}
      <section className="rounded-lg border border-border p-4">
        <h3 className="mb-3 font-medium text-text-primary">Imágenes</h3>
        <div className="flex flex-wrap items-center gap-4">
          {form.imagenes.map((img, idx) => (
            <div key={idx} className="w-32">
              <ImagenProducto url={img.url} alt="Imagen" className="h-32 w-32 rounded object-cover" />
              <label className="mt-1 flex items-center gap-1 text-xs text-text-secondary">
                <input
                  type="checkbox"
                  checked={img.principal}
                  onChange={(e) =>
                    set(
                      "imagenes",
                      form.imagenes.map((i, k) => ({ ...i, principal: k === idx ? e.target.checked : i.principal }))
                    )
                  }
                />
                Principal
              </label>
              <button
                type="button"
                className="mt-1 text-xs text-accent hover:opacity-80"
                onClick={() => set("imagenes", form.imagenes.filter((_, i) => i !== idx))}
              >
                Quitar
              </button>
            </div>
          ))}
          <label className="flex h-32 w-32 cursor-pointer items-center justify-center rounded border border-dashed border-border text-center text-xs text-text-secondary hover:border-accent">
            {subiendo ? "Subiendo..." : "+ Subir imagen"}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              className="hidden"
              disabled={subiendo}
              onChange={(e) => {
                const archivo = e.target.files?.[0];
                if (archivo) subirArchivo(archivo);
                e.target.value = "";
              }}
            />
          </label>
        </div>
        <p className="mt-2 text-xs text-text-secondary">Formatos: JPG, PNG, WEBP, AVIF. Máximo 5 MB.</p>
      </section>

      <div className="flex justify-end gap-2">
        <Boton type="button" variante="secundario" onClick={onCancelar}>
          Cancelar
        </Boton>
        <Boton type="submit" disabled={guardando}>
          {guardando ? "Guardando..." : "Guardar"}
        </Boton>
      </div>
    </form>
  );
}
