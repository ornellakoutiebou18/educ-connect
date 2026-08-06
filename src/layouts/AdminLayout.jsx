import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import logo from '../assets/logo.png'
import { useAuthStore } from '../store/authStore'
import { useAuth } from '../hooks/useAuth'

const navItems = [
  { emoji: '📊', label: 'Tableau de bord',  to: '/admin'            },
  { emoji: '👥', label: 'Utilisateurs',      to: '/admin/users'      },
  { emoji: '🎉', label: 'Événements',         to: '/admin/events'     },
  { emoji: '🛡️', label: 'Modération',        to: '/admin/moderation' },
  { emoji: '📈', label: 'Statistiques',       to: '/admin/statistics' },
]

export default function AdminLayout({ children }) {
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const { user } = useAuth()
  const logout = useAuthStore(s => s.logout)

  const handleLogout = async () => {
    await logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="min-h-screen bg-slate-50 flex overflow-x-hidden relative font-sans">

      {/* ── Overlay ── */}
      <div
        className={`fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-40 transition-opacity duration-300 ${
          open ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        onClick={() => setOpen(false)}
        aria-hidden="true"
      />

      {/* ── ADMIN SIDEBAR ── */}
      <aside className={`fixed top-0 left-0 h-full w-72 bg-[#070B16] text-slate-100 z-50 flex flex-col
        transition-transform duration-300 ease-in-out border-r border-white/5
        ${open ? 'translate-x-0' : '-translate-x-full'}`}
      >
        {/* Logo */}
        <div className="flex items-center justify-between px-5 pt-6 pb-4 flex-shrink-0">
          <Link to="/admin" onClick={() => setOpen(false)} className="flex items-center gap-3">
            <img src={logo} alt="EduConnect" className="w-9 h-9 rounded-full bg-white p-0.5" />
            <span className="text-lg font-bold tracking-tight">
              <span className="text-white">Edu</span>
              <span className="text-blue-500">Connect</span>
            </span>
          </Link>
          <button onClick={() => setOpen(false)} className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/5 transition">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Admin badge */}
        <div className="mx-4 mb-4 bg-rose-600/15 border border-rose-500/20 rounded-xl px-3 py-2 flex items-center gap-2 flex-shrink-0">
          <span className="text-rose-400 text-sm">🛡️</span>
          <span className="text-rose-300 text-xs font-bold uppercase tracking-wider">Espace Administrateur</span>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-4 flex flex-col gap-1 overflow-y-auto pb-4">
          {navItems.map((item) => {
            const isActive = item.to === '/admin' ? pathname === '/admin' : pathname.startsWith(item.to)
            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition duration-150 ${
                  isActive
                    ? 'bg-blue-600/20 text-blue-400 border border-blue-500/20'
                    : 'text-slate-300 hover:text-white hover:bg-white/5 border border-transparent'
                }`}
              >
                <span className="text-base w-5 flex items-center justify-center">{item.emoji}</span>
                <span>{item.label}</span>
              </Link>
            )
          })}

          {/* Séparateur */}
          <div className="my-2 border-t border-white/5" />

          {/* Retour à l'accueil */}
          <Link
            to="/dashboard"
            onClick={() => setOpen(false)}
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-400 hover:text-white hover:bg-white/5 border border-transparent transition duration-150"
          >
            <span className="text-base w-5 flex items-center justify-center">🏠</span>
            <span>Retour à l'accueil</span>
          </Link>

          {/* Déconnexion */}
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-rose-400 hover:text-white hover:bg-rose-500/10 border border-transparent transition duration-150 w-full text-left"
          >
            <span className="text-base w-5 flex items-center justify-center">🚪</span>
            <span>Se déconnecter</span>
          </button>
        </nav>

        {/* Bottom admin card — données réelles */}
        <div className="p-4 border-t border-white/5 bg-[#050810] flex items-center gap-3 flex-shrink-0">
          <div className={`w-10 h-10 rounded-xl bg-gradient-to-tr ${user?.avatarColor || 'from-rose-600 to-red-600'} flex items-center justify-center text-white font-bold text-sm shadow-md`}>
            {user?.avatar || 'AD'}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-white text-sm font-semibold truncate">
              {user ? `${user.prenom} ${user.nom}` : 'Super Admin'}
            </p>
            <p className="text-rose-400 text-xs font-medium">Administrateur</p>
          </div>
        </div>
      </aside>


      {/* ── MAIN CONTENT ── */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen">

        {/* Topbar */}
        <header className="bg-white/80 backdrop-blur-md border-b border-slate-200 flex items-center gap-3 px-4 sm:px-6 lg:px-8 py-3.5 sticky top-0 z-30 flex-shrink-0">

          {/* Hamburger */}
          <button
            onClick={() => setOpen(true)}
            aria-label="Ouvrir le menu admin"
            className="flex items-center justify-center p-2 rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition flex-shrink-0"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>

          {/* Search bar */}
          <div className="flex-1 max-w-xl lg:max-w-2xl relative">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </span>
            <input
              type="text"
              placeholder="Rechercher utilisateurs, écoles, événements..."
              className="w-full bg-slate-100/70 border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-rose-400 focus:ring-2 focus:ring-rose-400/20 transition"
            />
          </div>

          <div className="flex-1" />

          {/* Admin badge */}
          <div className="hidden sm:flex items-center gap-2 border border-rose-200 bg-rose-50 rounded-full px-3 py-1.5 text-xs text-rose-700 font-semibold flex-shrink-0">
            🛡️ Administrateur
          </div>

          {/* Bell */}
          <button className="w-9 h-9 rounded-xl border border-slate-200/80 bg-white flex items-center justify-center hover:bg-slate-50 transition relative" aria-label="Notifications">
            <svg className="w-5 h-5 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
            </svg>
            <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-rose-500 rounded-full ring-2 ring-white" />
          </button>

          {/* Avatar cliquable pour retour à l'accueil */}
          <Link
            to="/dashboard"
            title="Retour à l'accueil"
            className={`w-9 h-9 rounded-xl bg-gradient-to-tr ${user?.avatarColor || 'from-rose-600 to-red-600'} flex items-center justify-center text-white font-bold text-sm shadow-md cursor-pointer hover:ring-2 hover:ring-rose-300 transition`}
          >
            {user?.avatar || 'AD'}
          </Link>
        </header>

      {/* Page content */}
      <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 overflow-y-auto">
        {/* Bannière mode démo — données mockées (A1) */}
        <div className="mb-5 bg-amber-50 border border-amber-200 rounded-2xl px-4 py-3 flex items-start gap-3">
          <span className="text-lg flex-shrink-0 mt-0.5">🧪</span>
          <div className="min-w-0">
            <p className="font-extrabold text-amber-800 text-sm">Mode démo — données de démonstration</p>
            <p className="text-amber-700 text-xs mt-0.5 leading-relaxed">
              Cette interface d'administration n'est pas encore connectée à une API réelle.
              Les chiffres et listes affichés ici sont fictifs. Le branchement API admin est planifié dans une phase ultérieure.
            </p>
          </div>
        </div>

        <div className="max-w-7xl mx-auto w-full">
          {children}
        </div>
      </main>
      </div>
    </div>
  )
}
