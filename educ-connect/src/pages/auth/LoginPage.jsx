// ── src/pages/auth/LoginPage.jsx ─────────────────────────────────────────────
import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import AuthLayout from '../../layouts/AuthLayout'
import { useAuthStore } from '../../store/authStore'
import { demoAccounts } from '../../data/mockData'
import { ROUTES, ROLE_REDIRECTS } from '../../constants/routes'

export default function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { loginWithCredentials, login, authLoading, authError, clearError } = useAuthStore()

  const [mode, setMode]         = useState('demo')   // 'demo' | 'credentials'
  const [selectedDemo, setSelectedDemo] = useState(demoAccounts[0].id)
  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [showPwd, setShowPwd]   = useState(false)
  const [rememberMe, setRememberMe] = useState(false)

  const from = location.state?.from?.pathname || null

  const handleSubmit = async (e) => {
    e.preventDefault()
    clearError()
    try {
      let user
      if (mode === 'demo') {
        user = await login(selectedDemo)
      } else {
        user = await loginWithCredentials(email, password)
      }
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

      {/* Toggle Demo / Credentials */}
      <div className="flex rounded-xl overflow-hidden border border-white/10 mb-6">
        <button
          type="button"
          onClick={() => setMode('demo')}
          className={`flex-1 py-2.5 text-xs sm:text-sm font-semibold transition ${
            mode === 'demo' ? 'bg-blue-600 text-white' : 'bg-white/5 text-white/50 hover:text-white'
          }`}
        >
          🎭 Compte de démo
        </button>
        <button
          type="button"
          onClick={() => setMode('credentials')}
          className={`flex-1 py-2.5 text-xs sm:text-sm font-semibold transition ${
            mode === 'credentials' ? 'bg-blue-600 text-white' : 'bg-white/5 text-white/50 hover:text-white'
          }`}
        >
          🔑 Email & Mot de passe
        </button>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        {/* Mode démo */}
        {mode === 'demo' && (
          <div className="flex flex-col gap-2">
            <label className="text-blue-300 text-xs font-semibold uppercase tracking-wider">
              Sélectionner un profil
            </label>
            <div className="grid grid-cols-1 gap-2">
              {demoAccounts.map((acc) => (
                <button
                  key={acc.id}
                  type="button"
                  onClick={() => setSelectedDemo(acc.id)}
                  className={`flex items-center gap-3 p-3 rounded-xl border text-left transition ${
                    selectedDemo === acc.id
                      ? 'border-blue-500 bg-blue-500/15 text-white'
                      : 'border-white/10 bg-white/5 text-white/60 hover:border-white/20 hover:text-white'
                  }`}
                >
                  <span className="text-lg">
                    {acc.role === 'bachelier' ? '🎓' : acc.role === 'etudiant' ? '📚' : '🛡️'}
                  </span>
                  <div>
                    <p className="font-semibold text-sm">{acc.label}</p>
                    <p className="text-xs opacity-60 capitalize">{acc.role}</p>
                  </div>
                  {selectedDemo === acc.id && <span className="ml-auto text-blue-400">✓</span>}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Mode credentials */}
        {mode === 'credentials' && (
          <>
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
          </>
        )}

        {/* Erreur */}
        {authError && (
          <div className="bg-red-500/15 border border-red-500/30 rounded-xl px-4 py-3 text-red-300 text-sm flex items-center gap-2">
            <span>⚠️</span> {authError}
          </div>
        )}

        {/* Bouton */}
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