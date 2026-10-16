import { Link } from "react-router-dom";
import { cn } from "../../lib/utils";

type Props = {
  className?: string;
  onClick?: () => void;
};

/** Marca tipografica: ONIX en ancho expandido, enlazada al inicio. */
export function Logo({ className, onClick }: Props) {
  return (
    <Link
      to="/"
      onClick={onClick}
      aria-label="ÓNIX, ir al inicio"
      className={cn("font-display text-[1.375rem] leading-none tracking-[-0.01em] text-text-primary", className)}
    >
      ÓNIX
    </Link>
  );
}
