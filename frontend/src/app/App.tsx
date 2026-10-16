import { lazy, Suspense } from "react";
import { Routes, Route } from "react-router-dom";
import { Layout } from "../components/layout/Layout";
import { HomePage } from "./HomePage";
import { CatalogPage } from "./CatalogPage";
import { ProductoDetallePage } from "./ProductoDetallePage";
import { ContactPage } from "./ContactPage";
import { LoginPage } from "./LoginPage";
import { CartPage } from "./CartPage";
import { CheckoutPage } from "./CheckoutPage";
import { PedidoConfirmacionPage } from "./PedidoConfirmacionPage";
import { MisPedidosPage } from "./MisPedidosPage";
import { VerificarEmailPage } from "./VerificarEmailPage";
import { NotFoundPage } from "./NotFoundPage";
import { TerminosCondicionesPage } from "./TerminosCondicionesPage";
import { PoliticaPrivacidadPage } from "./PoliticaPrivacidadPage";
import { PoliticaCookiesPage } from "./PoliticaCookiesPage";
import { TerminosCompraPage } from "./TerminosCompraPage";
import { BotonArrepentimientoPage } from "./BotonArrepentimientoPage";
import { CanalAtencionPage } from "./CanalAtencionPage";

// El panel de administracion se descarga solo cuando alguien entra a /admin:
// los visitantes de la tienda no pagan su peso.
const AdminPage = lazy(() => import("./AdminPage").then((m) => ({ default: m.AdminPage })));

// Maqueta visual: solo existe en desarrollo (Vite elimina este import en el build).
const MockupPreview = import.meta.env.DEV
  ? lazy(() => import("./MockupPreview").then((m) => ({ default: m.MockupPreview })))
  : null;

function Cargando() {
  return <p className="px-4 py-24 text-center text-text-secondary">Cargando…</p>;
}

export function App() {
  return (
    <Layout>
      <Suspense fallback={<Cargando />}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/catalogo" element={<CatalogPage />} />
          <Route path="/producto/:slug" element={<ProductoDetallePage />} />
          <Route path="/contacto" element={<ContactPage />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="/ingresar" element={<LoginPage />} />
          <Route path="/verificar-email" element={<VerificarEmailPage />} />
          <Route path="/carrito" element={<CartPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/pedido/:id" element={<PedidoConfirmacionPage />} />
          <Route path="/mis-pedidos" element={<MisPedidosPage />} />
          <Route path="/terminos-y-condiciones" element={<TerminosCondicionesPage />} />
          <Route path="/politica-de-privacidad" element={<PoliticaPrivacidadPage />} />
          <Route path="/politica-de-cookies" element={<PoliticaCookiesPage />} />
          <Route path="/terminos-de-compra" element={<TerminosCompraPage />} />
          <Route path="/boton-de-arrepentimiento" element={<BotonArrepentimientoPage />} />
          <Route path="/atencion-y-reclamos" element={<CanalAtencionPage />} />
          {MockupPreview && <Route path="/mockup" element={<MockupPreview />} />}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </Layout>
  );
}
