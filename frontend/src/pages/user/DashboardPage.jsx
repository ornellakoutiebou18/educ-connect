// ── src/pages/user/DashboardPage.jsx ─────────────────────────────────────────
import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import UserLayout from '../../layouts/UserLayout'
import { useAuth } from '../../hooks/useAuth'
import { schoolsApi, eventsApi, communityApi, chatApi } from '../../services/api'
import iconSchool from '../../assets/icon-school.png'
import { Building2, Calendar, MessageCircle, Mail, ArrowRight, Sparkles, Send } from 'lucide-react'

export default function DashboardPage() {
  const { user, isBachelier, isEtudiant, role } = useAuth()
  const navigate = useNavigate()

  const [loading, setLoading] = useState(true)
  const [schools, setSchools] = useState([])
  const [events, setEvents] = useState([])
  const [posts, setPosts] = useState([])
  const [invitations, setInvitations] = useState([])
  const [quickReply, setQuickReply] = useState('')
  const [replySubmitting, setReplySubmitting] = useState(false)

  const communityType = isEtudiant ? 'etudiant' : 'bachelier'

  useEffect(() => {
    let isMounted = true
    const loadDashboardData = async () => {
      try {
        setLoading(true)
        const [schoolsData, eventsData, postsData, invsData] = await Promise.allSettled([
          schoolsApi.getSchools(),
          eventsApi.getEvents(),
          communityApi.getPosts(communityType),
          chatApi.getInvitations(),
        ])

        if (isMounted) {
          if (schoolsData.status === 'fulfilled') setSchools(schoolsData.value || [])
          if (eventsData.status === 'fulfilled') setEvents(eventsData.value || [])
          if (postsData.status === 'fulfilled') setPosts(postsData.value || [])
          if (invsData.status === 'fulfilled') setInvitations(invsData.value || [])
        }
      } catch (err) {
        console.error('Erreur chargement dashboard:', err)
      } finally {
        if (isMounted) setLoading(false)
      }
    }

    loadDashboardData()
    return () => { isMounted = false }
  }, [communityType])

  const pendingInvitations = invitations.filter(
    (inv) => inv.status === 'pending' || inv.statut === 'en_attente'
  )

  const latestPost = posts.length > 0 ? posts[0] : null
  const upcomingEvent = events.length > 0 ? events[0] : null

  const handleQuickPublish = async (e) => {
    e.preventDefault()
    if (!quickReply.trim()) return
    setReplySubmitting(true)
    try {
      if (latestPost) {
        await communityApi.addReply(latestPost.id, quickReply)
      } else {
        await communityApi.createPost({
          communaute: communityType,
          tag: isBachelier ? 'orientation' : 'cours',
          contenu: quickReply,
        })
      }
      setQuickReply('')
      // Recharger les posts
      const updated = await communityApi.getPosts(communityType)
      setPosts(updated || [])
    } catch (err) {
      console.error(err)
    } finally {
      setReplySubmitting(false)
    }
  }

  const statCards = [
    {
      icon: '🏫',
      value: schools.length,
      label: 'Établissements répertoriés',
      color: 'text-blue-600',
      bg: 'bg-blue-50',
      border: 'border-blue-100',
      link: '/school-pub',
    },
    {
      icon: '🎉',
      value: events.length,
      label: 'Événements à l\'affiche',
      color: 'text-indigo-600',
      bg: 'bg-indigo-50',
      border: 'border-indigo-100',
      link: '/events',
    },
    {
      icon: '💬',
      value: posts.length,
      label: 'Discussions en cours',
      color: 'text-teal-600',
      bg: 'bg-teal-50',
      border: 'border-teal-100',
      link: `/community/${communityType}`,
    },
    {
      icon: '✉️',
      value: pendingInvitations.length,
      label: 'Invitations en attente',
      color: 'text-rose-600',
      bg: 'bg-rose-50',
      border: 'border-rose-100',
      link: '/chat/invitations',
    },
  ]

  const userDisplayName = user ? `${user.prenom || ''} ${user.nom || ''}`.trim() || user.username : 'Étudiant'
  const roleTitle = isBachelier ? 'Bachelier' : isEtudiant ? 'Étudiant' : role || 'Membre'

  return (
    <UserLayout>
      <div className="flex flex-col gap-6">

        {/* ── Bannière de bienvenue dynamique ── */}
        <section className="relative bg-gradient-to-br from-slate-900 via-indigo-950 to-blue-950 text-white rounded-3xl p-6 sm:p-8 md:p-10 shadow-lg border border-indigo-950/30 overflow-hidden">
          <div className="absolute top-[-50%] right-[-10%] w-[350px] h-[350px] bg-blue-500/20 rounded-full blur-[80px] pointer-events-none" />
          <div className="absolute bottom-[-40%] left-[10%] w-[300px] h-[300px] bg-indigo-600/15 rounded-full blur-[80px] pointer-events-none" />

          <div className="relative z-10 flex flex-col gap-4">
            <span className="w-fit bg-blue-500/15 border border-blue-400/30 text-blue-300 text-xs font-semibold px-3 py-1 rounded-full flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-blue-400" /> Espace {roleTitle}
            </span>

            <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-white leading-tight">
              Bienvenue, {userDisplayName} !
            </h1>

            <p className="text-slate-300 text-sm sm:text-base max-w-xl leading-relaxed">
              Consultez les établissements universitaires, échangez avec vos camarades au sein des espaces communautaires et découvrez les événements estudiantins au Burkina Faso.
            </p>

            <div className="flex flex-wrap gap-2.5 sm:gap-3 mt-2">
              <Link
                to="/school-pub"
                className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-semibold text-xs sm:text-sm px-4.5 py-2.5 rounded-xl transition duration-200 shadow-md shadow-blue-600/20 flex items-center gap-2"
              >
                <span>🏫</span> Universités
              </Link>
              <Link
                to={`/community/${communityType}`}
                className="bg-white/10 hover:bg-white/15 text-white font-semibold text-xs sm:text-sm px-4.5 py-2.5 rounded-xl transition duration-200 border border-white/10 backdrop-blur-xs flex items-center gap-2"
              >
                <span>👥</span> Communauté
              </Link>
              <Link
                to="/events"
                className="bg-white/10 hover:bg-white/15 text-white font-semibold text-xs sm:text-sm px-4.5 py-2.5 rounded-xl transition duration-200 border border-white/10 backdrop-blur-xs flex items-center gap-2"
              >
                <span>🎉</span> Événements
              </Link>
              <Link
                to="/chat"
                className="bg-white/10 hover:bg-white/15 text-white font-semibold text-xs sm:text-sm px-4.5 py-2.5 rounded-xl transition duration-200 border border-white/10 backdrop-blur-xs flex items-center gap-2"
              >
                <span>💬</span> Messagerie
              </Link>
            </div>
          </div>
        </section>

        {/* ── Cartes Statistiques Réelles ── */}
        <section aria-label="Statistiques en temps réel" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {statCards.map((stat, i) => (
            <Link
              key={i}
              to={stat.link}
              className="bg-white rounded-2xl p-5 border border-slate-100 shadow-2xs flex items-center gap-4 hover:shadow-md hover:-translate-y-0.5 transition duration-200 group"
            >
              <div className={`w-12 h-12 rounded-xl ${stat.bg} ${stat.border} border flex items-center justify-center text-2xl flex-shrink-0 group-hover:scale-105 transition-transform`}>
                {stat.icon}
              </div>
              <div className="min-w-0 flex-1">
                <p className={`text-2xl sm:text-3xl font-extrabold tracking-tight ${stat.color} leading-none mb-1`}>
                  {loading ? '...' : stat.value}
                </p>
                <p className="text-slate-500 text-xs font-medium truncate">
                  {stat.label}
                </p>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-blue-500 transition-colors" />
            </Link>
          ))}
        </section>

        {/* ── Grille Principale 2 Colonnes ── */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          {/* ── COLONNE GAUCHE ── */}
          <div className="flex flex-col gap-6">

            {/* Carte Communauté & Discussion */}
            <section className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-100 shadow-2xs flex flex-col gap-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h2 className="font-extrabold text-slate-800 text-base sm:text-lg flex items-center gap-2">
                  <MessageCircle className="w-5 h-5 text-indigo-500" /> Discussion récente
                </h2>
                <Link
                  to={`/community/${communityType}`}
                  className="text-blue-600 hover:text-blue-700 text-xs font-semibold hover:underline"
                >
                  Voir tout
                </Link>
              </div>

              {latestPost ? (
                <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 flex flex-col gap-3 hover:border-slate-200 transition-colors">
                  <div className="flex items-center justify-between gap-2">
                    <span className="bg-indigo-100 text-indigo-700 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">
                      {latestPost.tag || 'discussion'}
                    </span>
                    <span className="text-slate-500 text-xs font-medium bg-slate-200/50 px-2 py-0.5 rounded-md">
                      par {latestPost.auteur?.first_name || latestPost.auteur?.username || 'Membre'}
                    </span>
                  </div>

                  <p className="text-slate-800 text-sm font-semibold leading-snug line-clamp-2">
                    {latestPost.contenu}
                  </p>

                  <div className="flex items-center justify-between border-t border-slate-200/60 pt-2.5 mt-1 text-xs text-slate-500 font-semibold">
                    <span>💬 {(latestPost.replies || []).length} réponses</span>
                    <span className="text-emerald-600 font-bold flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full inline-block animate-ping" />
                      Active
                    </span>
                  </div>
                </div>
              ) : (
                <div className="p-6 text-center text-slate-400 text-sm bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                  Aucune discussion pour le moment. Soyez le premier à poster !
                </div>
              )}

              {/* Formulaire de réponse / publication rapide */}
              <form onSubmit={handleQuickPublish} className="flex flex-col gap-2.5 mt-1">
                <label htmlFor="quick-reply-textarea" className="text-slate-600 font-semibold text-xs">
                  {latestPost ? 'Répondre à cette discussion :' : 'Poser une question rapide :'}
                </label>
                <textarea
                  id="quick-reply-textarea"
                  value={quickReply}
                  onChange={(e) => setQuickReply(e.target.value)}
                  placeholder={latestPost ? "Écrivez votre réponse ou conseil..." : "Posez une question sur votre filière, orientation..."}
                  rows={2}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-400/25 transition resize-none"
                />
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[11px] text-slate-400">Publié dans l'Espace {roleTitle}</span>
                  <button
                    type="submit"
                    disabled={replySubmitting || !quickReply.trim()}
                    className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold text-xs sm:text-sm px-5 py-2 rounded-xl transition shadow-md shadow-blue-500/10 flex items-center gap-1.5 cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" /> {replySubmitting ? 'Publication...' : 'Publier'}
                  </button>
                </div>
              </form>
            </section>

            {/* Carte Établissements & Vitrine */}
            <section className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-100 shadow-2xs flex flex-col gap-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h2 className="font-extrabold text-slate-800 text-base sm:text-lg flex items-center gap-2">
                  <Building2 className="w-5 h-5 text-blue-500" /> Universités & Établissements
                </h2>
                <Link
                  to="/school-pub"
                  className="text-blue-600 hover:text-blue-700 text-xs font-semibold hover:underline"
                >
                  Découvrir
                </Link>
              </div>

              <div className="flex flex-col gap-3">
                {schools.slice(0, 3).map((school) => (
                  <Link
                    key={school.id}
                    to={`/school-pub/${school.id}`}
                    className="flex items-center gap-3 p-3 rounded-2xl hover:bg-slate-50 transition border border-slate-100 hover:border-slate-200 group"
                  >
                    {school.logo ? (
                      <img
                        src={school.logo}
                        alt={school.nom}
                        className="w-10 h-10 object-contain rounded-lg bg-slate-100 p-1 flex-shrink-0 group-hover:scale-105 transition-transform"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-lg bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white font-black text-sm flex-shrink-0">
                        {school.sigle ? school.sigle.substring(0, 3) : 'UNI'}
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="font-bold text-slate-800 text-sm group-hover:text-blue-600 transition-colors truncate">
                        {school.nom}
                      </p>
                      <p className="text-slate-400 text-xs truncate">
                        {school.ville || 'Burkina Faso'} · {school.domaine || 'Enseignement Supérieur'}
                      </p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-blue-500 transition-colors" />
                  </Link>
                ))}
                {schools.length === 0 && !loading && (
                  <p className="text-slate-400 text-xs text-center py-4">Aucun établissement répertorié.</p>
                )}
              </div>
            </section>

          </div>

          {/* ── COLONNE DROITE ── */}
          <div className="flex flex-col gap-6">

            {/* Carte Prochain Événement */}
            <section className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-100 shadow-2xs flex flex-col gap-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h2 className="font-extrabold text-slate-800 text-base sm:text-lg flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-indigo-500" /> Prochain événement
                </h2>
                <Link
                  to="/events"
                  className="text-blue-600 hover:text-blue-700 text-xs font-semibold hover:underline"
                >
                  Voir tout
                </Link>
              </div>

              {upcomingEvent ? (
                <div className="border border-slate-100 rounded-2xl p-4 flex gap-3.5 hover:border-slate-200 transition-colors">
                  <div className="w-12 h-14 bg-indigo-50 rounded-xl flex flex-col overflow-hidden text-center border border-indigo-100 flex-shrink-0">
                    <span className="bg-indigo-600 text-white text-[9px] font-bold py-0.5 uppercase tracking-wider">
                      Date
                    </span>
                    <span className="text-indigo-800 font-extrabold text-xs flex-1 flex items-center justify-center leading-none px-1">
                      {upcomingEvent.date_debut || 'Bientôt'}
                    </span>
                  </div>

                  <div className="min-w-0 flex-1 flex flex-col justify-center">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="bg-blue-100 text-blue-800 text-[10px] font-bold px-2 py-0.5 rounded-md uppercase">
                        {upcomingEvent.type || 'Événement'}
                      </span>
                      <span className="text-slate-400 text-xs">{upcomingEvent.etablissement_sigle}</span>
                    </div>
                    <h3 className="text-slate-800 font-bold text-sm sm:text-base leading-snug truncate">
                      {upcomingEvent.titre}
                    </h3>
                    <div className="flex items-center gap-3 text-slate-500 text-xs mt-1.5 truncate">
                      <span>📍 {upcomingEvent.lieu || 'Campus'}</span>
                      <span>🕗 {upcomingEvent.heure || '09:00'}</span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-6 text-center text-slate-400 text-sm bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                  Aucun événement programmé pour le moment.
                </div>
              )}
            </section>

            {/* Carte Invitations & Messagerie */}
            <section className="bg-blue-50/60 rounded-3xl p-5 sm:p-6 border border-blue-100/70 shadow-2xs flex flex-col gap-4">
              <div className="flex items-center justify-between border-b border-blue-100/60 pb-3">
                <h2 className="font-extrabold text-blue-900 text-base sm:text-lg flex items-center gap-2">
                  <Mail className="w-5 h-5 text-blue-600" /> Invitations de contact
                </h2>
                <span className="bg-blue-200/70 text-blue-800 text-xs font-bold px-2.5 py-0.5 rounded-full">
                  {pendingInvitations.length} en attente
                </span>
              </div>

              {pendingInvitations.length > 0 ? (
                <div className="flex flex-col gap-3">
                  {pendingInvitations.slice(0, 2).map((inv) => (
                    <div key={inv.id} className="flex items-start gap-3.5 bg-white border border-blue-100/30 rounded-2xl p-4 shadow-3xs">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white font-bold text-sm shadow-md flex-shrink-0">
                        {inv.sender?.first_name?.charAt(0) || 'U'}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <p className="font-bold text-slate-800 text-sm">
                            {inv.sender ? `${inv.sender.first_name || ''} ${inv.sender.last_name || ''}`.trim() || inv.sender.username : 'Étudiant'}
                          </p>
                          <span className="text-blue-500 text-[10px] font-semibold bg-blue-50 px-2 py-0.5 rounded-md">
                            {inv.sender?.role || 'Membre'}
                          </span>
                        </div>
                        <p className="text-slate-600 text-xs line-clamp-2 leading-relaxed">
                          {inv.message || "Souhaite entrer en contact avec vous."}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-5 text-center text-slate-500 text-xs bg-white/70 rounded-2xl border border-blue-100/40">
                  Aucune nouvelle invitation en attente.
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-2 mt-1">
                <Link
                  to="/chat/invitations"
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold text-center text-xs sm:text-sm py-2.5 rounded-xl transition shadow-md shadow-blue-500/10 flex items-center justify-center gap-2"
                >
                  Gérer les invitations
                </Link>
                <Link
                  to="/chat"
                  className="w-full bg-white hover:bg-slate-50 text-slate-700 font-semibold text-center text-xs sm:text-sm py-2.5 rounded-xl transition border border-slate-200 flex items-center justify-center gap-2"
                >
                  Accéder au chat
                </Link>
              </div>
            </section>

          </div>

        </div>

      </div>
    </UserLayout>
  )
}
