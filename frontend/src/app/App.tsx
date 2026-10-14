import { Routes, Route } from "react-router-dom";
import { Layout } from "../components/layout/Layout";
import { HomePage } from "./HomePage";
import { CatalogPage } from "./CatalogPage";
import { ProductoDetallePage } from "./ProductoDetallePage";
import { ContactPage } from "./ContactPage";
import { AdminPage } from "./AdminPage";

export function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/catalogo" element={<CatalogPage />} />
        <Route path="/producto/:slug" element={<ProductoDetallePage />} />
        <Route path="/contacto" element={<ContactPage />} />
        <Route path="/admin" element={<AdminPage />} />
      </Routes>
    </Layout>
  );
}
