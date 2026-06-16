// ── src/components/community/PostCard.jsx ─────────────────────────────────────
import { useState } from 'react'
import { Heart, MessageSquare, Download, Paperclip, Send, Pin } from 'lucide-react'
import { getUserById } from '../../data/mockData'
import { useAuth } from '../../hooks/useAuth'
import { communityApi } from '../../services/api'
import ThreadReply from './ThreadReply'
import PinnedMessage from './PinnedMessage'
import ReportButton from './ReportButton'

export default function PostCard({ post, onUpdate }) {
  const {
    id,
    tag,
    auteur_id,
    contenu,
    fichiers = [],
    temps_relatif,
    likes = [],
    nombre_likes = 0,
    replies = [],
    est_epingle,
  } = post

  const { user } = useAuth()
  const author = getUserById(auteur_id)

  const [showReplies, setShowReplies] = useState(false)
  const [replyText, setReplyText] = useState('')
  const [submittingReply, setSubmittingReply] = useState(false)

  if (!author) return null

  const hasLiked = likes.includes(user?.id)

  const handleLike = async () => {
    try {
      const { liked, nombre_likes: newLikesCount } = await communityApi.toggleLike(id)
      onUpdate() // Notifier le parent pour recharger les posts
    } catch (err) {
      console.error(err)
    }
  }

  const handleAddReply = async (e) => {
    e.preventDefault()
    if (!replyText.trim()) return

    setSubmittingReply(true)
    try {
      await communityApi.addReply(id, replyText)
      setReplyText('')
      onUpdate() // Recharger les posts pour afficher la nouvelle réponse
    } catch (err) {
      console.error(err)
    } finally {
      setSubmittingReply(false)
    }
  }

  return (
    <div className={`bg-white rounded-3xl p-5 border shadow-sm flex flex-col gap-4 transition-all duration-300 hover:shadow-md ${
      est_epingle ? 'border-amber-100 bg-amber-50/5' : 'border-slate-100'
    }`}>
      {/* Pinned Info + Tag */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex gap-2 items-center">
          <span className="bg-slate-50 border border-slate-200 text-slate-500 text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full tracking-wider">
            #{tag}
          </span>
          {est_epingle && <PinnedMessage />}
        </div>
        <span className="text-slate-400 text-xs">{temps_relatif}</span>
      </div>

      {/* Auteur Info */}
      <div className="flex items-center gap-3">
        <div className={`w-10 h-10 rounded-2xl bg-gradient-to-br ${author.avatarColor || 'from-blue-500 to-indigo-500'} flex items-center justify-center text-white font-extrabold text-sm flex-shrink-0 shadow-sm`}>
          {author.avatar || author.prenom.charAt(0)}
        </div>
        <div className="min-w-0">
          <h4 className="font-extrabold text-slate-800 text-sm sm:text-base leading-snug">
            {author.prenom} {author.nom}
          </h4>
          <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider mt-0.5">
            {author.role} · {author.institution}
          </p>
        </div>
      </div>

      {/* Contenu */}
      <p className="text-slate-700 text-xs sm:text-sm leading-relaxed whitespace-pre-line">
        {contenu}
      </p>

      {/* Fichiers joints */}
      {fichiers.length > 0 && (
        <div className="flex flex-col gap-1.5 border-t border-slate-50 pt-3">
          <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider mb-1">Pièces jointes :</p>
          <div className="flex flex-wrap gap-2">
            {fichiers.map((file, index) => (
              <a
                key={index}
                href="#"
                onClick={(e) => e.preventDefault()}
                className="flex items-center gap-2 bg-slate-50 hover:bg-slate-100 border border-slate-200/60 rounded-xl px-3 py-2 text-xs font-semibold text-slate-600 transition"
              >
                <Paperclip className="w-3.5 h-3.5 text-slate-400" />
                <span className="truncate max-w-[180px]">{file.nom}</span>
                <span className="text-slate-400 font-normal">({file.taille})</span>
                <Download className="w-3.5 h-3.5 text-slate-400 hover:text-slate-600 ml-1" />
              </a>
            ))}
          </div>
        </div>
      )}

      {/* Barre d'actions */}
      <div className="flex items-center justify-between border-t border-slate-100 pt-3 mt-1 flex-wrap gap-2">
        <div className="flex gap-2">
          {/* Like */}
          <button
            onClick={handleLike}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
              hasLiked
                ? 'bg-rose-50 border-rose-200 text-rose-600'
                : 'bg-slate-50 border-transparent text-slate-500 hover:text-rose-600 hover:bg-rose-50/50'
            }`}
          >
            <Heart className={`w-4 h-4 ${hasLiked ? 'fill-rose-500 text-rose-600' : ''}`} />
            {nombre_likes}
          </button>

          {/* Comment/Reply Toggle */}
          <button
            onClick={() => setShowReplies(!showReplies)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
              showReplies
                ? 'bg-blue-50 border-blue-200 text-blue-600'
                : 'bg-slate-50 border-transparent text-slate-500 hover:text-blue-600 hover:bg-blue-50/50'
            }`}
          >
            <MessageSquare className="w-4 h-4" />
            {replies.length} {replies.length > 1 ? 'réponses' : 'réponse'}
          </button>
        </div>

        {/* Report */}
        <ReportButton postId={id} />
      </div>

      {/* Réponses / Discussions imbriquées */}
      {showReplies && (
        <div className="flex flex-col gap-4 mt-2 border-t border-slate-50 pt-4 animate-slideDown">
          {replies.length > 0 && (
            <div className="flex flex-col gap-3">
              {replies.map((reply) => (
                <ThreadReply key={reply.id} reply={reply} />
              ))}
            </div>
          )}

          {/* Formulaire de réponse rapide */}
          <form onSubmit={handleAddReply} className="flex gap-2 items-end ml-6 sm:ml-10 mt-2">
            <textarea
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              placeholder="Écrivez votre réponse..."
              rows={1}
              required
              className="flex-1 bg-slate-50 border border-slate-200/60 rounded-2xl px-4 py-2 text-xs sm:text-sm text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition resize-none min-h-[38px] max-h-[100px]"
            />
            <button
              type="submit"
              disabled={submittingReply || !replyText.trim()}
              className="bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white p-2.5 rounded-xl shadow-md shadow-blue-500/10 transition flex-shrink-0"
              title="Envoyer la réponse"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </div>
  )
}
