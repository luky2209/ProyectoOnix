const formateadorMoneda = new Intl.NumberFormat("es-AR", {
  style: "currency",
  currency: "ARS",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** Formatea un monto en pesos argentinos (ej: $ 15.999,00). */
export function formatearPrecio(valor: number): string {
  return formateadorMoneda.format(valor);
}

/** Fecha corta en formato local (ej: 14/10/2026). */
export function formatearFecha(valor: string): string {
  const fecha = new Date(valor);
  return Number.isNaN(fecha.getTime()) ? "" : fecha.toLocaleDateString("es-AR");
}

/**
 * Nombre visible de categoria o genero. En la base se guardan en ASCII ("Ninos")
 * por convencion del proyecto; en pantalla se muestran con tilde.
 */
export function nombreVisible(valor: string): string {
  return valor === "Ninos" ? "Niños" : valor;
}
