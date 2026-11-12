// ── src/pages/user/EventDetailPage.jsx ───────────────────────────────────────
import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, Calendar, Clock, MapPin, Users, Share2, MessageSquare, Send } from 'lucide-react'
import UserLayout from '../../layouts/UserLayout'
import ParticipateButton from '../../components/events/ParticipateButton'
import { eventsApi } from '../../services/api'
import { getUserById } from '../../data/mockData'

export default function EventDetailPage() {
  const { id } = useParams()

  const [event, setEvent] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // Commentaires
  const [commentText, setCommentText] = useState('')
  const [commentSubmitting, setCommentSubmitting] = useState(false)

  // Notification de partage
  const [shareTooltip, setShareTooltip] = useState(false)

  useEffect(() => {
    async function loadEvent() {
      try {
        setLoading(true)
        setError(null)
        const data = await eventsApi.getEventById(id)
        setEvent(data)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }
    loadEvent()
  }, [id])

  const handleParticipationChange = (isRegistered, newCount) => {
    setEvent(prev => ({
      ...prev,
      is_participant: isRegistered,
      participants: typeof newCount === 'number' ? newCount : (isRegistered ? (prev?.participants || 0) + 1 : Math.max(0, (prev?.participants || 1) - 1))
    }))
  }

  const handleAddComment = async (e) => {
    e.preventDefault()
    if (!commentText.trim()) return

    setCommentSubmitting(true)
    try {
      const newComment = await eventsApi.addComment(id, commentText)
      setEvent(prev => ({
        ...prev,
        commentaires: [...(prev?.commentaires || []), newComment]
      }))
      setCommentText('')
    } catch (err) {
      console.error(err)
    } finally {
      setCommentSubmitting(false)
    }
  }

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href)
    setShareTooltip(true)
    setTimeout(() => setShareTooltip(false), 2000)
  }

  if (loading) {
    return (
      <UserLayout>
        <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-slate-400 font-bold text-sm">Chargement de l'événement...</p>
        </div>
      </UserLayout>
    )
  }

  if (error || !event) {
    return (
      <UserLayout>
        <div className="flex flex-col items-center justify-center min-h-[60vh] text-center gap-4">
          <div className="w-16 h-16 rounded-full bg-rose-50 text-rose-500 border border-rose-100 flex items-center justify-center text-3xl">⚠️</div>
          <h2 className="text-xl font-bold text-slate-800">Événement introuvable</h2>
          <p className="text-slate-500 text-sm max-w-sm">{error || "Nous n'avons pas pu charger cet événement."}</p>
          <Link to="/events" className="bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm px-6 py-2.5 rounded-xl transition">
            Retour aux événements
          </Link>
        </div>
      </UserLayout>
    )
  }

  const percent = Math.min(100, Math.round(((event.participants || 0) / (event.capacite || 100)) * 100))

  return (
    <UserLayout>
      <div className="flex flex-col gap-6 max-w-4xl mx-auto">
        {/* Back Link */}
        <div>
          <Link to="/events" className="inline-flex items-center gap-1.5 text-slate-500 hover:text-blue-600 text-xs sm:text-sm font-bold transition">
            <ArrowLeft className="w-4 h-4" /> Retour aux événements
          </Link>
        </div>

        {/* main container */}
        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
          {/* Banner cover */}
          <div className="h-36 sm:h-52 bg-gradient-to-r from-violet-600 to-indigo-700 relative">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.15),transparent)] pointer-events-none" />
            <div className="absolute bottom-4 left-4 sm:left-6 flex gap-2">
              <span className="bg-white/95 text-indigo-700 text-[10px] font-extrabold uppercase px-3 py-1 rounded-full shadow-sm">
                {event.type}
              </span>
              <span className="bg-white/20 backdrop-blur-md text-white text-[10px] font-extrabold uppercase px-3 py-1 rounded-full border border-white/10">
                Organisé par {event.etablissement_nom}
              </span>
            </div>
          </div>

          {/* Info */}
          <div className="p-5 sm:p-8 flex flex-col gap-6">
            <div className="flex flex-col gap-2">
              <h1 className="text-xl sm:text-2xl lg:text-3xl font-black text-slate-800 tracking-tight leading-tight">
                {event.titre}
              </h1>
              <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider">
                Publié le {event.date_publication}
              </p>
            </div>

            {/* Participation bar */}
            <div className="bg-slate-50 border border-slate-100 rounded-3xl p-5 flex flex-col gap-3">
              <div className="flex justify-between items-center text-xs sm:text-sm">
                <span className="text-slate-700 font-extrabold flex items-center gap-1.5">
                  <Users className="w-4.5 h-4.5 text-blue-500" />
                  {event.participants} / {event.capacite} places réservées
                </span>
                <span className="text-blue-600 font-black">{percent}% rempli</span>
              </div>
              <div className="w-full bg-slate-200/60 rounded-full h-2">
                <div 
                  className="bg-gradient-to-r from-blue-600 to-indigo-600 h-2 rounded-full transition-all duration-500" 
                  style={{ width: `${percent}%` }}
                />
              </div>

              <div className="flex gap-2 mt-2">
                <ParticipateButton eventId={event.id} onStateChange={handleParticipationChange} />
                <div className="relative">
                  <button
                    onClick={handleShare}
                    className="border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 p-3 rounded-2xl transition flex-shrink-0"
                    title="Partager l'événement"
                  >
                    <Share2 className="w-5 h-5" />
                  </button>
                  {shareTooltip && (
                    <div className="absolute bottom-14 right-0 bg-slate-900 text-white text-[10px] font-bold px-2 py-1 rounded-md shadow-md whitespace-nowrap animate-fadeIn">
                      Lien copié !
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Grid description & Infos Pratiques */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Description */}
              <div className="md:col-span-2 flex flex-col gap-3">
                <h3 className="font-extrabold text-slate-800 text-base sm:text-lg">
                  📝 Description de l'événement
                </h3>
                <p className="text-slate-600 text-sm leading-relaxed whitespace-pre-line">
                  {event.description}
                </p>
              </div>

              {/* Infos pratiques */}
              <div className="bg-slate-55 border border-slate-100 rounded-3xl p-5 flex flex-col gap-4">
                <h3 className="font-extrabold text-slate-800 text-base">
                  ℹ️ Infos Pratiques
                </h3>
                <div className="flex flex-col gap-4">
                  <div className="flex items-start gap-3 text-xs sm:text-sm">
                    <Calendar className="w-5 h-5 text-slate-400 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold text-slate-700">Date</p>
                      <p className="text-slate-500 mt-0.5">{event.date_debut} {event.date_fin !== event.date_debut && `au ${event.date_fin}`}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 text-xs sm:text-sm">
                    <Clock className="w-5 h-5 text-slate-400 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold text-slate-700">Heure</p>
                      <p className="text-slate-500 mt-0.5">{event.heure}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 text-xs sm:text-sm">
                    <MapPin className="w-5 h-5 text-slate-400 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold text-slate-700">Lieu / Salle</p>
                      <p className="text-slate-500 mt-0.5">{event.lieu}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Section Commentaires */}
            <div className="border-t border-slate-100 pt-6 flex flex-col gap-4">
              <h3 className="font-extrabold text-slate-800 text-base sm:text-lg flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-slate-400" />
                Discussions & Commentaires ({(event.commentaires || []).length})
              </h3>

              {/* Formulaire commentaire */}
              <form onSubmit={handleAddComment} className="flex gap-2 items-end">
                <textarea
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="Posez une question sur cet événement ou laissez un commentaire..."
                  rows={2}
                  required
                  className="flex-1 bg-slate-50 border border-slate-200 rounded-2xl px-4 py-2.5 text-xs sm:text-sm text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition resize-none"
                />
                <button
                  type="submit"
                  disabled={commentSubmitting || !commentText.trim()}
                  className="bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white p-3 rounded-2xl shadow-md shadow-blue-500/10 transition flex-shrink-0"
                  title="Publier"
                >
                  <Send className="w-4.5 h-4.5" />
                </button>
              </form>

              {/* Liste commentaires */}
              {(!event.commentaires || event.commentaires.length === 0) ? (
                <div className="text-center py-8 text-slate-400 text-xs italic">
                  Aucun commentaire. Posez la première question !
                </div>
              ) : (
                <div className="flex flex-col gap-3 mt-2">
                  {(event.commentaires || []).map((c) => {
                    const commenter = c.user_id ? getUserById(c.user_id) : null
                    const displayName = commenter ? `${commenter.prenom} ${commenter.nom}` : (c.user || c.auteur_nom || 'Étudiant')
                    const initial = commenter?.avatar || displayName.charAt(0).toUpperCase() || 'U'
                    return (
                      <div key={c.id} className="bg-slate-50/50 border border-slate-100 rounded-2xl p-4 flex gap-3">
                        <div className={`w-8 h-8 rounded-full bg-gradient-to-br ${commenter?.avatarColor || c.avatarColor || 'from-slate-500 to-slate-600'} flex items-center justify-center text-white font-extrabold text-xs flex-shrink-0`}>
                          {initial}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-extrabold text-slate-800 text-xs truncate">
                              {displayName}
                            </span>
                            <span className="text-slate-400 text-[10px] flex-shrink-0">{c.date}</span>
                          </div>
                          <p className="text-slate-600 text-xs leading-relaxed mt-1 whitespace-pre-line">{c.contenu || c.commentaire}</p>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </UserLayout>
  )
}
