import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Em desenvolvimento, o Vite roda em :5173 e faz proxy de /api para o
// FastAPI em :8000 — assim o frontend usa caminhos relativos ("/api/...")
// que funcionam idênticos em produção, quando o backend serve o build.
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      "/api": "http://localhost:8000",
    },
  },
});
