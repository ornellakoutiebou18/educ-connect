// ── src/pages/user/NotificationsPage.jsx ─────────────────────────────────────
import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Bell, Check, CheckCheck, Trash2, ArrowRight } from 'lucide-react'
import UserLayout from '../../layouts/UserLayout'
import { notifApi } from '../../services/api'

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [filterMode, setFilterMode] = useState('all') // 'all' | 'unread'

  const fetchNotifications = async () => {
    try {
      setLoading(true)
      const data = await notifApi.getNotifications()
      setNotifications(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchNotifications()
  }, [])

  const handleMarkRead = async (id) => {
    try {
      await notifApi.markAsRead(id)
      setNotifications(prev => 
        prev.map(n => n.id === id ? { ...n, est_lue: true } : n)
      )
    } catch (err) {
      console.error(err)
    }
  }

  const handleMarkAllRead = async () => {
    try {
      await notifApi.markAllAsRead()
      setNotifications(prev => 
        prev.map(n => ({ ...n, est_lue: true }))
      )
    } catch (err) {
      console.error(err)
    }
  }

  const filteredNotifs = notifications.filter(n => {
    if (filterMode === 'unread') return !n.est_lue
    return true
  })

  const unreadCount = notifications.filter(n => !n.est_lue).length

  return (
    <UserLayout>
      <div className="flex flex-col gap-6 max-w-3xl mx-auto">
        
        {/* Title */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200/60 pb-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-800 flex items-center gap-2.5">
              🔔 Centre de notifications
            </h1>
            <p className="text-slate-400 text-xs sm:text-sm mt-1">
              Suivez l'activité de vos publications, invitations et rappels d'événements
            </p>
          </div>

          {unreadCount > 0 && (
            <button
              onClick={handleMarkAllRead}
              className="bg-blue-50 hover:bg-blue-100 text-blue-600 border border-blue-200/50 text-xs font-bold px-4 py-2.5 rounded-2xl transition cursor-pointer flex items-center gap-1.5 self-start sm:self-center"
            >
              <CheckCheck className="w-4 h-4" /> Tout marquer lu
            </button>
          )}
        </div>

        {/* Tab filters */}
        <div className="bg-white rounded-2xl p-2 border border-slate-100 shadow-sm flex gap-1.5 self-start">
          <button
            onClick={() => setFilterMode('all')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
              filterMode === 'all'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
            }`}
          >
            Toutes ({notifications.length})
          </button>
          <button
            onClick={() => setFilterMode('unread')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
              filterMode === 'unread'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
            }`}
          >
            Non lues ({unreadCount})
          </button>
        </div>

        {/* Content */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3">
            <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
            <p className="text-slate-400 font-bold text-xs">Chargement...</p>
          </div>
        ) : error ? (
          <div className="text-center py-12 bg-white border border-slate-100 rounded-3xl p-6">
            <p className="text-rose-500 font-bold text-sm">⚠️ {error}</p>
          </div>
        ) : filteredNotifs.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 border border-slate-100 shadow-sm text-center flex flex-col items-center gap-4">
            <div className="w-14 h-14 bg-slate-50 border border-slate-100 rounded-2xl flex items-center justify-center text-2xl">
              🔔
            </div>
            <div>
              <h3 className="font-extrabold text-slate-800 text-base">Aucune notification</h3>
              <p className="text-slate-400 text-xs mt-1">
                {filterMode === 'unread' 
                  ? "Vous n'avez pas de notifications non lues." 
                  : "Vous n'avez pas encore reçu de notifications."}
              </p>
            </div>
          </div>
        ) : (
          <div className="flex flex-col bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden divide-y divide-slate-50">
            {filteredNotifs.map((n) => (
              <div
                key={n.id}
                onClick={() => handleMarkRead(n.id)}
                className={`p-4 sm:p-5 flex items-start justify-between gap-4 hover:bg-slate-50/50 transition duration-150 cursor-pointer ${
                  !n.est_lue ? 'bg-blue-50/15 border-l-4 border-l-blue-600' : ''
                }`}
              >
                <div className="flex items-start gap-4 flex-1 min-w-0">
                  <div className="w-10 h-10 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center text-lg flex-shrink-0">
                    {n.icon}
                  </div>
                  <div className="min-w-0">
                    <p className={`text-xs sm:text-sm leading-snug ${!n.est_lue ? 'font-extrabold text-slate-900' : 'text-slate-700 font-semibold'}`}>
                      {n.titre}
                    </p>
                    <p className="text-slate-500 text-xs mt-1 leading-relaxed">{n.contenu}</p>
                    <span className="text-[10px] text-slate-400 mt-2 block font-medium">{n.temps_relatif}</span>
                  </div>
                </div>

                <div className="flex-shrink-0 flex items-center gap-2">
                  {!n.est_lue ? (
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        handleMarkRead(n.id)
                      }}
                      className="p-2 hover:bg-blue-50 hover:text-blue-600 text-slate-400 rounded-xl transition"
                      title="Marquer comme lu"
                    >
                      <Check className="w-4.5 h-4.5" />
                    </button>
                  ) : (
                    <span className="text-xs text-slate-300 font-semibold px-2 py-1">Lu</span>
                  )}
                  
                  {n.lien && (
                    <Link
                      to={n.lien}
                      className="p-2 hover:bg-slate-100 text-slate-400 hover:text-slate-600 rounded-xl transition"
                      title="Aller voir"
                    >
                      <ArrowRight className="w-4.5 h-4.5" />
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </UserLayout>
  )
}
