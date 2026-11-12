// ── src/components/chat/InvitationCard.jsx ────────────────────────────────────
import { Link } from 'react-router-dom'
import { MessageSquare } from 'lucide-react'

export default function InvitationCard({ 
  invitation, 
  isReceived, 
  displayUser, 
  onAccept, 
  onDecline, 
  onChat 
}) {
  return (
    <div
      className={`bg-white rounded-3xl p-5 border shadow-3xs flex flex-col gap-4 hover:shadow-2xs transition-shadow duration-200 ${
        invitation.status === 'pending'
          ? 'border-blue-100 bg-blue-50/15'
          : invitation.status === 'accepted'
          ? 'border-green-100 bg-green-50/10'
          : 'border-slate-100'
      }`}
    >
      {/* Profile Info Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-xl bg-gradient-to-tr ${displayUser.avatarColor || 'from-blue-600 to-indigo-600'} flex items-center justify-center text-white font-bold text-sm shadow-sm flex-shrink-0`}>
            {displayUser.avatar || displayUser.name.charAt(0)}
          </div>
          <div className="min-w-0">
            <h3 className="font-extrabold text-slate-800 text-sm sm:text-base leading-snug truncate">
              {displayUser.name}
            </h3>
            <p className="text-blue-500 text-[10px] font-bold mt-0.5 tracking-wide uppercase">
              {displayUser.role}
            </p>
          </div>
        </div>

        {/* Status badges */}
        <div className="flex-shrink-0">
          {invitation.status === 'pending' && (
            <span className="bg-amber-100 text-amber-800 text-[10px] font-bold px-2.5 py-0.5 rounded-full border border-amber-200">
              En attente
            </span>
          )}
          {invitation.status === 'accepted' && (
            <span className="bg-green-100 text-green-800 text-[10px] font-bold px-2.5 py-0.5 rounded-full border border-green-200">
              Acceptée
            </span>
          )}
          {invitation.status === 'declined' && (
            <span className="bg-rose-100 text-rose-800 text-[10px] font-bold px-2.5 py-0.5 rounded-full border border-rose-200">
              Refusée
            </span>
          )}
        </div>
      </div>

      {/* Institution Details */}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-slate-400 text-xs bg-slate-50 rounded-xl px-3.5 py-2 border border-slate-100/50">
        <span className="flex items-center gap-1 font-semibold text-slate-500">
          🏫 {displayUser.institution || 'Non spécifié'}
        </span>
        {displayUser.location && (
          <span className="flex items-center gap-1 font-semibold text-slate-500">
            📍 {displayUser.location}
          </span>
        )}
      </div>

      {/* Message */}
      <div className="bg-slate-50/70 rounded-2xl p-4 border border-slate-100/80">
        <p className="text-slate-600 text-xs sm:text-sm leading-relaxed italic">
          "{invitation.message}"
        </p>
        <p className="text-[10px] text-slate-400 mt-2 text-right">
          {invitation.date}
        </p>
      </div>

      {/* Action buttons */}
      {isReceived && invitation.status === 'pending' ? (
        <div className="flex gap-2 sm:gap-3 mt-1">
          <button
            onClick={() => onDecline(invitation.id)}
            className="flex-1 border border-rose-200 hover:border-rose-300 text-rose-600 font-bold text-xs sm:text-sm py-2.5 rounded-xl hover:bg-rose-50 transition cursor-pointer"
          >
            Décliner
          </button>
          <button
            onClick={() => onAccept(invitation.id)}
            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs sm:text-sm py-2.5 rounded-xl shadow-md shadow-blue-500/10 transition cursor-pointer"
          >
            Accepter
          </button>
        </div>
      ) : invitation.status === 'accepted' ? (
        <div className="mt-1 flex items-center justify-between">
          <p className="text-slate-400 text-xs">
            Vous êtes maintenant connectés.
          </p>
          <Link
            to="/chat"
            onClick={() => onChat(displayUser.id)}
            className="bg-green-600 hover:bg-green-700 text-white font-bold text-xs sm:text-sm px-5 py-2 rounded-xl transition shadow-md shadow-green-500/10 flex items-center gap-1.5"
          >
            <MessageSquare className="w-3.5 h-3.5" /> Discuter
          </Link>
        </div>
      ) : (
        <div className="mt-1">
          <p className="text-slate-400 text-xs">
            {invitation.status === 'declined'
              ? "L'invitation a été déclinée."
              : "En attente d'une réponse de votre correspondant."}
          </p>
        </div>
      )}
    </div>
  )
}
