import { Routes, Route } from "react-router-dom";
import { Layout } from "../components/layout/Layout";
import { HomePage } from "./HomePage";
import { CatalogPage } from "./CatalogPage";
import { ProductoDetallePage } from "./ProductoDetallePage";
import { ContactPage } from "./ContactPage";
import { AdminPage } from "./AdminPage";
import { LoginPage } from "./LoginPage";
import { CartPage } from "./CartPage";
import { CheckoutPage } from "./CheckoutPage";
import { PedidoConfirmacionPage } from "./PedidoConfirmacionPage";
import { MisPedidosPage } from "./MisPedidosPage";

export function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/catalogo" element={<CatalogPage />} />
        <Route path="/producto/:slug" element={<ProductoDetallePage />} />
        <Route path="/contacto" element={<ContactPage />} />
        <Route path="/admin" element={<AdminPage />} />
        <Route path="/ingresar" element={<LoginPage />} />
        <Route path="/carrito" element={<CartPage />} />
        <Route path="/checkout" element={<CheckoutPage />} />
        <Route path="/pedido/:id" element={<PedidoConfirmacionPage />} />
        <Route path="/mis-pedidos" element={<MisPedidosPage />} />
      </Routes>
    </Layout>
  );
}
