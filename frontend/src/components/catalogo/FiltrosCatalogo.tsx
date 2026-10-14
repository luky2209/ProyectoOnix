import { useState, type FormEvent } from "react";
import type { Categoria } from "../../lib/api/catalogo";
import { cn } from "../../lib/utils";

const GENEROS = [
  { valor: "", etiqueta: "Todos" },
  { valor: "Hombre", etiqueta: "Hombre" },
  { valor: "Mujer", etiqueta: "Mujer" },
  { valor: "Unisex", etiqueta: "Unisex" },
  { valor: "Ninos", etiqueta: "Ninos" },
];

const ORDENES = [
  { valor: "", etiqueta: "Destacados" },
  { valor: "precio-asc", etiqueta: "Menor precio" },
  { valor: "precio-desc", etiqueta: "Mayor precio" },
  { valor: "recientes", etiqueta: "Mas recientes" },
  { valor: "nombre", etiqueta: "Nombre (A-Z)" },
];

export type FiltrosPatch = {
  busqueda?: string;
  categoria?: string;
  genero?: string;
  orden?: string;
  oferta?: string;
  pagina?: string;
};

type Props = {
  categorias: Categoria[];
  busqueda: string;
  categoria: string;
  genero: string;
  orden: string;
  oferta: boolean;
  onAplicar: (patch: FiltrosPatch) => void;
  onLimpiar: () => void;
};

export function FiltrosCatalogo({
  categorias,
  busqueda,
  categoria,
  genero,
  orden,
  oferta,
  onAplicar,
  onLimpiar,
}: Props) {
  // El padre remonta este componente (key={busqueda}) al limpiar filtros,
  // por eso el estado local alcanza para el campo de busqueda.
  const [texto, setTexto] = useState(busqueda);

  function enviarBusqueda(evento: FormEvent) {
    evento.preventDefault();
    onAplicar({ busqueda: texto.trim() });
  }

  const hayFiltros = Boolean(busqueda || categoria || genero || orden || oferta);

  return (
    <div className="flex flex-col gap-6">
      <form onSubmit={enviarBusqueda} className="flex gap-2">
        <input
          type="search"
          value={texto}
          onChange={(evento) => setTexto(evento.target.value)}
          placeholder="Buscar productos..."
          aria-label="Buscar productos"
          className="w-full rounded-md border border-border bg-bg-surface px-3 py-2 text-sm text-text-primary placeholder:text-text-secondary focus:border-accent focus:outline-none"
        />
        <button
          type="submit"
          className="rounded-md bg-accent px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-accent-hover"
        >
          Buscar
        </button>
      </form>

      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-text-secondary">
          Categoria
        </p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onAplicar({ categoria: "" })}
            className={cn(
              "rounded-full border px-3 py-1 text-sm transition-colors",
              categoria === ""
                ? "border-accent bg-accent text-white"
                : "border-border text-text-secondary hover:text-text-primary"
            )}
          >
            Todas
          </button>
          {categorias.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onAplicar({ categoria: item.slug })}
              className={cn(
                "rounded-full border px-3 py-1 text-sm transition-colors",
                categoria === item.slug
                  ? "border-accent bg-accent text-white"
                  : "border-border text-text-secondary hover:text-text-primary"
              )}
            >
              {item.nombre}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-1 text-sm">
          <span className="text-xs font-semibold uppercase tracking-wide text-text-secondary">
            Genero
          </span>
          <select
            value={genero}
            onChange={(evento) => onAplicar({ genero: evento.target.value })}
            className="rounded-md border border-border bg-bg-surface px-3 py-2 text-text-primary focus:border-accent focus:outline-none"
          >
            {GENEROS.map((item) => (
              <option key={item.valor} value={item.valor}>
                {item.etiqueta}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1 text-sm">
          <span className="text-xs font-semibold uppercase tracking-wide text-text-secondary">
            Ordenar por
          </span>
          <select
            value={orden}
            onChange={(evento) => onAplicar({ orden: evento.target.value })}
            className="rounded-md border border-border bg-bg-surface px-3 py-2 text-text-primary focus:border-accent focus:outline-none"
          >
            {ORDENES.map((item) => (
              <option key={item.valor} value={item.valor}>
                {item.etiqueta}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="flex items-center justify-between">
        <label className="flex items-center gap-2 text-sm text-text-primary">
          <input
            type="checkbox"
            checked={oferta}
            onChange={(evento) => onAplicar({ oferta: evento.target.checked ? "true" : "" })}
            className="h-4 w-4 accent-accent"
          />
          Solo ofertas
        </label>

        {hayFiltros && (
          <button
            type="button"
            onClick={onLimpiar}
            className="text-sm font-medium text-accent hover:underline"
          >
            Limpiar filtros
          </button>
        )}
      </div>
    </div>
  );
}
