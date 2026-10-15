import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "../contexts/CartContext";
import { useAuth } from "../contexts/AuthContext";
import { calcularPedido, crearPedido, type ResumenPedidoDto } from "../lib/api/pedidos";
import { formatearPrecio } from "../lib/format";

const METODOS = [
  { id: 0, nombre: "Tarjeta de crédito/débito" },
  { id: 1, nombre: "Transferencia bancaria" },
  { id: 2, nombre: "Efectivo" },
  { id: 3, nombre: "MercadoPago" },
] as const;

export function CheckoutPage() {
  const { items, limpiar } = useCart();
  const { usuario, cargando } = useAuth();
  const navigate = useNavigate();

  const [resumen, setResumen] = useState<ResumenPedidoDto | null>(null);
  const [codigoCupon, setCodigoCupon] = useState("");
  const [metodoPago, setMetodoPago] = useState<number>(0);
  const [envio, setEnvio] = useState({
    nombreEnvio: "",
    calle: "",
    ciudad: "",
    codigoPostal: "",
    provincia: "",
    telefono: "",
  });
  const [error, setError] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    if (items.length === 0) {
      navigate("/carrito");
      return;
    }
    calcularPedido({ items: items.map((i) => ({ productoVarianteId: i.varianteId, cantidad: i.cantidad })), codigoCupon: codigoCupon.trim() || null })
      .then(setResumen)
      .catch((e) => setError(e instanceof Error ? e.message : "Error calculando pedido"));
  }, [items, codigoCupon]);

  useEffect(() => {
    if (!cargando && !usuario) {
      navigate("/ingresar?redirect=/checkout");
    }
  }, [cargando, usuario]);

  async function aplicarCupon() {
    try {
      const r = await calcularPedido({
        items: items.map((i) => ({ productoVarianteId: i.varianteId, cantidad: i.cantidad })),
        codigoCupon: codigoCupon.trim() || null,
      });
      setResumen(r);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error");
    }
  }

  async function confirmarPedido(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setEnviando(true);
    try {
      const pedido = await crearPedido({
        items: items.map((i) => ({ productoVarianteId: i.varianteId, cantidad: i.cantidad })),
        codigoCupon: codigoCupon.trim() || null,
        envio,
        metodoPago: metodoPago as 0 | 1 | 2 | 3,
      });
      limpiar();
      navigate(`/pedido/${pedido.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al crear pedido");
    } finally {
      setEnviando(false);
    }
  }

  if (!resumen || !usuario) return null;

  return (
    <div className="mx-auto max-w-7xl px-6 py-16">
      <h1 className="text-3xl font-bold text-text-primary">Checkout</h1>
      {error && <div className="mt-4 rounded-md bg-accent/10 px-3 py-2 text-sm text-accent">{error}</div>}
      <form onSubmit={confirmarPedido} className="mt-8 grid gap-8 lg:grid-cols-2">
        <div className="space-y-8">
          <section>
            <h2 className="text-lg font-semibold text-text-primary">Datos de envío</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="text-sm text-text-secondary">Nombre completo</label>
                <input
                  required
                  className="mt-1 w-full rounded-md border border-border bg-bg-primary px-3 py-2 text-text-primary"
                  value={envio.nombreEnvio}
                  onChange={(e) => setEnvio({ ...envio, nombreEnvio: e.target.value })}
                />
              </div>
              <div className="sm:col-span-2">
                <label className="text-sm text-text-secondary">Calle</label>
                <input
                  required
                  className="mt-1 w-full rounded-md border border-border bg-bg-primary px-3 py-2 text-text-primary"
                  value={envio.calle}
                  onChange={(e) => setEnvio({ ...envio, calle: e.target.value })}
                />
              </div>
              <div>
                <label className="text-sm text-text-secondary">Ciudad</label>
                <input
                  required
                  className="mt-1 w-full rounded-md border border-border bg-bg-primary px-3 py-2 text-text-primary"
                  value={envio.ciudad}
                  onChange={(e) => setEnvio({ ...envio, ciudad: e.target.value })}
                />
              </div>
              <div>
                <label className="text-sm text-text-secondary">Código postal</label>
                <input
                  required
                  className="mt-1 w-full rounded-md border border-border bg-bg-primary px-3 py-2 text-text-primary"
                  value={envio.codigoPostal}
                  onChange={(e) => setEnvio({ ...envio, codigoPostal: e.target.value })}
                />
              </div>
              <div>
                <label className="text-sm text-text-secondary">Provincia</label>
                <input
                  required
                  className="mt-1 w-full rounded-md border border-border bg-bg-primary px-3 py-2 text-text-primary"
                  value={envio.provincia}
                  onChange={(e) => setEnvio({ ...envio, provincia: e.target.value })}
                />
              </div>
              <div>
                <label className="text-sm text-text-secondary">Teléfono (opcional)</label>
                <input
                  className="mt-1 w-full rounded-md border border-border bg-bg-primary px-3 py-2 text-text-primary"
                  value={envio.telefono}
                  onChange={(e) => setEnvio({ ...envio, telefono: e.target.value })}
                />
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-text-primary">Método de pago</h2>
            <div className="mt-4 space-y-3">
              {METODOS.map((m) => (
                <label key={m.id} className="flex items-center gap-3 rounded-lg border border-border bg-bg-surface p-3">
                  <input
                    type="radio"
                    name="metodo"
                    value={m.id}
                    checked={metodoPago === m.id}
                    onChange={() => setMetodoPago(m.id)}
                  />
                  <span className="text-text-primary">{m.nombre}</span>
                </label>
              ))}
            </div>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-text-primary">Cupón</h2>
            <div className="mt-4 flex gap-2">
              <input
                className="flex-1 rounded-md border border-border bg-bg-primary px-3 py-2 text-text-primary uppercase"
                placeholder="ONIX10"
                value={codigoCupon}
                onChange={(e) => setCodigoCupon(e.target.value.toUpperCase())}
              />
              <button
                type="button"
                onClick={aplicarCupon}
                className="rounded-md border border-border px-4 py-2 text-sm text-text-primary hover:border-accent"
              >
                Aplicar
              </button>
            </div>
            {resumen.mensajeCupon && <p className="mt-2 text-sm text-accent">{resumen.mensajeCupon}</p>}
            {resumen.cuponValido && resumen.codigoCupon && (
              <p className="mt-2 text-sm text-green-600">Cupón {resumen.codigoCupon} aplicado</p>
            )}
          </section>
        </div>

        <div>
          <section className="rounded-lg border border-border bg-bg-surface p-6">
            <h2 className="text-lg font-semibold text-text-primary">Resumen del pedido</h2>
            <div className="mt-4 space-y-2 text-text-secondary">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>{formatearPrecio(resumen.subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span>Descuento</span>
                <span>-{formatearPrecio(resumen.descuento)}</span>
              </div>
              <div className="flex justify-between">
                <span>Neto (IVA incluido)</span>
                <span>{formatearPrecio(resumen.subtotalNeto)}</span>
              </div>
              <div className="flex justify-between">
                <span>IVA {resumen.ivaPorcentaje}%</span>
                <span>{formatearPrecio(resumen.iva)}</span>
              </div>
              <div className="mt-2 flex justify-between border-t border-border pt-2 text-lg font-semibold text-text-primary">
                <span>Total</span>
                <span>{formatearPrecio(resumen.total)}</span>
              </div>
            </div>
            <button
              type="submit"
              disabled={enviando || resumen.items.some((i) => !i.disponible)}
              className="mt-6 w-full rounded-md bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent-hover disabled:opacity-60"
            >
              {enviando ? "Procesando..." : "Confirmar pedido"}
            </button>
            {resumen.items.some((i) => !i.disponible) && (
              <p className="mt-2 text-sm text-accent">Hay ítems sin stock disponible.</p>
            )}
          </section>
        </div>
      </form>
    </div>
  );
}
