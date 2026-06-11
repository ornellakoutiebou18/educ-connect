import { useState } from 'react'
import UserLayout from '../../layouts/UserLayout'

const tabs = ['informations', 'Notifications', 'Activité']

/* Notifications avec toggle */
const notifItems = [
  {
    id: 'communaute',
    emoji: '💬',
    titre: 'Communauté',
    desc: 'Réponses et mentions @',
    defaut: true,
  },
  {
    id: 'evenements',
    emoji: '🎉',
    titre: 'Événements',
    desc: 'Rappels et nouvelles dates',
    defaut: true,
  },
  {
    id: 'invitations',
    emoji: '✉️',
    titre: 'Invitations de chat',
    desc: 'Nouvelles demandes de contact',
    defaut: true,
  },
  {
    id: 'email',
    emoji: '📧',
    titre: 'Notifications email',
    desc: 'En plus des notifications in-app (désactivé)',
    defaut: false,
  },
]

export default function ProfilePage() {
  const [activeTab, setActiveTab] = useState('informations')

  /* Formulaire infos */
  const [form, setForm] = useState({
    prenom:    'Amadou',
    nom:       'Traore',
    email:     'amadou.traore@gmail.com',
    telephone: '+22606092915',
    ville:     'Ouagadougou',
  })

  /* Toggles notifications */
  const [notifs, setNotifs] = useState(
    Object.fromEntries(notifItems.map((n) => [n.id, n.defaut]))
  )

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const toggleNotif = (id) => {
    setNotifs((prev) => ({ ...prev, [id]: !prev[id] }))
  }

  return (
    <UserLayout>
      <div className="flex flex-col gap-4 sm:gap-5">

        {/* ── CARTE PROFIL (header sombre) ── */}
        <div className="bg-[#0B0F1A] rounded-2xl p-4 sm:p-6 text-white">
          <div className="flex items-start justify-between gap-3 flex-wrap">

            {/* Avatar + Infos — à gauche */}
            <div className="flex items-center gap-3 sm:gap-4 flex-1 min-w-0">
              {/* Avatar */}
              <div className="
                w-12 h-12 sm:w-16 sm:h-16
                rounded-full bg-blue-600
                flex items-center justify-center
                text-white font-extrabold text-xl sm:text-2xl
                flex-shrink-0
              ">
                A
              </div>
              <div className="min-w-0">
                {/* Badges */}
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  <span className="bg-blue-500/30 text-blue-300 text-[10px] sm:text-xs font-bold px-2.5 py-1 rounded-full">
                    Bachelier
                  </span>
                  <span className="bg-green-500/30 text-green-300 text-[10px] sm:text-xs font-bold px-2.5 py-1 rounded-full">
                    verifier
                  </span>
                </div>
                <h1 className="text-base sm:text-xl font-extrabold text-white truncate">
                  Amadou Traoré
                </h1>
                <p className="text-gray-400 text-[11px] sm:text-sm mt-0.5 leading-snug">
                  Bac D Mention Bien Lycee Provincial<br className="hidden sm:block" /> Koudougou
                </p>
              </div>
            </div>

            {/* Bouton Modifier — toujours à droite */}
            <button className="
              bg-white text-gray-900 font-bold text-xs sm:text-sm
              px-4 sm:px-6 py-2 sm:py-2.5 rounded-xl
              hover:bg-gray-100 transition flex-shrink-0
            ">
              Modifier
            </button>
          </div>
        </div>

        {/* ── ONGLETS ── */}
        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
          <div className="flex overflow-x-auto">
            {tabs.map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`
                  flex-1 min-w-[100px] whitespace-nowrap
                  py-3 sm:py-4 px-4 sm:px-6
                  text-xs sm:text-sm font-semibold
                  transition border-b-2
                  ${activeTab === tab
                    ? 'text-blue-600 border-blue-600 bg-blue-50/50'
                    : 'text-gray-500 border-transparent hover:text-gray-700 hover:bg-gray-50'}
                `}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* ══ ONGLET INFORMATIONS ══ */}
        {activeTab === 'informations' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

            {/* ── Informations personnelles ── */}
            <div className="bg-white rounded-2xl p-4 sm:p-5 border border-gray-100 flex flex-col gap-4">
              <h2 className="font-extrabold text-gray-900 text-sm sm:text-base flex items-center gap-2">
                👤 Informations personnelles
              </h2>

              {/* Champs du formulaire */}
              {[
                { name: 'prenom',    label: 'Prénom',    type: 'text'  },
                { name: 'nom',       label: 'Nom',       type: 'text'  },
                { name: 'email',     label: 'Email',     type: 'email' },
                { name: 'telephone', label: 'Téléphone', type: 'tel'   },
                { name: 'ville',     label: 'Ville',     type: 'text'  },
              ].map((field) => (
                <div key={field.name} className="flex flex-col gap-1.5">
                  <label className="text-blue-600 text-xs font-bold">
                    {field.label}
                  </label>
                  <input
                    type={field.type}
                    name={field.name}
                    value={form[field.name]}
                    onChange={handleChange}
                    className="
                      w-full bg-gray-50 border border-gray-200 rounded-xl
                      px-4 py-2.5 text-sm text-gray-800
                      focus:outline-none focus:ring-2 focus:ring-blue-300
                      focus:bg-white transition
                    "
                  />
                </div>
              ))}
            </div>

            {/* ── Préférences de notification ── */}
            <div className="bg-white rounded-2xl p-4 sm:p-5 border border-gray-100 flex flex-col gap-4">
              <h2 className="font-extrabold text-gray-900 text-sm sm:text-base flex items-center gap-2">
                🔔 Préférences de notification
              </h2>

              <hr className="border-gray-100" />

              {/* Liste des toggles */}
              <div className="flex flex-col gap-4">
                {notifItems.map((item) => (
                  <div key={item.id}
                    className="flex items-center justify-between gap-3">

                    {/* Label — à gauche */}
                    <div className="flex items-start gap-2 flex-1 min-w-0">
                      <span className="text-base flex-shrink-0 mt-0.5">{item.emoji}</span>
                      <div className="min-w-0">
                        <p className="text-gray-900 font-bold text-xs sm:text-sm leading-tight">
                          {item.titre}
                        </p>
                        <p className="text-gray-500 text-[10px] sm:text-xs leading-tight mt-0.5">
                          {item.desc}
                        </p>
                      </div>
                    </div>

                    {/* Toggle — toujours à droite */}
                    <button
                      onClick={() => toggleNotif(item.id)}
                      className={`
                        relative flex-shrink-0
                        w-11 h-6 rounded-full transition-colors duration-300
                        ${notifs[item.id] ? 'bg-green-500' : 'bg-gray-300'}
                      `}
                      aria-label={`Toggle ${item.titre}`}
                    >
                      <span className={`
                        absolute top-0.5 w-5 h-5 bg-white rounded-full
                        shadow transition-transform duration-300
                        ${notifs[item.id] ? 'translate-x-5' : 'translate-x-0.5'}
                      `} />
                    </button>
                  </div>
                ))}
              </div>

              {/* Bouton Sauvegarder — en bas à droite */}
              <div className="flex justify-end mt-2">
                <button className="
                  bg-blue-600 hover:bg-blue-700 active:bg-blue-800
                  text-white font-bold text-sm
                  px-8 py-3 rounded-xl transition
                ">
                  Sauvegarder
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ══ ONGLET NOTIFICATIONS ══ */}
        {activeTab === 'Notifications' && (
          <div className="bg-white rounded-2xl p-6 border border-gray-100 text-center">
            <p className="text-gray-400 text-sm">Aucune notification pour le moment</p>
          </div>
        )}

        {/* ══ ONGLET ACTIVITÉ ══ */}
        {activeTab === 'Activité' && (
          <div className="bg-white rounded-2xl p-6 border border-gray-100 text-center">
            <p className="text-gray-400 text-sm">Aucune activité récente</p>
          </div>
        )}

      </div>
    </UserLayout>
  )
}