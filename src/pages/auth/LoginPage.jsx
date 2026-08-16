// ── src/pages/auth/LoginPage.jsx ─────────────────────────────────────────────
import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import AuthLayout from '../../layouts/AuthLayout'
import { useAuthStore } from '../../store/authStore'
import { ROUTES, ROLE_REDIRECTS } from '../../constants/routes'

export default function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { loginWithCredentials, authLoading, authError, clearError } = useAuthStore()

  const [email, setEmail]         = useState('')
  const [password, setPassword]   = useState('')
  const [showPwd, setShowPwd]     = useState(false)
  const [rememberMe, setRememberMe] = useState(false)
  const [googleMsg, setGoogleMsg]   = useState(false)

  const from = location.state?.from?.pathname || null

  const handleSubmit = async (e) => {
    e.preventDefault()
    clearError()
    try {
      const user = await loginWithCredentials(email, password)
      // Redirection : vers la page d'origine ou selon le rôle
      const dest = from || ROLE_REDIRECTS[user.role] || ROUTES.DASHBOARD
      navigate(dest, { replace: true })
    } catch {
      // L'erreur est gérée dans le store
    }
  }

  return (
    <AuthLayout>
      {/* Titre */}
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold text-white mb-1">Connexion</h1>
        <p className="text-white/50 text-sm">Accédez à votre espace EduConnect</p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        {/* Email */}
        <div className="flex flex-col gap-1.5">
          <label htmlFor="email" className="text-blue-300 text-xs font-semibold uppercase tracking-wider">
            Adresse Email
          </label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="votre@email.bf"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
          />
        </div>

        {/* Mot de passe */}
        <div className="flex flex-col gap-1.5">
          <label htmlFor="password" className="text-blue-300 text-xs font-semibold uppercase tracking-wider">
            Mot de passe
          </label>
          <div className="relative">
            <input
              id="password"
              type={showPwd ? 'text' : 'password'}
              autoComplete="current-password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 pr-12 text-sm text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
            />
            <button
              type="button"
              onClick={() => setShowPwd(!showPwd)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white transition text-sm"
              aria-label={showPwd ? 'Masquer' : 'Afficher'}
            >
              {showPwd ? '🙈' : '👁️'}
            </button>
          </div>
        </div>

        {/* Rester connecté + Mot de passe oublié */}
        <div className="flex items-center justify-between">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="w-4 h-4 accent-blue-500"
            />
            <span className="text-xs text-white/50">Rester connecté</span>
          </label>
          <Link to={ROUTES.FORGOT} className="text-xs text-blue-400 hover:text-blue-300 transition">
            Mot de passe oublié ?
          </Link>
        </div>

        {/* Erreur */}
        {authError && (
          <div className="bg-red-500/15 border border-red-500/30 rounded-xl px-4 py-3 text-red-300 text-sm flex items-center gap-2">
            <span>⚠️</span> {authError}
          </div>
        )}

        {/* Bouton Se connecter */}
        <button
          type="submit"
          disabled={authLoading}
          className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 disabled:opacity-50 text-white font-bold py-3 rounded-xl transition-all duration-200 shadow-lg shadow-blue-600/25 flex items-center justify-center gap-2 mt-2"
        >
          {authLoading ? (
            <span className="flex items-center gap-2">
              <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
              </svg>
              Connexion...
            </span>
          ) : (
            <>🔒 Se connecter</>
          )}
        </button>

        {/* Google Auth — message "à venir" au lieu d'une alerte */}
        <button
          type="button"
          onClick={() => {
            setGoogleMsg(true)
            setTimeout(() => setGoogleMsg(false), 4000)
          }}
          className="w-full bg-white hover:bg-gray-100 text-gray-900 font-bold py-3 rounded-xl transition-all duration-200 flex items-center justify-center gap-2 mt-2"
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24">
            <path
              fill="#4285F4"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="#34A853"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="#FBBC05"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
            />
            <path
              fill="#EA4335"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
            />
          </svg>
          Continuer avec Google
        </button>

        {/* Message Google à venir */}
        {googleMsg && (
          <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl px-4 py-3 text-blue-300 text-sm flex items-center gap-2 animate-pulse">
            <span>ℹ️</span>
            <span>La connexion Google sera disponible prochainement. Utilisez email + mot de passe pour le moment.</span>
          </div>
        )}

        {/* Séparateur */}
        <div className="flex items-center gap-3">
          <hr className="flex-1 border-white/10" />
          <span className="text-white/30 text-xs">ou</span>
          <hr className="flex-1 border-white/10" />
        </div>

        {/* S'inscrire */}
        <Link
          to={ROUTES.REGISTER}
          className="w-full border border-white/15 bg-white/5 hover:bg-white/10 text-white/80 hover:text-white font-medium py-3 rounded-xl transition text-center text-sm"
        >
          Créer un compte EduConnect
        </Link>
      </form>

      {/* Texte légal */}
      <p className="text-center text-white/25 text-xs mt-5 leading-relaxed">
        En vous connectant, vous acceptez nos{' '}
        <a href="#" className="text-blue-400/70 hover:text-blue-400 transition">Conditions d'utilisation</a>
        {' '}et notre{' '}
        <a href="#" className="text-blue-400/70 hover:text-blue-400 transition">Politique de confidentialité</a>.
      </p>
    </AuthLayout>
  )
}
