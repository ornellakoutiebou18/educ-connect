// ── src/test/setup.js ─────────────────────────────────────────────────────────
// Initialisation globale des tests Vitest + Testing Library.

import '@testing-library/jest-dom/vitest'
import { afterEach, beforeEach } from 'vitest'
import { cleanup } from '@testing-library/react'

// Nettoie le DOM entre chaque test (évite les fuites d'état).
afterEach(() => {
  cleanup()
})

// Réinitialise localStorage entre les tests.
beforeEach(() => {
  localStorage.clear()
})

// Vitest ne stub pas APIs navigateur ; on en fournit quelques-unes utilisées.
if (!globalThis.IS_REACT_ACT_ENVIRONMENT) {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
}
