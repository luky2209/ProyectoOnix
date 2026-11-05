import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CreditCard, ShieldCheck, Truck } from "lucide-react";
import { listarProductos, type ProductoResumen } from "../lib/api/catalogo";
import { ProductoCard } from "../components/catalogo/ProductoCard";
import { PiedraOnix } from "../components/piedra/PiedraOnix";
import { clasesBoton } from "../components/ui/estilos";
import { cn } from "../lib/utils";
import { CATEGORIAS } from "../components/layout/navegacion";
import { useTitulo } from "../hooks/useTitulo";

export function HomePage() {
  useTitulo(null);
  const [destacados, setDestacados] = useState<ProductoResumen[]>([]);
  const [ofertas, setOfertas] = useState<ProductoResumen[]>([]);

  useEffect(() => {
    let activo = true;
    // Si la API no esta disponible, la home se muestra igual (sin grillas).
    listarProductos({ tamanoPagina: 4, orden: "destacados" })
      .then((datos) => activo && setDestacados(datos.items))
      .catch(() => undefined);
    listarProductos({ tamanoPagina: 4, oferta: true })
      .then((datos) => activo && setOfertas(datos.items))
      .catch(() => undefined);
    return () => {
      activo = false;
    };
  }, []);

  return (
    <>
      {/* Inicio: titular ancho a la izquierda y el corte de piedra como imagen de marca. */}
      <section className="mx-auto grid max-w-7xl items-end gap-10 px-4 pb-16 pt-10 sm:px-6 sm:pt-16 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:pb-24 lg:pt-20">
        <div className="lg:col-span-7">
          <h1 className="font-display text-[clamp(2.75rem,10.5vw,7.25rem)] text-text-primary">
            Básicos que se quedan.
          </h1>
          <p className="mt-6 max-w-[34rem] text-lg text-text-secondary">
            Remeras, buzos, jeans y camperas para usar todos los días. Para hombre, mujer, niños y en
            calce unisex.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/catalogo" className={clasesBoton("primario", "lg")}>
              Ver catálogo
            </Link>
            <Link to="/catalogo?oferta=true" className={clasesBoton("secundario", "lg")}>
              Ver ofertas
            </Link>
          </div>
        </div>
        <PiedraOnix animarMovil className="aspect-[16/10] w-full lg:col-span-5 lg:aspect-[4/5]" />
      </section>

      <Beneficios />

      <Promociones />

      {/* Categorias como indice tipografico, no como tarjetas. */}
      <section aria-labelledby="titulo-categorias" className="border-y border-border bg-bg-secondary/60">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <h2 id="titulo-categorias" className="text-sm font-medium text-text-secondary">
            Comprar por categoría
          </h2>
          <ul className="mt-4 grid divide-y divide-border sm:grid-cols-2 sm:divide-y-0 sm:gap-x-12 lg:grid-cols-4">
            {CATEGORIAS.map((cat) => (
              <li key={cat.slug} className="sm:border-b sm:border-border lg:border-b-0">
                <Link
                  to={`/catalogo?categoria=${cat.slug}`}
                  className="group flex items-center justify-between py-5 text-text-primary"
                >
                  <span className="font-display text-[2rem] sm:text-[2.25rem]">{cat.nombre}</span>
                  <ArrowRight
                    className="size-6 text-text-secondary transition-transform duration-300 group-hover:translate-x-1 group-hover:text-accent"
                    aria-hidden="true"
                  />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {destacados.length > 0 && (
        <GrillaInicio titulo="Destacados" enlace="/catalogo" textoEnlace="Ver todo el catálogo" productos={destacados} />
      )}

      {ofertas.length > 0 && (
        <GrillaInicio
          titulo="En oferta"
          enlace="/catalogo?oferta=true"
          textoEnlace="Ver todas las ofertas"
          productos={ofertas}
        />
      )}
    </>
  );
}

function GrillaInicio({
  titulo,
  enlace,
  textoEnlace,
  productos,
}: {
  titulo: string;
  enlace: string;
  textoEnlace: string;
  productos: ProductoResumen[];
}) {
  const id = `titulo-${titulo.toLowerCase().replace(/\s+/g, "-")}`;
  return (
    <section aria-labelledby={id} className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <h2 id={id} className="font-display text-[2rem] sm:text-[2.75rem]">
          {titulo}
        </h2>
        <Link to={enlace} className="text-sm font-medium text-info underline-offset-4 hover:underline">
          {textoEnlace}
        </Link>
      </div>
      <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 lg:grid-cols-4">
        {productos.map((producto, i) => (
          <ProductoCard key={producto.id} producto={producto} prioridad={i < 2} />
        ))}
      </div>
    </section>
  );
}

/**
 * Beneficios: envios, medios de pago y seguridad. Una fila de tres en escritorio;
 * apilado y alineado a la izquierda en pantallas chicas, para que el texto de pagos
 * respire en varias lineas en vez de encogerse.
 */
const BENEFICIOS = [
  { Icono: Truck, texto: "Envíos a todo el país gratis a partir de $100,000" },
  {
    Icono: CreditCard,
    texto: "3 Cuotas sin interés - Tarjetas de crédito y débito - Transferencia 5% OFF",
  },
  { Icono: ShieldCheck, texto: "Comprá con seguridad" },
] as const;

function Beneficios() {
  return (
    <section
      aria-labelledby="titulo-beneficios"
      className="border-y border-border bg-bg-secondary/60"
    >
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <h2 id="titulo-beneficios" className="sr-only">
          Beneficios de comprar en ÓNIX
        </h2>
        <ul className="grid gap-5 md:grid-cols-3 md:gap-8">
          {BENEFICIOS.map(({ Icono, texto }) => (
            <li
              key={texto}
              className="flex items-start gap-3 md:flex-col md:items-center md:gap-2.5 md:text-center"
            >
              <span className="flex size-11 shrink-0 items-center justify-center rounded-full border border-border bg-bg-surface text-text-primary">
                <Icono className="size-5" aria-hidden="true" />
              </span>
              <p className="text-pretty text-sm leading-relaxed text-text-secondary md:text-[15px]">
                {texto}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/*
 * Promociones: tres imagenes locales (public/promociones) que entran al catalogo ya
 * filtrado. Los destinos usan el filtro de busqueda (?busqueda=), porque las categorias
 * sembradas son Hombre, Mujer, Unisex y Ninos: no existen "jeans" ni "accesorios".
 *
 * Las fotos miden 1552x688 (2.256:1). El contenedor usa 2:1 para darle mas altura a las
 * tarjetas: con 16:9 el recorte lateral dejaba afuera una prenda de la foto de remeras
 * (medido sobre el perfil de bordes de cada imagen). Con 2:1 el ancho visible es 88.6%
 * de la foto y todas las prendas quedan enteras; ademas cada tarjeta tiene su propio
 * object-position para centrar su producto segun su composicion.
 */
const PROMOCIONES = [
  {
    enlace: "/catalogo?busqueda=remera",
    imagen: "/promociones/promo-remeras.webp",
    alt: "Promoción de remeras negras",
    // La foto tiene prendas repartidas de 5% a 91% del ancho: se apoya a la izquierda
    // para no cortar la ultima prenda del lado derecho.
    posicion: "object-[25%_50%]",
  },
  {
    enlace: "/catalogo?busqueda=jean",
    imagen: "/promociones/promo-pantalones.webp",
    alt: "Promoción de jeans negros",
    posicion: "object-center",
  },
  {
    enlace: "/catalogo?busqueda=accesorio",
    imagen: "/promociones/promo-bandolera.webp",
    alt: "Promoción de bandoleras y accesorios negros",
    posicion: "object-center",
  },
] as const;

/**
 * Imagen de promocion: los assets viven en public/ (mismo convenio que /piedra/...), asi
 * que se cargan con la ruta raiz directamente. No usa ImagenProducto porque ese componente
 * anteponer la base de la API a las rutas relativas y romperia estas rutas en desarrollo.
 * Si la imagen falla, queda el mismo respaldo de marca que en el catalogo.
 */
function ImagenPromo({ src, alt, posicion }: { src: string; alt: string; posicion: string }) {
  const [error, setError] = useState(false);

  if (error) {
    return (
      <div
        role="img"
        aria-label={alt}
        className="flex h-full w-full items-center justify-center bg-bg-secondary text-text-secondary"
      >
        <span className="font-display text-lg opacity-60">ÓNIX</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      width={1552}
      height={688}
      loading="lazy"
      decoding="async"
      onError={() => setError(true)}
      className={cn(
        "h-full w-full object-cover transition-transform duration-300 ease-[var(--ease-resorte)] group-hover:scale-[1.02] group-focus-visible:scale-[1.02]",
        posicion,
      )}
    />
  );
}

function Promociones() {
  return (
    <section aria-label="Promociones" className="mx-auto max-w-screen-2xl px-4 py-10 sm:px-6 lg:px-8">
      <ul className="grid grid-cols-1 gap-4 md:grid-cols-3 md:gap-6 lg:gap-8">
        {PROMOCIONES.map((promo) => (
          <li key={promo.enlace}>
            <Link
              to={promo.enlace}
              className="group block overflow-hidden rounded-2xl bg-bg-secondary shadow-sm transition-shadow duration-300 hover:shadow-lg focus-visible:outline-offset-4"
            >
              {/* aspect 2:1: mas alto que la foto (2.256:1) sin cortar prendas (ver arriba). */}
              <div className="aspect-[2/1] w-full overflow-hidden">
                <ImagenPromo src={promo.imagen} alt={promo.alt} posicion={promo.posicion} />
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
