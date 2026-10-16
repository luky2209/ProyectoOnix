import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { useLocalStorage } from "../hooks/useLocalStorage";

export type ItemCarrito = {
  varianteId: string;
  cantidad: number;
  nombre: string;
  slug: string;
  talle: string;
  color: string;
  precioFinal: number;
  imagenUrl: string | null;
};

type CartContextType = {
  items: ItemCarrito[];
  totalItems: number;
  subtotal: number;
  agregar: (item: ItemCarrito) => void;
  quitar: (varianteId: string) => void;
  cambiarCantidad: (varianteId: string, cantidad: number) => void;
  limpiar: () => void;
  /** Panel lateral del carrito (mini carrito). */
  panelAbierto: boolean;
  abrirPanel: () => void;
  cerrarPanel: () => void;
  /** Cambia en cada alta: el contador del header lo usa para "latir". */
  pulso: number;
};

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useLocalStorage<ItemCarrito[]>("onyx_cart", []);
  const [panelAbierto, setPanelAbierto] = useState(false);
  const [pulso, setPulso] = useState(0);

  const agregar = useCallback(
    (item: ItemCarrito) => {
      setItems((prev) => {
        const existe = prev.find((i) => i.varianteId === item.varianteId);
        if (existe) {
          return prev.map((i) =>
            i.varianteId === item.varianteId ? { ...i, cantidad: i.cantidad + item.cantidad } : i
          );
        }
        return [...prev, item];
      });
      setPulso((n) => n + 1);
    },
    [setItems]
  );

  const quitar = useCallback(
    (varianteId: string) => {
      setItems((prev) => prev.filter((i) => i.varianteId !== varianteId));
    },
    [setItems]
  );

  const cambiarCantidad = useCallback(
    (varianteId: string, cantidad: number) => {
      if (cantidad <= 0) {
        quitar(varianteId);
        return;
      }
      setItems((prev) => prev.map((i) => (i.varianteId === varianteId ? { ...i, cantidad } : i)));
    },
    [quitar, setItems]
  );

  const limpiar = useCallback(() => setItems([]), [setItems]);
  const abrirPanel = useCallback(() => setPanelAbierto(true), []);
  const cerrarPanel = useCallback(() => setPanelAbierto(false), []);

  const totalItems = useMemo(() => items.reduce((s, it) => s + it.cantidad, 0), [items]);
  const subtotal = useMemo(() => items.reduce((s, it) => s + it.cantidad * it.precioFinal, 0), [items]);

  return (
    <CartContext.Provider
      value={{
        items,
        totalItems,
        subtotal,
        agregar,
        quitar,
        cambiarCantidad,
        limpiar,
        panelAbierto,
        abrirPanel,
        cerrarPanel,
        pulso,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart debe usarse dentro de CartProvider");
  return ctx;
}
