// ── src/pages/auth/ForgotPasswordPage.jsx ────────────────────────────────────
import { useState } from 'react'
import { Link } from 'react-router-dom'
import AuthLayout from '../../layouts/AuthLayout'
import { authApi } from '../../services/api'
import { ROUTES } from '../../constants/routes'

export default function ForgotPasswordPage() {
  const [email, setEmail]     = useState('')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError]     = useState(null)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    try {
      await authApi.forgotPassword(email)
      setSuccess(true)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout>
      {success ? (
        <div className="text-center py-4">
          <div className="w-16 h-16 bg-green-500/20 border border-green-500/30 rounded-full flex items-center justify-center text-3xl mx-auto mb-4">✅</div>
          <h2 className="text-xl font-bold text-white mb-2">Email envoyé !</h2>
          <p className="text-white/50 text-sm mb-6">
            Un lien de réinitialisation a été envoyé à <span className="text-blue-400">{email}</span>.<br/>
            Vérifiez aussi vos spams.
          </p>
          <Link to={ROUTES.LOGIN} className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white font-semibold px-6 py-3 rounded-xl transition">
            ← Retour à la connexion
          </Link>
        </div>
      ) : (
        <>
          <div className="mb-6">
            <Link to={ROUTES.LOGIN} className="text-white/40 hover:text-white text-sm flex items-center gap-1 mb-4 transition">
              ← Retour
            </Link>
            <h1 className="text-2xl font-extrabold text-white mb-1">Mot de passe oublié</h1>
            <p className="text-white/50 text-sm">
              Entrez votre email pour recevoir un lien de réinitialisation
            </p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="forgot-email" className="text-blue-300 text-xs font-semibold uppercase tracking-wider">
                Adresse Email
              </label>
              <input
                id="forgot-email"
                type="email"
                autoComplete="email"
                placeholder="votre@email.bf"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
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
                  Envoi en cours...
                </span>
              ) : (
                <>📧 Envoyer le lien</>
              )}
            </button>

            <div className="text-center">
              <Link to={ROUTES.LOGIN} className="text-white/40 hover:text-white text-sm transition">
                Se souvenir ? <span className="text-blue-400">Se connecter</span>
              </Link>
            </div>
          </form>
        </>
      )}
    </AuthLayout>
  )
}
