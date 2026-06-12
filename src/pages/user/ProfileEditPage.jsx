// ── src/pages/user/ProfileEditPage.jsx ────────────────────────────────────────
import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { ArrowLeft, Save, ShieldCheck } from 'lucide-react'
import UserLayout from '../../layouts/UserLayout'
import { profileApi } from '../../services/api'
import { ROUTES } from '../../constants/routes'

export default function ProfileEditPage() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)
  
  const [form, setForm] = useState({
    prenom: '',
    nom: '',
    email: '',
    telephone: '',
    location: '',
    bio: '',
    institution: '',
    domain: ''
  })

  useEffect(() => {
    async function loadProfile() {
      try {
        setLoading(true)
        const profile = await profileApi.getProfile()
        if (profile) {
          setForm({
            prenom: profile.prenom || '',
            nom: profile.nom || '',
            email: profile.email || '',
            telephone: profile.telephone || '',
            location: profile.location || '',
            bio: profile.bio || '',
            institution: profile.institution || '',
            domain: profile.domain || ''
          })
        }
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }
    loadProfile()
  }, [])

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    try {
      await profileApi.updateProfile(form)
      navigate(ROUTES.PROFILE)
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <UserLayout>
        <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3">
          <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-slate-400 font-bold text-xs">Chargement des données...</p>
        </div>
      </UserLayout>
    )
  }

  return (
    <UserLayout>
      <div className="flex flex-col gap-6 max-w-2xl mx-auto">
        
        {/* Back Link */}
        <div>
          <Link to={ROUTES.PROFILE} className="inline-flex items-center gap-1.5 text-slate-500 hover:text-blue-600 text-xs sm:text-sm font-bold transition">
            <ArrowLeft className="w-4 h-4" /> Annuler et retourner au profil
          </Link>
        </div>

        {/* Title */}
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-800">
            ✍️ Modifier mon profil
          </h1>
          <p className="text-slate-400 text-xs sm:text-sm mt-1">
            Mettez à jour vos informations personnelles pour la communauté EduConnect
          </p>
        </div>

        {/* Form Card */}
        <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-100 shadow-sm">
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            
            {error && (
              <div className="bg-rose-50 border border-rose-100 text-rose-600 text-xs sm:text-sm p-3.5 rounded-xl font-semibold">
                ⚠️ {error}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Prénom */}
              <div className="flex flex-col gap-1.5">
                <label htmlFor="edit-prenom" className="text-blue-600 text-xs font-bold uppercase tracking-wider">Prénom</label>
                <input
                  id="edit-prenom"
                  type="text"
                  name="prenom"
                  value={form.prenom}
                  onChange={handleChange}
                  required
                  className="w-full bg-slate-50 border border-slate-200/60 rounded-xl px-4 py-2.5 text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
                />
              </div>

              {/* Nom */}
              <div className="flex flex-col gap-1.5">
                <label htmlFor="edit-nom" className="text-blue-600 text-xs font-bold uppercase tracking-wider">Nom</label>
                <input
                  id="edit-nom"
                  type="text"
                  name="nom"
                  value={form.nom}
                  onChange={handleChange}
                  required
                  className="w-full bg-slate-50 border border-slate-200/60 rounded-xl px-4 py-2.5 text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
                />
              </div>
            </div>

            {/* Email (Read-Only/Disabled for demo purposes or editable) */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="edit-email" className="text-blue-600 text-xs font-bold uppercase tracking-wider">Adresse email</label>
              <input
                id="edit-email"
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                required
                className="w-full bg-slate-50 border border-slate-200/60 rounded-xl px-4 py-2.5 text-xs sm:text-sm text-slate-800 focus:outline-none focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Téléphone */}
              <div className="flex flex-col gap-1.5">
                <label htmlFor="edit-telephone" className="text-blue-600 text-xs font-bold uppercase tracking-wider">Téléphone</label>
                <input
                  id="edit-telephone"
                  type="text"
                  name="telephone"
                  placeholder="+226 70 12 34 56"
                  value={form.telephone}
                  onChange={handleChange}
                  className="w-full bg-slate-50 border border-slate-200/60 rounded-xl px-4 py-2.5 text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
                />
              </div>

              {/* Ville */}
              <div className="flex flex-col gap-1.5">
                <label htmlFor="edit-location" className="text-blue-600 text-xs font-bold uppercase tracking-wider">Ville / Localisation</label>
                <input
                  id="edit-location"
                  type="text"
                  name="location"
                  placeholder="Koudougou, Ouagadougou..."
                  value={form.location}
                  onChange={handleChange}
                  className="w-full bg-slate-50 border border-slate-200/60 rounded-xl px-4 py-2.5 text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Établissement */}
              <div className="flex flex-col gap-1.5">
                <label htmlFor="edit-institution" className="text-blue-600 text-xs font-bold uppercase tracking-wider">Établissement / École</label>
                <input
                  id="edit-institution"
                  type="text"
                  name="institution"
                  placeholder="Burkina Institute of Technology, UNZ..."
                  value={form.institution}
                  onChange={handleChange}
                  className="w-full bg-slate-50 border border-slate-200/60 rounded-xl px-4 py-2.5 text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
                />
              </div>

              {/* Filière */}
              <div className="flex flex-col gap-1.5">
                <label htmlFor="edit-domain" className="text-blue-600 text-xs font-bold uppercase tracking-wider">Filière / Spécialité</label>
                <input
                  id="edit-domain"
                  type="text"
                  name="domain"
                  placeholder="Série D, Informatique..."
                  value={form.domain}
                  onChange={handleChange}
                  className="w-full bg-slate-50 border border-slate-200/60 rounded-xl px-4 py-2.5 text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
                />
              </div>
            </div>

            {/* Biographie */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="edit-bio" className="text-blue-600 text-xs font-bold uppercase tracking-wider">Biographie</label>
              <textarea
                id="edit-bio"
                name="bio"
                rows="3"
                placeholder="Racontez-nous brièvement votre parcours et vos centres d'intérêt..."
                value={form.bio}
                onChange={handleChange}
                className="w-full bg-slate-50 border border-slate-200/60 rounded-2xl px-4 py-3 text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition resize-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-extrabold text-xs sm:text-sm py-3 rounded-2xl shadow-md shadow-blue-500/10 transition flex items-center justify-center gap-1.5 mt-2 cursor-pointer"
            >
              <Save className="w-4.5 h-4.5" /> {submitting ? 'Sauvegarde...' : 'Sauvegarder les modifications'}
            </button>

          </form>
        </div>

      </div>
    </UserLayout>
  )
}
