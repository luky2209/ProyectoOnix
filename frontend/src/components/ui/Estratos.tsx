import { m, useReducedMotion } from "framer-motion";
import { cn } from "../../lib/utils";

/*
 * Corte de una piedra de onix: bandas horizontales de distinto grosor y tono, con una
 * veta granate y una lapislazuli. Es la imagen de marca del inicio y el unico
 * movimiento que no responde a una accion: al cargar, las capas se "depositan" una
 * tras otra. Con movimiento reducido aparecen quietas.
 */
const BANDAS: { grosor: number; color: string; sangria: string }[] = [
  { grosor: 12, color: "var(--color-estrato-2)", sangria: "6%" },
  { grosor: 7, color: "var(--color-estrato-4)", sangria: "14%" },
  { grosor: 16, color: "var(--color-estrato-1)", sangria: "2%" },
  { grosor: 3, color: "var(--color-estrato-granate)", sangria: "30%" },
  { grosor: 10, color: "var(--color-estrato-3)", sangria: "9%" },
  { grosor: 5, color: "var(--color-estrato-5)", sangria: "22%" },
  { grosor: 14, color: "var(--color-estrato-2)", sangria: "4%" },
  { grosor: 3, color: "var(--color-estrato-lapis)", sangria: "42%" },
  { grosor: 9, color: "var(--color-estrato-4)", sangria: "12%" },
  { grosor: 18, color: "var(--color-estrato-1)", sangria: "0%" },
];

type Props = {
  className?: string;
};

export function Estratos({ className }: Props) {
  const reducir = useReducedMotion();

  return (
    <div
      aria-hidden="true"
      className={cn(
        "relative flex flex-col overflow-hidden rounded-[2rem] gap-[3px] bg-[var(--color-estrato-base)] p-[3px] shadow-[inset_0_0_0_1px_rgb(255_255_255/0.07)]",
        className
      )}
    >
      {BANDAS.map((banda, indice) => (
        <m.div
          key={indice}
          className="relative"
          style={{ flexGrow: banda.grosor, paddingLeft: banda.sangria }}
          initial={reducir ? false : { x: "-104%" }}
          animate={{ x: 0 }}
          transition={{ duration: 0.9, delay: 0.08 * indice, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="h-full w-full rounded-l-full" style={{ backgroundColor: banda.color }} />
        </m.div>
      ))}
      {/* Brillo de piedra pulida: un reflejo diagonal muy suave. */}
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(115deg,transparent_35%,rgb(255_255_255/0.07)_50%,transparent_62%)]" />
    </div>
  );
}
