import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  base: './', // relative asset paths so the build works on any static host
  plugins: [react()],
  server: {
    port: 5173,
    // Spring Boot API (Phase 6). Requests to /api fail gracefully until it is running.
    proxy: { '/api': 'http://localhost:8080' },
  },
})
