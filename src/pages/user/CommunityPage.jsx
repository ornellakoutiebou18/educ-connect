import { useState } from 'react'
import UserLayout from '../../layouts/UserLayout'

const stats = [
  { value: '3.4K', label: 'Membres',              color: 'text-blue-500'  },
  { value: '248',  label: 'Discussions actives',   color: 'text-blue-500'  },
  { value: '1.2K', label: "Reponses aujourd'hui",  color: 'text-teal-500'  },
  { value: '92%',  label: 'Taux de reponse',       color: 'text-blue-400'  },
]

const categories = ['Tous', 'Examen', 'Cours', 'Stage', 'Campus']

const posts = [
  {
    id: 1,
    tag: 'cours',
    auteur: 'Aminata K',
    role: 'Etudiante en L2.',
    temps: 'il y a 2h',
    contenu: "Partage de notes Analyse Mathématique II — L2 Sciences.\nTrès utile pour les examens de juin !",
    likes: 78,
    border: 'border-orange-300',
  },
]

export default function CommunityPage() {
  const [categorie, setCategorie] = useState('Tous')
  const [reponse,   setReponse]   = useState('')

  return (
    <UserLayout>
      <div className="flex flex-col gap-4 sm:gap-5">

        {/* ── EN-TÊTE ── */}
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-gray-900 flex items-center gap-2">
            👥 Communauté Bacheliers
          </h1>
          <p className="text-green-500 text-xs sm:text-sm font-semibold flex items-center gap-1.5 mt-0.5">
            <span className="w-2 h-2 rounded-full bg-green-500 flex-shrink-0" />
            1 247 Etudiants en ligne
          </p>
        </div>

        {/* ── STATS ── */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {stats.map((stat, i) => (
            <div key={i}
              className="bg-white rounded-2xl p-3 sm:p-4 border border-gray-100 flex flex-col items-center text-center gap-1">
              <span className={`text-2xl sm:text-3xl font-extrabold ${stat.color}`}>
                {stat.value}
              </span>
              <span className="text-gray-500 text-[10px] sm:text-xs leading-tight">
                {stat.label}
              </span>
            </div>
          ))}
        </div>

        {/* ── FILTRES CATÉGORIES ── */}
        <div className="flex gap-1.5 sm:gap-2 overflow-x-auto pb-1">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategorie(cat)}
              className={`
                whitespace-nowrap px-3 sm:px-5 py-2 rounded-xl
                text-xs sm:text-sm font-semibold transition flex-shrink-0
                ${categorie === cat
                  ? 'bg-blue-600 text-white'
                  : 'bg-white border border-gray-200 text-gray-600 hover:text-blue-600 hover:border-blue-300'}
              `}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* ── POSTS ── */}
        <div className="flex flex-col gap-3">
          {posts.map((post) => (
            <div key={post.id}
              className={`bg-white rounded-2xl p-4 sm:p-5 border-2 ${post.border} flex flex-col gap-3`}>

              {/* Tag + Auteur + Temps */}
              <div className="flex items-start justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  {/* Tag */}
                  <span className="bg-gray-100 text-gray-600 text-[10px] font-semibold px-2.5 py-1 rounded-full flex-shrink-0">
                    {post.tag}
                  </span>
                  {/* Avatar + Auteur */}
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                      A
                    </div>
                    <div className="min-w-0">
                      <p className="font-bold text-gray-900 text-xs sm:text-sm truncate">{post.auteur}</p>
                      <p className="text-gray-500 text-[10px] sm:text-xs truncate">{post.role}</p>
                    </div>
                  </div>
                </div>
                {/* Temps — toujours à droite */}
                <span className="text-gray-400 text-xs flex-shrink-0">{post.temps}</span>
              </div>

              {/* Contenu */}
              <p className="text-gray-800 text-xs sm:text-sm leading-relaxed whitespace-pre-line">
                {post.contenu}
              </p>

              {/* Actions */}
              <div className="flex gap-2 flex-wrap">
                <button className="flex items-center gap-1.5 bg-blue-50 text-blue-600 text-xs sm:text-sm font-semibold px-3 py-2 rounded-xl hover:bg-blue-100 transition">
                  {post.likes} J'aime
                </button>
                <button className="bg-gray-100 text-gray-600 text-xs sm:text-sm font-medium px-3 py-2 rounded-xl hover:bg-gray-200 transition">
                  Sauvegarder
                </button>
                <button className="bg-gray-100 text-gray-600 text-xs sm:text-sm font-medium px-3 py-2 rounded-xl hover:bg-gray-200 transition">
                  Signaler
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* ── RÉPONDRE ── */}
        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-gray-100 flex flex-col gap-3">
          <h3 className="font-extrabold text-gray-900 text-sm sm:text-base">Repondre</h3>
          <textarea
            value={reponse}
            onChange={(e) => setReponse(e.target.value)}
            placeholder="partager votre experience"
            rows={3}
            className="w-full bg-blue-50 border border-blue-100 rounded-xl px-3 py-2.5 text-xs sm:text-sm text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-300 transition resize-none"
          />
          {/* Boutons — fichier à gauche, publier à droite */}
          <div className="flex items-center justify-between gap-3">
            <button className="bg-gray-100 text-gray-600 text-xs sm:text-sm font-medium px-4 py-2.5 rounded-xl hover:bg-gray-200 transition">
              fichier
            </button>
            <button className="bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs sm:text-sm px-6 py-2.5 rounded-xl transition">
              publier
            </button>
          </div>
        </div>

      </div>
    </UserLayout>
  )
}