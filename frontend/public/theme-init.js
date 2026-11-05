// Aplica el tema guardado antes de pintar: evita el destello claro/oscuro.
// Vive fuera de index.html para que la CSP pueda usar script-src 'self' sin hashes.
try {
  var t = localStorage.getItem("theme:v1");
  if (t !== "light" && t !== "dark") t = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  document.documentElement.classList.add(t);
} catch {}
