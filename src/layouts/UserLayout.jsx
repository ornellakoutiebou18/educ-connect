import { useState } from 'react'
import { useLocation } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import iconBachelier  from '../assets/icon-bachelier.png'

export default function UserLayout({ children }) {
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()

  return (
    <div className="min-h-screen bg-gray-50 flex overflow-x-hidden relative">

      {/* Reusable Sidebar */}
      <Sidebar isOpen={open} onClose={() => setOpen(false)} />


      {/* ══════════════════════════════════
          PANNEAU PRINCIPAL
      ══════════════════════════════════ */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen">

        {/* ── TOPBAR PROFESSIONNEL ──
            Barre de recherche large et centrée,
            actions à droite, hamburger à gauche.
        ── */}
        <header className="
          bg-white border-b border-gray-200
          flex items-center gap-3 sm:gap-4
          px-3 sm:px-6 lg:px-8 py-3
          sticky top-0 z-10 flex-shrink-0
        ">

          {/* Hamburger animé — toujours à gauche */}
          <button
            onClick={() => setOpen(!open)}
            className="w-9 h-9 flex flex-col justify-center items-center gap-1.5 rounded-lg hover:bg-gray-100 transition flex-shrink-0"
            aria-label={open ? 'Fermer le menu' : 'Ouvrir le menu'}
          >
            <span className={`block w-5 h-0.5 bg-gray-700 rounded transition-all duration-300 ${open ? 'rotate-45 translate-y-2' : ''}`} />
            <span className={`block w-5 h-0.5 bg-gray-700 rounded transition-all duration-300 ${open ? 'opacity-0' : ''}`} />
            <span className={`block w-5 h-0.5 bg-gray-700 rounded transition-all duration-300 ${open ? '-rotate-45 -translate-y-2' : ''}`} />
          </button>

          {/* ── BARRE DE RECHERCHE LARGE ──
              flex-1 avec max-w pour qu'elle prenne
              la majorité de l'espace disponible.
          ── */}
          <div className="flex-1 max-w-xl lg:max-w-2xl relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
              🔍
            </span>
            <input
              type="text"
              placeholder="Rechercher universités, étudiants, événements..."
              className="
                w-full bg-gray-50 border border-gray-200 rounded-2xl
                pl-11 pr-5 py-2.5
                text-sm text-gray-700 placeholder-gray-400
                focus:outline-none focus:ring-2 focus:ring-blue-300
                focus:bg-white focus:border-blue-300
                transition duration-200
              "
            />
          </div>

          {/* Spacer */}
          <div className="flex-1" />

          {/* Badge rôle — masqué sur très petit écran */}
          <div className="hidden sm:flex items-center gap-2 border border-gray-200 rounded-full px-3 py-2 text-xs text-gray-600 font-medium flex-shrink-0 hover:bg-gray-50 transition cursor-pointer">
            <img src={iconBachelier} alt="" className="w-4 h-4 object-contain" />
            Bachelier
          </div>

          {/* Cloche */}
          <button className="w-9 h-9 rounded-full border border-gray-200 flex items-center justify-center hover:bg-gray-100 transition flex-shrink-0 text-base relative">
            🔔
            {/* Pastille de notification */}
            <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white" />
          </button>

          {/* Avatar utilisateur */}
          <div className="w-9 h-9 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold text-sm flex-shrink-0 cursor-pointer hover:ring-2 hover:ring-blue-300 transition">
            A
          </div>
        </header>

        {/* Contenu de la page */}
        <main className="flex-1 px-3 sm:px-5 md:px-7 lg:px-10 xl:px-14 py-4 sm:py-6 overflow-y-auto">
          <div className="max-w-6xl mx-auto w-full">
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}