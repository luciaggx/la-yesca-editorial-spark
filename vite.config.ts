import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  // En GitHub Pages la web vive en /la-yesca-editorial-spark/
  // En desarrollo y Netlify vive en /
  base: mode === "production" && process.env.DEPLOY_TARGET === "ghpages"
    ? "/la-yesca-editorial-spark/"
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
