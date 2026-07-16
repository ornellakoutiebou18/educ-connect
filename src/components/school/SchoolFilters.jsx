// ── src/components/school/SchoolFilters.jsx ──────────────────────────────────
import { useState } from 'react'
import { Search, SlidersHorizontal, MapPin, GraduationCap, RefreshCw } from 'lucide-react'

const TYPES = ['Tous', 'Public', 'Privé']
const VILLES = ['Toutes', 'Koudougou', 'Ouagadougou', 'Bobo-Dioulasso']
const DOMAINES = [
  'Tous', 
  'Sciences & Technologie', 
  'Sciences Humaines & Économie', 
  'Génie Civil & Architecture', 
  'Polytechnique', 
  'Multidisciplinaire'
]

export default function SchoolFilters({ filters, onFilterChange }) {
  const [showAdvance, setShowAdvance] = useState(false)

  const handleChange = (key, value) => {
    onFilterChange({
      ...filters,
      [key]: value
    })
  }

  const handleReset = () => {
    onFilterChange({
      search: '',
      type: 'Tous',
      ville: 'Toutes',
      domaine: 'Tous'
    })
  }

  return (
    <div className="bg-white rounded-3xl p-4 sm:p-5 border border-slate-100 shadow-sm flex flex-col gap-4">
      {/* Barre principale : Recherche + Boutons */}
      <div className="flex flex-col sm:flex-row gap-3">
        {/* Recherche */}
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400" />
          <input
            type="text"
            placeholder="Rechercher par nom, sigle, ville, spécialité..."
            value={filters.search}
            onChange={(e) => handleChange('search', e.target.value)}
            className="w-full bg-slate-50 border border-slate-200/60 rounded-2xl pl-11 pr-4 py-3 text-sm text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-200"
          />
        </div>

        {/* Boutons d'action */}
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setShowAdvance(!showAdvance)}
            className={`flex items-center gap-2 px-4 py-3 rounded-2xl text-sm font-bold border transition-all duration-200 ${
              showAdvance || filters.type !== 'Tous' || filters.ville !== 'Toutes' || filters.domaine !== 'Tous'
                ? 'bg-blue-50 border-blue-200 text-blue-600'
                : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            <SlidersHorizontal className="w-4 h-4" />
            Filtres {(filters.type !== 'Tous' || filters.ville !== 'Toutes' || filters.domaine !== 'Tous') && '•'}
          </button>

          {(filters.search || filters.type !== 'Tous' || filters.ville !== 'Toutes' || filters.domaine !== 'Tous') && (
            <button
              type="button"
              onClick={handleReset}
              className="flex items-center justify-center p-3 rounded-2xl border border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100 transition-colors"
              title="Réinitialiser"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Filtres avancés dépliables */}
      {(showAdvance || filters.type !== 'Tous' || filters.ville !== 'Toutes' || filters.domaine !== 'Tous') && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-slate-100 animate-fadeIn">
          {/* Type d'établissement */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <GraduationCap className="w-3.5 h-3.5 text-slate-400" /> Type d'établissement
            </label>
            <div className="flex gap-1.5">
              {TYPES.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => handleChange('type', t)}
                  className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all border ${
                    filters.type === t
                      ? 'bg-blue-600 border-blue-600 text-white shadow-sm shadow-blue-500/10'
                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          {/* Villes */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-slate-400" /> Ville
            </label>
            <select
              value={filters.ville}
              onChange={(e) => handleChange('ville', e.target.value)}
              className="w-full bg-slate-50 border border-slate-200/60 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
            >
              {VILLES.map((v) => (
                <option key={v} value={v}>
                  {v === 'Toutes' ? '🌍 Toutes les villes' : v}
                </option>
              ))}
            </select>
          </div>

          {/* Spécialités / Domaines */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400" /> Domaine d'études
            </label>
            <select
              value={filters.domaine}
              onChange={(e) => handleChange('domaine', e.target.value)}
              className="w-full bg-slate-50 border border-slate-200/60 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
            >
              {DOMAINES.map((d) => (
                <option key={d} value={d}>
                  {d === 'Tous' ? '🎓 Tous les domaines' : d}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}
    </div>
  )
}
