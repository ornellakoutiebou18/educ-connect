import { useState } from 'react'
import { Link } from 'react-router-dom'
import AuthLayout from '../../layouts/AuthLayout'

export default function LoginPage() {
  const [email,      setEmail]      = useState('')
  const [password,   setPassword]   = useState('')
  const [rememberMe, setRememberMe] = useState(false)

  return (
    <AuthLayout>
      <div className="min-h-screen flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-sm sm:max-w-md">

          {/* TITRE */}
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-1">
            Connexion
          </h1>
          <p className="text-gray-500 text-xs sm:text-sm mb-6 sm:mb-8">
            Entrez vos identifiants pour accéder à votre compte
          </p>

          <div className="flex flex-col gap-5">

            {/* EMAIL */}
            <div className="flex flex-col gap-1.5">
              <label className="text-blue-600 text-xs font-semibold uppercase tracking-wider">
                Adresse Email
              </label>
              <input
                type="email"
                placeholder="votre@email.bf"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-white border border-gray-200 rounded-lg px-4 py-3 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-400 transition"
              />
            </div>

            {/* MOT DE PASSE */}
            <div className="flex flex-col gap-1.5">
              <label className="text-blue-600 text-xs font-semibold uppercase tracking-wider">
                Mot de passe
              </label>
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-white border border-gray-200 rounded-lg px-4 py-3 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-400 transition"
              />
            </div>

            {/* RESTER CONNECTÉ + MOT DE PASSE OUBLIÉ */}
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 accent-blue-600"
                />
                <span className="text-xs sm:text-sm text-gray-600">Rester connecté</span>
              </label>
              <Link to="/forgot-password"
                className="text-xs sm:text-sm text-blue-500 hover:text-blue-700 transition">
                Mot de passe oublié ?
              </Link>
            </div>

            {/* BOUTON SE CONNECTER */}
            <button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg transition flex items-center justify-center gap-2 text-sm mt-2">
              🔒 Se connecter
            </button>

            {/* SÉPARATEUR */}
            <div className="flex items-center gap-3">
              <hr className="flex-1 border-gray-300" />
              <span className="text-gray-400 text-xs sm:text-sm">ou</span>
              <hr className="flex-1 border-gray-300" />
            </div>

            {/* CRÉER UN COMPTE */}
            <Link to="/register"
              className="w-full border border-gray-300 bg-white hover:bg-gray-50 text-gray-700 font-medium py-3 rounded-lg transition text-center text-sm">
              Créer un compte EduConnect
            </Link>

          </div>

          {/* TEXTE LÉGAL */}
          <p className="text-center text-gray-400 text-xs mt-6 leading-relaxed px-2">
            En vous connectant, vous acceptez nos{' '}
            <a href="#" className="text-blue-500 hover:underline font-medium">
              Conditions d'utilisation
            </a>{' '}
            et notre{' '}
            <a href="#" className="text-blue-500 hover:underline font-medium">
              Politique de confidentialité
            </a>.
          </p>

        </div>
      </div>
    </AuthLayout>
  )
}