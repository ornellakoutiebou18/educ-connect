// ── src/pages/user/SchoolPubPage.jsx ──────────────────────────────────────────
import { useState, useEffect } from 'react'
import UserLayout from '../../layouts/UserLayout'
import SchoolCard from '../../components/school/SchoolCard'
import SchoolFilters from '../../components/school/SchoolFilters'
import { schoolsApi } from '../../services/api'
import { Search } from 'lucide-react'

export default function SchoolPubPage() {
  const [schools, setSchools] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // États des filtres
  const [filters, setFilters] = useState({
    search: '',
    type: 'Tous',
    ville: 'Toutes',
    domaine: 'Tous'
  })

  useEffect(() => {
    async function fetchSchools() {
      try {
        setLoading(true)
        setError(null)
        // Normaliser les filtres pour l'API
        const apiFilters = {
          search: filters.search,
          type: filters.type === 'Tous' ? null : filters.type,
          ville: filters.ville === 'Toutes' ? null : filters.ville,
          domaine: filters.domaine === 'Tous' ? null : filters.domaine
        }
        const data = await schoolsApi.getSchools(apiFilters)
        setSchools(data)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchSchools()
  }, [filters])

  return (
    <UserLayout>
      <div className="flex flex-col gap-6 max-w-5xl mx-auto">
        {/* En-tête */}
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-800 flex items-center gap-2.5">
            🏛️ School Pub
          </h1>
          <p className="text-slate-400 text-xs sm:text-sm mt-1">
            Découvrez et comparez les universités et instituts d'enseignement supérieur du Burkina Faso
          </p>
        </div>

        {/* Filtres */}
        <SchoolFilters filters={filters} onFilterChange={setFilters} />

        {/* Liste des Écoles */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3">
            <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
            <p className="text-slate-400 font-bold text-xs">Recherche des établissements...</p>
          </div>
        ) : error ? (
          <div className="text-center py-20 bg-white border border-slate-100 rounded-3xl p-6">
            <p className="text-rose-500 font-bold text-sm">⚠️ {error}</p>
            <p className="text-slate-400 text-xs mt-1">Veuillez réessayer de charger la liste.</p>
          </div>
        ) : schools.length === 0 ? (
          <div className="text-center py-16 bg-white border border-slate-100 rounded-3xl p-8 flex flex-col items-center gap-3">
            <div className="w-14 h-14 rounded-full bg-slate-50 flex items-center justify-center text-xl text-slate-400">🔍</div>
            <h3 className="font-extrabold text-slate-800 text-base">Aucun établissement ne correspond</h3>
            <p className="text-slate-500 text-xs max-w-xs">Essayez d'élargir vos termes de recherche ou de modifier vos filtres.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {schools.map((school) => (
              <SchoolCard key={school.id} school={school} />
            ))}
          </div>
        )}
      </div>
    </UserLayout>
  )
}