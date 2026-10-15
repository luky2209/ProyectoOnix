import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // La API solo acepta pedidos desde http://localhost:5173 (CORS). Si este puerto
    // esta ocupado, preferimos fallar con un error claro antes que pasar solo a otro
    // puerto, que despues se ve como "Failed to fetch" sin explicacion en el navegador.
    port: 5173,
    strictPort: true,
  },
})
