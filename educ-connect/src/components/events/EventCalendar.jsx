// ── src/components/events/EventCalendar.jsx ──────────────────────────────────
import { useState } from 'react'
import { Calendar, ChevronLeft, ChevronRight, Clock, MapPin, ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'

// Jours de la semaine
const WEEKDAYS = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim']

export default function EventCalendar({ events }) {
  // Fixé sur Juin 2026 car c'est la date courante simulée
  const [currentYear, setCurrentYear] = useState(2026)
  const [currentMonth, setCurrentMonth] = useState(5) // 5 = Juin (0-indexed)

  const monthNames = [
    'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
    'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'
  ]

  // Trouver le premier jour du mois et le nombre de jours
  const getDaysInMonth = (month, year) => new Date(year, month + 1, 0).getDate()
  const getFirstDayIndex = (month, year) => {
    // Dimanche = 0, Lundi = 1 etc. Convertir pour que Lundi = 0
    let day = new Date(year, month, 1).getDay()
    return day === 0 ? 6 : day - 1
  }

  const daysCount = getDaysInMonth(currentMonth, currentYear)
  const firstDayIdx = getFirstDayIndex(currentMonth, currentYear)

  const [selectedDay, setSelectedDay] = useState(15) // Par défaut jour 15 (JPO BIT)

  // Changer de mois
  const handlePrevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11)
      setCurrentYear(y => y - 1)
    } else {
      setCurrentMonth(m => m - 1)
    }
  }

  const handleNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0)
      setCurrentYear(y => y + 1)
    } else {
      setCurrentMonth(m => m + 1)
    }
  }

  // Filtrer les événements pour le jour sélectionné
  const getEventsForDay = (day) => {
    const paddedMonth = String(currentMonth + 1).padStart(2, '0')
    const paddedDay = String(day).padStart(2, '0')
    const dateStr = `${currentYear}-${paddedMonth}-${paddedDay}`
    return events.filter(e => e.date_debut === dateStr)
  }

  // Vérifier si un jour a des événements
  const hasEvents = (day) => {
    const paddedMonth = String(currentMonth + 1).padStart(2, '0')
    const paddedDay = String(day).padStart(2, '0')
    const dateStr = `${currentYear}-${paddedMonth}-${paddedDay}`
    return events.some(e => e.date_debut === dateStr)
  }

  const activeDayEvents = getEventsForDay(selectedDay)

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      
      {/* Grille Calendrier */}
      <div className="bg-white rounded-3xl p-5 border border-slate-100 shadow-sm md:col-span-2 flex flex-col gap-4">
        {/* Header navigation */}
        <div className="flex items-center justify-between border-b border-slate-50 pb-3">
          <h3 className="font-extrabold text-slate-800 text-sm sm:text-base flex items-center gap-2">
            <Calendar className="w-5 h-5 text-blue-500" />
            {monthNames[currentMonth]} {currentYear}
          </h3>
          <div className="flex gap-1">
            <button onClick={handlePrevMonth} className="p-1.5 hover:bg-slate-50 border border-slate-100 rounded-xl transition text-slate-500">
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button onClick={handleNextMonth} className="p-1.5 hover:bg-slate-50 border border-slate-100 rounded-xl transition text-slate-500">
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Jours semaine */}
        <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-bold text-slate-400 uppercase tracking-wider">
          {WEEKDAYS.map(d => <div key={d} className="py-1">{d}</div>)}
        </div>

        {/* Jours du mois */}
        <div className="grid grid-cols-7 gap-1">
          {/* Blancs pour aligner le premier jour */}
          {Array.from({ length: firstDayIdx }).map((_, i) => (
            <div key={`empty-${i}`} className="aspect-square" />
          ))}

          {/* Jours réels */}
          {Array.from({ length: daysCount }).map((_, i) => {
            const day = i + 1
            const hasEv = hasEvents(day)
            const isSelected = selectedDay === day

            return (
              <button
                key={`day-${day}`}
                onClick={() => setSelectedDay(day)}
                className={`
                  aspect-square rounded-2xl flex flex-col items-center justify-center text-xs font-bold transition relative group
                  ${isSelected
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                    : 'bg-slate-50/50 hover:bg-slate-100 text-slate-700'}
                `}
              >
                <span>{day}</span>
                {hasEv && (
                  <span className={`w-1.5 h-1.5 rounded-full absolute bottom-1.5 ${
                    isSelected ? 'bg-white' : 'bg-blue-500'
                  }`} />
                )}
              </button>
            )
          })}
        </div>
      </div>

      {/* Détails du jour sélectionné */}
      <div className="bg-slate-50 border border-slate-200/40 rounded-3xl p-5 sm:p-6 flex flex-col gap-4 self-start">
        <div>
          <h4 className="font-extrabold text-slate-800 text-sm sm:text-base">
            📅 Programme du {selectedDay} {monthNames[currentMonth].toLowerCase()}
          </h4>
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-1">
            {activeDayEvents.length} {activeDayEvents.length > 1 ? 'événements prévus' : 'événement prévu'}
          </p>
        </div>

        <hr className="border-slate-200/50" />

        {activeDayEvents.length === 0 ? (
          <div className="text-center py-10 text-slate-400 text-xs leading-relaxed">
            Aucun événement public n'est planifié pour cette date.
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {activeDayEvents.map(event => (
              <div key={event.id} className="bg-white border border-slate-100 rounded-2xl p-4 flex flex-col gap-2 shadow-sm">
                <span className="bg-blue-50 border border-blue-100 text-blue-600 text-[9px] font-extrabold uppercase px-2 py-0.5 rounded-full tracking-wider self-start">
                  {event.type}
                </span>
                <h5 className="font-extrabold text-slate-800 text-xs sm:text-sm leading-snug">{event.titre}</h5>
                <div className="flex flex-col gap-1 text-[10px] text-slate-500 mt-1">
                  <div className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    <span>{event.heure}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    <span className="truncate">{event.lieu}</span>
                  </div>
                </div>
                <Link
                  to={`/events/${event.id}`}
                  className="text-xs text-blue-600 hover:text-blue-500 font-bold flex items-center gap-1 mt-2 transition"
                >
                  Voir les détails <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  )
}
