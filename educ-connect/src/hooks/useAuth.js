// ── src/hooks/useAuth.js ──────────────────────────────────────────────────────
// Hook d'authentification principal — consomme le authStore Zustand

import { useAuthStore } from '../store/authStore'

export const useAuth = () => {
  const {
    currentUser,
    isAuthenticated,
    loading,
    error,
    login,
    logout,
    register,
    clearError,
  } = useAuthStore()

  return {
    user: currentUser,
    isAuthenticated,
    loading,
    error,
    login,
    logout,
    register,
    clearError,
    role: currentUser?.role || null,
    isBachelier: currentUser?.role === 'bachelier',
    isEtudiant:  currentUser?.role === 'etudiant',
    isAdmin:     currentUser?.role === 'admin',
  }
}

export default useAuth
