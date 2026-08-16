import { useState, useEffect } from 'react'
import AdminLayout from '../../layouts/AdminLayout'
import { adminApi } from '../../services/api'

const typeCfg = {
  JPO:         { cls: 'bg-blue-100 text-blue-700 border-blue-200' },
  Forum:       { cls: 'bg-indigo-100 text-indigo-700 border-indigo-200' },
  Compétition: { cls: 'bg-purple-100 text-purple-700 border-purple-200' },
  Conférence:  { cls: 'bg-teal-100 text-teal-700 border-teal-200' },
}

export default function AdminEvents() {
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('Tous')

  const filtered = events.filter(e => {
    const matchFilter = filter === 'Tous'
      || (filter === 'En attente' && e.status === 'pending')
      || (filter === 'Approuvé' && e.status === 'approved')
    const q = search.toLowerCase()
    return matchFilter && (e.titre.toLowerCase().includes(q) || e.ecole.toLowerCase().includes(q))
  })

  useEffect(() => {
    let active = true
    adminApi.getEvents()
      .then((data) => { if (active) setEvents(data) })
      .catch(() => { if (active) setError('Impossible de charger les événements.') })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  const rejectEvent = async (id) => {
    try {
      await adminApi.deleteEvent(id)
      setEvents(prev => prev.filter(e => e.id !== id))
    } catch {
      setError('Échec de la suppression de l\'événement.')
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
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-800 flex items-center gap-2">🎉 Gestion des Événements</h1>
            <p className="text-slate-500 text-xs sm:text-sm mt-0.5">Approuver ou rejeter les demandes de publication d'événements</p>
          </div>
          <span className="self-start bg-purple-100 text-purple-700 text-xs font-bold px-3 py-1 rounded-full border border-purple-200">
            {events.filter(e => e.status === 'pending').length} en attente
          </span>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-2xs flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs">🔍</span>
            <input type="text" placeholder="Rechercher un événement..."
              value={search} onChange={e => setSearch(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-4 py-2.5 text-sm focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-400/10 transition"
            />
          </div>
          <div className="flex gap-1.5">
            {['Tous', 'En attente', 'Approuvé'].map(f => (
              <button key={f} onClick={() => setFilter(f)}
                className={`px-3 py-2 rounded-xl text-xs font-semibold transition ${filter === f ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
              >{f}</button>
            ))}
          </div>
        </div>

        {/* Events list */}
        <div className="flex flex-col gap-4">
         {filtered.map(ev => {
           const typStyle = typeCfg[ev.type] || { cls: 'bg-slate-100 text-slate-700 border-slate-200' }
           const pct = Math.round((ev.inscrits / ev.capacite) * 100)
           return (
              <div key={ev.id} className={`bg-white rounded-3xl p-5 border shadow-2xs flex flex-col gap-4 ${
                ev.status === 'pending' ? 'border-amber-100' : 'border-slate-100'
              }`}>
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-2">
                      <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${typStyle.cls}`}>{ev.type}</span>
                      <span className="bg-slate-100 text-slate-600 text-[10px] font-bold px-2 py-0.5 rounded-full">{ev.ecole}</span>
                      {ev.status === 'pending'
                        ? <span className="bg-amber-100 text-amber-800 text-[10px] font-bold px-2 py-0.5 rounded-full border border-amber-200">⏳ En attente</span>
                        : <span className="bg-green-100 text-green-800 text-[10px] font-bold px-2 py-0.5 rounded-full border border-green-200">✓ Approuvé</span>
                      }
                    </div>
                    <h3 className="font-extrabold text-slate-800 text-sm sm:text-base">{ev.titre}</h3>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-slate-400 text-xs mt-1.5">
                      <span>📅 {ev.date}</span>
                      <span>🕗 {ev.heure}</span>
                      <span>📍 {ev.ville}</span>
                    </div>
                  </div>

                 {/* Actions */}
                  {ev.status === 'pending' && (
                    <div className="flex gap-2 flex-shrink-0">
                      <button onClick={() => rejectEvent(ev.id)}
                        className="border border-rose-200 text-rose-600 hover:bg-rose-50 font-bold text-xs px-4 py-2 rounded-xl transition">
                        Rejeter
                      </button>
                    </div>
                  )}
                </div>

                <p className="text-slate-500 text-xs sm:text-sm leading-relaxed">{ev.description}</p>

                {/* Participation bar */}
                {ev.capacite ? (
                  <div>
                    <div className="flex items-center justify-between mb-1.5 text-xs">
                      <span className="text-slate-700 font-semibold">{ev.inscrits} / {ev.capacite} inscrits</span>
                      <span className="text-slate-500 font-bold">{pct}%</span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-2">
                      <div className="bg-blue-600 h-2 rounded-full transition-all" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                ) : (
                  <p className="text-slate-500 text-xs">{ev.inscrits || 0} inscrits</p>
                )}
              </div>
            )
          })}

          {filtered.length === 0 && (
            <div className="bg-white rounded-3xl p-12 border border-slate-100 text-center text-slate-400 text-sm">
              {loading ? 'Chargement des événements…' : 'Aucun événement trouvé'}
            </div>
          )}
        </div>

      </div>
    </AdminLayout>
  )
}
