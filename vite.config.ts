import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  base: process.env.VITE_BASE ?? '/',
  plugins: [react(), tailwindcss()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
    env: { VITE_APPS_SCRIPT_URL: '' },
    include: ['src/**/*.test.{ts,tsx}', 'apps-script/**/*.test.ts', 'tests/**/*.test.ts'],
  },
})
