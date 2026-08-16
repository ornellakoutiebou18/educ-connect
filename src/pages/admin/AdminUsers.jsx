import { useState, useEffect } from 'react'
import AdminLayout from '../../layouts/AdminLayout'
import { adminApi } from '../../services/api'

const statusCfg = {
  verified:  { label: 'Vérifié',   cls: 'bg-green-100 text-green-800 border-green-200'  },
  pending:   { label: 'En attente', cls: 'bg-amber-100 text-amber-800 border-amber-200' },
  rejected:  { label: 'Rejeté',    cls: 'bg-orange-100 text-orange-800 border-orange-200' },
  suspended: { label: 'Suspendu',  cls: 'bg-rose-100 text-rose-800 border-rose-200'     },
}

export default function AdminUsers() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('Tous')
  const [selected, setSelected] = useState(null)

  useEffect(() => {
    let active = true
    adminApi.getUsers()
      .then((data) => { if (active) setUsers(data) })
      .catch(() => { if (active) setError('Impossible de charger les utilisateurs.') })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  const filtered = users.filter(u => {
    const matchStatus = filterStatus === 'Tous' || u.status === filterStatus.toLowerCase()
    const q = search.toLowerCase()
    return matchStatus && (u.nom.toLowerCase().includes(q) || u.prenom.toLowerCase().includes(q) || u.email.toLowerCase().includes(q))
  })

  const updateStatus = async (id, newStatus) => {
    try {
      await adminApi.updateUserStatus(id, newStatus)
    } catch {
      setError('Échec de la mise à jour du statut.')
      return
    }
    setUsers(prev => prev.map(u => u.id === id ? { ...u, status: newStatus } : u))
    if (selected?.id === id) setSelected(prev => ({ ...prev, status: newStatus }))
  }

  return (
    <AdminLayout>
      <div className="flex flex-col gap-6">

        {error && (
          <div className="bg-rose-50 border border-rose-200 rounded-2xl px-4 py-3 text-rose-700 text-sm font-semibold">
            {error}
          </div>
        )}

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200/60 pb-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-800 flex items-center gap-2">👥 Gestion des Utilisateurs</h1>
            <p className="text-slate-500 text-xs sm:text-sm mt-0.5">Validation des comptes étudiants et bacheliers</p>
          </div>
          <span className="self-start bg-amber-100 text-amber-800 text-xs font-bold px-3 py-1 rounded-full border border-amber-200">
            {users.filter(u => u.status === 'pending').length} à valider
          </span>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-2xs flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs">🔍</span>
            <input
              type="text" placeholder="Rechercher un utilisateur..."
              value={search} onChange={e => setSearch(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-4 py-2.5 text-sm focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-400/10 transition"
            />
          </div>
          <div className="flex gap-1.5 flex-wrap">
            {['Tous', 'Pending', 'Verified', 'Suspended'].map(s => (
              <button key={s}
                onClick={() => setFilterStatus(s)}
                className={`px-3 py-2 rounded-xl text-xs font-semibold transition ${filterStatus === s ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
              >{s}</button>
            ))}
          </div>
        </div>

        {/* Table + Detail panel */}
        <div className="flex flex-col lg:flex-row gap-4">

          {/* Table */}
          <div className="flex-1 bg-white rounded-3xl border border-slate-100 shadow-2xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100">
                    {['Utilisateur', 'Email', 'Rôle', 'Ville', 'Statut', 'Actions'].map(h => (
                      <th key={h} className="text-left text-[10px] font-bold text-slate-500 uppercase tracking-wider px-4 py-3">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {filtered.map(u => {
                    const cfg = statusCfg[u.status]
                    return (
                      <tr key={u.id}
                        onClick={() => setSelected(u)}
                        className={`hover:bg-slate-50/70 transition cursor-pointer ${selected?.id === u.id ? 'bg-blue-50/40' : ''}`}
                      >
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white font-bold text-xs flex-shrink-0">{u.avatar}</div>
                            <div>
                              <p className="font-bold text-slate-800 text-xs">{u.prenom} {u.nom}</p>
                              <p className="text-slate-400 text-[10px]">{u.inscription}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-slate-600 text-xs">{u.email}</td>
                        <td className="px-4 py-3"><span className="bg-blue-100 text-blue-700 text-[10px] font-bold px-2 py-0.5 rounded-full">{u.role}</span></td>
                        <td className="px-4 py-3 text-slate-500 text-xs">{u.ville}</td>
                        <td className="px-4 py-3">
                          <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${cfg.cls}`}>{cfg.label}</span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex gap-1.5" onClick={e => e.stopPropagation()}>
                            {u.status === 'pending' && (
                              <button onClick={() => updateStatus(u.id, 'verified')}
                                className="bg-green-100 text-green-700 hover:bg-green-200 text-[10px] font-bold px-2.5 py-1 rounded-lg transition">
                                ✓ Valider
                              </button>
                            )}
                            {u.status !== 'suspended' && (
                              <button onClick={() => updateStatus(u.id, 'suspended')}
                                className="bg-rose-100 text-rose-700 hover:bg-rose-200 text-[10px] font-bold px-2.5 py-1 rounded-lg transition">
                                Suspendre
                              </button>
                            )}
                            {u.status === 'suspended' && (
                              <button onClick={() => updateStatus(u.id, 'verified')}
                                className="bg-blue-100 text-blue-700 hover:bg-blue-200 text-[10px] font-bold px-2.5 py-1 rounded-lg transition">
                                Réactiver
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
              {filtered.length === 0 && (
                <div className="text-center py-12 text-slate-400 text-sm">
                  {loading ? 'Chargement des utilisateurs…' : 'Aucun utilisateur trouvé'}
                </div>
              )}
            </div>
          </div>

          {/* Detail panel */}
          {selected && (
            <div className="w-full lg:w-72 bg-white rounded-3xl border border-slate-100 shadow-2xs p-5 flex flex-col gap-4 flex-shrink-0">
              <div className="flex items-center justify-between">
                <h3 className="font-extrabold text-slate-800 text-sm">Détails du compte</h3>
                <button onClick={() => setSelected(null)} className="text-slate-400 hover:text-slate-600 text-lg leading-none">✕</button>
              </div>

              <div className="flex flex-col items-center text-center gap-3 py-2">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white font-bold text-2xl shadow-md">{selected.avatar}</div>
                <div>
                  <h4 className="font-extrabold text-slate-800">{selected.prenom} {selected.nom}</h4>
                  <p className="text-blue-500 text-xs font-semibold uppercase tracking-wide mt-0.5">{selected.role}</p>
                </div>
              </div>

              <hr className="border-slate-100" />

              <div className="flex flex-col gap-3">
                {[
                  { label: 'Email',         value: selected.email },
                  { label: 'Ville',         value: selected.ville },
                  { label: 'Inscription',   value: selected.inscription },
                  { label: 'Document soumis', value: selected.doc },
                ].map(f => (
                  <div key={f.label}>
                    <p className="text-[10px] text-blue-600 font-bold uppercase tracking-wider">{f.label}</p>
                    <p className="text-slate-700 text-xs font-semibold mt-0.5">{f.value}</p>
                  </div>
                ))}

                <div>
                  <p className="text-[10px] text-blue-600 font-bold uppercase tracking-wider">Statut</p>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${statusCfg[selected.status].cls}`}>
                    {statusCfg[selected.status].label}
                  </span>
                </div>
              </div>

              <hr className="border-slate-100" />

              <div className="flex flex-col gap-2">
                {selected.status === 'pending' && (
                  <button onClick={() => updateStatus(selected.id, 'verified')}
                    className="w-full bg-green-600 hover:bg-green-700 text-white font-bold text-xs py-2.5 rounded-xl transition">
                    ✓ Valider le compte
                  </button>
                )}
                {selected.status !== 'suspended' ? (
                  <button onClick={() => updateStatus(selected.id, 'suspended')}
                    className="w-full border border-rose-200 text-rose-600 hover:bg-rose-50 font-bold text-xs py-2.5 rounded-xl transition">
                    Suspendre le compte
                  </button>
                ) : (
                  <button onClick={() => updateStatus(selected.id, 'verified')}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs py-2.5 rounded-xl transition">
                    Réactiver le compte
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

      </div>
    </AdminLayout>
  )
}
