import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    proxy: {
      '/api': {
        target: process.env.VITE_API_TARGET || 'http://localhost:8000',
        // Keep the browser's Host header (localhost). With changeOrigin the proxy
        // sends "backend:8000", which Django rejects through ALLOWED_HOSTS.
        changeOrigin: false,
      },
    },
  },
})

