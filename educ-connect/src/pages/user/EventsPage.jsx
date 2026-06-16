// ── src/pages/user/EventsPage.jsx ─────────────────────────────────────────────
import { useState, useEffect } from 'react'
import UserLayout from '../../layouts/UserLayout'
import EventCard from '../../components/events/EventCard'
import EventFilters from '../../components/events/EventFilters'
import EventCalendar from '../../components/events/EventCalendar'
import { eventsApi } from '../../services/api'
import { Grid, Calendar as CalendarIcon, Sparkles } from 'lucide-react'

export default function EventsPage() {
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  
  const [viewMode, setViewMode] = useState('Liste') // 'Liste' | 'Calendrier'
  const [filters, setFilters] = useState({
    search: '',
    type: 'Tous',
    ville: 'Toutes'
  })

  useEffect(() => {
    async function fetchEvents() {
      try {
        setLoading(true)
        setError(null)
        const apiFilters = {
          search: filters.search,
          type: filters.type === 'Tous' ? null : filters.type,
          ville: filters.ville === 'Toutes' ? null : filters.ville
        }
        const data = await eventsApi.getEvents(apiFilters)
        setEvents(data)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchEvents()
  }, [filters])

  return (
    <UserLayout>
      <div className="flex flex-col gap-6 max-w-5xl mx-auto">
        {/* En-tête + Toggle Vue */}
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-800 flex items-center gap-2.5">
              🎉 Événements & Activités
            </h1>
            <p className="text-slate-400 text-xs sm:text-sm mt-1">
              Journées portes ouvertes, conférences, hackathons, salons d'orientation et événements culturels
            </p>
          </div>
          
          {/* Toggle Liste/Calendrier */}
          <div className="bg-slate-100 p-1 rounded-2xl flex gap-0.5 border border-slate-200/50">
            <button
              onClick={() => setViewMode('Liste')}
              className={`
                px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5
                ${viewMode === 'Liste'
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-slate-500 hover:text-slate-700'}
              `}
            >
              <Grid className="w-3.5 h-3.5" /> Liste
            </button>
            <button
              onClick={() => setViewMode('Calendrier')}
              className={`
                px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5
                ${viewMode === 'Calendrier'
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-slate-500 hover:text-slate-700'}
              `}
            >
              <CalendarIcon className="w-3.5 h-3.5" /> Calendrier
            </button>
          </div>
        </div>

        {/* Filtres de recherche */}
        <EventFilters filters={filters} onFilterChange={setFilters} />

        {/* Corps de page */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3">
            <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
            <p className="text-slate-400 font-bold text-xs">Recherche des événements...</p>
          </div>
        ) : error ? (
          <div className="text-center py-20 bg-white border border-slate-100 rounded-3xl p-6">
            <p className="text-rose-500 font-bold text-sm">⚠️ {error}</p>
            <p className="text-slate-400 text-xs mt-1">Veuillez recharger la page.</p>
          </div>
        ) : events.length === 0 ? (
          <div className="text-center py-16 bg-white border border-slate-100 rounded-3xl p-8 flex flex-col items-center gap-3">
            <div className="w-14 h-14 rounded-full bg-slate-50 flex items-center justify-center text-xl text-slate-400">🎉</div>
            <h3 className="font-extrabold text-slate-800 text-base">Aucun événement planifié</h3>
            <p className="text-slate-500 text-xs max-w-xs">Aucune activité ne correspond à vos critères de recherche actuellement.</p>
          </div>
        ) : viewMode === 'Liste' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {events.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        ) : (
          <EventCalendar events={events} />
        )}
      </div>
    </UserLayout>
  )
}