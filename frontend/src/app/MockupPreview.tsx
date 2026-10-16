import { useState } from "react";
import { Menu, ShoppingBag, SlidersHorizontal } from "lucide-react";
import { Estratos } from "../components/ui/Estratos";
import { Campo } from "../components/ui/Campo";
import { SelectorCantidad } from "../components/ui/SelectorCantidad";
import { ProductoCard } from "../components/catalogo/ProductoCard";
import { ThemeToggle } from "../components/common/ThemeToggle";
import { claseCampo, clasesBoton, clasesChip } from "../components/ui/estilos";
import type { ProductoResumen } from "../lib/api/catalogo";
import { useTitulo } from "../hooks/useTitulo";

/*
 * Maqueta de la propuesta visual (solo en desarrollo: /mockup). Muestra tokens,
 * tipografia y componentes sin depender de la API. No forma parte del build de
 * produccion: App.tsx la carga con lazy() dentro de import.meta.env.DEV.
 */

const COLORES = [
  { nombre: "Ónix", token: "--color-bg-primary", uso: "Fondo" },
  { nombre: "Pizarra", token: "--color-bg-surface", uso: "Superficies" },
  { nombre: "Veta", token: "--color-border", uso: "Bordes" },
  { nombre: "Hueso", token: "--color-text-primary", uso: "Texto" },
  { nombre: "Niebla", token: "--color-text-secondary", uso: "Texto secundario" },
  { nombre: "Granate", token: "--color-accent", uso: "Acción, descuento" },
  { nombre: "Lapislázuli", token: "--color-info", uso: "Enlaces, foco" },
];

const ESCALA = [
  { px: 49, uso: "Título de sección" },
  { px: 39, uso: "Título de página" },
  { px: 31, uso: "Subtítulo" },
  { px: 25, uso: "Precio destacado" },
  { px: 20, uso: "Título de bloque" },
  { px: 16, uso: "Texto" },
  { px: 14, uso: "Secundario" },
  { px: 12, uso: "Notas" },
];

const EJEMPLO: ProductoResumen = {
  id: "demo",
  nombre: "Buzo Canguro Grafito",
  slug: "buzo-canguro-grafito",
  categoria: "Hombre",
  genero: "Hombre",
  precio: 42999,
  precioFinal: 36549.15,
  descuentoPorcentaje: 15,
  enOferta: true,
  imagenPrincipalUrl: null,
  stockTotal: 30,
  disponible: true,
  puntajePromedio: 4.5,
  cantidadResenas: 2,
};

