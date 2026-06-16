import { useState } from 'react'
import { Link } from 'react-router-dom'
import Sidebar from '../../components/Sidebar'
import logo from '../../assets/logo.png'
import iconBachelier from '../../assets/icon-bachelier.png'
import iconSchool from '../../assets/icon-school.png'

const stats = [
  { icon: '🏫', value: 2, label: 'Universités consultées', color: 'text-blue-600', bg: 'bg-blue-50', border: 'border-blue-100' },
  { icon: '🎉', value: 3, label: 'Événements à venir', color: 'text-indigo-600', bg: 'bg-indigo-50', border: 'border-indigo-100' },
  { icon: '💬', value: 10, label: 'Discussions actives', color: 'text-teal-600', bg: 'bg-teal-50', border: 'border-teal-100' },
  { icon: '✉️', value: 2, label: 'Invitations de chat', color: 'text-rose-600', bg: 'bg-rose-50', border: 'border-rose-100' },
]

export default function DashboardPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [quickReply, setQuickReply] = useState('')

  return (
    <div className="min-h-screen bg-slate-50 flex overflow-x-hidden relative font-sans">
      {/* ── Reusable Sidebar Component ── */}
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* ── Main Content Area ── */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        {/* ── Fixed Header ── */}
        <header className="bg-white/80 backdrop-blur-md border-b border-slate-200 flex items-center justify-between gap-4 px-4 sm:px-6 lg:px-8 py-3.5 sticky top-0 z-30 flex-shrink-0">
          
          {/* Hamburger Menu Trigger Button (Always visible on all screen sizes) */}
          <button
            onClick={() => setSidebarOpen(true)}
            className="flex items-center justify-center p-2 rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 flex-shrink-0"
            aria-expanded={sidebarOpen}
            aria-controls="main-sidebar"
            aria-label="Ouvrir le menu de navigation"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 6h16M4 12h16M4 18h16"
              />
            </svg>
          </button>

          {/* Search Bar */}
          <div className="flex-1 max-w-xs sm:max-w-sm md:max-w-md relative">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 flex items-center justify-center pointer-events-none" aria-hidden="true">
              <svg
                className="w-4 h-4 text-slate-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </span>
            <input
              type="text"
              placeholder="Rechercher universités, cours..."
              className="w-full bg-slate-100/70 border border-slate-200/80 rounded-xl pl-10 pr-4 py-2 text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-blue-400 focus:ring-2 focus:ring-blue-400/20 transition duration-200"
            />
          </div>

          {/* Right Align Actions */}
          <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
            {/* Bachelier Badge (Hidden on mobile) */}
            <div className="hidden sm:flex items-center gap-1.5 border border-slate-200 bg-slate-50 rounded-full px-3 py-1.5 text-xs text-slate-600 font-semibold shadow-2xs">
              <img src={iconBachelier} alt="" className="w-4 h-4 object-contain" />
              <span>Bachelier</span>
            </div>

            {/* Notification Bell */}
            <button
              className="w-9 h-9 rounded-xl border border-slate-200/80 bg-white flex items-center justify-center hover:bg-slate-50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 relative cursor-pointer"
              aria-label="Notifications"
            >
              <svg
                className="w-5 h-5 text-slate-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
                />
              </svg>
              {/* Notification Badge Dot */}
              <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-rose-500 rounded-full ring-2 ring-white" />
            </button>

            {/* User Avatar */}
            <div
              className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white font-bold text-sm shadow-md hover:ring-2 hover:ring-blue-300 transition duration-150 cursor-pointer"
              role="img"
              aria-label="Profil de Alima"
            >
              A
            </div>
          </div>
        </header>

        {/* ── Main Content Area ── */}
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 overflow-y-auto">
          <div className="max-w-6xl mx-auto flex flex-col gap-6">

            {/* ── Hero Welcome Banner ── */}
            <section className="relative bg-gradient-to-br from-slate-900 via-indigo-950 to-blue-950 text-white rounded-3xl p-6 sm:p-8 md:p-10 shadow-lg border border-indigo-950/30 overflow-hidden">
              {/* Mesh decoration glow */}
              <div className="absolute top-[-50%] right-[-10%] w-[350px] h-[350px] bg-blue-500/20 rounded-full blur-[80px] pointer-events-none" />
              <div className="absolute bottom-[-40%] left-[10%] w-[300px] h-[300px] bg-indigo-600/15 rounded-full blur-[80px] pointer-events-none" />

              <div className="relative z-10 flex flex-col gap-4">
                {/* Bachelier Tag */}
                <span className="w-fit bg-blue-500/10 border border-blue-400/25 text-blue-300 text-xs font-semibold px-3 py-1 rounded-full">
                  Bachelier
                </span>

                <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-white leading-tight">
                  Bienvenue, futur étudiant !
                </h1>
                
                <p className="text-slate-300 text-sm sm:text-base max-w-xl leading-relaxed">
                  Explorez les universités adaptées à votre parcours, échangez vos questions au sein des communautés et découvrez l'agenda des événements clés.
                </p>

                {/* Main Quick Action Links */}
                <div className="flex flex-wrap gap-2.5 sm:gap-3 mt-2">
                  <Link
                    to="/school-pub"
                    className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-semibold text-xs sm:text-sm px-4.5 py-2.5 rounded-xl transition duration-200 shadow-md shadow-blue-600/20 flex items-center gap-2"
                  >
                    <span>🌍</span> Explorer
                  </Link>
                  <Link
                    to="/community"
                    className="bg-white/10 hover:bg-white/15 text-white font-semibold text-xs sm:text-sm px-4.5 py-2.5 rounded-xl transition duration-200 border border-white/10 backdrop-blur-xs flex items-center gap-2"
                  >
                    <span>👥</span> Communautés
                  </Link>
                  <Link
                    to="/events"
                    className="bg-white/10 hover:bg-white/15 text-white font-semibold text-xs sm:text-sm px-4.5 py-2.5 rounded-xl transition duration-200 border border-white/10 backdrop-blur-xs flex items-center gap-2"
                  >
                    <span>🎉</span> Événements
                  </Link>
                </div>
              </div>
            </section>

            {/* ── Stats Grid (Transition: 4 -> 2 -> 1 column) ── */}
            <section aria-label="Statistiques du tableau de bord" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
              {stats.map((stat, i) => (
                <div
                  key={i}
                  className="bg-white rounded-2xl p-5 border border-slate-100 shadow-2xs flex items-center gap-4 hover:shadow-xs transition-shadow duration-200"
                >
                  <div className={`w-12 h-12 rounded-xl ${stat.bg} ${stat.border} border flex items-center justify-center text-2xl flex-shrink-0`}>
                    {stat.icon}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className={`text-2xl sm:text-3xl font-extrabold tracking-tight ${stat.color} leading-none mb-1`}>
                      {stat.value}
                    </p>
                    <p className="text-slate-500 text-xs font-medium truncate">
                      {stat.label}
                    </p>
                  </div>
                </div>
              ))}
            </section>

            {/* ── Desktop 2-Column Grid (Grid: 1 col on mobile -> 2 col on md/lg desktop) ── */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

              {/* ── LEFT COLUMN ── */}
              <div className="flex flex-col gap-6">

                {/* Card: Community */}
                <section className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-100 shadow-2xs flex flex-col gap-4">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <h2 className="font-extrabold text-slate-800 text-base sm:text-lg flex items-center gap-2">
                      <span className="text-indigo-500 text-lg">💬</span> Communautés actives
                    </h2>
                    <Link
                      to="/community"
                      className="text-blue-600 hover:text-blue-700 text-xs font-semibold hover:underline"
                    >
                      Voir tout
                    </Link>
                  </div>

                  {/* Discussion Preview Block */}
                  <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 flex flex-col gap-3 hover:border-slate-200 transition-colors duration-200">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="bg-indigo-100 text-indigo-700 text-[10px] font-bold px-2 py-0.5 rounded-full">
                          orientation
                        </span>
                        <span className="text-slate-400 text-xs">il y a 2h</span>
                      </div>
                      <span className="text-slate-500 text-xs font-medium bg-slate-200/50 px-2 py-0.5 rounded-md">
                        par Alima
                      </span>
                    </div>

                    <p className="text-slate-800 text-sm font-semibold leading-snug">
                      Qui peut m'expliquer la différence entre une licence générale et un BUT (Bachelor Universitaire de Technologie) ?
                    </p>

                    <div className="flex items-center justify-between border-t border-slate-200/60 pt-2.5 mt-1">
                      <span className="text-slate-500 text-xs font-semibold flex items-center gap-1">
                        💬 22 réponses
                      </span>
                      <span className="text-emerald-600 text-xs font-bold flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full inline-block animate-ping" />
                        Discussion active
                      </span>
                    </div>
                  </div>

                  {/* Textarea quick reply */}
                  <div className="flex flex-col gap-2.5 mt-2">
                    <label htmlFor="quick-reply-textarea" className="text-slate-600 font-semibold text-xs">
                      Partager votre réponse rapide :
                    </label>
                    <textarea
                      id="quick-reply-textarea"
                      value={quickReply}
                      onChange={(e) => setQuickReply(e.target.value)}
                      placeholder="Écrivez votre réponse ou retour d'expérience..."
                      rows={3}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-400/25 transition duration-200 resize-none"
                    />
                    <div className="flex items-center justify-between gap-3 pt-1">
                      <button className="flex items-center text-slate-500 hover:text-slate-800 bg-slate-100 hover:bg-slate-200 px-3 py-2 rounded-xl text-xs font-bold transition duration-150">
                        <svg className="w-4 h-4 mr-1.5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                        </svg>
                        Fichier
                      </button>
                      <button className="bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs sm:text-sm px-5 py-2 rounded-xl transition duration-150 shadow-md shadow-blue-500/10">
                        Publier
                      </button>
                    </div>
                  </div>
                </section>

                {/* Card: School Pub */}
                <section className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-100 shadow-2xs flex flex-col gap-4">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <h2 className="font-extrabold text-slate-800 text-base sm:text-lg flex items-center gap-2">
                      <span className="text-blue-500 text-lg">🌍</span> School Pub & Partenaires
                    </h2>
                    <Link
                      to="/school-pub"
                      className="text-blue-600 hover:text-blue-700 text-xs font-semibold hover:underline"
                    >
                      Découvrir
                    </Link>
                  </div>

                  <div className="flex flex-col gap-3">
                    {[
                      { icon: iconSchool, nom: 'BIT - Burkina Institute of Technology', desc: 'Burkina Institute of Technology — Université privée de pointe à Koudougou.', link: '/school-pub' },
                      { icon: iconSchool, nom: 'UNZ - Université Norbert Zongo', desc: 'Université Norbert Zongo (UNZ) — Institution d\'enseignement public de référence.', link: '/school-pub' },
                    ].map((school, idx) => (
                      <Link
                        key={idx}
                        to={school.link}
                        className="flex items-center gap-3 p-3 rounded-2xl hover:bg-slate-50 transition duration-200 border border-slate-100 hover:border-slate-200 group"
                      >
                        <img
                          src={school.icon}
                          alt={school.nom}
                          className="w-10 h-10 object-contain rounded-lg bg-slate-100 p-1 flex-shrink-0 group-hover:scale-105 transition-transform duration-200"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="font-bold text-slate-800 text-sm group-hover:text-blue-600 transition-colors truncate">
                            {school.nom}
                          </p>
                          <p className="text-slate-400 text-xs truncate">
                            {school.desc}
                          </p>
                        </div>
                        <span className="text-slate-300 group-hover:text-blue-500 transition-colors text-xs font-bold pr-1">
                          ➔
                        </span>
                      </Link>
                    ))}
                  </div>
                </section>

              </div>

              {/* ── RIGHT COLUMN ── */}
              <div className="flex flex-col gap-6">

                {/* Card: Upcoming events */}
                <section className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-100 shadow-2xs flex flex-col gap-4">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <h2 className="font-extrabold text-slate-800 text-base sm:text-lg flex items-center gap-2">
                      <span className="text-indigo-500 text-lg">🎉</span> Prochains événements
                    </h2>
                    <Link
                      to="/events"
                      className="text-blue-600 hover:text-blue-700 text-xs font-semibold hover:underline"
                    >
                      Voir tout
                    </Link>
                  </div>

                  <div className="border border-slate-100 rounded-2xl p-4 flex gap-3.5 hover:border-slate-200 transition-colors duration-200">
                    {/* Mini Calendar Icon Sheet */}
                    <div className="w-12 h-14 bg-indigo-50 rounded-xl flex flex-col overflow-hidden text-center border border-indigo-100 flex-shrink-0" aria-hidden="true">
                      <span className="bg-indigo-600 text-white text-[9px] font-bold py-0.5 uppercase tracking-wider">
                        Mars
                      </span>
                      <span className="text-indigo-800 font-extrabold text-lg flex-1 flex items-center justify-center leading-none">
                        15
                      </span>
                    </div>

                    <div className="min-w-0 flex-1 flex flex-col justify-center">
                      <div className="flex items-center gap-2 mb-1.5">
                        <span className="bg-blue-100 text-blue-800 text-[10px] font-bold px-2 py-0.5 rounded-md">
                          JPO
                        </span>
                        <span className="text-slate-400 text-xs">Ouvert aux bacheliers</span>
                      </div>
                      <h3 className="text-slate-800 font-bold text-sm sm:text-base leading-snug">
                        Journée Portes Ouvertes — Université Norbert Zongo (UO)
                      </h3>
                      <div className="flex items-center gap-3 flex-wrap text-slate-500 text-xs mt-2">
                        <span className="flex items-center gap-1">
                          📍 Campus UNZ / KDG
                        </span>
                        <span className="flex items-center gap-1">
                          🕗 08h00 - 16h00
                        </span>
                      </div>
                    </div>
                  </div>
                </section>

                {/* Card: Chat invitations */}
                <section className="bg-blue-50/60 rounded-3xl p-5 sm:p-6 border border-blue-100/70 shadow-2xs flex flex-col gap-4">
                  <div className="flex items-center justify-between border-b border-blue-100/60 pb-3">
                    <h2 className="font-extrabold text-blue-900 text-base sm:text-lg flex items-center gap-2">
                      <span className="text-blue-600 text-lg">✉️</span> Invitations de chat
                    </h2>
                    <span className="bg-blue-200/70 text-blue-800 text-xs font-bold px-2.5 py-0.5 rounded-full">
                      2 Nouvelles
                    </span>
                  </div>

                  <div className="flex items-start gap-3.5 bg-white border border-blue-100/30 rounded-2xl p-4 shadow-3xs">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white font-bold text-sm shadow-md flex-shrink-0">
                      I
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <p className="font-bold text-slate-800 text-sm">Ibrahim</p>
                        <span className="text-blue-500 text-[10px] font-semibold bg-blue-50 px-2 py-0.5 rounded-md">
                          Étudiant L3 (BIT)
                        </span>
                      </div>
                      <p className="text-slate-600 text-xs sm:text-sm line-clamp-2 leading-relaxed">
                        Bonjour Alima, j'ai vu tes questions sur la communauté. Je suis en L3 à BIT, si tu as besoin d'aide n'hésite pas !
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-2 mt-2">
                    <Link
                      to="/invitations"
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold text-center text-xs sm:text-sm py-2.5 rounded-xl transition duration-150 shadow-md shadow-blue-500/10 flex items-center justify-center gap-2"
                    >
                      Répondre aux invitations
                    </Link>
                  </div>
                </section>

              </div>

            </div>

          </div>
        </main>
      </div>
    </div>
  )
}