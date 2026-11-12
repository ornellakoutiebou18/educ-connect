// ── src/components/NotificationBell.jsx ──────────────────────────────────────
import { useState, useEffect, useRef, useCallback } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { notifApi } from '../services/api'
import { ROUTES } from '../constants/routes'

export default function NotificationBell() {
  const [notifs, setNotifs]     = useState([])
  const [open, setOpen]         = useState(false)
  const [loading, setLoading]   = useState(false)
  const dropdownRef             = useRef(null)
  const navigate                = useNavigate()

  const unreadCount = notifs.filter(n => !n.est_lue).length

  const fetchNotifs = useCallback(async (isSilent = false) => {
    if (!isSilent) setLoading(true)
    try {
      const data = await notifApi.getNotifications()
      setNotifs(data || [])
    } catch { /* silently fail */ }
    finally {
      if (!isSilent) setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchNotifs()
    // Polling régulier toutes les 15 secondes pour les nouvelles alertes
    const interval = setInterval(() => {
      fetchNotifs(true)
    }, 15000)

    const onCustomRefresh = () => fetchNotifs(true)
    window.addEventListener('edu_notification_refresh', onCustomRefresh)

    return () => {
      clearInterval(interval)
      window.removeEventListener('edu_notification_refresh', onCustomRefresh)
    }
  }, [fetchNotifs])

  // Fermer au clic extérieur
  useEffect(() => {
    const handler = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const handleMarkRead = async (id) => {
    await notifApi.markAsRead(id)
    setNotifs(prev => prev.map(n => n.id === id ? { ...n, est_lue: true } : n))
  }

  const handleMarkAll = async () => {
    await notifApi.markAllAsRead()
    setNotifs(prev => prev.map(n => ({ ...n, est_lue: true })))
  }

  const handleNotifClick = async (n) => {
    if (!n.est_lue) {
      await handleMarkRead(n.id)
    }
    setOpen(false)
    if (n.lien) {
      navigate(n.lien)
    }
  }

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => { setOpen(!open); if (!open) fetchNotifs() }}
        className="w-9 h-9 rounded-xl border border-slate-200/80 bg-white flex items-center justify-center hover:bg-slate-50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 relative"
        aria-label="Notifications"
        aria-expanded={open}
      >
        <svg className="w-5 h-5 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
            d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
        </svg>
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-rose-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center ring-2 ring-white">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown */}
      {open && (
        <div className="absolute right-0 top-11 w-80 sm:w-96 bg-white border border-slate-200 rounded-2xl shadow-2xl z-50 overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100">
            <h3 className="font-bold text-slate-800 text-sm">
              Notifications
              {unreadCount > 0 && (
                <span className="ml-2 bg-rose-100 text-rose-600 text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                  {unreadCount} nouvelles
                </span>
              )}
            </h3>
            {unreadCount > 0 && (
              <button onClick={handleMarkAll} className="text-xs text-blue-500 hover:text-blue-700 font-semibold transition">
                Tout marquer lu
              </button>
            )}
          </div>

          {/* Liste */}
          <div className="max-h-80 overflow-y-auto divide-y divide-slate-50">
            {loading ? (
              <div className="p-6 text-center text-slate-400 text-sm">Chargement...</div>
            ) : notifs.length === 0 ? (
              <div className="p-6 text-center text-slate-400 text-sm">Aucune notification</div>
            ) : (
              notifs.slice(0, 8).map((n) => (
                <button
                  key={n.id}
                  onClick={() => handleNotifClick(n)}
                  className={`w-full flex items-start gap-3 px-4 py-3 text-left hover:bg-slate-50 transition-colors ${
                    !n.est_lue ? 'bg-blue-50/50' : ''
                  }`}
                >
                  <span className="text-lg flex-shrink-0 mt-0.5">{n.icon}</span>
                  <div className="min-w-0 flex-1">
                    <p className={`text-xs font-semibold leading-snug ${!n.est_lue ? 'text-slate-900' : 'text-slate-700'}`}>
                      {n.titre}
                    </p>
                    <p className="text-[11px] text-slate-500 mt-0.5 leading-snug line-clamp-2">{n.contenu}</p>
                    <p className="text-[10px] text-slate-400 mt-1">{n.temps_relatif}</p>
                  </div>
                  {!n.est_lue && <span className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0 mt-1.5" />}
                </button>
              ))
            )}
          </div>

          {/* Footer */}
          <Link
            to={ROUTES.NOTIFICATIONS}
            onClick={() => setOpen(false)}
            className="block text-center text-sm text-blue-600 font-semibold py-3 border-t border-slate-100 hover:bg-blue-50 transition-colors"
          >
            Voir toutes les notifications →
          </Link>
        </div>
      )}
    </div>
  )
}
