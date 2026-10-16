import { useEffect, useId, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Banknote, CreditCard, Landmark, Lock, Wallet, type LucideIcon } from "lucide-react";
import { useCart } from "../contexts/CartContext";
import { useAuth } from "../contexts/AuthContext";
import { calcularPedido, crearPedido, type ResumenPedidoDto } from "../lib/api/pedidos";
import { formatearPrecio } from "../lib/format";
import { cn } from "../lib/utils";
import { Campo } from "../components/ui/Campo";
import { Aviso } from "../components/ui/Aviso";
import { claseCampo, clasesBoton } from "../components/ui/estilos";
import { useTitulo } from "../hooks/useTitulo";

const METODOS: { id: 0 | 1 | 2 | 3; nombre: string; detalle: string; icono: LucideIcon }[] = [
  { id: 0, nombre: "Tarjeta de crédito o débito", detalle: "El pago se aprueba al confirmar.", icono: CreditCard },
  { id: 3, nombre: "MercadoPago", detalle: "El pago se aprueba al confirmar.", icono: Wallet },
  { id: 1, nombre: "Transferencia bancaria", detalle: "El pedido queda pendiente hasta que se acredite.", icono: Landmark },
  { id: 2, nombre: "Efectivo", detalle: "El pedido queda pendiente hasta que se registre el pago.", icono: Banknote },
];

type CampoEnvio = "nombreEnvio" | "calle" | "ciudad" | "codigoPostal" | "provincia" | "telefono";

