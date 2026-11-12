// ── src/pages/user/CommunityPage.jsx ──────────────────────────────────────────
import { useState, useEffect, useCallback } from 'react'
import UserLayout from '../../layouts/UserLayout'
import PostCard from '../../components/community/PostCard'
import CreatePostForm from '../../components/community/CreatePostForm'
import { communityApi } from '../../services/api'
import { Users, MessageCircle, Flame } from 'lucide-react'

const BACHELIER_TAGS = [
  { id: 'Tous', label: '🌍 Tous les thèmes' },
  { id: 'orientation', label: '🧭 Orientation' },
  { id: 'logement', label: '🏠 Logement' },
  { id: 'bourse', label: '📢 Bourses' },
  { id: 'vie-sociale', label: '🎉 Vie Sociale' }
]

const ETUDIANT_TAGS = [
  { id: 'Tous', label: '🌍 Tous les thèmes' },
  { id: 'cours', label: '📚 Cours & Notes' },
  { id: 'stages', label: '🚀 Offres de Stage' },
  { id: 'projets', label: '💻 Projets' },
  { id: 'vie-campus', label: '🏛️ Vie du Campus' }
]

export default function CommunityPage({ type = 'bachelier' }) {
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [selectedTag, setSelectedTag] = useState('Tous')
  const [stats, setStats] = useState({ membres_inscrits: 0, discussions: 0, en_ligne: 0 })

  const tags = type === 'bachelier' ? BACHELIER_TAGS : ETUDIANT_TAGS

  const fetchPosts = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      const apiTag = selectedTag === 'Tous' ? null : selectedTag
      const data = await communityApi.getPosts(type, { tag: apiTag })
      setPosts(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [type, selectedTag])

  useEffect(() => {
    fetchPosts()
  }, [fetchPosts])

  // Charger les statistiques réelles
  useEffect(() => {
    let isMounted = true
    const loadStats = async () => {
      try {
        if (typeof communityApi.getCommunityStats === 'function') {
          const s = await communityApi.getCommunityStats(type)
          if (isMounted && s) setStats(s)
        }
      } catch {
        /* ignorer */
      }
    }
    loadStats()
    return () => { isMounted = false }
  }, [type, posts.length])

  // Quand la communauté change, on reset le tag sélectionné
  useEffect(() => {
    setSelectedTag('Tous')
  }, [type])

  const handlePostCreated = () => {
    fetchPosts()
  }

  // Statistiques réelles de la communauté
  const statCards = [
    { label: 'Membres inscrits', value: (stats.membres_inscrits ?? 0).toLocaleString('fr-FR'), icon: Users, color: 'text-blue-500 bg-blue-50' },
    { label: 'Discussions', value: (stats.discussions ?? posts.length).toLocaleString('fr-FR'), icon: MessageCircle, color: 'text-teal-500 bg-teal-50' },
    { label: 'En ligne', value: (stats.en_ligne ?? 1).toLocaleString('fr-FR'), icon: Flame, color: 'text-orange-500 bg-orange-50' },
  ]

  return (
    <UserLayout>
      <div className="flex flex-col gap-6 max-w-4xl mx-auto">
        {/* En-tête */}
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-800 flex items-center gap-2.5">
            👥 {type === 'bachelier' ? 'Espace Bacheliers' : 'Espace Étudiants'}
          </h1>
          <p className="text-slate-400 text-xs sm:text-sm mt-1">
            {type === 'bachelier' 
              ? 'Posez vos questions et échangez avec vos pairs et des étudiants aînés sur vos futures études.' 
              : 'Échangez vos cours, partagez des opportunités de stage et collaborez sur des projets.'
            }
          </p>
        </div>

        {/* Widgets Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {statCards.map((stat, idx) => {
            const Icon = stat.icon
            return (
              <div key={idx} className="bg-white rounded-3xl p-4 border border-slate-100 shadow-sm flex items-center gap-4 hover:shadow-md transition">
                <div className={`w-11 h-11 rounded-2xl flex items-center justify-center ${stat.color} flex-shrink-0`}>
                  <Icon className="w-5.5 h-5.5" />
                </div>
                <div>
                  <p className="text-xl font-black text-slate-800 tracking-tight">{stat.value}</p>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{stat.label}</p>
                </div>
              </div>
            )
          })}
        </div>

        {/* Formulaire création post */}
        <CreatePostForm communityType={type} onPostCreated={handlePostCreated} />

        {/* Filtres thématiques */}
        <div className="flex gap-1.5 sm:gap-2 overflow-x-auto pb-1.5 border-b border-slate-100">
          {tags.map((tag) => (
            <button
              key={tag.id}
              onClick={() => setSelectedTag(tag.id)}
              className={`
                whitespace-nowrap px-4 py-2 rounded-xl text-xs font-bold transition flex-shrink-0 border
                ${selectedTag === tag.id
                  ? 'bg-blue-600 border-blue-600 text-white shadow-sm'
                  : 'bg-white border-slate-200 text-slate-500 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200'}
              `}
            >
              {tag.label}
            </button>
          ))}
        </div>

        {/* Liste des Posts */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-16 gap-3">
            <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
            <p className="text-slate-400 font-bold text-xs">Chargement du flux de discussion...</p>
          </div>
        ) : error ? (
          <div className="text-center py-12 bg-white border border-slate-100 rounded-3xl p-6">
            <p className="text-rose-500 font-bold text-sm">⚠️ {error}</p>
            <p className="text-slate-400 text-xs mt-1">Une erreur est survenue lors de la récupération des messages.</p>
          </div>
        ) : posts.length === 0 ? (
          <div className="text-center py-16 bg-white border border-slate-100 rounded-3xl p-8 flex flex-col items-center gap-3">
            <div className="w-14 h-14 rounded-full bg-slate-50 flex items-center justify-center text-xl text-slate-400">📝</div>
            <h3 className="font-extrabold text-slate-800 text-base">Aucun message pour le moment</h3>
            <p className="text-slate-500 text-xs max-w-xs">Soyez le premier à lancer une discussion sur ce thème !</p>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {posts.map((post) => (
              <PostCard key={post.id} post={post} onUpdate={fetchPosts} />
            ))}
          </div>
        )}
      </div>
    </UserLayout>
  )
}
