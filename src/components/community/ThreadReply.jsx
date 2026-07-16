// ── src/components/community/ThreadReply.jsx ──────────────────────────────────
import { getUserById } from '../../data/mockData'

export default function ThreadReply({ reply }) {
  const { auteur_id, contenu, date, likes = 0 } = reply
  const author = getUserById(auteur_id)

  if (!author) return null

  return (
    <div className="flex gap-3 bg-slate-50/55 border border-slate-100/50 rounded-2xl p-3 sm:p-4 ml-6 sm:ml-10 relative">
      {/* Visual thread line connector */}
      <div className="absolute top-0 bottom-0 left-[-22px] sm:left-[-30px] w-[2px] bg-slate-100" />
      <div className="absolute top-1/2 left-[-22px] sm:left-[-30px] w-5 sm:w-7 h-[2px] bg-slate-100" />

      {/* Avatar */}
      <div className={`w-8 h-8 rounded-full bg-gradient-to-br ${author.avatarColor || 'from-blue-500 to-indigo-500'} flex items-center justify-center text-white font-extrabold text-xs flex-shrink-0 shadow-sm`}>
        {author.avatar || author.prenom.charAt(0)}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <span className="font-extrabold text-slate-800 text-xs sm:text-sm truncate">
              {author.prenom} {author.nom}
            </span>
            <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider ml-2 hidden sm:inline-block">
              {author.role} · {author.institution}
            </span>
          </div>
          <span className="text-slate-400 text-[10px] sm:text-xs flex-shrink-0">{date}</span>
        </div>

        <p className="text-slate-600 text-xs sm:text-sm leading-relaxed mt-1 whitespace-pre-line">
          {contenu}
        </p>

        {likes > 0 && (
          <div className="flex items-center gap-1 mt-2 text-[10px] font-bold text-slate-400">
            ❤️ {likes} j'aime
          </div>
        )}
      </div>
    </div>
  )
}
