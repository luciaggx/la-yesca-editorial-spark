import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  // Ruta donde vive la web. La pone el workflow de despliegue según lo que diga GitHub Pages:
  //   sin dominio propio → /la-yesca-editorial-spark/ (luciaggx.github.io/la-yesca-editorial-spark/)
  //   con www.layescataberna.es → /
  // En desarrollo, o si no se indica, vive en /
  base: mode === "production" && process.env.BASE_PATH
    ? `${process.env.BASE_PATH.replace(/\/+$/, "")}/`
    : "/",
  server: {
    host: "::",
    port: 8080,
    hmr: {
      overlay: false,
    },
  },
  build: {
    // Dos páginas: la web (index.html) y el panel de la dueña (panel.html), cada una con su propio código
    rollupOptions: {
      input: {
        main: path.resolve(__dirname, "index.html"),
        panel: path.resolve(__dirname, "panel.html"),
      },
    },
  },
  plugins: [react(), mode === "development" && componentTagger()].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));
