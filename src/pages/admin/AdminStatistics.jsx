import { useState, useEffect } from 'react'
import AdminLayout from '../../layouts/AdminLayout'
import { adminApi } from '../../services/api'

// Mini CSS bar chart component
function BarChart({ data, valueKey, labelKey, color = 'bg-blue-600', maxOverride }) {
  const maxVal = maxOverride || Math.max(...data.map(d => d[valueKey]))
  return (
    <div className="flex items-end gap-1.5 h-28 w-full">
      {data.map((d, i) => {
        const pct = Math.round((d[valueKey] / maxVal) * 100)
        return (
          <div key={i} className="flex-1 flex flex-col items-center justify-end gap-1">
            <span className="text-[8px] sm:text-[10px] text-slate-500 font-semibold">{d[valueKey]}</span>
            <div
              className={`w-full ${color} rounded-t-md transition-all duration-500`}
              style={{ height: `${pct}%`, minHeight: '4px' }}
            />
            <span className="text-[8px] sm:text-[10px] text-slate-400 font-medium">{d[labelKey]}</span>
          </div>
        )
      })}
    </div>
  )
}

// Horizontal bar chart for domains
function HBarChart({ data }) {
  const max = Math.max(...data.map(d => d.value))
  const colors = ['bg-blue-500', 'bg-indigo-500', 'bg-purple-500', 'bg-teal-500', 'bg-rose-500']
  return (
    <div className="flex flex-col gap-3">
      {data.map((d, i) => (
        <div key={i} className="flex items-center gap-3">
          <span className="text-xs text-slate-600 font-semibold w-24 flex-shrink-0 truncate">{d.label}</span>
          <div className="flex-1 bg-slate-100 rounded-full h-2.5 overflow-hidden">
            <div
              className={`h-full ${colors[i % colors.length]} rounded-full transition-all duration-700`}
              style={{ width: `${Math.round((d.value / max) * 100)}%` }}
            />
          </div>
          <span className="text-xs text-slate-500 font-bold w-8 text-right">{d.value}%</span>
        </div>
      ))}
    </div>
  )
}

export default function AdminStatistics() {
  const [stats, setStats] = useState({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    adminApi.getStats()
      .then((data) => { if (active) setStats(data) })
      .catch(() => { if (active) setError('Impossible de charger les statistiques.') })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  const weekly = stats.weekly || []
  const topDomains = stats.topDomains || []
  const totalInscrits = weekly.reduce((sum, d) => sum + d.inscrits, 0)
  const totalActifs   = weekly.reduce((sum, d) => sum + d.actifs, 0)
  const avgActifs     = weekly.length ? Math.round(totalActifs / weekly.length) : 0

  return (
    <AdminLayout>
      <div className="flex flex-col gap-6">

        {error && (
          <div className="bg-rose-50 border border-rose-200 rounded-2xl px-4 py-3 text-rose-700 text-sm font-semibold">
            {error}
          </div>
        )}

        <div className="border-b border-slate-200/60 pb-4">
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-800 flex items-center gap-2">📈 Statistiques de la plateforme</h1>
          <p className="text-slate-500 text-xs sm:text-sm mt-0.5">{loading ? 'Chargement des statistiques…' : 'Vue analytique des 7 derniers jours'}</p>
        </div>

        {/* KPI Summary row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { icon: '👤', label: 'Nouvelles inscriptions',  value: totalInscrits, unit: 'cette semaine', color: 'text-blue-600', bg: 'bg-blue-50', border: 'border-blue-100' },
            { icon: '🟢', label: 'Utilisateurs actifs/jour', value: avgActifs,    unit: 'en moyenne',   color: 'text-green-600',  bg: 'bg-green-50',  border: 'border-green-100' },
            { icon: '💬', label: 'Discussions créées',       value: 248,          unit: 'cette semaine', color: 'text-indigo-600', bg: 'bg-indigo-50', border: 'border-indigo-100' },
            { icon: '🎉', label: 'Événements actifs',        value: 4,            unit: 'en cours',      color: 'text-purple-600', bg: 'bg-purple-50', border: 'border-purple-100' },
          ].map((s, i) => (
            <div key={i} className={`bg-white rounded-2xl p-4 border ${s.border} shadow-2xs`}>
              <div className={`w-10 h-10 rounded-xl ${s.bg} flex items-center justify-center text-xl mb-3`}>{s.icon}</div>
              <p className={`text-2xl font-extrabold ${s.color}`}>{s.value}</p>
              <p className="text-slate-500 text-xs font-medium mt-0.5">{s.label}</p>
              <p className="text-slate-400 text-[10px] mt-0.5">{s.unit}</p>
            </div>
          ))}
        </div>

        {/* Charts grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Inscriptions bar chart */}
          <div className="lg:col-span-2 bg-white rounded-3xl p-5 sm:p-6 border border-slate-100 shadow-2xs flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="font-extrabold text-slate-800 text-sm sm:text-base flex items-center gap-2">📊 Nouvelles inscriptions / semaine</h2>
              <span className="text-blue-600 text-xs font-bold bg-blue-50 px-2.5 py-1 rounded-lg">{totalInscrits} total</span>
            </div>
            <BarChart data={weekly} valueKey="inscrits" labelKey="label" color="bg-blue-600" />
          </div>

          {/* Domaines distribution */}
          <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-100 shadow-2xs flex flex-col gap-4">
            <div className="border-b border-slate-100 pb-3">
              <h2 className="font-extrabold text-slate-800 text-sm sm:text-base flex items-center gap-2">🎓 Filières populaires</h2>
            </div>
            <HBarChart data={topDomains} />
          </div>
        </div>

        {/* Actifs chart */}
        <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-100 shadow-2xs flex flex-col gap-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="font-extrabold text-slate-800 text-sm sm:text-base flex items-center gap-2">🟢 Utilisateurs actifs / jour</h2>
            <span className="text-green-600 text-xs font-bold bg-green-50 px-2.5 py-1 rounded-lg">Moy. {avgActifs}/jour</span>
          </div>
          <BarChart data={weekly} valueKey="actifs" labelKey="label" color="bg-emerald-500" maxOverride={200} />
        </div>

        {/* Growth insight cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { icon: '📈', title: 'Taux de rétention', value: '78%', desc: 'des inscrits reviennent dans les 7 jours', color: 'text-blue-600', bg: 'bg-blue-50 border-blue-100' },
            { icon: '⭐', title: 'Satisfaction globale', value: '4.7/5', desc: 'basé sur les retours de la communauté', color: 'text-amber-600', bg: 'bg-amber-50 border-amber-100' },
            { icon: '🚀', title: 'Croissance mensuelle', value: '+24%', desc: 'de nouvelles inscriptions par rapport au mois dernier', color: 'text-green-600', bg: 'bg-green-50 border-green-100' },
          ].map((c, i) => (
            <div key={i} className={`${c.bg} border rounded-2xl p-5 flex flex-col gap-2`}>
              <span className="text-2xl">{c.icon}</span>
              <p className={`text-2xl font-extrabold ${c.color}`}>{c.value}</p>
              <p className="text-slate-700 text-xs sm:text-sm font-semibold">{c.title}</p>
              <p className="text-slate-500 text-[10px] sm:text-xs leading-relaxed">{c.desc}</p>
            </div>
          ))}
        </div>

      </div>
    </AdminLayout>
  )
}
