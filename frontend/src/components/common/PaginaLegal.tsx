import type { ReactNode } from "react";

type Props = {
  titulo: string;
  descripcion?: string;
  children: ReactNode;
};

export function PaginaLegal({ titulo, descripcion, children }: Props) {
  return (
    <div className="mx-auto max-w-3xl px-6 py-16 sm:py-24">
      <h1 className="text-3xl font-bold tracking-tight text-text-primary sm:text-4xl">
        {titulo}
      </h1>
      {descripcion && (
        <p className="mt-4 text-lg text-text-secondary">{descripcion}</p>
      )}
      <div className="mt-10 space-y-6 text-text-secondary leading-relaxed">
        {children}
      </div>
    </div>
  );
}

export function SeccionLegal({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <section className="space-y-2">
      <h2 className="text-xl font-semibold text-text-primary">{titulo}</h2>
      {children}
    </section>
  );
}
