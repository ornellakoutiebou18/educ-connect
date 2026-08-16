import { Link } from 'react-router-dom'
import { useState, useEffect } from 'react'
import AdminLayout from '../../layouts/AdminLayout'
import { adminApi } from '../../services/api'

const ROLE_LABEL = (role) => {
  const r = (role || '').toLowerCase()
  if (r === 'bachelier') return 'Bachelier'
  if (r === 'etudiant') return 'Étudiant'
  return role || ''
}

export default function AdminDashboard() {
  const [dashboard, setDashboard] = useState({ stats: {}, recentUsers: [], recentEvents: [] })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    adminApi.getDashboard()
      .then((data) => { if (active) setDashboard(data) })
      .catch(() => { if (active) setError('Impossible de charger le tableau de bord.') })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  const stats = dashboard.stats || {}
  const recentUsers = dashboard.recentUsers || []

  const statCards = [
    { icon: '👥', label: 'Utilisateurs',         value: stats.totalUsers ?? '—',     delta: 'Total',       color: 'text-blue-600',   bg: 'bg-blue-50',   border: 'border-blue-100' },
    { icon: '⏳', label: 'Comptes à valider',     value: stats.pendingUsers ?? '—',  delta: 'En attente',  color: 'text-amber-600',  bg: 'bg-amber-50',  border: 'border-amber-100' },
    { icon: '🏫', label: 'Établissements',         value: stats.activeSchools ?? '—', delta: 'Partenaires', color: 'text-indigo-600', bg: 'bg-indigo-50', border: 'border-indigo-100' },
    { icon: '🚨', label: 'Signalements actifs',    value: stats.pendingReports ?? '—',delta: 'À traiter',   color: 'text-rose-600',   bg: 'bg-rose-50',   border: 'border-rose-100' },
  ]

  const recentActivity = recentUsers.map((u) => ({
    icon: '👤',
    text: `Nouveau compte ${ROLE_LABEL(u.role)} — ${u.prenom} ${u.nom}${u.ville ? ` (${u.ville})` : ''}`,
    time: u.inscription || '',
    color: 'bg-blue-500',
  }))

  const quickActions = [
    { to: '/admin/users',      icon: '👥', label: 'Valider les comptes',   desc: `${stats.pendingUsers ?? 0} en attente`,  color: 'bg-blue-50 hover:bg-blue-100 text-blue-700 border-blue-200' },
    { to: '/admin/schools',    icon: '🏫', label: 'Gérer les partenaires',  desc: `${stats.activeSchools ?? 0} établissements`, color: 'bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border-indigo-200' },
    { to: '/admin/events',     icon: '🎉', label: 'Gérer les événements',   desc: `Administrer`, color: 'bg-purple-50 hover:bg-purple-100 text-purple-700 border-purple-200' },
    { to: '/admin/moderation', icon: '🚨', label: 'Traiter signalements',   desc: `${stats.pendingReports ?? 0} actifs`,     color: 'bg-rose-50 hover:bg-rose-100 text-rose-700 border-rose-200' },
  ]

  return (
    <AdminLayout>
      <div className="flex flex-col gap-6">

        {/* Header */}
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-800">Tableau de bord</h1>
          <p className="text-slate-500 text-sm mt-0.5">Vue d'ensemble de la plateforme EduConnect</p>
        </div>

        {error && (
          <div className="bg-rose-50 border border-rose-200 rounded-2xl px-4 py-3 text-rose-700 text-sm font-semibold">
            {error}
          </div>
        )}

        {/* Stats grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {statCards.map((s, i) => (
            <div key={i} className={`bg-white rounded-2xl p-5 border ${s.border} shadow-2xs flex items-center gap-4`}>
              <div className={`w-12 h-12 rounded-xl ${s.bg} flex items-center justify-center text-2xl flex-shrink-0`}>{s.icon}</div>
              <div className="min-w-0">
                <p className={`text-2xl font-extrabold ${s.color} leading-none`}>{loading ? '…' : s.value}</p>
                <p className="text-slate-500 text-xs font-medium mt-0.5">{s.label}</p>
                <p className="text-slate-400 text-[10px] mt-0.5">{s.delta}</p>
              </div>
            </div>
          ))}
        </div>

        {/* 2-col grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Derniers inscrits */}
          <div className="lg:col-span-2 bg-white rounded-3xl p-5 sm:p-6 border border-slate-100 shadow-2xs flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="font-extrabold text-slate-800 text-base flex items-center gap-2">🕒 Derniers inscrits</h2>
            </div>
            <div className="flex flex-col gap-3">
              {loading ? (
                <p className="text-slate-400 text-sm">Chargement…</p>
              ) : recentActivity.length === 0 ? (
                <p className="text-slate-400 text-sm">Aucun inscrit récent</p>
              ) : recentActivity.map((a, i) => (
                <div key={i} className="flex items-start gap-3">
                  <div className={`w-8 h-8 ${a.color} rounded-xl flex items-center justify-center text-white text-sm flex-shrink-0 shadow-sm`}>{a.icon}</div>
                  <div className="flex-1 min-w-0">
                    <p className="text-slate-700 text-xs sm:text-sm leading-snug">{a.text}</p>
                    <p className="text-slate-400 text-[10px] mt-0.5">{a.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick actions */}
          <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-100 shadow-2xs flex flex-col gap-4">
            <div className="border-b border-slate-100 pb-3">
              <h2 className="font-extrabold text-slate-800 text-base flex items-center gap-2">⚡ Actions rapides</h2>
            </div>
            <div className="flex flex-col gap-2">
              {quickActions.map((a) => (
                <Link key={a.to} to={a.to} className={`flex items-center gap-3 p-3 rounded-2xl border ${a.color} transition duration-150`}>
                  <span className="text-xl">{a.icon}</span>
                  <div className="min-w-0">
                    <p className="font-bold text-xs sm:text-sm">{a.label}</p>
                    <p className="text-[10px] opacity-70 font-medium">{a.desc}</p>
                  </div>
                  <span className="ml-auto text-sm">→</span>
                </Link>
              ))}
            </div>
          </div>
        </div>

      </div>
    </AdminLayout>
  )
}
