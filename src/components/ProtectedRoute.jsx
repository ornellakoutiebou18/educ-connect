// ── src/components/ProtectedRoute.jsx ────────────────────────────────────────
// Protège les routes selon l'authentification et le rôle requis

import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { ROUTES } from '../constants/routes'

/**
 * @param {React.ReactNode} children
 * @param {string|string[]} requiredRole - Rôle(s) autorisé(s), optionnel
 * @param {string} redirectTo - Redirection si non autorisé (défaut: /login)
 */
export default function ProtectedRoute({ children, requiredRole, redirectTo = ROUTES.LOGIN }) {
  const { isAuthenticated, role, user } = useAuth()
  const location = useLocation()

  // Non authentifié → redirect vers login en mémorisant la destination
  if (!isAuthenticated) {
    return <Navigate to={ROUTES.LOGIN} state={{ from: location }} replace />
  }

  // Vérification du rôle si spécifié
  if (requiredRole) {
    const allowedRoles = Array.isArray(requiredRole) ? requiredRole : [requiredRole]
    if (!allowedRoles.includes(role)) {
      // Admin vers le dashboard admin, sinon vers le dashboard utilisateur
      const fallback = role === 'admin' ? ROUTES.ADMIN : ROUTES.DASHBOARD
      return <Navigate to={fallback} replace />
    }
  }

  return children
}