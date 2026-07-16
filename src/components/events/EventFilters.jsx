// ── src/components/events/EventFilters.jsx ───────────────────────────────────
import { Search, MapPin, SlidersHorizontal, RefreshCw } from 'lucide-react'

const TYPES = ['Tous', 'JPO', 'Conférence', 'Compétition', 'Forum', 'Culturel']
const CITIES = ['Toutes', 'Koudougou', 'Ouagadougou', 'Bobo-Dioulasso']

export default function EventFilters({ filters, onFilterChange }) {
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
      ville: 'Toutes'
    })
  }

  return (
    <div className="bg-white rounded-3xl p-4 sm:p-5 border border-slate-100 shadow-sm flex flex-col gap-4">
      {/* Search and reset */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400" />
          <input
            type="text"
            placeholder="Rechercher par titre, description, organisateur..."
            value={filters.search}
            onChange={(e) => handleChange('search', e.target.value)}
            className="w-full bg-slate-50 border border-slate-200/60 rounded-2xl pl-11 pr-4 py-3 text-sm text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-200"
          />
        </div>

        <div className="flex gap-2">
          {/* City selection */}
          <div className="relative flex items-center bg-slate-50 border border-slate-200/60 rounded-2xl px-3.5 py-2">
            <MapPin className="w-4 h-4 text-slate-400 mr-2" />
            <select
              value={filters.ville}
              onChange={(e) => handleChange('ville', e.target.value)}
              className="bg-transparent text-xs font-bold text-slate-700 focus:outline-none cursor-pointer"
            >
              {CITIES.map((v) => (
                <option key={v} value={v}>
                  {v === 'Toutes' ? 'Toutes les villes' : v}
                </option>
              ))}
            </select>
          </div>

          {(filters.search || filters.type !== 'Tous' || filters.ville !== 'Toutes') && (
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

      {/* Category Pills */}
      <div className="flex flex-col gap-2">
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Type d'événement :</span>
        <div className="flex flex-wrap gap-1.5">
          {TYPES.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => handleChange('type', t)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition ${
                filters.type === t
                  ? 'bg-blue-600 border-blue-600 text-white shadow-sm shadow-blue-500/10'
                  : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
