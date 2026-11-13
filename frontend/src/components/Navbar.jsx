// ── src/components/Navbar.jsx ─────────────────────────────────────────────────
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { useAuthStore } from '../store/authStore'
import NotificationBell from './NotificationBell'
import { ROUTES } from '../constants/routes'
import logo from '../assets/logo.png'

export default function Navbar({ onMenuClick }) {
  const { user, isAdmin, isBachelier, isEtudiant } = useAuth()
  const logout = useAuthStore(s => s.logout)
  const navigate = useNavigate()

  const roleLabel = isBachelier ? 'Bachelier' : isEtudiant ? 'Étudiant' : isAdmin ? 'Admin' : ''
  const roleEmoji = isBachelier ? '🎓' : isEtudiant ? '📚' : '🛡️'

  const handleLogout = async () => {
    await logout()
    navigate(ROUTES.LOGIN, { replace: true })
  }

  return (
    <header className="bg-white/80 backdrop-blur-md border-b border-slate-200 flex items-center gap-3 sm:gap-4 px-4 sm:px-6 lg:px-8 py-3.5 sticky top-0 z-30 flex-shrink-0">

      {/* Hamburger */}
      {onMenuClick && (
        <button
          onClick={onMenuClick}
          className="flex items-center justify-center p-2 rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 flex-shrink-0"
          aria-label="Ouvrir le menu de navigation"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
      )}

      {/* Logo */}
      <Link to={ROUTES.DASHBOARD} className="flex items-center gap-2 flex-shrink-0 group">
        <img src={logo} alt="EduConnect" className="w-8 h-8 rounded-full object-cover group-hover:scale-105 transition-transform" />
        <span className="hidden sm:inline font-extrabold text-base tracking-tight">
          <span className="text-slate-800">Edu</span>
          <span className="text-blue-600">Connect</span>
        </span>
      </Link>

      {/* Search */}
      <div className="flex-1 max-w-xl lg:max-w-2xl relative">
        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </span>
        <input
          type="text"
          placeholder="Rechercher universités, événements, étudiants..."
          className="w-full bg-slate-100/70 border border-slate-200/80 rounded-xl pl-10 pr-4 py-2.5 text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-blue-400 focus:ring-2 focus:ring-blue-400/20 transition duration-200"
        />
      </div>

      <div className="flex-1" />

      {/* Role badge */}
      {user && (
        <div className="hidden sm:flex items-center gap-1.5 border border-slate-200 bg-slate-50 rounded-full px-3 py-1.5 text-xs text-slate-600 font-semibold flex-shrink-0">
          <span>{roleEmoji}</span>
          <span>{roleLabel}</span>
        </div>
      )}

      {/* Notification bell */}
      <NotificationBell />

      {/* Avatar + menu */}
      {user && (
        <div className="relative group flex-shrink-0">
          <button
            className={`w-9 h-9 rounded-xl bg-gradient-to-tr ${user.avatarColor || 'from-blue-600 to-indigo-600'} flex items-center justify-center text-white font-bold text-sm shadow-md hover:ring-2 hover:ring-blue-300 transition cursor-pointer`}
            aria-label="Menu profil"
          >
            {user.avatar}
          </button>
          {/* Dropdown */}
          <div className="absolute right-0 top-11 w-48 bg-white border border-slate-200 rounded-2xl shadow-xl z-50 overflow-hidden hidden group-focus-within:block group-hover:block">
            <div className="px-4 py-3 border-b border-slate-100">
              <p className="font-bold text-slate-800 text-sm truncate">{user.prenom} {user.nom}</p>
              <p className="text-slate-500 text-xs">{user.email}</p>
            </div>
            <Link to={ROUTES.DASHBOARD} className="flex items-center gap-2 px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 transition">
              📊 Tableau de bord
            </Link>
            <Link to={ROUTES.SCHOOL_PUB} className="flex items-center gap-2 px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 transition">
              🏛️ Universités & Écoles
            </Link>
            <Link to={ROUTES.PROFILE} className="flex items-center gap-2 px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 transition">
              👤 Mon profil
            </Link>
            <Link to={ROUTES.NOTIFICATIONS} className="flex items-center gap-2 px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 transition">
              🔔 Notifications
            </Link>
            <hr className="border-slate-100" />
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-rose-600 hover:bg-rose-50 transition"
            >
              🚪 Se déconnecter
            </button>
          </div>
        </div>
      )}
    </header>
  )
}