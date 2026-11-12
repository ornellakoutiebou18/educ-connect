// ── src/pages/auth/ResetPasswordPage.jsx ─────────────────────────────────────
import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import AuthLayout from '../../layouts/AuthLayout'
import { authApi } from '../../services/api'
import { ROUTES } from '../../constants/routes'

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token') || ''

  const [password, setPassword]   = useState('')
  const [confirm, setConfirm]     = useState('')
  const [showPwd, setShowPwd]     = useState(false)
  const [loading, setLoading]     = useState(false)
  const [success, setSuccess]     = useState(false)
  const [error, setError]         = useState(null)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)
    if (password.length < 8) {
      setError('Le mot de passe doit contenir au moins 8 caractères.')
      return
    }
    if (password !== confirm) {
      setError('Les mots de passe ne correspondent pas.')
      return
    }
    setLoading(true)
    try {
      await authApi.resetPassword(token, password, confirm)
      setSuccess(true)
    } catch (err) {
      setError(err.message || 'Lien invalide ou expiré.')
    } finally {
      setLoading(false)
    }
  }

  // Pas de token dans l'URL → lien invalide
  if (!token && !success) {
    return (
      <AuthLayout>
        <div className="text-center py-4">
          <div className="w-16 h-16 bg-red-500/20 border border-red-500/30 rounded-full flex items-center justify-center text-3xl mx-auto mb-4">⚠️</div>
          <h2 className="text-xl font-bold text-white mb-2">Lien invalide</h2>
          <p className="text-white/50 text-sm mb-6">
            Ce lien de réinitialisation est incomplet. Utilisez le lien reçu par email.
          </p>
          <Link to={ROUTES.FORGOT} className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white font-semibold px-6 py-3 rounded-xl transition">
            Demander un nouveau lien
          </Link>
        </div>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout>
      {success ? (
        <div className="text-center py-4">
          <div className="w-16 h-16 bg-green-500/20 border border-green-500/30 rounded-full flex items-center justify-center text-3xl mx-auto mb-4">✅</div>
          <h2 className="text-xl font-bold text-white mb-2">Mot de passe réinitialisé !</h2>
          <p className="text-white/50 text-sm mb-6">
            Vous pouvez maintenant vous connecter avec votre nouveau mot de passe.
          </p>
          <Link to={ROUTES.LOGIN} className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white font-semibold px-6 py-3 rounded-xl transition">
            ← Se connecter
          </Link>
        </div>
      ) : (
        <>
          <div className="mb-6">
            <Link to={ROUTES.LOGIN} className="text-white/40 hover:text-white text-sm flex items-center gap-1 mb-4 transition">
              ← Retour
            </Link>
            <h1 className="text-2xl font-extrabold text-white mb-1">Nouveau mot de passe</h1>
            <p className="text-white/50 text-sm">
              Choisissez un nouveau mot de passe pour votre compte EduConnect
            </p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="reset-password" className="text-blue-300 text-xs font-semibold uppercase tracking-wider">
                Nouveau mot de passe
              </label>
              <div className="relative">
                <input
                  id="reset-password"
                  type={showPwd ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={8}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 pr-11 text-sm text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPwd((s) => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white text-sm"
                  tabIndex={-1}
                >
                  {showPwd ? '🙈' : '👁️'}
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="reset-confirm" className="text-blue-300 text-xs font-semibold uppercase tracking-wider">
                Confirmer le mot de passe
              </label>
              <input
                id="reset-confirm"
                type={showPwd ? 'text' : 'password'}
                autoComplete="new-password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                required
                minLength={8}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
              />
            </div>

            {error && (
              <div className="bg-red-500/15 border border-red-500/30 rounded-xl px-4 py-3 text-red-300 text-sm flex items-center gap-2">
                <span>⚠️</span> {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 disabled:opacity-50 text-white font-bold py-3 rounded-xl transition-all duration-200 shadow-lg shadow-blue-600/25 flex items-center justify-center gap-2 mt-2"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                  </svg>
                  Réinitialisation…
                </span>
              ) : (
                <>🔐 Réinitialiser le mot de passe</>
              )}
            </button>
          </form>
        </>
      )}
    </AuthLayout>
  )
}
