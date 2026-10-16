import { useId, useState, type FormEvent } from "react";
import { Search } from "lucide-react";
import type { Categoria } from "../../lib/api/catalogo";
import { nombreVisible } from "../../lib/format";
import { Campo } from "../ui/Campo";
import { claseCampo, clasesChip } from "../ui/estilos";

const GENEROS = [
  { valor: "", etiqueta: "Todos" },
  { valor: "Hombre", etiqueta: "Hombre" },
  { valor: "Mujer", etiqueta: "Mujer" },
  { valor: "Unisex", etiqueta: "Unisex" },
  { valor: "Ninos", etiqueta: "Niños" },
];

const ORDENES = [
  { valor: "", etiqueta: "Destacados" },
  { valor: "precio-asc", etiqueta: "Menor precio" },
  { valor: "precio-desc", etiqueta: "Mayor precio" },
  { valor: "recientes", etiqueta: "Más recientes" },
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
  const idBusqueda = useId();
  const idOferta = useId();

  function enviarBusqueda(evento: FormEvent) {
    evento.preventDefault();
    onAplicar({ busqueda: texto.trim() });
  }

  const hayFiltros = Boolean(busqueda || categoria || genero || orden || oferta);

  return (
    <div className="flex flex-col gap-7">
      <form role="search" onSubmit={enviarBusqueda}>
        <label htmlFor={idBusqueda} className="mb-1.5 block text-sm font-medium">
          Buscar
        </label>
        <div className="relative">
          <input
            id={idBusqueda}
            type="search"
            value={texto}
            onChange={(evento) => setTexto(evento.target.value)}
            placeholder="Remera, buzo, jean…"
            enterKeyHint="search"
            className={`${claseCampo} pr-12`}
          />
          <button
            type="submit"
            className="absolute right-1 top-1/2 inline-flex size-10 -translate-y-1/2 items-center justify-center rounded-full text-text-secondary hover:bg-bg-secondary hover:text-text-primary"
            aria-label="Buscar"
          >
            <Search className="size-4" aria-hidden="true" />
          </button>
        </div>
      </form>

      <fieldset>
        <legend className="mb-2.5 text-sm font-medium">
          Categoría
        </legend>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            aria-pressed={categoria === ""}
            onClick={() => onAplicar({ categoria: "" })}
            className={clasesChip(categoria === "")}
          >
            Todas
          </button>
          {categorias.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={categoria === item.slug}
              onClick={() => onAplicar({ categoria: item.slug })}
              className={clasesChip(categoria === item.slug)}
            >
              {nombreVisible(item.nombre)}
            </button>
          ))}
        </div>
      </fieldset>

      <Campo etiqueta="Género">
        {(props) => (
          <select
            {...props}
            value={genero}
            onChange={(evento) => onAplicar({ genero: evento.target.value })}
            className={claseCampo}
          >
            {GENEROS.map((item) => (
              <option key={item.valor} value={item.valor}>
                {item.etiqueta}
              </option>
            ))}
          </select>
        )}
      </Campo>

      <Campo etiqueta="Ordenar por">
        {(props) => (
          <select
            {...props}
            value={orden}
            onChange={(evento) => onAplicar({ orden: evento.target.value })}
            className={claseCampo}
          >
            {ORDENES.map((item) => (
              <option key={item.valor} value={item.valor}>
                {item.etiqueta}
              </option>
            ))}
          </select>
        )}
      </Campo>

      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <input
            id={idOferta}
            type="checkbox"
            checked={oferta}
            onChange={(evento) => onAplicar({ oferta: evento.target.checked ? "true" : "" })}
            className="size-5 rounded accent-[var(--color-accent)]"
          />
          <label htmlFor={idOferta} className="text-sm">
            Solo ofertas
          </label>
        </div>

        {hayFiltros && (
          <button
            type="button"
            onClick={onLimpiar}
            className="min-h-11 text-sm font-medium text-info underline-offset-4 hover:underline"
          >
            Limpiar filtros
          </button>
        )}
      </div>
    </div>
  );
}
