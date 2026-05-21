import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "/api": {
        target: "http://localhost:5132",
        changeOrigin: true,
      },
      "/lobby": {
        target: "http://localhost:5132",
        changeOrigin: true,
      },
      "/gamehub": {
        target: "http://localhost:5132",
        ws: true,
        changeOrigin: true,
      },
    },
  },
});
