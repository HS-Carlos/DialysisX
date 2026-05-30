import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// In development the Vite proxy forwards /api, /lobby and /gamehub to the
// backend. VITE_API_BASE_URL lets you point at any running gateway
// (default: the Docker gateway on port 8080).
const apiTarget = process.env.VITE_API_BASE_URL ?? 'http://localhost:8080'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: apiTarget,
        changeOrigin: true,
      },
      '/lobby': {
        target: apiTarget,
        changeOrigin: true,
      },
      '/gamehub': {
        target: apiTarget,
        changeOrigin: true,
        ws: true,
      },
    },
  },
})
