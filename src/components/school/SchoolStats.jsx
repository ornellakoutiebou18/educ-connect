// ── src/components/school/SchoolStats.jsx ─────────────────────────────────────
import { Users, GraduationCap, Percent, Smile, Eye, MousePointerClick } from 'lucide-react'

export default function SchoolStats({ stats }) {
  const {
    vues = 0,
    clics = 0,
    etudiants = 0,
    professeurs = 0,
    taux_reussite = 0,
    satisfaction = 0,
  } = stats

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {/* Étudiants */}
      <div className="bg-gradient-to-br from-blue-500/5 to-indigo-500/5 border border-blue-100/50 rounded-3xl p-5 shadow-sm hover:shadow-md transition duration-300 flex items-center gap-4">
        <div className="w-12 h-12 rounded-2xl bg-blue-500 text-white flex items-center justify-center shadow-lg shadow-blue-500/20">
          <Users className="w-5.5 h-5.5" />
        </div>
        <div>
          <p className="text-2xl font-black text-slate-800 tracking-tight">{etudiants.toLocaleString()}</p>
          <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Étudiants inscrits</p>
        </div>
      </div>

      {/* Professeurs */}
      <div className="bg-gradient-to-br from-emerald-500/5 to-teal-500/5 border border-emerald-100/50 rounded-3xl p-5 shadow-sm hover:shadow-md transition duration-300 flex items-center gap-4">
        <div className="w-12 h-12 rounded-2xl bg-emerald-500 text-white flex items-center justify-center shadow-lg shadow-emerald-500/20">
          <GraduationCap className="w-5.5 h-5.5" />
        </div>
        <div>
          <p className="text-2xl font-black text-slate-800 tracking-tight">{professeurs.toLocaleString()}</p>
          <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Enseignants</p>
        </div>
      </div>

      {/* Taux de Réussite */}
      <div className="bg-gradient-to-br from-purple-500/5 to-pink-500/5 border border-purple-100/50 rounded-3xl p-5 shadow-sm hover:shadow-md transition duration-300 flex flex-col gap-3">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-purple-500 text-white flex items-center justify-center shadow-lg shadow-purple-500/20">
            <Percent className="w-5.5 h-5.5" />
          </div>
          <div>
            <p className="text-2xl font-black text-slate-800 tracking-tight">{taux_reussite}%</p>
            <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Taux de réussite</p>
          </div>
        </div>
        <div className="w-full bg-slate-100 rounded-full h-2 mt-1">
          <div className="bg-gradient-to-r from-purple-500 to-pink-500 h-2 rounded-full transition-all duration-500" style={{ width: `${taux_reussite}%` }} />
        </div>
      </div>

      {/* Satisfaction Étudiante */}
      <div className="bg-gradient-to-br from-amber-500/5 to-orange-500/5 border border-amber-100/50 rounded-3xl p-5 shadow-sm hover:shadow-md transition duration-300 flex flex-col gap-3">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-amber-500 text-white flex items-center justify-center shadow-lg shadow-amber-500/20">
            <Smile className="w-5.5 h-5.5" />
          </div>
          <div>
            <p className="text-2xl font-black text-slate-800 tracking-tight">{satisfaction}%</p>
            <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Satisfaction étudiante</p>
          </div>
        </div>
        <div className="w-full bg-slate-100 rounded-full h-2 mt-1">
          <div className="bg-gradient-to-r from-amber-500 to-orange-500 h-2 rounded-full transition-all duration-500" style={{ width: `${satisfaction}%` }} />
        </div>
      </div>

      {/* Vues et Clics (Combinés pour le style) */}
      <div className="bg-slate-50 border border-slate-200/50 rounded-3xl p-5 shadow-sm hover:shadow-md transition duration-300 flex items-center justify-between sm:col-span-2 lg:col-span-2 gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-slate-200 text-slate-600 flex items-center justify-center">
            <Eye className="w-5 h-5" />
          </div>
          <div>
            <p className="text-lg font-black text-slate-700">{vues.toLocaleString()}</p>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Vues vitrine</p>
          </div>
        </div>
        
        <div className="h-8 w-[1px] bg-slate-200" />

        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-slate-200 text-slate-600 flex items-center justify-center">
            <MousePointerClick className="w-5 h-5" />
          </div>
          <div>
            <p className="text-lg font-black text-slate-700">{clics.toLocaleString()}</p>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Clics sortants</p>
          </div>
        </div>

        <div className="h-8 w-[1px] bg-slate-200 hidden md:block" />

        <div className="hidden md:block text-right">
          <span className="inline-block bg-blue-50 text-blue-700 text-[10px] font-bold px-2 py-1 rounded-md uppercase tracking-wider">
            Popularité élevée
          </span>
          <p className="text-[10px] text-slate-400 mt-1">Données actualisées en temps réel</p>
        </div>
      </div>
    </div>
  )
}
