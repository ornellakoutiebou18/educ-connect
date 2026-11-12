import { useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import logo from '../assets/logo.png'
import iconSchool from '../assets/icon-school.png'
import iconEtudiant from '../assets/icon-etudiant.png'

export default function Sidebar({ isOpen, onClose }) {
  const { pathname } = useLocation()
  const { user, isAdmin, isEtudiant, isBachelier } = useAuth()

  const roleLabel = isBachelier ? 'Bachelier' : isEtudiant ? 'Étudiant' : isAdmin ? 'Admin' : ''
  const roleColor = isBachelier ? 'text-blue-400' : isEtudiant ? 'text-emerald-400' : 'text-rose-400'

  // Navigation dynamique selon le rôle
  const navGroups = [
    {
      section: 'ACCUEIL',
      items: [
        { emoji: '📊', label: 'Tableau de bord', to: '/dashboard' },
      ],
    },
    {
      section: 'EXPLORER',
      items: [
        { icon: iconSchool, label: 'Universités & Écoles', to: '/school-pub' },
        { emoji: '🎉', label: 'Événements', to: '/events' },
      ],
    },
    {
      section: 'COMMUNAUTÉS',
      items: [
        ...(isBachelier || isEtudiant ? [{ icon: iconEtudiant, label: 'Bacheliers', to: '/community/bacheliers' }] : []),
        ...(isEtudiant ? [{ emoji: '📚', label: 'Étudiants', to: '/community/etudiants' }] : []),
        ...(!isBachelier && !isEtudiant ? [{ icon: iconEtudiant, label: 'Communauté', to: '/community/bacheliers' }] : []),
      ],
    },
    {
      section: 'MESSAGERIE',
      items: [
        { emoji: '💬', label: 'Chat Privé', to: '/chat' },
        { emoji: '✉️', label: 'Invitations', to: '/chat/invitations' },
      ],
    },
    ...(isAdmin ? [{
      section: 'ADMINISTRATION',
      items: [
        { emoji: '🛡️', label: 'Dashboard Admin', to: '/admin' },
        { emoji: '👥', label: 'Utilisateurs', to: '/admin/users' },
        { emoji: '🏫', label: 'Établissements', to: '/admin/schools' },
      ],
    }] : []),
  ]

  // Handle Escape key to close the sidebar
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  // Prevent body scroll when sidebar is open
  useEffect(() => {
    if (isOpen) {
      document.body.classList.add('overflow-hidden')
    } else {
      document.body.classList.remove('overflow-hidden')
    }
    return () => document.body.classList.remove('overflow-hidden')
  }, [isOpen])

  return (
    <>
      {/* ── Backdrop Overlay ── */}
      <div
        className={`fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-40 transition-opacity duration-300 ease-in-out ${
          isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        onClick={onClose}
        aria-hidden="true"
      />

      {/* ── Sidebar Container ── */}
      <aside
        id="main-sidebar"
        role="navigation"
        aria-label="Navigation principale"
        aria-hidden={!isOpen}
        className={`fixed top-0 left-0 h-full w-[280px] sm:w-[320px] bg-[#070B16] text-slate-100 z-50 flex flex-col transition-transform duration-300 ease-in-out border-r border-white/5 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Top Header Section */}
        <div className="flex items-center justify-between px-5 pt-6 pb-4 flex-shrink-0">
          <Link
            to="/dashboard"
            onClick={onClose}
            className="flex items-center gap-3 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-lg p-1"
          >
            <img
              src={logo}
              alt="EduConnect"
              className="w-9 h-9 rounded-full bg-white p-0.5 flex-shrink-0 group-hover:scale-105 transition-transform duration-200"
            />
            <span className="text-lg font-bold tracking-tight">
              <span className="text-white">Edu</span>
              <span className="text-blue-500">Connect</span>
            </span>
          </Link>

          {/* Close Sidebar Button (X) */}
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition"
            aria-label="Fermer le menu"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        {/* Dashboard Link / Button */}
        <div className="px-4 mb-4 flex-shrink-0">
          <Link
            to="/dashboard"
            onClick={onClose}
            className={`flex items-center justify-center font-semibold text-sm rounded-xl py-3 px-4 transition duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
              pathname === '/dashboard'
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/10'
                : 'bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white'
            }`}
          >
            Tableau de bord
          </Link>
        </div>

        {/* Navigation Section */}
        <nav className="flex-1 px-4 flex flex-col gap-6 overflow-y-auto pb-4 scrollbar-thin scrollbar-thumb-white/10">
          {navGroups.map((group) => (
            <div key={group.section} className="flex flex-col gap-1.5">
              <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest px-2 mb-1">
                {group.section}
              </p>
              {group.items.map((item) => {
                const isActive = pathname === item.to
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={onClose}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                      isActive
                        ? 'bg-blue-600/20 text-blue-400 border border-blue-500/20'
                        : 'text-slate-300 hover:text-white hover:bg-white/5 border border-transparent'
                    }`}
                  >
                    {item.icon ? (
                      <img
                        src={item.icon}
                        alt=""
                        className="w-5 h-5 object-contain flex-shrink-0"
                      />
                    ) : (
                      <span className="text-base flex-shrink-0 w-5 h-5 flex items-center justify-center">
                        {item.emoji}
                      </span>
                    )}
                    <span>{item.label}</span>
                  </Link>
                )
              })}
            </div>
          ))}

          {/* Account Group */}
          <div className="flex flex-col gap-1.5 mt-auto">
            <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest px-2 mb-1">
              Mon compte
            </p>
            <Link
              to="/profile"
              onClick={onClose}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                pathname === '/profile'
                  ? 'bg-blue-600/20 text-blue-400 border border-blue-500/20'
                  : 'text-slate-300 hover:text-white hover:bg-white/5 border border-transparent'
              }`}
            >
              <span className="text-base flex-shrink-0 w-5 h-5 flex items-center justify-center">👤</span>
              <span>Mon profil</span>
            </Link>
            <Link
              to="/"
              onClick={onClose}
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-slate-300 hover:text-white hover:bg-white/5 transition duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            >
              <span className="text-base flex-shrink-0 w-5 h-5 flex items-center justify-center">🏠</span>
              <span>Retour à l'accueil</span>
            </Link>
          </div>
        </nav>

        {/* User Card - Bottom Section */}
        {user && (
          <Link
            to="/profile"
            onClick={onClose}
            className="p-4 border-t border-white/5 bg-[#050810] flex items-center gap-3 flex-shrink-0 hover:bg-white/5 transition-colors group"
          >
            <div className={`w-10 h-10 rounded-xl bg-gradient-to-tr ${user.avatarColor || 'from-blue-600 to-indigo-600'} flex items-center justify-center text-white font-bold text-sm shadow-md group-hover:ring-2 group-hover:ring-blue-400/40 transition`}>
              {user.avatar || (user.prenom ? user.prenom.charAt(0).toUpperCase() : '?')}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-white text-sm font-semibold truncate leading-none mb-1">
                {user.prenom} {user.nom}
              </p>
              <p className={`${roleColor} text-xs font-medium`}>{roleLabel}</p>
            </div>
            <span className="text-slate-500 text-xs group-hover:text-slate-300 transition flex-shrink-0">→</span>
          </Link>
        )}
      </aside>
    </>
  )
}
