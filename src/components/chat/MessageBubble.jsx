// ── src/components/chat/MessageBubble.jsx ─────────────────────────────────────
import { Check, CheckCheck } from 'lucide-react'

export default function MessageBubble({ msg, isMe }) {
  const { content, timestamp, status } = msg

  return (
    <div
      className={`flex flex-col gap-1 max-w-[80%] md:max-w-[70%] ${
        isMe ? 'self-end items-end' : 'self-start items-start'
      }`}
    >
      {/* Bubble content */}
      <div className={`p-3.5 rounded-2xl text-xs sm:text-sm shadow-2xs leading-relaxed ${
        isMe 
          ? 'bg-blue-600 text-white rounded-br-none' 
          : 'bg-white text-slate-700 border border-slate-100 rounded-bl-none'
      }`}>
        <p className="whitespace-pre-wrap">{content}</p>
      </div>
      
      {/* Meta info */}
      <div className="flex items-center gap-1 text-[10px] text-slate-400 px-1">
        <span>{timestamp}</span>
        {isMe && (
          <span 
            title={status === 'read' ? 'Lu' : 'Envoyé'} 
            className="flex items-center"
          >
            {status === 'read' ? (
              <CheckCheck className="w-3.5 h-3.5 text-blue-500" />
            ) : (
              <Check className="w-3.5 h-3.5 text-slate-300" />
            )}
          </span>
        )}
      </div>
    </div>
  )
}
