// ── src/pages/auth/LoginPage.jsx ─────────────────────────────────────────────
import { useState, useEffect, useRef } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import AuthLayout from '../../layouts/AuthLayout'
import { useAuthStore } from '../../store/authStore'
import { ROUTES, ROLE_REDIRECTS } from '../../constants/routes'
import { API_BASE_URL, ENDPOINTS } from '../../config/api'

export default function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { loginWithCredentials, authLoading, authError, clearError } = useAuthStore()
  const setAuthFromResponse = useAuthStore((s) => s.setAuthFromResponse)

  const [email, setEmail]         = useState('')
  const [password, setPassword]   = useState('')
  const [showPwd, setShowPwd]     = useState(false)
  const [rememberMe, setRememberMe] = useState(false)
  const [googleMsg, setGoogleMsg]   = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)
  const googleButtonRef = useRef(null)
  const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || ''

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

  useEffect(() => {
    // Initialize Google Identity Services if client id provided
    if (!GOOGLE_CLIENT_ID) return
    const scriptId = 'google-identity-script'
    if (!document.getElementById(scriptId)) {
      const s = document.createElement('script')
      s.src = 'https://accounts.google.com/gsi/client'
      s.id = scriptId
      s.async = true
      s.defer = true
      document.body.appendChild(s)
      s.onload = () => setupGoogle()
    } else {
      setupGoogle()
    }

    function setupGoogle() {
      try {
        window.google.accounts.id.initialize({
          client_id: GOOGLE_CLIENT_ID,
          callback: async (response) => {
            // response.credential is the id_token
            setGoogleLoading(true)
            try {
              const res = await fetch(`${API_BASE_URL}${ENDPOINTS.GOOGLE}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id_token: response.credential }),
              })
              if (!res.ok) throw new Error('Google auth échouée')
              const data = await res.json()
              // Use auth store to set user token if available
              if (data.token) {
                // Use auth store to persist tokens and update state
                setAuthFromResponse({ token: data.token, refresh: data.refresh, user: data.user })
                const dest = from || ROLE_REDIRECTS[data.user?.role] || ROUTES.DASHBOARD
                navigate(dest, { replace: true })
              }
            } catch {
              setGoogleMsg(true)
              setTimeout(() => setGoogleMsg(false), 4000)
            } finally {
              setGoogleLoading(false)
            }
          },
        })
        // Render default Google button
        if (googleButtonRef.current) {
          window.google.accounts.id.renderButton(googleButtonRef.current, {
            theme: 'outline', size: 'large', type: 'standard'
          })
        }
      } catch {
        // Google Identity Services non disponible — ignore silently
      }
    }

    // cleanup: remove prompt listeners
    return () => {
      try { window.google?.accounts?.id.cancel() } catch { /* ignore */ }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [GOOGLE_CLIENT_ID])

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

        {/* Google Auth — integrated using Google Identity Services */}
        {GOOGLE_CLIENT_ID ? (
          <div className="w-full mt-2">
            <div ref={googleButtonRef} id="google-signin-button" />
            {googleLoading && (
              <div className="text-sm text-white/60 mt-2">Connexion Google en cours…</div>
            )}
          </div>
        ) : (
          <button
            type="button"
            onClick={async () => {
              if (import.meta.env.DEV) {
                const simulatedEmail = window.prompt(
                  "Mode Développement : Saisissez une adresse email pour simuler la connexion avec Google :",
                  "dev_user@gmail.com"
                )
                if (!simulatedEmail) return
                
                setGoogleLoading(true)
                try {
                  const devToken = `dev_google_token_${simulatedEmail.trim()}`
                  const res = await fetch(`${API_BASE_URL}${ENDPOINTS.GOOGLE}`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ id_token: devToken }),
                  })
                  if (!res.ok) throw new Error('Simulation de connexion Google échouée')
                  const data = await res.json()
                  if (data.token) {
                    setAuthFromResponse({ token: data.token, refresh: data.refresh, user: data.user })
                    const dest = from || ROLE_REDIRECTS[data.user?.role] || ROUTES.DASHBOARD
                    navigate(dest, { replace: true })
                  }
                } catch (err) {
                  alert(err.message || 'Erreur lors de la simulation de connexion Google')
                } finally {
                  setGoogleLoading(false)
                }
              } else {
                setGoogleMsg(true)
                setTimeout(() => setGoogleMsg(false), 4000)
              }
            }}
            disabled={googleLoading}
            className="w-full bg-white hover:bg-gray-100 disabled:opacity-50 text-gray-900 font-bold py-3 rounded-xl transition-all duration-200 flex items-center justify-center gap-2 mt-2"
          >
            {googleLoading ? "Connexion Google..." : "Continuer avec Google"}
          </button>
        )}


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
