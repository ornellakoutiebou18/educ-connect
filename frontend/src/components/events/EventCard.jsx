// ── src/components/events/EventCard.jsx ──────────────────────────────────────
import { Link } from 'react-router-dom'
import { Calendar, Clock, MapPin, Users, ArrowRight } from 'lucide-react'

export default function EventCard({ event }) {
  const {
    id,
    titre,
    description,
    date_debut,
    heure,
    lieu,
    type,
    capacite,
    participants,
    etablissement_sigle,
  } = event

  const validCapacite = Number(capacite) > 0 ? Number(capacite) : 100
  const validParticipants = Number(participants) >= 0 ? Number(participants) : 0
  const percent = Math.min(100, Math.round((validParticipants / validCapacite) * 100))

  return (
    <div className="bg-white rounded-3xl p-5 border border-slate-100 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between gap-4">
      <div className="flex flex-col gap-3">
        {/* Badges */}
        <div className="flex gap-2">
          <span className="bg-blue-50 border border-blue-100 text-blue-600 text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full tracking-wider">
            {type}
          </span>
          <span className="bg-slate-50 border border-slate-200 text-slate-500 text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full tracking-wider">
            {etablissement_sigle}
          </span>
        </div>

        {/* Titre */}
        <h3 className="font-extrabold text-slate-800 text-base sm:text-lg tracking-tight line-clamp-2">
          {titre}
        </h3>

        {/* Info cles */}
        <div className="flex flex-col gap-2 mt-1">
          <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
            <Calendar className="w-4 h-4 text-slate-400" />
            <span>{date_debut}</span>
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
            <Clock className="w-4 h-4 text-slate-400" />
            <span>{heure}</span>
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
            <MapPin className="w-4 h-4 text-slate-400" />
            <span className="truncate">{lieu}</span>
          </div>
        </div>

        <p className="text-slate-600 text-xs sm:text-sm mt-1 line-clamp-2 leading-relaxed">
          {description}
        </p>
      </div>

      {/* Barre de participation */}
      <div className="flex flex-col gap-1.5 mt-2">
        <div className="flex items-center justify-between text-xs">
          <span className="text-slate-500 font-semibold flex items-center gap-1">
            <Users className="w-3.5 h-3.5 text-slate-400" />
            {validParticipants} / {validCapacite} inscrits
          </span>
          <span className="text-slate-700 font-black">{percent}%</span>
        </div>
        <div className="w-full bg-slate-100 rounded-full h-1.5">
          <div 
            className="bg-blue-600 h-1.5 rounded-full transition-all duration-300" 
            style={{ width: `${percent}%` }}
          />
        </div>
      </div>

      {/* Bouton de redirection */}
      <Link
        to={`/events/${id}`}
        className="w-full bg-slate-50 hover:bg-blue-600 text-slate-700 hover:text-white font-extrabold text-xs sm:text-sm py-2.5 rounded-2xl transition duration-200 flex items-center justify-center gap-1.5 shadow-sm"
      >
        Voir l'événement <ArrowRight className="w-4 h-4" />
      </Link>
    </div>
  )
}
