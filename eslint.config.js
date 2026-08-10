import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores([
    'dist',
    'node_modules',
    '.venv',
    'venv',
    'backend',
    'public',
  ]),
  {
    files: ['**/*.{js,jsx}'],
    extends: [
      js.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      globals: globals.browser,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
    rules: {
      // Le pattern standard `useEffect(() => { fetchData() }, [])` (data-fetching
      // async) declenche set-state-in-effect : c'est un faux positif legitime.
      'react-hooks/set-state-in-effect': 'warn',
    },
  },
  {
    files: ['vite.config.js', 'vitest.config.js', 'eslint.config.js', 'vite.config.*.js'],
    languageOptions: {
      globals: { ...globals.node },
    },
  },
  {
    files: ['src/components/ui/**/*.{js,jsx}'],
    rules: {
      // Fichiers shadcn/ui : export de variantes (non-composants) a cote d'un composant.
      'react-refresh/only-export-components': 'off',
    },
  },
])
