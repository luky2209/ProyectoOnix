import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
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
            mensaje: err instanceof Error ? err.message : "No se pudo cargar el catalogo.",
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
  }

  function limpiar() {
    setSearchParams(new URLSearchParams());
  }

  const total = resultado?.total ?? 0;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-text-primary sm:text-4xl">
          Catalogo
        </h1>
        <p className="mt-2 text-text-secondary">
          Ropa para todos los estilos. Busca, filtra y encontra tu prenda.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[280px_1fr]">
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-lg border border-border bg-bg-primary p-5">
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
          </div>
        </aside>

        <section>
          <div className="mb-4 text-sm text-text-secondary">
            {errorActual
              ? ""
              : cargando
                ? "Cargando productos..."
                : `${total} producto${total === 1 ? "" : "s"}`}
          </div>

          {errorActual && (
            <div className="rounded-md border border-accent/40 bg-accent/10 p-4 text-sm text-text-primary">
              {errorActual} — Verifica que la API este corriendo en{" "}
              <code>http://localhost:5272</code>.
            </div>
          )}

          {!errorActual && cargando && (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="h-96 animate-pulse rounded-lg border border-border bg-bg-surface"
                />
              ))}
            </div>
          )}

          {!errorActual && !cargando && resultado && resultado.items.length === 0 && (
            <div className="rounded-lg border border-border bg-bg-surface p-12 text-center">
              <p className="text-lg font-medium text-text-primary">
                No encontramos productos
              </p>
              <p className="mt-2 text-sm text-text-secondary">
                Proba con otros filtros o limpia la busqueda.
              </p>
            </div>
          )}

          {!errorActual && !cargando && resultado && resultado.items.length > 0 && (
            <>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {resultado.items.map((producto) => (
                  <ProductoCard key={producto.id} producto={producto} />
                ))}
              </div>

              <div className="mt-10">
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
    </div>
  );
}