export function CheckoutPage() {
  useTitulo("Checkout");
  const { items, limpiar } = useCart();
  const { usuario, cargando } = useAuth();
  const navigate = useNavigate();
  const idCupon = useId();
  const idMetodos = useId();

  const [resumen, setResumen] = useState<ResumenPedidoDto | null>(null);
  const [codigoCupon, setCodigoCupon] = useState("");
  const [cuponAplicado, setCuponAplicado] = useState("");
  const [metodoPago, setMetodoPago] = useState<0 | 1 | 2 | 3>(0);
  const [envio, setEnvio] = useState<Record<CampoEnvio, string>>({
    nombreEnvio: "",
    calle: "",
    ciudad: "",
    codigoPostal: "",
    provincia: "",
    telefono: "",
  });
  const [error, setError] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  // Evita que el redirect por carrito vacio compita con la navegacion al pedido recien creado.
  const pedidoCreado = useRef(false);

  // El resumen se recalcula en el servidor con el cupon APLICADO (no en cada tecla).
  useEffect(() => {
    if (pedidoCreado.current) return;
    if (items.length === 0) {
      navigate("/carrito");
      return;
    }
    calcularPedido({
      items: items.map((i) => ({ productoVarianteId: i.varianteId, cantidad: i.cantidad })),
      codigoCupon: cuponAplicado || null,
    })
      .then(setResumen)
      .catch((e) => setError(e instanceof Error ? e.message : "No se pudo calcular el pedido."));
  }, [items, cuponAplicado, navigate]);

  useEffect(() => {
    if (!cargando && !usuario) {
      navigate("/ingresar?redirect=/checkout");
    }
  }, [cargando, usuario, navigate]);

  function aplicarCupon() {
    setError(null);
    setCuponAplicado(codigoCupon.trim());
  }

  async function confirmarPedido(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setEnviando(true);
    try {
      const pedido = await crearPedido({
        items: items.map((i) => ({ productoVarianteId: i.varianteId, cantidad: i.cantidad })),
        codigoCupon: cuponAplicado || null,
        envio,
        metodoPago,
      });
      // Marca antes de vaciar el carrito: saca de carrera el redirect por carrito vacio.
      pedidoCreado.current = true;
      limpiar();
      navigate(`/pedido/${pedido.id}`, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo crear el pedido.");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } finally {
      setEnviando(false);
    }
  }

  if (!resumen || !usuario) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-24 text-center text-text-secondary" aria-busy="true">
        {error ? <Aviso tono="error">{error}</Aviso> : "Preparando tu pedido…"}
      </div>
    );
  }

  const sinStock = resumen.items.some((i) => !i.disponible);

  const campoEnvio = (
    campo: CampoEnvio,
    etiqueta: string,
    extra: { autoComplete: string; requerido?: boolean; className?: string; inputMode?: "numeric" | "tel"; type?: string }
  ) => (
    <Campo etiqueta={etiqueta} opcional={extra.requerido === false} className={extra.className}>
      {(props) => (
        <input
          {...props}
          type={extra.type ?? "text"}
          required={extra.requerido !== false}
          autoComplete={extra.autoComplete}
          inputMode={extra.inputMode}
          className={claseCampo}
          value={envio[campo]}
          onChange={(e) => setEnvio({ ...envio, [campo]: e.target.value })}
        />
      )}
    </Campo>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 pb-20 pt-10 sm:px-6 lg:px-8">
      <h1 className="font-display text-[clamp(2.5rem,9vw,4rem)]">Checkout</h1>
      <p className="mt-2 text-text-secondary">
        Comprás como {usuario.nombreCompleto}.{" "}
        <Link to="/carrito" className="text-info underline-offset-4 hover:underline">
          Volver al carrito
        </Link>
      </p>

      {error && (
        <Aviso tono="error" className="mt-6">
          {error}
        </Aviso>
      )}

      <form onSubmit={confirmarPedido} className="mt-10 grid gap-10 lg:grid-cols-[1fr_400px] lg:gap-14">
        <div className="space-y-12">
          <section aria-labelledby="titulo-envio">
            <h2 id="titulo-envio" className="text-xl font-semibold">
              Datos de envío
            </h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {campoEnvio("nombreEnvio", "Nombre y apellido", { autoComplete: "name", className: "sm:col-span-2" })}
              {campoEnvio("calle", "Calle y número", { autoComplete: "street-address", className: "sm:col-span-2" })}
              {campoEnvio("ciudad", "Ciudad", { autoComplete: "address-level2" })}
              {campoEnvio("codigoPostal", "Código postal", { autoComplete: "postal-code" })}
              {campoEnvio("provincia", "Provincia", { autoComplete: "address-level1" })}
              {campoEnvio("telefono", "Teléfono", {
                autoComplete: "tel",
                requerido: false,
                inputMode: "tel",
                type: "tel",
              })}
            </div>
          </section>

          <section aria-labelledby="titulo-pago">
            <h2 id="titulo-pago" className="text-xl font-semibold">
              Medio de pago
            </h2>
            <fieldset className="mt-5">
              <legend className="sr-only">Elegí un medio de pago</legend>
              <div className="grid gap-3 sm:grid-cols-2">
                {METODOS.map((m) => {
                  const id = `${idMetodos}-${m.id}`;
                  const activo = metodoPago === m.id;
                  const Icono = m.icono;
                  return (
                    <div key={m.id}>
                      <input
                        id={id}
                        type="radio"
                        name="metodo"
                        value={m.id}
                        checked={activo}
                        onChange={() => setMetodoPago(m.id)}
                        className="peer sr-only"
                        aria-describedby={`${id}-detalle`}
                      />
                      <label
                        htmlFor={id}
                        className={cn(
                          "flex h-full cursor-pointer gap-3 rounded-2xl border p-4 transition-colors peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-info",
                          activo
                            ? "border-text-primary bg-bg-surface"
                            : "border-border hover:border-text-secondary"
                        )}
                      >
                        <Icono className="mt-0.5 size-5 shrink-0 text-text-secondary" aria-hidden="true" />
                        <span>
                          <span className="block font-medium">{m.nombre}</span>
                          <span id={`${id}-detalle`} className="mt-0.5 block text-sm text-text-secondary">
                            {m.detalle}
                          </span>
                        </span>
                        <span
                          aria-hidden="true"
                          className={cn(
                            "ml-auto mt-0.5 size-5 shrink-0 rounded-full border-2 transition-colors",
                            activo ? "border-[6px] border-text-primary" : "border-border"
                          )}
                        />
                      </label>
                    </div>
                  );
                })}
              </div>
            </fieldset>
            <p className="mt-3 text-xs text-text-secondary">
              Pagos de demostración: no se cobra ningún importe ni se piden datos de tarjeta.
            </p>
          </section>
        </div>

        {/* Resumen: fijo a la derecha en escritorio. */}
        <aside aria-labelledby="titulo-resumen" className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-3xl border border-border bg-bg-surface p-5 sm:p-6">
            <h2 id="titulo-resumen" className="text-xl font-semibold">
              Resumen
            </h2>

            <ul className="mt-4 divide-y divide-border text-sm">
              {resumen.items.map((it) => (
                <li key={it.varianteId} className="flex justify-between gap-4 py-3">
                  <span>
                    <span className="block font-medium">{it.productoNombre}</span>
                    <span className="text-text-secondary">
                      Talle {it.talle}, {it.color.toLowerCase()} · {it.cantidad} u.
                    </span>
                    {!it.disponible && <span className="block text-accent">Sin stock suficiente</span>}
                  </span>
                  <span className="cifras shrink-0">{formatearPrecio(it.subtotal)}</span>
                </li>
              ))}
            </ul>

            <div className="mt-2 border-t border-border pt-4">
              <label htmlFor={idCupon} className="mb-1.5 block text-sm font-medium">
                Cupón de descuento
              </label>
              <div className="flex gap-2">
                <input
                  id={idCupon}
                  className={`${claseCampo} uppercase`}
                  placeholder="ONIX10"
                  autoComplete="off"
                  value={codigoCupon}
                  onChange={(e) => setCodigoCupon(e.target.value.toUpperCase())}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      aplicarCupon();
                    }
                  }}
                  aria-describedby={`${idCupon}-estado`}
                />
                <button type="button" onClick={aplicarCupon} className={clasesBoton("secundario", "md", "shrink-0")}>
                  Aplicar
                </button>
              </div>
              <p id={`${idCupon}-estado`} aria-live="polite" className="mt-2 text-sm">
                {resumen.mensajeCupon && <span className="text-accent">{resumen.mensajeCupon}</span>}
                {resumen.cuponValido && resumen.codigoCupon && (
                  <span className="text-exito">Cupón {resumen.codigoCupon} aplicado.</span>
                )}
              </p>
            </div>

            <dl className="cifras mt-4 space-y-2 text-sm text-text-secondary">
              <div className="flex justify-between">
                <dt>Subtotal</dt>
                <dd>{formatearPrecio(resumen.subtotal)}</dd>
              </div>
              {resumen.descuento > 0 && (
                <div className="flex justify-between text-exito">
                  <dt>Descuento</dt>
                  <dd>−{formatearPrecio(resumen.descuento)}</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt>Neto sin IVA</dt>
                <dd>{formatearPrecio(resumen.subtotalNeto)}</dd>
              </div>
              <div className="flex justify-between">
                <dt>IVA {resumen.ivaPorcentaje}%</dt>
                <dd>{formatearPrecio(resumen.iva)}</dd>
              </div>
              <div className="flex items-baseline justify-between border-t border-border pt-3 text-text-primary">
                <dt className="font-semibold">Total</dt>
                <dd className="text-2xl font-semibold">{formatearPrecio(resumen.total)}</dd>
              </div>
            </dl>

            <button
              type="submit"
              disabled={enviando || sinStock}
              className={clasesBoton("primario", "lg", "mt-6 w-full")}
            >
              <Lock className="size-4" aria-hidden="true" />
              {enviando ? "Confirmando…" : `Confirmar pedido de ${formatearPrecio(resumen.total)}`}
            </button>
            <p className="mt-3 text-xs text-text-secondary">
              Al confirmar, aceptas los{" "}
              <a href="/terminos-y-condiciones" className="text-info hover:underline">Terminos y Condiciones</a>{" "}
              y los{" "}
              <a href="/terminos-de-compra" className="text-info hover:underline">Terminos de Compra</a>.
            </p>
            {sinStock && (
              <p className="mt-3 text-sm text-accent">Ajustá las cantidades: hay productos sin stock suficiente.</p>
            )}
          </div>
        </aside>
      </form>
    </div>
  );
}
