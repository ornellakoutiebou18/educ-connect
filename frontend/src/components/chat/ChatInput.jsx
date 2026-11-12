// ── src/components/chat/ChatInput.jsx ─────────────────────────────────────────
import { useState } from 'react'
import { Paperclip, Smile, Send } from 'lucide-react'

export default function ChatInput({ onSendMessage }) {
  const [text, setText] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!text.trim()) return
    onSendMessage(text.trim())
    setText('')
  }

  const handleEmojiClick = () => {
    setText(prev => prev + ' 😊')
  }

  const handleAttachmentClick = () => {
    alert("Simulateur d'upload : Sélectionnez un fichier (Images, PDF)")
  }

  return (
    <form 
      onSubmit={handleSubmit}
      className="bg-white border-t border-slate-100 p-3 flex gap-2 items-center flex-shrink-0 z-10"
    >
      {/* Attachment */}
      <button
        type="button"
        onClick={handleAttachmentClick}
        className="w-9 h-9 rounded-xl border border-slate-200/80 hover:bg-slate-50 flex items-center justify-center text-slate-400 hover:text-slate-600 transition flex-shrink-0"
        aria-label="Ajouter une pièce jointe"
      >
        <Paperclip className="w-4 h-4" />
      </button>

      {/* Input */}
      <input
        type="text"
        placeholder="Écrivez votre message..."
        value={text}
        onChange={(e) => setText(e.target.value)}
        className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs sm:text-sm text-slate-700 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-blue-400 focus:ring-2 focus:ring-blue-400/10 transition"
      />

      {/* Emojis */}
      <button
        type="button"
        onClick={handleEmojiClick}
        className="w-9 h-9 rounded-xl border border-slate-200/80 hover:bg-slate-50 flex items-center justify-center text-slate-400 hover:text-slate-600 transition flex-shrink-0"
        aria-label="Ajouter un émoji"
      >
        <Smile className="w-4.5 h-4.5" />
      </button>

      {/* Send */}
      <button
        type="submit"
        disabled={!text.trim()}
        className={`w-9 h-9 rounded-xl flex items-center justify-center text-white transition flex-shrink-0 font-bold ${
          text.trim() 
            ? 'bg-blue-600 hover:bg-blue-700 shadow-md shadow-blue-500/10' 
            : 'bg-slate-200 text-slate-400 cursor-not-allowed'
        }`}
        aria-label="Envoyer le message"
      >
        <Send className="w-4 h-4" />
      </button>
    </form>
  )
}
