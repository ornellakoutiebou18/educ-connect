// ── src/pages/user/ProfilePage.jsx ───────────────────────────────────────────
import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import UserLayout from '../../layouts/UserLayout'
import { profileApi, notifApi } from '../../services/api'
import { ROUTES } from '../../constants/routes'
import { ShieldCheck, Mail, Phone, MapPin, Building, GraduationCap, Edit, Clock, Bell, BookOpen } from 'lucide-react'

export default function ProfilePage() {
  const navigate = useNavigate()
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [notifications, setNotifications] = useState([])
  const [activeTab, setActiveTab] = useState('informations')

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true)
        setError(null)
        const pData = await profileApi.getProfile()
        setProfile(pData)

        const nData = await notifApi.getNotifications()
        setNotifications(nData)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }
    loadData()
  }, [])

  if (loading) {
    return (
      <UserLayout>
        <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3">
          <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-slate-400 font-bold text-xs">Chargement du profil...</p>
        </div>
      </UserLayout>
    )
  }

  if (error || !profile) {
    return (
      <UserLayout>
        <div className="text-center py-20 bg-white border border-slate-100 rounded-3xl p-6">
          <p className="text-rose-500 font-bold text-sm">⚠️ {error || "Erreur de chargement"}</p>
        </div>
      </UserLayout>
    )
  }

  return (
    <UserLayout>
      <div className="flex flex-col gap-6 max-w-4xl mx-auto">
        
        {/* CARTE PROFIL */}
        <div className="bg-[#0B0F1A] rounded-3xl p-6 text-white shadow-xl relative overflow-hidden">
          {/* Design elements */}
          <div className="absolute top-[-50%] right-[-20%] w-[300px] h-[300px] bg-blue-600/20 rounded-full blur-[80px] pointer-events-none" />
          
          <div className="flex items-center justify-between gap-4 flex-wrap relative z-10">
            {/* Avatar + Infos */}
            <div className="flex items-center gap-4 flex-1 min-w-0">
              <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${profile.avatarColor || 'from-blue-500 to-indigo-600'} flex items-center justify-center text-white font-extrabold text-2xl flex-shrink-0 shadow-md`}>
                {profile.avatar || profile.prenom.charAt(0)}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                  <span className="bg-blue-500/20 border border-blue-500/30 text-blue-300 text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wide">
                    {profile.role}
                  </span>
                  
                  {profile.statut_verification === 'verified' && (
                    <span className="bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wide flex items-center gap-1">
                      <ShieldCheck className="w-3 h-3 text-emerald-300" /> Vérifié
                    </span>
                  )}
                  {profile.statut_verification === 'pending' && (
                    <span className="bg-amber-500/20 border border-amber-500/30 text-amber-300 text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wide">
                      En attente
                    </span>
                  )}
                  {profile.statut_verification === 'suspended' && (
                    <span className="bg-rose-500/20 border border-rose-500/30 text-rose-300 text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wide">
                      Suspendu
                    </span>
                  )}
                </div>
                
                <h1 className="text-lg sm:text-2xl font-black text-white leading-tight">
                  {profile.prenom} {profile.nom}
                </h1>
                <p className="text-slate-400 text-xs sm:text-sm mt-1 flex items-center gap-1.5 font-medium">
                  <Building className="w-4 h-4 text-slate-500" /> {profile.institution || 'Aucun établissement associé'}
                </p>
              </div>
            </div>

            {/* Modifier */}
            <button 
              onClick={() => navigate(ROUTES.PROFILE_EDIT)}
              className="bg-white hover:bg-slate-100 text-slate-900 font-extrabold text-xs sm:text-sm px-5 py-2.5 rounded-2xl transition flex items-center gap-1.5 shadow-sm flex-shrink-0 cursor-pointer"
            >
              <Edit className="w-4 h-4" /> Modifier le profil
            </button>
          </div>
        </div>

        {/* ONGLETS */}
        <div className="flex gap-1 sm:gap-2 overflow-x-auto pb-1.5 border-b border-slate-100">
          {[
            { id: 'informations', label: '👤 Mes Informations' },
            { id: 'notifications', label: `🔔 Activités récentes (${notifications.length})` },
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

        {/* ONGLET INFORMATIONS */}
        {activeTab === 'informations' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Infos primaires */}
            <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-100 shadow-sm md:col-span-2 flex flex-col gap-5">
              <h3 className="font-extrabold text-slate-800 text-base sm:text-lg">
                📋 Fiche descriptive
              </h3>
              
              {profile.bio && (
                <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4">
                  <p className="text-slate-500 text-[10px] uppercase font-bold tracking-wider">Biographie</p>
                  <p className="text-slate-600 text-sm italic mt-1 leading-relaxed">
                    "{profile.bio}"
                  </p>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex items-start gap-3 text-xs sm:text-sm">
                  <Mail className="w-5 h-5 text-slate-400 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="font-bold text-slate-700">Adresse email</p>
                    <p className="text-slate-500 mt-0.5">{profile.email}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3 text-xs sm:text-sm">
                  <Phone className="w-5 h-5 text-slate-400 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="font-bold text-slate-700">Téléphone</p>
                    <p className="text-slate-500 mt-0.5">{profile.telephone || 'Non renseigné'}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3 text-xs sm:text-sm">
                  <MapPin className="w-5 h-5 text-slate-400 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="font-bold text-slate-700">Localisation / Ville</p>
                    <p className="text-slate-500 mt-0.5">{profile.location || 'Non renseigné'}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3 text-xs sm:text-sm">
                  <GraduationCap className="w-5 h-5 text-slate-400 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="font-bold text-slate-700">Filière / Spécialité</p>
                    <p className="text-slate-500 mt-0.5">{profile.domain || 'Non renseigné'}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Statut dossier */}
            <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-100 shadow-sm flex flex-col gap-4">
              <h3 className="font-extrabold text-slate-800 text-base">
                📁 Document justificatif
              </h3>
              
              <div className="flex flex-col gap-3">
                <div className="bg-slate-50 border border-slate-200/50 rounded-2xl p-4 flex flex-col gap-2">
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Document envoyé</p>
                  <p className="text-slate-700 font-extrabold text-xs sm:text-sm truncate">
                    📄 {profile.doc_verification || 'Aucun document transmis'}
                  </p>
                </div>
                
                <div className="text-xs text-slate-500 leading-relaxed mt-1 flex flex-col gap-2">
                  <div className="flex gap-2">
                    <Clock className="w-4.5 h-4.5 text-blue-500 flex-shrink-0 mt-0.5" />
                    <span>Inscrit le {profile.date_inscription}</span>
                  </div>
                  <p className="mt-1">
                    Les documents justificatifs (carte d'étudiant, relevé de notes du baccalauréat) permettent de certifier la fiabilité de votre profil pour le chat et les espaces d'échanges.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ONGLET NOTIFICATIONS */}
        {activeTab === 'notifications' && (
          <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-100 shadow-sm flex flex-col gap-4">
            <h3 className="font-extrabold text-slate-800 text-base sm:text-lg flex items-center gap-2">
              <Bell className="w-5 h-5 text-slate-400" /> Vos notifications récentes
            </h3>
            
            {notifications.length === 0 ? (
              <div className="text-center py-10 text-slate-400 text-xs italic">
                Aucune notification enregistrée.
              </div>
            ) : (
              <div className="flex flex-col divide-y divide-slate-50">
                {notifications.slice(0, 5).map((n) => (
                  <div key={n.id} className="py-3.5 flex items-start gap-3 first:pt-0 last:pb-0">
                    <span className="text-lg flex-shrink-0 mt-0.5">{n.icon}</span>
                    <div className="flex-1 min-w-0">
                      <p className="font-extrabold text-slate-700 text-xs sm:text-sm">{n.titre}</p>
                      <p className="text-slate-500 text-xs mt-0.5 leading-relaxed">{n.contenu}</p>
                      <span className="text-[10px] text-slate-400 mt-1 block">{n.temps_relatif}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

      </div>
    </UserLayout>
  )
}