import { useState } from 'react'
import UserLayout from '../../layouts/UserLayout'
import iconSchool from '../../assets/icon-school.png'

const categories  = ['Tous', 'JPO', 'Conference', 'Competition', 'Forum', 'Culturel']
const vues        = ['Liste', 'Calendrier']

export default function EventsPage() {
  const [categorie, setCategorie] = useState('Tous')
  const [vue,       setVue]       = useState('Liste')
  const [participe, setParticipe] = useState(false)
  const [commentaire, setCommentaire] = useState('')

  const participants    = 680
  const maxParticipants = 1000
  const pourcentage     = Math.round((participants / maxParticipants) * 100)

  return (
    <UserLayout>
      <div className="flex flex-col gap-4 sm:gap-5">

        {/* ── EN-TÊTE + TOGGLE VUE ── */}
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-gray-900 flex items-center gap-2">
              🎉 Événements & Activités
            </h1>
            <p className="text-gray-500 text-xs sm:text-sm mt-0.5">
              Portes ouvertes, conférences, hackathons, événements culturels
            </p>
          </div>
          {/* Toggle Liste/Calendrier — toujours à droite */}
          <div className="flex gap-1.5 flex-shrink-0">
            {vues.map((v) => (
              <button
                key={v}
                onClick={() => setVue(v)}
                className={`
                  px-3 sm:px-5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition
                  ${vue === v
                    ? 'bg-blue-600 text-white'
                    : 'bg-white border border-gray-200 text-gray-600 hover:bg-blue-50'}
                `}
              >
                {v}
              </button>
            ))}
          </div>
        </div>

        {/* ── FILTRES CATÉGORIES ── */}
        <div className="flex gap-1.5 sm:gap-2 flex-wrap">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategorie(cat)}
              className={`
                px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl
                text-xs sm:text-sm font-semibold transition
                ${categorie === cat
                  ? 'bg-blue-600 text-white'
                  : 'bg-white border border-blue-200 text-blue-600 hover:bg-blue-50'}
              `}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* ── CARTE ÉVÉNEMENT ── */}
        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-gray-100 flex flex-col gap-4">

          {/* Badges JPO + BIT */}
          <div className="flex gap-2">
            <span className="bg-blue-100 text-blue-700 text-[10px] sm:text-xs font-bold px-2.5 py-1 rounded-full">
              JPO
            </span>
            <span className="bg-gray-100 text-gray-600 text-[10px] sm:text-xs font-bold px-2.5 py-1 rounded-full">
              BIT
            </span>
          </div>

          {/* Titre + infos */}
          <div className="flex items-center gap-3">
            <img src={iconSchool} alt="BIT"
              className="w-10 h-10 sm:w-12 sm:h-12 object-contain flex-shrink-0" />
            <div className="min-w-0">
              <h2 className="font-extrabold text-gray-900 text-sm sm:text-base sm:text-lg">
                Journées Portes Ouvertes — BIT
              </h2>
              <div className="flex items-center gap-2 sm:gap-3 flex-wrap text-gray-500 text-[10px] sm:text-xs mt-1">
                <span>📅 15 Mars 2026</span>
                <span>🕗 08h00</span>
                <span>📍 Campus</span>
              </div>
            </div>
          </div>

          {/* Barre de participation */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-800 font-semibold text-xs sm:text-sm">
                {participants} / {maxParticipants} participants inscrits
              </span>
              {/* Pourcentage — toujours à droite */}
              <span className="text-gray-900 font-bold text-xs sm:text-sm flex-shrink-0">
                {pourcentage}%
              </span>
            </div>
            <div className="w-full bg-gray-100 rounded-full h-2">
              <div
                className="bg-blue-600 h-2 rounded-full transition-all duration-500"
                style={{ width: `${pourcentage}%` }}
              />
            </div>
          </div>

          {/* Boutons — Je participe gauche, partager droite */}
          <div className="flex gap-2 sm:gap-3">
            <button
              onClick={() => setParticipe(!participe)}
              className={`
                flex-1 font-bold text-sm sm:text-base py-3 rounded-xl transition
                ${participe
                  ? 'bg-green-500 text-white hover:bg-green-600'
                  : 'bg-blue-600 text-white hover:bg-blue-700'}
              `}
            >
              {participe ? '✓ Inscrit' : 'Je participe'}
            </button>
            <button className="border border-blue-300 text-blue-600 font-semibold text-sm px-4 sm:px-6 py-3 rounded-xl hover:bg-blue-50 transition flex-shrink-0">
              partager
            </button>
          </div>
        </div>

        {/* ── DESCRIPTION + INFOS PRATIQUES ── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

          {/* Description */}
          <div className="bg-white rounded-2xl p-4 sm:p-5 border border-gray-100 flex flex-col gap-3">
            <h3 className="font-extrabold text-gray-900 text-sm sm:text-base flex items-center gap-2">
              📝 Description
            </h3>
            <p className="text-gray-700 text-xs sm:text-sm leading-relaxed">
              Venez découvrir l'université, ses filières et rencontrer les équipes pédagogiques.
            </p>
          </div>

          {/* Infos pratiques */}
          <div className="bg-white rounded-2xl p-4 sm:p-5 border border-gray-100 flex flex-col gap-3">
            <h3 className="font-extrabold text-gray-900 text-sm sm:text-base flex items-center gap-2">
              ℹ️ Infos pratiques
            </h3>
            <div className="flex flex-col gap-2.5">
              {[
                { icon: '📅', label: 'Date',     value: '15 Mars 2026'  },
                { icon: '🕗', label: 'Heure',    value: '08h00'         },
                { icon: '📍', label: 'Lieu',     value: 'Campus BIT'    },
                { icon: '👥', label: 'Capacité', value: '1000 places'   },
              ].map((info) => (
                <div key={info.label} className="flex items-start gap-2">
                  <span className="text-sm flex-shrink-0">{info.icon}</span>
                  <div>
                    <p className="text-gray-500 text-[10px] sm:text-xs">{info.label}</p>
                    <p className="text-gray-800 font-semibold text-xs sm:text-sm">{info.value}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── COMMENTAIRES ── */}
        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-gray-100 flex flex-col gap-3">
          <h3 className="font-extrabold text-gray-900 text-base sm:text-lg flex items-center gap-2">
            💬 Commentaires
          </h3>
          <textarea
            value={commentaire}
            onChange={(e) => setCommentaire(e.target.value)}
            placeholder="Laisser un commentaire"
            rows={3}
            className="w-full bg-blue-50 border border-blue-100 rounded-xl px-3 py-2.5 text-xs sm:text-sm text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-300 transition resize-none"
          />
          <div className="flex justify-start">
            <button className="bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs sm:text-sm px-6 py-2.5 rounded-xl transition">
              publier
            </button>
          </div>
        </div>

      </div>
    </UserLayout>
  )
}