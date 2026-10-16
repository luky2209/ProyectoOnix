import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { listarProductos, type ProductoResumen } from "../lib/api/catalogo";
import { ProductoCard } from "../components/catalogo/ProductoCard";
import { PiedraOnix } from "../components/piedra/PiedraOnix";
import { clasesBoton } from "../components/ui/estilos";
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
