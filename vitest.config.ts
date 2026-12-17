import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import path from 'path'

process.env.VITEST_SKIP_INSTALL_CHECKS ||= '1'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './tests/setup.ts',
    exclude: ['tests/e2e/**', 'node_modules/**'],
    testTimeout: 20000,
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './'),
    },
  },
})