export function MockupPreview() {
  useTitulo("Maqueta");
  const [cantidad, setCantidad] = useState(1);
  const [talle, setTalle] = useState("M");

  return (
    <div className="mx-auto max-w-7xl space-y-24 px-4 py-12 sm:px-6 lg:px-8">
      <header className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="text-sm text-text-secondary">Propuesta visual · piedra pulida</p>
          <h1 className="font-display mt-2 text-[clamp(3rem,12vw,8rem)]">ÓNIX</h1>
        </div>
        <ThemeToggle variante="fila" className="w-auto gap-3 rounded-full border border-border px-5" />
      </header>

      <section aria-labelledby="m-color">
        <h2 id="m-color" className="font-display text-3xl">
          Paleta
        </h2>
        <ul className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-7">
          {COLORES.map((c) => (
            <li key={c.token}>
              <div className="aspect-square rounded-2xl border border-border" style={{ background: `var(${c.token})` }} />
              <p className="mt-2 font-medium">{c.nombre}</p>
              <p className="text-xs text-text-secondary">{c.uso}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="m-tipo" className="grid gap-10 lg:grid-cols-2">
        <div>
          <h2 id="m-tipo" className="font-display text-3xl">
            Tipografía
          </h2>
          <p className="mt-3 max-w-md text-text-secondary">
            Archivo variable, una sola familia: 125 % de ancho y peso 800 para titulares; 100 % y 400 para texto.
            Cifras tabulares en precios.
          </p>
          <p className="font-display mt-8 text-[clamp(2.75rem,10vw,6rem)]">Básicos que se quedan.</p>
        </div>
        <ol className="space-y-3">
          {ESCALA.map((e) => (
            <li key={e.px} className="flex flex-wrap items-baseline justify-between gap-x-4 border-b border-border pb-2">
              <span style={{ fontSize: e.px, lineHeight: 1.1 }} className={e.px >= 25 ? "font-display" : ""}>
                Remera
              </span>
              <span className="cifras shrink-0 text-xs text-text-secondary">
                {e.px} px · {e.uso}
              </span>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="m-estratos" className="grid items-center gap-10 lg:grid-cols-2">
        <div>
          <h2 id="m-estratos" className="font-display text-3xl">
            Estratos
          </h2>
          <p className="mt-3 max-w-md text-text-secondary">
            Corte de la piedra: la imagen de marca del inicio. Las capas se depositan al cargar (0,9 s) y quedan
            quietas con “reducir movimiento”. Recargá la página para verlo.
          </p>
        </div>
        <Estratos className="aspect-[4/3]" />
      </section>

      <section aria-labelledby="m-comp">
        <h2 id="m-comp" className="font-display text-3xl">
          Componentes
        </h2>
        <div className="mt-8 grid gap-12 lg:grid-cols-[280px_1fr]">
          <div className="max-w-[280px]">
            <ProductoCard producto={EJEMPLO} />
            <p className="mt-3 text-xs text-text-secondary">Pasá el mouse o tabulá: sube “Ver producto”.</p>
          </div>
          <div className="space-y-8">
            <div className="flex flex-wrap gap-3">
              <button type="button" className={clasesBoton("primario", "lg")}>
                <ShoppingBag className="size-5" aria-hidden="true" /> Agregar al carrito
              </button>
              <button type="button" className={clasesBoton("secundario", "lg")}>
                Ver ofertas
              </button>
              <button type="button" className={clasesBoton("secundario", "md")}>
                <SlidersHorizontal className="size-4" aria-hidden="true" /> Filtros
              </button>
              <button type="button" className={clasesBoton("fantasma", "md")}>
                Vaciar carrito
              </button>
            </div>
            <fieldset>
              <legend className="mb-3 text-sm font-medium">Talle</legend>
              <div className="flex flex-wrap gap-2">
                {["S", "M", "L", "XL"].map((t) => (
                  <button
                    key={t}
                    type="button"
                    aria-pressed={talle === t}
                    onClick={() => setTalle(t)}
                    className={clasesChip(talle === t, "min-w-12")}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </fieldset>
            <SelectorCantidad valor={cantidad} onCambiar={setCantidad} max={5} etiqueta="Buzo Canguro Grafito" />
            <div className="grid max-w-lg gap-4 sm:grid-cols-2">
              <Campo etiqueta="Email">
                {(props) => <input {...props} type="email" placeholder="vos@ejemplo.com" className={claseCampo} />}
              </Campo>
              <Campo etiqueta="Código postal" error="Ingresá un código postal.">
                {(props) => <input {...props} className={claseCampo} />}
              </Campo>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="m-movil">
        <h2 id="m-movil" className="font-display text-3xl">
          Navegación móvil (360 px)
        </h2>
        <p className="mt-3 max-w-xl text-text-secondary">
          Debajo de 768 px quedan la marca, el carrito y el menú. El menú abre un panel a pantalla completa con
          foco atrapado, cierre con Esc y bloqueo del scroll. Achicá la ventana para probarlo en el header real.
        </p>
        <div className="mt-6 w-full max-w-[360px] overflow-hidden rounded-[2rem] border border-border">
          <div className="flex h-16 items-center justify-between border-b border-border px-4">
            <span className="font-display text-[1.375rem]">ÓNIX</span>
            <span className="flex">
              <span className="inline-flex size-11 items-center justify-center">
                <ShoppingBag className="size-5" aria-hidden="true" />
              </span>
              <span className="inline-flex size-11 items-center justify-center">
                <Menu className="size-5" aria-hidden="true" />
              </span>
            </span>
          </div>
          <div className="space-y-1 px-5 py-6">
            {["Catálogo", "Ofertas", "Contacto"].map((t) => (
              <p key={t} className="font-display text-[2.5rem] leading-[1.2]">
                {t}
              </p>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
