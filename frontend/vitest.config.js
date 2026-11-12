// ── vitest.config.js ─────────────────────────────────────────────────────────
// Configuration de test dédiée (séparée de vite.config.js pour l'env jsdom).
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
 plugins: [react()],
  esbuild: {
    // Force le runtime JSX `automatic` (react/jsx-runtime) pour les fichiers de
    // test .jsx, identique au build de l'app (aucun `import React` requis).
    jsx: 'automatic',
    jsxImportSource: 'react',
  },
 resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.js'],
    include: ['src/**/*.{test,spec}.{js,jsx}'],
    exclude: ['node_modules', 'dist', 'backend', '.venv', 'venv'],
  },
})
