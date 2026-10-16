/** Enlaces principales, compartidos por el header de escritorio y el menu movil. */
export const ENLACES_PRINCIPALES = [
  { to: "/catalogo", texto: "Catálogo" },
  { to: "/catalogo?oferta=true", texto: "Ofertas" },
  { to: "/contacto", texto: "Contacto" },
] as const;

/** Categorias sembradas en la base (slugs de la API). */
export const CATEGORIAS = [
  { slug: "hombre", nombre: "Hombre" },
  { slug: "mujer", nombre: "Mujer" },
  { slug: "unisex", nombre: "Unisex" },
  { slug: "ninos", nombre: "Niños" },
] as const;
