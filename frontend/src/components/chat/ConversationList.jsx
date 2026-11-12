// ── src/components/chat/ConversationList.jsx ──────────────────────────────────
import { Link } from 'react-router-dom'

export default function ConversationList({ 
  contacts, 
  activeContactId, 
  onSelectContact, 
  getLastMessage 
}) {
  if (contacts.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center text-center py-12 px-4 gap-3">
        <span className="text-2xl">📪</span>
        <div>
          <p className="text-slate-700 font-bold text-xs">Aucune discussion active</p>
          <p className="text-slate-400 text-[10px] mt-1 max-w-[200px] leading-relaxed">
            Les discussions s'ouvrent dès que vous acceptez une invitation de contact.
          </p>
        </div>
        <Link
          to="/chat/invitations"
          className="mt-2 text-xs bg-blue-50 text-blue-600 hover:bg-blue-100 font-bold px-3 py-1.5 rounded-lg transition"
        >
          Voir les invitations
        </Link>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-1.5">
      {contacts.map((contact) => {
        const isActive = activeContactId === contact.id
        const lastMsg = getLastMessage(contact.id)
        
        return (
          <button
            key={contact.id}
            onClick={() => onSelectContact(contact.id)}
            className={`w-full flex items-start gap-3 p-3 rounded-2xl transition duration-150 text-left border ${
              isActive 
                ? 'bg-blue-50/70 border-blue-100/50 shadow-3xs' 
                : 'hover:bg-slate-50 border-transparent'
            }`}
          >
            {/* Avatar */}
            <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${contact.avatarColor || 'from-blue-600 to-indigo-600'} flex items-center justify-center text-white font-extrabold text-sm shadow-sm flex-shrink-0`}>
              {contact.avatar || contact.prenom.charAt(0)}
            </div>

            {/* Content Preview */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <p className="font-extrabold text-slate-800 text-xs sm:text-sm truncate">
                  {contact.prenom} {contact.nom}
                </p>
                {lastMsg.timestamp && (
                  <span className="text-[10px] text-slate-400 font-medium">
                    {lastMsg.timestamp}
                  </span>
                )}
              </div>
              <p className="text-blue-500 text-[10px] font-bold truncate mt-0.5 uppercase tracking-wide">
                {contact.role}
              </p>
              <p className="text-slate-400 text-[11px] sm:text-xs truncate mt-1 leading-none">
                {lastMsg.content}
              </p>
            </div>
          </button>
        )
      })}
    </div>
  )
}
