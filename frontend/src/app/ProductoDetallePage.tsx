import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { obtenerProducto, type ProductoDetalle } from "../lib/api/catalogo";
import { formatearFecha, formatearPrecio } from "../lib/format";
import { cn } from "../lib/utils";
import { Estrellas } from "../components/catalogo/Estrellas";
import { ImagenProducto } from "../components/catalogo/ImagenProducto";
import { FormResena, AvisoIniciarSesionParaResenar } from "../components/catalogo/FormResena";
import { useCart } from "../contexts/CartContext";
import { useAuth } from "../contexts/AuthContext";

export function ProductoDetallePage() {
  const { slug } = useParams<{ slug: string }>();
  const clave = slug ?? "";

  const [estado, setEstado] = useState<{
    clave: string;
    producto: ProductoDetalle;
  } | null>(null);
  const [error, setError] = useState<{ clave: string; mensaje: string } | null>(null);
  const [imagenActiva, setImagenActiva] = useState(0);
  const [color, setColor] = useState<string>("");
  const [talle, setTalle] = useState<string>("");
  const [cantidad, setCantidad] = useState(1);
  const [agregado, setAgregado] = useState(false);
  const { agregar } = useCart();
  const { usuario } = useAuth();

  useEffect(() => {
    if (!slug) {
      return;
    }

    let activo = true;

    obtenerProducto(slug)
      .then((datos) => {
        if (!activo) {
          return;
        }

        const primerColor = datos.colores[0] ?? "";
        const primerTalle =
          datos.variantes.find((v) => v.color === primerColor)?.talle ??
          datos.talles[0] ??
          "";

        setEstado({ clave: slug, producto: datos });
        setError(null);
        setImagenActiva(0);
        setColor(primerColor);
        setTalle(primerTalle);
      })
      .catch((err: unknown) => {
        if (activo) {
          setError({
            clave: slug,
            mensaje: err instanceof Error ? err.message : "No se pudo cargar el producto.",
          });
        }
      });

    return () => {
      activo = false;
    };
  }, [slug]);

  const cargando = !estado || estado.clave !== clave;
  const producto = estado && estado.clave === clave ? estado.producto : null;
  const errorActual = error && error.clave === clave ? error.mensaje : null;

  const tallesDisponibles = useMemo(() => {
    if (!producto) {
      return [];
    }
    return producto.variantes
      .filter((v) => !color || v.color === color)
      .map((v) => v.talle);
  }, [producto, color]);

  const varianteSeleccionada = useMemo(() => {
    if (!producto) {
      return null;
    }
    return (
      producto.variantes.find(
        (v) => v.color === color && v.talle === talle
      ) ?? null
    );
  }, [producto, color, talle]);

  if (errorActual || (!cargando && !producto)) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-24 text-center sm:px-6 lg:px-8">
        <h1 className="text-2xl font-bold text-text-primary">
          Producto no encontrado
        </h1>
        <p className="mt-3 text-text-secondary">
          {errorActual ?? "El producto que buscás no existe o ya no está disponible."}
        </p>
        <Link
          to="/catalogo"
          className="mt-8 inline-block rounded-md bg-accent px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-accent-hover"
        >
          Volver al catálogo
        </Link>
      </div>
    );
  }

  if (cargando || !producto) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-2">
          <div className="aspect-[3/4] animate-pulse rounded-lg bg-bg-surface" />
          <div className="space-y-4">
            <div className="h-8 w-2/3 animate-pulse rounded bg-bg-surface" />
            <div className="h-6 w-1/3 animate-pulse rounded bg-bg-surface" />
            <div className="h-24 animate-pulse rounded bg-bg-surface" />
          </div>
        </div>
      </div>
    );
  }

  const imagenes = producto.imagenes;
  const imagenActual = imagenes[imagenActiva] ?? imagenes[0] ?? null;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <nav className="mb-6 text-sm text-text-secondary">
        <Link to="/catalogo" className="hover:text-text-primary">
          Catálogo
        </Link>
        <span className="mx-2">/</span>
        <span className="text-text-primary">{producto.nombre}</span>
      </nav>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-2">
        {/* Galeria */}
        <div className="flex flex-col gap-4">
          <div className="relative aspect-[3/4] overflow-hidden rounded-lg border border-border bg-bg-surface">
            <ImagenProducto
              url={imagenActual?.url}
              alt={imagenActual?.textoAlt ?? producto.nombre}
              className="h-full w-full object-cover"
            />
            {producto.enOferta && (
              <span className="absolute left-4 top-4 rounded bg-accent px-3 py-1 text-sm font-semibold text-white">
                -{producto.descuentoPorcentaje}%
              </span>
            )}
          </div>

          {imagenes.length > 1 && (
            <div className="flex gap-3">
              {imagenes.map((imagen, indice) => (
                <button
                  key={imagen.id}
                  type="button"
                  onClick={() => setImagenActiva(indice)}
                  className={cn(
                    "h-20 w-16 overflow-hidden rounded-md border",
                    indice === imagenActiva ? "border-accent" : "border-border"
                  )}
                >
                  <ImagenProducto
                    url={imagen.url}
                    alt={imagen.textoAlt ?? producto.nombre}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Informacion */}
        <div className="flex flex-col gap-6">
          <div>
            <p className="text-xs uppercase tracking-wide text-text-secondary">
              {producto.categoria} · {producto.genero === "Ninos" ? "Niños" : producto.genero}
            </p>
            <h1 className="mt-1 text-3xl font-bold tracking-tight text-text-primary">
              {producto.nombre}
            </h1>
            {producto.cantidadResenas > 0 && (
              <div className="mt-2 flex items-center gap-2 text-sm text-text-secondary">
                <Estrellas puntaje={producto.puntajePromedio} />
                <span>
                  {producto.puntajePromedio.toFixed(1)} ({producto.cantidadResenas})
                </span>
              </div>
            )}
          </div>

          <div className="flex items-baseline gap-3">
            <span className="text-3xl font-bold text-text-primary">
              {formatearPrecio(varianteSeleccionada?.precioFinal ?? producto.precioFinal)}
            </span>
            {producto.enOferta && (
              <span className="text-lg text-text-secondary line-through">
                {formatearPrecio(varianteSeleccionada?.precio ?? producto.precio)}
              </span>
            )}
          </div>
          <p className="-mt-4 text-xs text-text-secondary">Precio final. IVA incluido.</p>

          {producto.descripcion && (
            <p className="text-text-secondary">{producto.descripcion}</p>
          )}

          {producto.colores.length > 0 && (
            <div>
              <p className="mb-2 text-sm font-semibold text-text-primary">
                Color: <span className="font-normal text-text-secondary">{color}</span>
              </p>
              <div className="flex flex-wrap gap-2">
                {producto.colores.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => {
                      setColor(item);
                      const primerTalle =
                        producto.variantes.find((v) => v.color === item)?.talle ?? "";
                      setTalle(primerTalle);
                    }}
                    className={cn(
                      "rounded-md border px-3 py-1.5 text-sm transition-colors",
                      color === item
                        ? "border-accent bg-accent text-white"
                        : "border-border text-text-secondary hover:text-text-primary"
                    )}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>
          )}

          {producto.talles.length > 0 && (
            <div>
              <p className="mb-2 text-sm font-semibold text-text-primary">Talle</p>
              <div className="flex flex-wrap gap-2">
                {producto.talles.map((item) => {
                  const disponible = tallesDisponibles.includes(item);
                  return (
                    <button
                      key={item}
                      type="button"
                      disabled={!disponible}
                      onClick={() => setTalle(item)}
                      className={cn(
                        "min-w-10 rounded-md border px-3 py-1.5 text-sm transition-colors",
                        talle === item
                          ? "border-accent bg-accent text-white"
                          : "border-border text-text-secondary hover:text-text-primary",
                        !disponible && "cursor-not-allowed opacity-30"
                      )}
                    >
                      {item}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="text-sm">
            {varianteSeleccionada && varianteSeleccionada.disponible ? (
              <span className="text-text-secondary">
                Stock disponible: {varianteSeleccionada.stock}
              </span>
            ) : (
              <span className="text-accent">Sin stock para esta combinación</span>
            )}
          </div>

          <div className="mt-6">
            <div className="flex flex-wrap items-center gap-3">
              <label className="text-sm text-text-secondary">Cantidad</label>
              <input
                type="number"
                min={1}
                max={varianteSeleccionada?.stock ?? 1}
                value={cantidad}
                onChange={(e) => setCantidad(Math.max(1, Number(e.target.value) || 1))}
                className="w-20 rounded-md border border-border bg-bg-primary px-3 py-2 text-text-primary"
              />
              <button
                type="button"
                disabled={!varianteSeleccionada || varianteSeleccionada.stock < cantidad}
                onClick={() => {
                  if (!varianteSeleccionada) return;
                  agregar({
                    varianteId: varianteSeleccionada.id,
                    cantidad,
                    nombre: producto.nombre,
                    slug: producto.slug,
                    talle: varianteSeleccionada.talle,
                    color: varianteSeleccionada.color,
                    precioFinal: varianteSeleccionada.precioFinal,
                    imagenUrl: producto.imagenes[0]?.url ?? null,
                  });
                  setAgregado(true);
                  setTimeout(() => setAgregado(false), 1500);
                }}
                className="w-full rounded-md bg-accent px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto sm:px-8"
              >
                {agregado ? "¡Agregado!" : "Agregar al carrito"}
              </button>
              <Link
                to="/carrito"
                className="text-sm text-text-secondary hover:text-text-primary"
              >
                Ver carrito
              </Link>
            </div>
            <p className="mt-2 text-xs text-text-secondary">
              {varianteSeleccionada
                ? `Stock disponible: ${varianteSeleccionada.stock}`
                : "Selecciona talle y color para agregar al carrito."}
            </p>
          </div>
        </div>
      </div>

      {/* Resenas */}
      <section className="mt-16">
        <h2 className="text-xl font-bold text-text-primary">
          Reseñas {producto.cantidadResenas > 0 && `(${producto.cantidadResenas})`}
        </h2>

        {producto.resenas.length === 0 ? (
          <p className="mt-3 text-sm text-text-secondary">
            Todavía no hay reseñas. Solo los compradores verificados pueden dejar
            una, y pasan por moderación.
          </p>
        ) : (
          <ul className="mt-6 space-y-5">
            {producto.resenas.map((resena, indice) => (
              <li
                key={indice}
                className="rounded-lg border border-border bg-bg-surface p-5"
              >
                <div className="flex items-center justify-between">
                  <span className="font-medium text-text-primary">
                    {resena.nombreUsuario}
                  </span>
                  <span className="text-xs text-text-secondary">
                    {formatearFecha(resena.fecha)}
                  </span>
                </div>
                <Estrellas puntaje={resena.puntaje} className="mt-1 block" />
                {resena.comentario && (
                  <p className="mt-2 text-sm text-text-secondary">{resena.comentario}</p>
                )}
              </li>
            ))}
          </ul>
        )}

        {usuario ? (
          <FormResena productoId={producto.id} />
        ) : (
          <AvisoIniciarSesionParaResenar />
        )}
      </section>
    </div>
  );
}
