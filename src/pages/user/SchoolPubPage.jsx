import { useState } from 'react'
import UserLayout from '../../layouts/UserLayout'
import iconSchool from '../../assets/icon-school.png'

const filtres = ['Tous', 'Public', 'Prive']
const tabs = ['Apercu', 'Filieres', 'Vie campus', 'Avis & Notes']

export default function SchoolPubPage() {
  const [filtre, setFiltre] = useState('Tous')
  const [activeTab, setActiveTab] = useState('Apercu')

  return (
    <UserLayout>
      <div className="flex flex-col gap-4 sm:gap-5">

        {/* ── EN-TÊTE ── */}
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-gray-900 flex items-center gap-2">
            🏛 School pub
          </h1>
          <p className="text-gray-500 text-xs sm:text-sm mt-0.5">
            Deouvrez et comparez les universites
          </p>
        </div>

        {/* ── FILTRES ── */}
        <div className="bg-white rounded-2xl p-3 sm:p-4 border border-gray-100 flex flex-col gap-3">
          {/* Ligne 1 : recherche + filtres type */}
          <div className="flex flex-wrap gap-2 items-center">
           
            <div className="flex gap-1.5">
              {filtres.map((f) => (
                <button
                  key={f}
                  onClick={() => setFiltre(f)}
                  className={`
                    px-3 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition
                    ${filtre === f
                      ? 'bg-blue-600 text-white'
                      : 'bg-white border border-gray-200 text-blue-600 hover:bg-blue-50'}
                  `}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>
          {/* Ligne 2 : Trier */}
          <div>
            <button className="flex items-center gap-2 border border-gray-200 rounded-xl px-3 py-2 text-xs sm:text-sm text-gray-600 hover:bg-gray-50 transition">
              Trier <span className="text-blue-500">✓</span>
            </button>
          </div>
        </div>

        {/* ── CARTE ÉCOLE ── */}
        <div className="bg-blue-50 border border-blue-100 rounded-2xl p-4 sm:p-5 flex flex-col gap-4">
          {/* Tag type */}
          <span className="text-blue-600 font-bold text-sm">prive</span>

          {/* Info école + bouton */}
          <div className="flex items-start justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-3 flex-1 min-w-0">
              <img src={iconSchool} alt="BIT"
                className="w-12 h-12 sm:w-14 sm:h-14 object-contain flex-shrink-0" />
              <div className="min-w-0">
                <h2 className="font-extrabold text-gray-900 text-sm sm:text-base leading-snug">
                  Burkina Institute of Technology
                </h2>
                <p className="text-gray-500 text-xs sm:text-sm mt-0.5">Koudougou</p>
              </div>
            </div>
            {/* Bouton contacter — toujours à droite */}
            <button className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm px-4 sm:px-6 py-2.5 rounded-xl transition flex-shrink-0">
              contacter
            </button>
          </div>

          {/* Tags filières */}
          <div className="flex flex-wrap gap-2">
            {['informatique', 'Mechanique', 'Electricite'].map((tag) => (
              <span key={tag}
                className="border border-gray-300 text-gray-600 text-[11px] sm:text-xs px-3 py-1.5 rounded-full bg-white">
                {tag}
              </span>
            ))}
          </div>
        </div>

        {/* ── ONGLETS ── */}
        <div className="flex gap-1 sm:gap-2 overflow-x-auto pb-1">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`
                whitespace-nowrap px-3 sm:px-5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition flex-shrink-0
                ${activeTab === tab
                  ? 'bg-blue-600 text-white'
                  : 'bg-white border border-gray-200 text-gray-600 hover:bg-blue-50 hover:text-blue-600'}
              `}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* ── CONTENU APERÇU ── */}
        {activeTab === 'Apercu' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

            {/* À propos */}
            <div className="bg-white rounded-2xl p-4 sm:p-5 border border-gray-100 flex flex-col gap-3">
              <h3 className="font-extrabold text-gray-900 text-base sm:text-lg flex items-center gap-2">
                📝 À propos
              </h3>
              <p className="text-gray-700 text-xs sm:text-sm leading-relaxed">
                Burkina institute of Technology est une universiter prive situer a Koudougou,
                chaque année 2000 diplômés dans des filières reconnues au niveau national et régional.
              </p>
              <ul className="flex flex-col gap-1.5">
                {[
                  'Bibliothèque universitaire',
                  'Laboratoires équipés',
                  'Résidences étudiantes',
                  'Cafétéria & restaurant',
                  'Espace sportif',
                ].map((item) => (
                  <li key={item} className="flex items-center gap-2 text-xs sm:text-sm text-gray-700">
                    <span className="text-green-500 font-bold flex-shrink-0">✓</span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            {/* Chiffres clés */}
            <div className="bg-white rounded-2xl p-4 sm:p-5 border border-gray-100 flex flex-col gap-4">
              <h3 className="font-extrabold text-gray-900 text-base sm:text-lg flex items-center gap-2">
                📊 Chiffres clés
              </h3>

              {/* Stats */}
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-blue-50 rounded-xl p-3 text-center">
                  <p className="text-blue-600 font-extrabold text-xl sm:text-2xl">2000</p>
                  <p className="text-blue-500 text-xs font-semibold mt-0.5">Etudiants</p>
                </div>
                <div className="bg-blue-50 rounded-xl p-3 text-center">
                  <p className="text-blue-600 font-extrabold text-xl sm:text-2xl">56</p>
                  <p className="text-blue-500 text-xs font-semibold mt-0.5">prof</p>
                </div>
              </div>

              {/* Taux de réussite */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-gray-700 text-xs sm:text-sm font-medium">Taux de réussite</span>
                  <span className="text-gray-900 font-bold text-xs sm:text-sm">100%</span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-2">
                  <div className="bg-blue-600 h-2 rounded-full" style={{ width: '100%' }} />
                </div>
              </div>

              {/* Satisfaction */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-gray-700 text-xs sm:text-sm font-medium">Satisfaction étudiante</span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-2">
                  <div className="bg-blue-600 h-2 rounded-full" style={{ width: '85%' }} />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Contenu des autres onglets */}
        {activeTab !== 'Apercu' && (
          <div className="bg-white rounded-2xl p-8 border border-gray-100 text-center text-gray-400 text-sm">
            Contenu "{activeTab}" à venir
          </div>
        )}

      </div>
    </UserLayout>
  )
}