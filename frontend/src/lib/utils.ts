import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Une clases condicionales (clsx) y resuelve conflictos de Tailwind (tailwind-merge):
 * cn("px-3", grande && "px-6") deja solo "px-6".
 */
export function cn(...clases: ClassValue[]): string {
  return twMerge(clsx(clases));
}

/** Convierte un texto en un slug valido (minusculas, sin acentos, con guiones). */
export function slugify(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
