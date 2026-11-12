// ── src/pages/user/SchoolPubDetailPage.jsx ───────────────────────────────────
import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, MapPin, Globe, Mail, Phone, ShieldCheck, Building2, Calendar, Star, Send } from 'lucide-react'
import UserLayout from '../../layouts/UserLayout'
import SchoolStats from '../../components/school/SchoolStats'
import { schoolsApi } from '../../services/api'

export default function SchoolPubDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [school, setSchool] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [activeTab, setActiveTab] = useState('Apercu')

  // Formulaire d'avis
  const [reviewNote, setReviewNote] = useState(5)
  const [reviewComment, setReviewComment] = useState('')
  const [reviewSubmitting, setReviewSubmitting] = useState(false)
  const [reviewSuccess, setReviewSuccess] = useState(false)

  useEffect(() => {
    async function loadSchool() {
      try {
        setLoading(true)
        setError(null)
        const data = await schoolsApi.getSchoolById(id)
        setSchool(data)
        // Incrémenter les vues de manière asynchrone si disponible
        if (typeof schoolsApi.incrementViews === 'function') {
          schoolsApi.incrementViews(id).catch(console.error)
        }
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }
    loadSchool()
  }, [id])

  const handleAddReview = async (e) => {
    e.preventDefault()
    if (!reviewComment.trim()) return
    try {
      setReviewSubmitting(true)
      const newReview = await schoolsApi.addReview(id, {
        note: reviewNote,
        commentaire: reviewComment
      })
      
      // Mettre à jour l'état local du school avec le nouvel avis
      setSchool(prev => {
        const currentAvis = prev?.avis || []
        const updatedAvis = [newReview, ...currentAvis]
        const totalNote = updatedAvis.reduce((acc, curr) => acc + (curr.note || 5), 0)
        return {
          ...prev,
          avis: updatedAvis,
          nombre_avis: updatedAvis.length,
          note_moyenne: totalNote / updatedAvis.length
        }
      })
      setReviewComment('')
      setReviewSuccess(true)
      setTimeout(() => setReviewSuccess(false), 3000)
    } catch (err) {
      console.error(err)
    } finally {
      setReviewSubmitting(false)
    }
  }

  if (loading) {
    return (
      <UserLayout>
        <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-slate-400 font-bold text-sm">Chargement de l'établissement...</p>
        </div>
      </UserLayout>
    )
  }

  if (error || !school) {
    return (
      <UserLayout>
        <div className="flex flex-col items-center justify-center min-h-[60vh] text-center gap-4">
          <div className="w-16 h-16 rounded-full bg-rose-50 text-rose-500 border border-rose-100 flex items-center justify-center text-3xl">⚠️</div>
          <h2 className="text-xl font-bold text-slate-800">Établissement introuvable</h2>
          <p className="text-slate-500 text-sm max-w-sm">{error || "Nous n'avons pas pu charger les détails de cet établissement."}</p>
          <Link to="/school-pub" className="bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm px-6 py-2.5 rounded-xl transition">
            Retour à la vitrine
          </Link>
        </div>
      </UserLayout>
    )
  }

  // Cover background helper
  const renderLogo = () => {
    if (school.logo) {
      return <img src={school.logo} alt={school.nom} className="w-20 h-20 md:w-24 md:h-24 rounded-3xl object-cover border-4 border-white shadow-md bg-white flex-shrink-0" />
    }
    return (
      <div className="w-20 h-20 md:w-24 md:h-24 rounded-3xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-black text-2xl md:text-3xl border-4 border-white shadow-md flex-shrink-0">
        {school.sigle || school.nom.substring(0, 2).toUpperCase()}
      </div>
    )
  }

  return (
    <UserLayout>
      <div className="flex flex-col gap-6 max-w-5xl mx-auto">
        {/* Back Link */}
        <div>
          <Link to="/school-pub" className="inline-flex items-center gap-1.5 text-slate-500 hover:text-blue-600 text-xs sm:text-sm font-bold transition">
            <ArrowLeft className="w-4 h-4" /> Retour à la vitrine
          </Link>
        </div>

        {/* Cover + Header */}
        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="h-32 sm:h-44 bg-gradient-to-r from-blue-600 to-indigo-700 relative">
            {/* Design accents */}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.15),transparent)] pointer-events-none" />
          </div>

          <div className="px-5 sm:px-8 pb-6 relative flex flex-col md:flex-row items-center md:items-end gap-4 -mt-10 md:-mt-12 text-center md:text-left">
            {renderLogo()}
            <div className="flex-1 min-w-0 md:mb-2">
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
                <h1 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">
                  {school.nom}
                </h1>
                {school.est_verifie && (
                  <ShieldCheck className="w-6 h-6 text-blue-500 fill-blue-50" title="Établissement vérifié" />
                )}
              </div>
              <p className="text-slate-400 text-xs sm:text-sm font-semibold uppercase tracking-wider flex items-center justify-center md:justify-start gap-1 mt-1">
                <Building2 className="w-4 h-4" /> {school.sigle} · {school.domaine}
              </p>
            </div>

            <div className="flex gap-2 flex-shrink-0 md:mb-2">
              <button 
                onClick={() => navigate(`/chat?contact=${school.user_id || 'user_bit'}`)}
                className="bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-xs sm:text-sm px-6 py-3 rounded-2xl shadow-md shadow-blue-500/10 hover:shadow-lg transition-all duration-200"
              >
                Contacter l'établissement
              </button>
            </div>
          </div>
        </div>

        {/* Onglets */}
        <div className="flex gap-1 sm:gap-2 overflow-x-auto pb-1.5 border-b border-slate-100">
          {[
            { id: 'Apercu', label: '📊 Aperçu' },
            { id: 'Filieres', label: '🎓 Filières & Admission' },
            { id: 'Vie_campus', label: '🏫 Vie du Campus' },
            { id: 'Avis', label: `⭐ Avis & Notes (${school.nombre_avis ?? (school.avis ? school.avis.length : 0)})` },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`
                whitespace-nowrap px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition flex-shrink-0
                ${activeTab === tab.id
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-white border border-slate-100 text-slate-500 hover:bg-blue-50 hover:text-blue-600'}
              `}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* ── APERÇU ── */}
        {activeTab === 'Apercu' && (
          <div className="flex flex-col gap-6">
            {/* Stats */}
            <SchoolStats stats={school.stats} />

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* À Propos */}
              <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-100 shadow-sm md:col-span-2 flex flex-col gap-4">
                <h3 className="font-extrabold text-slate-800 text-base sm:text-lg">
                  📝 À propos de l'établissement
                </h3>
                <p className="text-slate-600 text-sm leading-relaxed whitespace-pre-line">
                  {school.description}
                </p>
                <div className="mt-2">
                  <h4 className="font-bold text-slate-700 text-sm mb-3">Infrastructures & Services :</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {school.infrastructures.map((inf) => (
                      <div key={inf} className="flex items-center gap-2 text-xs sm:text-sm text-slate-600 bg-slate-50 px-3 py-2 rounded-xl">
                        <span className="text-green-500 font-bold">✓</span>
                        {inf}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Fiche Technique & Contacts */}
              <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-100 shadow-sm flex flex-col gap-4">
                <h3 className="font-extrabold text-slate-800 text-base sm:text-lg">
                  ℹ️ Infos & Contacts
                </h3>

                <div className="flex flex-col gap-4">
                  <div className="flex items-start gap-3 text-xs sm:text-sm">
                    <MapPin className="w-5 h-5 text-slate-400 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold text-slate-700">Adresse</p>
                      <p className="text-slate-500 mt-0.5">{school.adresse}, {school.ville}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 text-xs sm:text-sm">
                    <Calendar className="w-5 h-5 text-slate-400 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold text-slate-700">Création</p>
                      <p className="text-slate-500 mt-0.5">Fondé en {school.date_creation}</p>
                    </div>
                  </div>

                  {school.accreditation && (
                    <div className="flex items-start gap-3 text-xs sm:text-sm">
                      <ShieldCheck className="w-5 h-5 text-slate-400 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="font-bold text-slate-700">Accréditation</p>
                        <p className="text-slate-500 mt-0.5">{school.accreditation}</p>
                      </div>
                    </div>
                  )}

                  <hr className="border-slate-100" />

                  {school.site_web && (
                    <a href={school.site_web} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 text-slate-600 hover:text-blue-600 transition text-xs sm:text-sm">
                      <Globe className="w-4.5 h-4.5 text-slate-400 flex-shrink-0" />
                      <span className="truncate">{school.site_web.replace('https://', '').replace('http://', '')}</span>
                    </a>
                  )}

                  {school.email_contact && (
                    <a href={`mailto:${school.email_contact}`} className="flex items-center gap-3 text-slate-600 hover:text-blue-600 transition text-xs sm:text-sm">
                      <Mail className="w-4.5 h-4.5 text-slate-400 flex-shrink-0" />
                      <span className="truncate">{school.email_contact}</span>
                    </a>
                  )}

                  {school.telephone && (
                    <a href={`tel:${school.telephone}`} className="flex items-center gap-3 text-slate-600 hover:text-blue-600 transition text-xs sm:text-sm">
                      <Phone className="w-4.5 h-4.5 text-slate-400 flex-shrink-0" />
                      <span>{school.telephone}</span>
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── FILIÈRES ── */}
        {activeTab === 'Filieres' && (
          <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-100 shadow-sm flex flex-col gap-4">
            <h3 className="font-extrabold text-slate-800 text-base sm:text-lg">
              🎓 Offre de formation & Admission
            </h3>
            <p className="text-slate-500 text-xs sm:text-sm">
              Voici la liste des filières enseignées et des conditions financières associées. Les dossiers d'admission peuvent être soumis en contactant directement le secrétariat.
            </p>

            <div className="flex flex-col gap-3 mt-2">
              {(school.filieres || []).map((f) => (
                <div key={f.id} className="border border-slate-100 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-blue-100 hover:bg-blue-50/5 transition">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="font-extrabold text-slate-800 text-sm sm:text-base">{f.nom}</h4>
                      <span className="bg-blue-50 text-blue-600 text-[10px] font-bold px-2 py-0.5 rounded-full border border-blue-100">
                        {f.niveau}
                      </span>
                    </div>
                    <p className="text-slate-400 text-xs mt-1">Durée du cycle : {f.duree}</p>
                  </div>
                  <div className="text-left sm:text-right flex-shrink-0">
                    <p className="text-xs text-slate-400">Frais de scolarité</p>
                    <p className="font-black text-blue-600 text-sm sm:text-base mt-0.5">{f.frais}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── VIE CAMPUS ── */}
        {activeTab === 'Vie_campus' && (
          <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-100 shadow-sm flex flex-col gap-4">
            <h3 className="font-extrabold text-slate-800 text-base sm:text-lg">
              🏫 Vie étudiante & Clubs sur le campus
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 leading-relaxed text-sm text-slate-600">
              <div className="flex flex-col gap-3">
                <p>
                  Au <strong>{school.nom}</strong>, la vie étudiante est extrêmement dynamique et enrichissante. En plus des cours théoriques et pratiques de pointe, l'établissement favorise le développement personnel, l'entrepreneuriat et le leadership.
                </p>
                <p>
                  Plusieurs clubs et associations sont actifs sur le campus, couvrant des domaines variés tels que le développement informatique (Google Developer Student Club, club de robotique), les arts, la culture, le sport (football, basket-ball) et l'entrepreneuriat social.
                </p>
              </div>
              <div className="flex flex-col gap-3 bg-slate-50 p-5 rounded-2xl border border-slate-100">
                <h4 className="font-bold text-slate-700 text-xs uppercase tracking-wider mb-1">Activités récurrentes :</h4>
                <ul className="flex flex-col gap-2 text-xs">
                  <li className="flex gap-2">
                    <span className="text-blue-500 font-bold">🚀</span>
                    <span><strong>Hackathons & Coding Camps :</strong> Compétitions inter-étudiants pour concevoir des applications.</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="text-blue-500 font-bold">🎭</span>
                    <span><strong>Semaine Culturelle :</strong> Spectacles de danses, défilés traditionnels et stands gastronomiques.</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="text-blue-500 font-bold">🤝</span>
                    <span><strong>Conférences & Networking :</strong> Rencontres bimensuelles avec des professionnels et des diplômés.</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* ── AVIS & NOTES ── */}
        {activeTab === 'Avis' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Formulaire avis */}
            <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-100 shadow-sm flex flex-col gap-4 self-start">
              <h3 className="font-extrabold text-slate-800 text-base sm:text-lg">
                ✍️ Donner votre avis
              </h3>

              {reviewSuccess ? (
                <div className="bg-green-50 border border-green-200 text-green-700 rounded-2xl p-4 text-center text-xs font-semibold">
                  Avis publié avec succès ! Merci pour votre retour.
                </div>
              ) : (
                <form onSubmit={handleAddReview} className="flex flex-col gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Note globale</label>
                    <div className="flex gap-1.5 text-2xl">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setReviewNote(star)}
                          className="hover:scale-110 transition"
                        >
                          <Star className={`w-7 h-7 ${star <= reviewNote ? 'fill-amber-400 text-amber-400' : 'text-slate-200'}`} />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="review-comment" className="text-xs font-bold text-slate-500 uppercase tracking-wider">Votre commentaire</label>
                    <textarea
                      id="review-comment"
                      rows="4"
                      value={reviewComment}
                      onChange={(e) => setReviewComment(e.target.value)}
                      placeholder="Comment s'est passée votre scolarité ? Les professeurs sont-ils compétents ? Le campus est-il agréable ?"
                      required
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={reviewSubmitting || !reviewComment.trim()}
                    className="w-full bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-extrabold text-xs py-2.5 rounded-xl transition flex items-center justify-center gap-1.5 shadow-sm"
                  >
                    {reviewSubmitting ? 'Publication...' : <><Send className="w-3.5 h-3.5" /> Publier l'avis</>}
                  </button>
                </form>
              )}
            </div>

            {/* Liste avis */}
            <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-100 shadow-sm md:col-span-2 flex flex-col gap-4">
              <h3 className="font-extrabold text-slate-800 text-base sm:text-lg flex items-center gap-2">
                💬 Ce que disent les étudiants ({school.nombre_avis ?? (school.avis ? school.avis.length : 0)} avis)
              </h3>

              {(!school.avis || school.avis.length === 0) ? (
                <div className="text-center py-10 text-slate-400 text-sm">
                  Aucun avis n'a été publié pour le moment. Soyez le premier à donner votre avis !
                </div>
              ) : (
                <div className="flex flex-col gap-4">
                  {(school.avis || []).map((av) => (
                    <div key={av.id} className="border-b border-slate-50 pb-4 last:border-b-0 last:pb-0 flex flex-col gap-2">
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <p className="font-extrabold text-slate-800 text-xs sm:text-sm">{av.user}</p>
                          <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">{av.role} · {av.date}</p>
                        </div>
                        <div className="flex gap-0.5 text-amber-400">
                          {[...Array(av.note)].map((_, i) => (
                            <Star key={i} className="w-3.5 h-3.5 fill-amber-400" />
                          ))}
                        </div>
                      </div>
                      <p className="text-slate-600 text-xs sm:text-sm leading-relaxed bg-slate-50/50 p-3 rounded-xl border border-slate-100/50">
                        {av.commentaire}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

      </div>
    </UserLayout>
  )
}
