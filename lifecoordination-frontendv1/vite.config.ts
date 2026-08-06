import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";

// Served under /v1 so it can run alongside the landing page (port 8080).
// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  base: "/v1/",
  server: {
    host: "::",
    port: 8081,
    strictPort: true,
  },
  preview: {
    host: "::",
    port: 8081,
    strictPort: true,
  },
  plugins: [react(), mode === "development" && componentTagger()].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));
