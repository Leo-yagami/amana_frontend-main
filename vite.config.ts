import { defineConfig } from "vite";
//import react from "@vitejs/plugin-react-swc";
import react from "@vitejs/plugin-react";
import path from "path";
// import { componentTagger } from "lovable-tagger";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  // server: {
  //   host: "::",
  //   port: 8080,
  // },
  plugins: [react()].filter(Boolean),
  build: {
    sourcemap: false,
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
    dedupe: ["react", "react-dom", "react-router-dom", "react-i18next", "i18next"],
  },
  optimizeDeps: {
    include: ["react", "react-dom", "react-router-dom", "react-i18next", "i18next"],
  },
  server: {
    port: 8080,
    proxy: {
      '/api': {
        target: 'http://localhost:3000', // your local backend port
        changeOrigin: true,
      },
      '/uploads': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      }
    }
  }
}));
