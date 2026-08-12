import { useState, useEffect } from 'react'
import AdminLayout from '../../layouts/AdminLayout'
import { adminApi } from '../../services/api'

const raisonCfg = {
  'Contenu offensant':      { cls: 'bg-rose-100 text-rose-700 border-rose-200',     icon: '⚠️' },
  'Spam / Lien suspect':    { cls: 'bg-amber-100 text-amber-700 border-amber-200',   icon: '🔗' },
  'Usurpation d\'identité': { cls: 'bg-purple-100 text-purple-700 border-purple-200', icon: '🎭' },
  'Spam':                   { cls: 'bg-amber-100 text-amber-700 border-amber-200',   icon: '📢' },
}

export default function AdminModeration() {
  const [reports, setReports] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('Tous')

  const filtered = reports.filter(r => {
    const matchFilter = filter === 'Tous'
      || (filter === 'En attente' && r.status === 'pending')
      || (filter === 'Résolu' && r.status === 'resolved')
    const q = search.toLowerCase()
    return matchFilter && (r.auteur.toLowerCase().includes(q) || r.raison.toLowerCase().includes(q) || r.contenu.toLowerCase().includes(q))
  })

  useEffect(() => {
    let active = true
    adminApi.getReports()
      .then((data) => { if (active) setReports(data) })
      .catch(() => { if (active) setError('Impossible de charger les signalements.') })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  const resolve = async (id) => {
    try {
      await adminApi.updateReportStatus(id, 'resolved')
      setReports(prev => prev.map(r => r.id === id ? { ...r, status: 'resolved' } : r))
    } catch {
      setError('Échec de la résolution du signalement.')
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
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-800 flex items-center gap-2">🛡️ Modération des Contenus</h1>
            <p className="text-slate-500 text-xs sm:text-sm mt-0.5">Traiter les signalements de la communauté</p>
          </div>
          <span className="self-start bg-rose-100 text-rose-700 text-xs font-bold px-3 py-1 rounded-full border border-rose-200">
            {reports.filter(r => r.status === 'pending').length} signalements actifs
          </span>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-2xs flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs">🔍</span>
            <input type="text" placeholder="Rechercher un signalement..."
              value={search} onChange={e => setSearch(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-4 py-2.5 text-sm focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-400/10 transition"
            />
          </div>
          <div className="flex gap-1.5">
            {['Tous', 'En attente', 'Résolu'].map(f => (
              <button key={f} onClick={() => setFilter(f)}
                className={`px-3 py-2 rounded-xl text-xs font-semibold transition ${filter === f ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
              >{f}</button>
            ))}
          </div>
        </div>

        {/* Reports list */}
        <div className="flex flex-col gap-4">
          {filtered.map(rep => {
            const cfg = raisonCfg[rep.raison] || { cls: 'bg-slate-100 text-slate-700 border-slate-200', icon: '🚨' }
            return (
              <div key={rep.id} className={`bg-white rounded-3xl p-5 border shadow-2xs flex flex-col gap-4 ${
                rep.status === 'resolved' ? 'opacity-60 border-slate-100' : 'border-rose-100/60'
              }`}>
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-2">
                      <span className="bg-slate-100 text-slate-600 text-[10px] font-bold px-2.5 py-0.5 rounded-full">{rep.type}</span>
                      <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border flex items-center gap-1 ${cfg.cls}`}>
                        {cfg.icon} {rep.raison}
                      </span>
                      {rep.status === 'resolved'
                        ? <span className="bg-green-100 text-green-800 text-[10px] font-bold px-2 py-0.5 rounded-full border border-green-200">✓ Résolu</span>
                        : <span className="bg-rose-100 text-rose-800 text-[10px] font-bold px-2 py-0.5 rounded-full border border-rose-200 animate-pulse">● Actif</span>
                      }
                    </div>

                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-slate-400 text-xs mb-3">
                      <span>👤 Auteur : <span className="font-semibold text-slate-600">{rep.auteur}</span></span>
                      <span>🚨 Signalé par : <span className="font-semibold text-slate-600">{rep.signalePar}</span></span>
                      <span>📅 {rep.date}</span>
                    </div>
                  </div>

                  {/* Actions */}
                  {rep.status === 'pending' && (
                    <div className="flex gap-2 flex-shrink-0">
                      <button onClick={() => resolve(rep.id)}
                        className="border border-green-200 text-green-700 hover:bg-green-50 font-bold text-xs px-4 py-2 rounded-xl transition">
                        ✓ Conserver
                      </button>
                    </div>
                  )}
                </div>

                {/* Flagged content preview */}
                <div className="bg-rose-50/40 border border-rose-100/60 rounded-2xl p-4">
                  <p className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-1.5">Contenu signalé</p>
                  <p className="text-slate-700 text-xs sm:text-sm leading-relaxed italic">{rep.contenu}</p>
                </div>
              </div>
            )
          })}

          {filtered.length === 0 && (
            <div className="bg-white rounded-3xl p-12 border border-slate-100 text-center flex flex-col items-center gap-3">
              <span className="text-3xl">✅</span>
              <div>
                <p className="font-extrabold text-slate-700">{loading ? 'Chargement des signalements…' : 'Aucun signalement à traiter'}</p>
                <p className="text-slate-400 text-xs mt-1">{loading ? '' : 'La plateforme est propre !'}</p>
              </div>
            </div>
          )}
        </div>

      </div>
    </AdminLayout>
  )
}
