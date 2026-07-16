// ── src/components/school/SchoolCard.jsx ──────────────────────────────────────
import { Link } from 'react-router-dom'
import { MapPin, Building2, Calendar, Star, Award, ArrowRight, ShieldCheck } from 'lucide-react'
import iconSchool from '../../assets/icon-school.png'

export default function SchoolCard({ school }) {
  const {
    id,
    sigle,
    nom,
    logo,
    description,
    ville,
    type,
    domaine,
    filieres = [],
    est_verifie,
    est_featured,
    est_sponsorise,
    note_moyenne,
    nombre_avis,
    date_creation,
  } = school

  // Générer un avatar ou logo par défaut si non présent
  const renderLogo = () => {
    if (logo) {
      return <img src={logo} alt={nom} className="w-14 h-14 rounded-2xl object-cover border border-slate-100" />
    }
    // Utiliser l'icône par défaut ou un cercle dégradé
    return (
      <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-extrabold text-lg shadow-md shadow-blue-500/20 flex-shrink-0">
        {sigle || nom.substring(0, 2).toUpperCase()}
      </div>
    )
  }

  return (
    <div className={`relative bg-white rounded-3xl p-5 border transition-all duration-300 group hover:-translate-y-1.5 hover:shadow-xl ${
      est_sponsorise 
        ? 'border-indigo-100 hover:border-indigo-300 shadow-sm shadow-indigo-100/50' 
        : 'border-slate-100 hover:border-slate-200 shadow-sm'
    }`}>
      
      {/* Badges */}
      <div className="absolute top-4 right-4 flex gap-2">
        {est_sponsorise && (
          <span className="bg-indigo-500 text-white text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full tracking-wider shadow-sm flex items-center gap-1">
            <Award className="w-3 h-3 animate-pulse" /> Sponsorisé
          </span>
        )}
        {est_featured && !est_sponsorise && (
          <span className="bg-amber-500 text-white text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full tracking-wider shadow-sm flex items-center gap-1">
            <Star className="w-3 h-3 fill-white" /> À la une
          </span>
        )}
        <span className={`text-[10px] font-bold uppercase px-2.5 py-1 rounded-full ${
          type === 'Public' 
            ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' 
            : 'bg-blue-50 text-blue-600 border border-blue-100'
        }`}>
          {type}
        </span>
      </div>

      <div className="flex gap-4 items-start">
        {renderLogo()}
        <div className="flex-1 min-w-0 pr-20"> {/* Pour éviter de chevaucher les badges */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <h3 className="font-extrabold text-slate-800 text-base sm:text-lg tracking-tight group-hover:text-blue-600 transition-colors truncate">
              {nom}
            </h3>
            {est_verifie && (
              <ShieldCheck className="w-4.5 h-4.5 text-blue-500 fill-blue-50" title="Établissement vérifié par le Ministère" />
            )}
          </div>
          <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider flex items-center gap-1 mt-0.5">
            <Building2 className="w-3 h-3" /> {sigle} · {domaine}
          </p>
        </div>
      </div>

      {/* Description */}
      <p className="text-slate-600 text-xs sm:text-sm mt-3 line-clamp-2 leading-relaxed">
        {description}
      </p>

      {/* Info clefs */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-500 font-medium mt-4 pt-3 border-t border-slate-50">
        <span className="flex items-center gap-1 bg-slate-50 px-2.5 py-1 rounded-lg">
          <MapPin className="w-3.5 h-3.5 text-slate-400" /> {ville}
        </span>
        <span className="flex items-center gap-1 bg-slate-50 px-2.5 py-1 rounded-lg">
          <Calendar className="w-3.5 h-3.5 text-slate-400" /> Créé en {date_creation}
        </span>
        {note_moyenne && (
          <span className="flex items-center gap-1 bg-amber-50 px-2.5 py-1 rounded-lg text-amber-700 font-bold">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" /> {note_moyenne.toFixed(1)} ({nombre_avis} avis)
          </span>
        )}
      </div>

      {/* Filières (premières 3) */}
      {filieres.length > 0 && (
        <div className="mt-4">
          <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider mb-2">Formations phares :</p>
          <div className="flex flex-wrap gap-1.5">
            {filieres.slice(0, 3).map((f) => (
              <span 
                key={f.id} 
                className="bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200/60 rounded-full px-2.5 py-1 text-[11px] font-semibold transition"
              >
                {f.nom}
              </span>
            ))}
            {filieres.length > 3 && (
              <span className="bg-slate-50 text-slate-400 border border-slate-200/60 rounded-full px-2.5 py-1 text-[11px] font-bold">
                +{filieres.length - 3} de plus
              </span>
            )}
          </div>
        </div>
      )}

      {/* Action */}
      <div className="flex items-center justify-between mt-5 pt-4 border-t border-slate-100">
        <Link 
          to={`/school-pub/${id}`}
          className="w-full bg-slate-50 group-hover:bg-blue-600 text-slate-700 group-hover:text-white font-extrabold text-xs sm:text-sm py-2.5 rounded-2xl transition-all duration-300 flex items-center justify-center gap-1.5 shadow-sm group-hover:shadow-md group-hover:shadow-blue-500/10"
        >
          En savoir plus <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
        </Link>
      </div>

    </div>
  )
}
