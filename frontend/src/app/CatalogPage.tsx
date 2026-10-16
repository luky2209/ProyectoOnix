import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { SlidersHorizontal } from "lucide-react";
import {
  listarCategorias,
  listarProductos,
  type Categoria,
  type ProductoResumen,
  type ResultadoPaginado,
} from "../lib/api/catalogo";
import { FiltrosCatalogo, type FiltrosPatch } from "../components/catalogo/FiltrosCatalogo";
import { Paginacion } from "../components/catalogo/Paginacion";
import { ProductoCard } from "../components/catalogo/ProductoCard";
import { PanelLateral } from "../components/ui/PanelLateral";
import { Aviso } from "../components/ui/Aviso";
import { clasesBoton } from "../components/ui/estilos";
import { useTitulo } from "../hooks/useTitulo";
import { nombreVisible } from "../lib/format";

const TAMANO_PAGINA = 9;

export function CatalogPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const busqueda = searchParams.get("busqueda") ?? "";
  const categoria = searchParams.get("categoria") ?? "";
  const genero = searchParams.get("genero") ?? "";
  const orden = searchParams.get("orden") ?? "";
  const oferta = searchParams.get("oferta") === "true";
  const pagina = Number(searchParams.get("pagina") ?? "1") || 1;

  // Clave que identifica la consulta actual: si cambia, hay carga en curso.
  const clave = [busqueda, categoria, genero, orden, oferta ? "1" : "0", pagina].join("|");

  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [estado, setEstado] = useState<{
    clave: string;
    resultado: ResultadoPaginado<ProductoResumen>;
  } | null>(null);
  const [error, setError] = useState<{ clave: string; mensaje: string } | null>(null);
  const [filtrosAbiertos, setFiltrosAbiertos] = useState(false);
  const cerrarFiltros = useCallback(() => setFiltrosAbiertos(false), []);

  const nombreCategoria = categorias.find((c) => c.slug === categoria)?.nombre;
  const titulo = oferta ? "Ofertas" : nombreCategoria ? nombreVisible(nombreCategoria) : "Catálogo";
  useTitulo(titulo);

  useEffect(() => {
    listarCategorias()
      .then(setCategorias)
      .catch(() => setCategorias([]));
  }, []);

  useEffect(() => {
    let activo = true;

    listarProductos({
      busqueda,
      categoria,
      genero,
      orden,
      oferta: oferta ? true : undefined,
      pagina,
      tamanoPagina: TAMANO_PAGINA,
    })
      .then((datos) => {
        if (activo) {
          setEstado({ clave, resultado: datos });
          setError(null);
        }
      })
      .catch((err: unknown) => {
        if (activo) {
          setError({
            clave,
            mensaje: err instanceof Error ? err.message : "No se pudo cargar el catálogo.",
          });
        }
      });

    return () => {
      activo = false;
    };
  }, [busqueda, categoria, genero, orden, oferta, pagina, clave]);

  const cargando = !estado || estado.clave !== clave;
  const resultado = estado && estado.clave === clave ? estado.resultado : null;
  const errorActual = error && error.clave === clave ? error.mensaje : null;

  function aplicar(patch: FiltrosPatch) {
    const siguiente = new URLSearchParams(searchParams);
    Object.entries(patch).forEach(([claveFiltro, valor]) => {
      if (!valor) {
        siguiente.delete(claveFiltro);
      } else {
        siguiente.set(claveFiltro, valor);
      }
    });

    if (!("pagina" in patch)) {
      siguiente.delete("pagina");
    }

    setSearchParams(siguiente);
    if ("pagina" in patch) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  function limpiar() {
    setSearchParams(new URLSearchParams());
  }

  const total = resultado?.total ?? 0;
  const cantidadFiltros = [busqueda, categoria, genero, orden, oferta ? "1" : ""].filter(Boolean).length;

  const filtros = (
    <FiltrosCatalogo
      key={busqueda}
      categorias={categorias}
      busqueda={busqueda}
      categoria={categoria}
      genero={genero}
      orden={orden}
      oferta={oferta}
      onAplicar={aplicar}
      onLimpiar={limpiar}
    />
  );

  return (
    <div className="mx-auto max-w-7xl px-4 pb-20 pt-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4 sm:mb-10">
        <div>
          <h1 className="font-display text-[clamp(2.5rem,9vw,4.5rem)]">{titulo}</h1>
          <p aria-live="polite" className="cifras mt-3 text-text-secondary">
            {errorActual
              ? " "
              : cargando
                ? "Buscando productos…"
                : `${total} producto${total === 1 ? "" : "s"}${busqueda ? ` para "${busqueda}"` : ""}`}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setFiltrosAbiertos(true)}
          className={clasesBoton("secundario", "md", "lg:hidden")}
          aria-haspopup="dialog"
        >
          <SlidersHorizontal className="size-4" aria-hidden="true" />
          Filtros
          {cantidadFiltros > 0 && (
            <span className="cifras inline-flex size-5 items-center justify-center rounded-full bg-text-primary text-[11px] text-bg-primary">
              {cantidadFiltros}
            </span>
          )}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[260px_1fr]">
        <aside aria-label="Filtros" className="hidden lg:sticky lg:top-24 lg:block lg:self-start">
          {filtros}
        </aside>

        <section aria-label="Resultados">
          {errorActual && (
            <Aviso tono="error">
              {errorActual}. Verificá tu conexión e intentá de nuevo en unos segundos.
            </Aviso>
          )}

          {!errorActual && cargando && (
            <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 xl:grid-cols-3" aria-hidden="true">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i}>
                  <div className="aspect-[3/4] animate-pulse rounded-2xl bg-bg-secondary" />
                  <div className="mt-3 h-4 w-3/4 animate-pulse rounded-full bg-bg-secondary" />
                  <div className="mt-2 h-4 w-1/3 animate-pulse rounded-full bg-bg-secondary" />
                </div>
              ))}
            </div>
          )}

          {!errorActual && !cargando && resultado && resultado.items.length === 0 && (
            <div className="rounded-3xl border border-dashed border-border px-6 py-16 text-center">
              <p className="text-lg font-medium">No hay productos con estos filtros</p>
              <p className="mt-2 text-sm text-text-secondary">Quitá algún filtro o probá con otra búsqueda.</p>
              <button type="button" onClick={limpiar} className={clasesBoton("secundario", "md", "mt-6")}>
                Limpiar filtros
              </button>
            </div>
          )}

          {!errorActual && !cargando && resultado && resultado.items.length > 0 && (
            <>
              <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 xl:grid-cols-3">
                {resultado.items.map((producto, i) => (
                  <ProductoCard key={producto.id} producto={producto} prioridad={i < 2} />
                ))}
              </div>

              <div className="mt-14">
                <Paginacion
                  pagina={resultado.pagina}
                  totalPaginas={resultado.totalPaginas}
                  onCambiar={(n) => aplicar({ pagina: String(n) })}
                />
              </div>
            </>
          )}
        </section>
      </div>

      <PanelLateral
        abierto={filtrosAbiertos}
        onCerrar={cerrarFiltros}
        titulo="Filtros"
        lado="abajo"
        pie={
          <button type="button" onClick={cerrarFiltros} className={clasesBoton("primario", "lg", "w-full")}>
            {cargando ? "Ver resultados" : `Ver ${total} producto${total === 1 ? "" : "s"}`}
          </button>
        }
      >
        <div className="px-5 py-6">{filtrosAbiertos && filtros}</div>
      </PanelLateral>
    </div>
  );
}
