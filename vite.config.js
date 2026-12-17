import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Vitest config lives here (Vite-native test runner, Jest-compatible API - see README "How to run tests").
  test: {
    environment: 'jsdom',
    globals: true,
    css: true,
  },
})
