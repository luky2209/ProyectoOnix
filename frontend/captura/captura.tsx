// Solo para generar las imagenes estaticas de respaldo (no se entrega).
import { createRoot } from "react-dom/client";
import EscenaPiedra from "../src/components/piedra/EscenaPiedra";
const tema = (new URLSearchParams(location.search).get("tema") ?? "dark") as "dark" | "light";
createRoot(document.getElementById("r")!).render(
  <EscenaPiedra tema={tema} animar={false} onListo={() => setTimeout(() => (document.body.dataset.listo = "1"), 800)} />
);
