import { useState, useEffect } from 'react'
import AdminLayout from '../../layouts/AdminLayout'
import { adminApi } from '../../services/api'
import iconSchool from '../../assets/icon-school.png'

export default function AdminSchools() {
  const [schools, setSchools] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('Tous')

  const filtered = schools.filter(s => {
    const matchFilter = filter === 'Tous'
      || (filter === 'Actif' && s.status === 'active')
      || (filter === 'En attente' && s.status === 'pending')
      || (filter === 'Sponsorisé' && s.sponsor)
    const q = search.toLowerCase()
    return matchFilter && (s.nom.toLowerCase().includes(q) || s.sigle.toLowerCase().includes(q) || s.ville.toLowerCase().includes(q))
  })

  useEffect(() => {
    let active = true
    adminApi.getSchools()
      .then((data) => { if (active) setSchools(data) })
      .catch(() => { if (active) setError('Impossible de charger les établissements.') })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  const toggleSponsor = async (id) => {
    try {
      const { est_featured } = await adminApi.toggleSchoolSponsor(id)
      setSchools(prev => prev.map(s => s.id === id ? { ...s, sponsor: est_featured } : s))
    } catch {
      setError('Échec du changement de sponsoring.')
    }
  }

  const removeSchool = async (id) => {
    try {
      await adminApi.deleteSchool(id)
      setSchools(prev => prev.filter(s => s.id !== id))
    } catch {
      setError('Échec de la suppression de l\'établissement.')
    }
  }

  return (
    <AdminLayout>
      <div className="flex flex-col gap-6">

        {error && (
          <div className="bg-rose-50 border border-rose-200 rounded-2xl px-4 py-3 text-rose-700 text-sm font-semibold">
            {error}
          </div>
        )}

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200/60 pb-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-800 flex items-center gap-2">🏫 Gestion School Pub</h1>
            <p className="text-slate-500 text-xs sm:text-sm mt-0.5">Partenariats universitaires et badges sponsorisés</p>
          </div>
          <span className="self-start bg-indigo-100 text-indigo-700 text-xs font-bold px-3 py-1 rounded-full border border-indigo-200">
            {schools.filter(s => s.status === 'pending').length} en attente d'approbation
          </span>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-2xs flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs">🔍</span>
            <input type="text" placeholder="Rechercher une université..."
              value={search} onChange={e => setSearch(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-4 py-2.5 text-sm focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-400/10 transition"
            />
          </div>
          <div className="flex gap-1.5 flex-wrap">
            {['Tous', 'Actif', 'En attente', 'Sponsorisé'].map(f => (
              <button key={f} onClick={() => setFilter(f)}
                className={`px-3 py-2 rounded-xl text-xs font-semibold transition ${filter === f ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
              >{f}</button>
            ))}
          </div>
        </div>

        {/* Schools grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-2 gap-4">
          {filtered.map(school => (
            <div key={school.id} className={`bg-white rounded-3xl p-5 border shadow-2xs flex flex-col gap-4 ${
              school.status === 'pending' ? 'border-amber-100 bg-amber-50/10' : 'border-slate-100'
            }`}>
              {/* Header row */}
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <img src={iconSchool} alt={school.sigle} className="w-11 h-11 object-contain rounded-xl bg-slate-50 p-1 border border-slate-100 flex-shrink-0" />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-blue-700 bg-blue-100 text-[10px] font-bold px-2 py-0.5 rounded-full">{school.sigle}</span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${school.type === 'Privé' ? 'bg-purple-100 text-purple-700 border-purple-200' : 'bg-teal-100 text-teal-700 border-teal-200'}`}>{school.type}</span>
                      {school.sponsor && <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 border border-amber-200">⭐ Sponsorisé</span>}
                    </div>
                    <h3 className="font-extrabold text-slate-800 text-sm mt-1 leading-snug">{school.nom}</h3>
                    <p className="text-slate-400 text-xs mt-0.5">📍 {school.ville}</p>
                  </div>
                </div>
                {school.status === 'pending'
                  ? <span className="bg-amber-100 text-amber-800 text-[10px] font-bold px-2.5 py-0.5 rounded-full border border-amber-200 flex-shrink-0">En attente</span>
                  : <span className="bg-green-100 text-green-800 text-[10px] font-bold px-2.5 py-0.5 rounded-full border border-green-200 flex-shrink-0">Actif</span>
                }
              </div>

              {/* Stats */}
              <div className="grid grid-cols-3 gap-2">
                {[
                  { label: 'Étudiants', value: school.etudiants.toLocaleString() },
                  { label: 'Professeurs', value: school.professeurs },
                  { label: 'Partenaire depuis', value: school.datePartenarit },
                ].map(s => (
                  <div key={s.label} className="bg-slate-50 rounded-xl p-2.5 text-center border border-slate-100">
                    <p className="text-slate-800 font-extrabold text-sm">{s.value}</p>
                    <p className="text-slate-400 text-[10px] mt-0.5">{s.label}</p>
                  </div>
                ))}
              </div>

              {/* Domaine */}
              <div className="bg-blue-50/40 rounded-xl px-3 py-2 border border-blue-100/50">
                <p className="text-blue-600 text-xs font-semibold">🎓 {school.domaine}</p>
              </div>

             {/* Actions */}
             <div className="flex gap-2 flex-wrap">
                <button onClick={() => toggleSponsor(school.id)}
                  className={`flex-1 font-bold text-xs py-2 rounded-xl border transition ${
                    school.sponsor
                      ? 'bg-amber-50 hover:bg-amber-100 text-amber-700 border-amber-200'
                      : 'bg-slate-50 hover:bg-slate-100 text-slate-600 border-slate-200'
                  }`}>
                  {school.sponsor ? '⭐ Retirer sponsoring' : '⭐ Sponsoriser'}
                </button>
                <button onClick={() => removeSchool(school.id)}
                  className="border border-rose-200 text-rose-600 hover:bg-rose-50 font-bold text-xs px-3 py-2 rounded-xl transition">
                  Supprimer
                </button>
              </div>
            </div>
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="bg-white rounded-3xl p-12 border border-slate-100 text-center text-slate-400 text-sm">
            {loading ? 'Chargement des établissements…' : 'Aucune université trouvée'}
          </div>
        )}

      </div>
    </AdminLayout>
  )
}
