import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { AnimatePresence, m } from "framer-motion";
import { Check, ShoppingBag } from "lucide-react";
import { obtenerProducto, type ProductoDetalle } from "../lib/api/catalogo";
import { formatearFecha, formatearPrecio, nombreVisible } from "../lib/format";
import { cn } from "../lib/utils";
import { Estrellas } from "../components/catalogo/Estrellas";
import { ImagenProducto } from "../components/catalogo/ImagenProducto";
import { FormResena, AvisoIniciarSesionParaResenar } from "../components/catalogo/FormResena";
import { SelectorCantidad } from "../components/ui/SelectorCantidad";
import { clasesBoton, clasesChip } from "../components/ui/estilos";
import { useCart } from "../contexts/CartContext";
import { useAuth } from "../contexts/AuthContext";
import { useTitulo } from "../hooks/useTitulo";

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
  const { agregar, abrirPanel } = useCart();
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
          datos.variantes.find((v) => v.color === primerColor)?.talle ?? datos.talles[0] ?? "";

        setEstado({ clave: slug, producto: datos });
        setError(null);
        setImagenActiva(0);
        setColor(primerColor);
        setTalle(primerTalle);
        setCantidad(1);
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

  useTitulo(producto?.nombre ?? (errorActual ? "Producto no encontrado" : null));

  const tallesDisponibles = useMemo(() => {
    if (!producto) {
      return [];
    }
    return producto.variantes.filter((v) => (!color || v.color === color) && v.disponible).map((v) => v.talle);
  }, [producto, color]);

  const varianteSeleccionada = useMemo(() => {
    if (!producto) {
      return null;
    }
    return producto.variantes.find((v) => v.color === color && v.talle === talle) ?? null;
  }, [producto, color, talle]);

  if (errorActual || (!cargando && !producto)) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-24 text-center sm:px-6 lg:px-8">
        <h1 className="font-display text-4xl">Producto no encontrado</h1>
        <p className="mt-4 text-text-secondary">
          {errorActual ?? "El producto que buscás no existe o ya no está disponible."}
        </p>
        <Link to="/catalogo" className={clasesBoton("primario", "lg", "mt-8")}>
          Volver al catálogo
        </Link>
      </div>
    );
  }

  if (cargando || !producto) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8" aria-busy="true">
        <span className="sr-only">Cargando producto…</span>
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-2">
          <div className="aspect-[3/4] animate-pulse rounded-3xl bg-bg-secondary" />
          <div className="space-y-4">
            <div className="h-12 w-3/4 animate-pulse rounded-full bg-bg-secondary" />
            <div className="h-8 w-1/3 animate-pulse rounded-full bg-bg-secondary" />
            <div className="h-28 animate-pulse rounded-3xl bg-bg-secondary" />
          </div>
        </div>
      </div>
    );
  }

  const imagenes = producto.imagenes;
  const imagenActual = imagenes[imagenActiva] ?? imagenes[0] ?? null;
  const stock = varianteSeleccionada?.disponible ? varianteSeleccionada.stock : 0;
  const puedeAgregar = Boolean(varianteSeleccionada && stock >= cantidad && cantidad > 0);
  const precioFinal = varianteSeleccionada?.precioFinal ?? producto.precioFinal;
  const precioLista = varianteSeleccionada?.precio ?? producto.precio;

  function agregarAlCarrito() {
    if (!varianteSeleccionada || !producto) return;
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
    window.setTimeout(() => setAgregado(false), 1600);
    abrirPanel();
  }

  const botonAgregar = (clase?: string) => (
    <button
      type="button"
      disabled={!puedeAgregar}
      onClick={agregarAlCarrito}
      className={clasesBoton("primario", "lg", clase)}
    >
      <AnimatePresence mode="wait" initial={false}>
        <m.span
          key={agregado ? "ok" : "agregar"}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.15 }}
          className="inline-flex items-center gap-2"
        >
          {agregado ? (
            <>
              <Check className="size-5" aria-hidden="true" /> Agregado
            </>
          ) : (
            <>
              <ShoppingBag className="size-5" aria-hidden="true" /> Agregar al carrito
            </>
          )}
        </m.span>
      </AnimatePresence>
    </button>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 pb-32 pt-6 sm:px-6 lg:px-8 lg:pb-20">
      <nav aria-label="Ruta de navegación" className="mb-6 text-sm text-text-secondary">
        <ol className="flex flex-wrap items-center gap-2">
          <li>
            <Link to="/catalogo" className="hover:text-text-primary">
              Catálogo
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="truncate text-text-primary">
            {producto.nombre}
          </li>
        </ol>
      </nav>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
        {/* Galeria */}
        <div className="flex flex-col gap-3 lg:sticky lg:top-24 lg:self-start">
          <div className="relative aspect-[3/4] overflow-hidden rounded-3xl bg-bg-secondary">
            <ImagenProducto
              url={imagenActual?.url}
              alt={imagenActual?.textoAlt ?? producto.nombre}
              prioridad
              className="h-full w-full object-cover"
            />
            {producto.enOferta && (
              <span className="cifras absolute left-4 top-4 rounded-full bg-accent px-3 py-1.5 text-sm font-bold text-white">
                −{producto.descuentoPorcentaje}%
              </span>
            )}
          </div>

          {imagenes.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-1">
              {imagenes.map((imagen, indice) => (
                <button
                  key={imagen.id}
                  type="button"
                  onClick={() => setImagenActiva(indice)}
                  aria-label={`Ver imagen ${indice + 1} de ${imagenes.length}`}
                  aria-pressed={indice === imagenActiva}
                  className={cn(
                    "h-24 w-[4.5rem] shrink-0 overflow-hidden rounded-xl border-2 transition-colors",
                    indice === imagenActiva ? "border-text-primary" : "border-transparent opacity-70 hover:opacity-100"
                  )}
                >
                  <ImagenProducto url={imagen.url} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Informacion y compra */}
        <div className="flex flex-col">
          <p className="text-sm text-text-secondary">{nombreVisible(producto.categoria)}</p>
          <h1 className="font-display mt-2 text-[clamp(2.25rem,7vw,3.75rem)]">{producto.nombre}</h1>

          {producto.cantidadResenas > 0 && (
            <a href="#resenas" className="mt-4 inline-flex items-center gap-2 text-sm text-text-secondary hover:text-text-primary">
              <Estrellas puntaje={producto.puntajePromedio} />
              <span className="cifras">
                {producto.puntajePromedio.toFixed(1)} · {producto.cantidadResenas} reseña
                {producto.cantidadResenas === 1 ? "" : "s"}
              </span>
            </a>
          )}

          <div className="mt-6 flex flex-wrap items-baseline gap-x-3">
            <span className="cifras text-3xl font-semibold">{formatearPrecio(precioFinal)}</span>
            {producto.enOferta && (
              <span className="cifras text-lg text-text-secondary line-through">
                <span className="sr-only">Antes </span>
                {formatearPrecio(precioLista)}
              </span>
            )}
          </div>
          <p className="mt-1 text-xs text-text-secondary">Precio final con IVA incluido.</p>

          {producto.descripcion && (
            <p className="mt-6 max-w-prose text-text-secondary">{producto.descripcion}</p>
          )}

          {producto.colores.length > 0 && (
            <fieldset className="mt-8">
              <legend className="mb-3 text-sm font-medium">
                Color: <span className="font-normal text-text-secondary">{color}</span>
              </legend>
              <div className="flex flex-wrap gap-2">
                {producto.colores.map((item) => (
                  <button
                    key={item}
                    type="button"
                    aria-pressed={color === item}
                    onClick={() => {
                      setColor(item);
                      const primerTalle =
                        producto.variantes.find((v) => v.color === item && v.disponible)?.talle ??
                        producto.variantes.find((v) => v.color === item)?.talle ??
                        "";
                      setTalle(primerTalle);
                      setCantidad(1);
                    }}
                    className={clasesChip(color === item)}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </fieldset>
          )}

          {producto.talles.length > 0 && (
            <fieldset className="mt-6">
              <legend className="mb-3 text-sm font-medium">Talle</legend>
              <div className="flex flex-wrap gap-2">
                {producto.talles.map((item) => {
                  const disponible = tallesDisponibles.includes(item);
                  return (
                    <button
                      key={item}
                      type="button"
                      disabled={!disponible}
                      aria-pressed={talle === item}
                      aria-label={disponible ? `Talle ${item}` : `Talle ${item}, sin stock`}
                      onClick={() => {
                        setTalle(item);
                        setCantidad(1);
                      }}
                      className={clasesChip(
                        talle === item,
                        cn("min-w-12", !disponible && "cursor-not-allowed line-through opacity-35")
                      )}
                    >
                      {item}
                    </button>
                  );
                })}
              </div>
            </fieldset>
          )}

          <p className="mt-4 text-sm" aria-live="polite">
            {varianteSeleccionada && varianteSeleccionada.disponible ? (
              <span className="text-text-secondary">
                {stock <= 3 ? `Quedan ${stock} unidades` : "En stock"}
              </span>
            ) : (
              <span className="text-accent">Sin stock para esta combinación</span>
            )}
          </p>

          <div className="mt-8 hidden flex-wrap items-center gap-3 lg:flex">
            <SelectorCantidad
              valor={cantidad}
              onCambiar={setCantidad}
              min={1}
              max={Math.max(1, stock)}
              etiqueta={producto.nombre}
            />
            {botonAgregar("flex-1")}
          </div>
        </div>
      </div>

      {/* Barra de compra fija en movil: el boton queda siempre a mano del pulgar. */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-bg-primary/95 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur lg:hidden">
        <div className="mx-auto flex max-w-xl items-center gap-3">
          <SelectorCantidad
            tamano="sm"
            valor={cantidad}
            onCambiar={setCantidad}
            min={1}
            max={Math.max(1, stock)}
            etiqueta={producto.nombre}
          />
          {botonAgregar("h-11 flex-1 px-4 text-sm")}
        </div>
      </div>

      {/* Resenas */}
      <section id="resenas" aria-labelledby="titulo-resenas" className="mt-20 max-w-3xl scroll-mt-24">
        <h2 id="titulo-resenas" className="font-display text-[2rem]">
          Reseñas{" "}
          {producto.cantidadResenas > 0 && (
            <span className="cifras font-sans text-xl font-normal text-text-secondary">({producto.cantidadResenas})</span>
          )}
        </h2>

        {producto.resenas.length === 0 ? (
          <p className="mt-3 text-sm text-text-secondary">
            Todavía no hay reseñas. Solo pueden dejarlas quienes compraron el producto, y se publican
            después de una revisión.
          </p>
        ) : (
          <ul className="mt-6 divide-y divide-border">
            {producto.resenas.map((resena, indice) => (
              <li key={indice} className="py-5">
                <div className="flex items-center justify-between gap-4">
                  <span className="font-medium">{resena.nombreUsuario}</span>
                  <time dateTime={resena.fecha} className="text-xs text-text-secondary">
                    {formatearFecha(resena.fecha)}
                  </time>
                </div>
                <Estrellas puntaje={resena.puntaje} className="mt-1 block" />
                {resena.comentario && <p className="mt-2 text-text-secondary">{resena.comentario}</p>}
              </li>
            ))}
          </ul>
        )}

        {usuario ? <FormResena productoId={producto.id} /> : <AvisoIniciarSesionParaResenar />}
      </section>
    </div>
  );
}
