import { createContext, useContext, useMemo, type ReactNode } from "react";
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
};

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useLocalStorage<ItemCarrito[]>("onyx_cart", []);

  function agregar(item: ItemCarrito) {
    setItems((prev) => {
      const existe = prev.find((i) => i.varianteId === item.varianteId);
      if (existe) {
        return prev.map((i) =>
          i.varianteId === item.varianteId ? { ...i, cantidad: i.cantidad + item.cantidad } : i
        );
      }
      return [...prev, item];
    });
  }

  function quitar(varianteId: string) {
    setItems((prev) => prev.filter((i) => i.varianteId !== varianteId));
  }

  function cambiarCantidad(varianteId: string, cantidad: number) {
    if (cantidad <= 0) {
      quitar(varianteId);
      return;
    }
    setItems((prev) => prev.map((i) => (i.varianteId === varianteId ? { ...i, cantidad } : i)));
  }

  function limpiar() {
    setItems([]);
  }

  const totalItems = useMemo(() => items.reduce((s, it) => s + it.cantidad, 0), [items]);
  const subtotal = useMemo(() => items.reduce((s, it) => s + it.cantidad * it.precioFinal, 0), [items]);

  return (
    <CartContext.Provider value={{ items, totalItems, subtotal, agregar, quitar, cambiarCantidad, limpiar }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart debe usarse dentro de CartProvider");
  return ctx;
}
