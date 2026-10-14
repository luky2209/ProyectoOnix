type Props = {
  puntaje: number;
  className?: string;
};

/** Estrellas de puntaje (1 a 5). */
export function Estrellas({ puntaje, className }: Props) {
  const redondeado = Math.round(puntaje);

  return (
    <span className={className} aria-label={`${puntaje} de 5 estrellas`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <span
          key={n}
          aria-hidden="true"
          className={n <= redondeado ? "text-accent" : "text-text-secondary/40"}
        >
          {"\u2605"}
        </span>
      ))}
    </span>
  );
}
