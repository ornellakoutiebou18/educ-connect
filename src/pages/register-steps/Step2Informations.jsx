import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import logo from '../../assets/logo.png'
import { useAuthStore } from '../../store/authStore'

/* ─────────────────────────────────────────
   DONNÉES
───────────────────────────────────────── */
const steps = [
  { number: 1, label: 'Votre rôle' },
  { number: 2, label: 'Informations' },
  { number: 3, label: 'Vérification' },
  { number: 4, label: 'Confirmation' },
]

const etablissements = [
  'Université de Ouagadougou',
  'Institut Supérieur de Génie Informatique (ISGI)',
  '2iE', 'ISTIC', 'BIT', 'UNZ', 'IST Ouaga200', 'UZKZ', 'Autre',
]

/* ─────────────────────────────────────────
   COMPOSANT
───────────────────────────────────────── */
function Step2Informations() {
  const navigate = useNavigate()
  const { registrationData, setRegistrationData, register, authLoading, authError, clearError } = useAuthStore()
  const [error, setError] = useState(null)
  
  const [form, setForm] = useState({
    prenom: registrationData.prenom || '', 
    nom: registrationData.nom || '', 
    email: registrationData.email || '',
    password: registrationData.password || '', 
    confirmPassword: registrationData.password2 || '',
    etablissement: registrationData.institution || '', 
    acceptTerms: false,
  })

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setForm(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }))
  }

  return (
    /*
      LAYOUT RACINE
      - flex-row PERMANENT : gauche reste gauche, droite reste droite
      - min-h-screen : occupe toujours toute la hauteur
      - overflow-hidden : évite tout débordement horizontal
    */
    <div className="min-h-screen flex flex-row overflow-hidden">

      {/* ══════════════════════════════════
          PANNEAU GAUCHE — Sombre
          Largeur fixe progressive par breakpoint.
          Contenu masqué progressivement sur petits écrans.
      ══════════════════════════════════ */}
      <aside className="
        bg-[#0B0F1A] text-white flex-shrink-0 flex flex-col
        w-[60px] sm:w-[180px] md:w-[260px] lg:w-[320px] xl:w-[360px]
        px-2 sm:px-5 md:px-7 lg:px-9
        py-5 md:py-10
        overflow-hidden
      ">

        {/* Bouton Accueil */}
        <Link
          to="/"
          className="
            inline-flex items-center gap-1.5 border border-white/20
            text-white rounded-lg hover:bg-white/10 transition w-fit
            px-2 py-1.5 text-[10px] sm:px-3 sm:py-2 sm:text-xs
            mb-5 md:mb-8 whitespace-nowrap
          "
        >
          <span className="text-sm leading-none">«</span>
          <span className="hidden sm:inline">Accueil</span>
        </Link>

        {/* Logo + Nom */}
        <div className="flex items-center gap-2 mb-5 md:mb-8">
          <img
            src={logo}
            alt="EduConnect"
            className="w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 rounded-full bg-white p-0.5 flex-shrink-0"
          />
          <span className="hidden sm:block font-bold text-sm sm:text-base md:text-xl">
            <span className="text-white">Edu</span>
            <span className="text-blue-500">Connect</span>
          </span>
        </div>

        {/* Titre complet — visible dès md */}
        <div className="hidden md:block mb-8">
          <h2 className="text-xl lg:text-2xl font-extrabold text-white leading-tight">
            Créer votre compte
          </h2>
          <h2 className="text-xl lg:text-2xl font-extrabold text-blue-500 mb-3">
            EduConnect
          </h2>
          <p className="text-gray-400 text-xs lg:text-sm leading-relaxed">
            Inscription gratuite • Compte vérifié •{' '}
            <br className="hidden lg:block" />
            Données sécurisées
          </p>
        </div>

        {/* Titre réduit — visible sm uniquement */}
        <div className="hidden sm:block md:hidden mb-4">
          <p className="text-white text-xs font-bold leading-snug">
            Créer votre compte{' '}
            <span className="text-blue-500">EduConnect</span>
          </p>
          <p className="text-gray-400 text-[10px] mt-1">Inscription gratuite</p>
        </div>

        {/* ── ÉTAPES ── */}
        <div className="flex flex-col gap-4 md:gap-6 mt-auto md:mt-0">
          {steps.map((step) => {
            const isActive = step.number === 2
            const isDone   = step.number < 2
            return (
              <div key={step.number} className="flex items-center gap-2 md:gap-3">
                <div className={`
                  flex-shrink-0 rounded-full flex items-center justify-center
                  font-bold border-2
                  w-5 h-5 text-[9px] sm:w-6 sm:h-6 sm:text-[10px] md:w-8 md:h-8 md:text-sm
                  ${isDone || isActive
                    ? 'bg-blue-600 border-blue-600 text-white'
                    : 'border-white/30 text-white/40'}
                `}>
                  {isDone || isActive ? '✓' : step.number}
                </div>
                <span className={`
                  hidden sm:block text-xs md:text-sm font-medium truncate
                  ${isActive ? 'text-white font-bold' : isDone ? 'text-white/70' : 'text-white/40'}
                `}>
                  {step.label}
                </span>
              </div>
            )
          })}
        </div>
      </aside>

      {/* ══════════════════════════════════
          PANNEAU DROIT — Clair
          flex-1 + min-w-0 : remplit tout l'espace restant
          sans déborder. Scroll interne si contenu long.
      ══════════════════════════════════ */}
      <main className="
        bg-[#EBF3FF] flex-1 min-w-0 flex flex-col
        px-3 sm:px-6 md:px-10 lg:px-16 xl:px-20
        py-5 md:py-8
        overflow-y-auto
      ">

        {/* Barre de progression */}
        <div className="flex gap-1.5 sm:gap-2 mb-5 md:mb-7 flex-shrink-0">
          {steps.map((step) => (
            <div key={step.number} className={`
              h-1 sm:h-1.5 flex-1 rounded-full
              ${step.number <= 2 ? 'bg-blue-600' : 'bg-blue-200'}
            `} />
          ))}
        </div>

        {/* Titre — aligné à gauche */}
        <h1 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-gray-900 mb-0.5 flex-shrink-0">
          Vos informations
        </h1>
        <p className="text-gray-500 text-xs sm:text-sm mb-4 md:mb-6 flex-shrink-0">
          Créez votre profil EduConnect
        </p>

        {/* ── FORMULAIRE ── */}
        <div className="flex flex-col gap-3 md:gap-4 flex-1">

          {/* PRÉNOM + NOM — côte à côte dès sm */}
          <div className="grid grid-cols-2 gap-2 sm:gap-4">
            {[
              { name: 'prenom', label: 'Prénom', type: 'text' },
              { name: 'nom',    label: 'Nom',    type: 'text' },
            ].map((field) => (
              <div key={field.name} className="flex flex-col gap-1 sm:gap-1.5">
                <label className="text-blue-600 text-[10px] sm:text-xs font-semibold uppercase tracking-wider">
                  {field.label}
                </label>
                <input
                  type={field.type}
                  name={field.name}
                  value={form[field.name]}
                  onChange={handleChange}
                  className="
                    w-full bg-white border border-gray-200 rounded-xl
                    px-3 py-2 sm:px-4 sm:py-3
                    text-xs sm:text-sm text-gray-800
                    focus:outline-none focus:ring-2 focus:ring-blue-400 transition
                  "
                />
              </div>
            ))}
          </div>

          {/* EMAIL */}
          <div className="flex flex-col gap-1 sm:gap-1.5">
            <label className="text-blue-600 text-[10px] sm:text-xs font-semibold uppercase tracking-wider">
              Email académique
            </label>
            <input
              type="email" name="email"
              placeholder="votre@email"
              value={form.email} onChange={handleChange}
              className="
                w-full bg-white border border-gray-200 rounded-xl
                px-3 py-2 sm:px-4 sm:py-3
                text-xs sm:text-sm text-gray-800 placeholder-gray-400
                focus:outline-none focus:ring-2 focus:ring-blue-400 transition
              "
            />
          </div>

          {/* MOT DE PASSE */}
          <div className="flex flex-col gap-1 sm:gap-1.5">
            <label className="text-blue-600 text-[10px] sm:text-xs font-semibold uppercase tracking-wider">
              Mot de passe
            </label>
            <input
              type="password" name="password"
              placeholder="8+ caractères"
              value={form.password} onChange={handleChange}
              className="
                w-full bg-white border border-gray-200 rounded-xl
                px-3 py-2 sm:px-4 sm:py-3
                text-xs sm:text-sm text-gray-800 placeholder-gray-400
                focus:outline-none focus:ring-2 focus:ring-blue-400 transition
              "
            />
          </div>

          {/* CONFIRMER MOT DE PASSE */}
          <div className="flex flex-col gap-1 sm:gap-1.5">
            <label className="text-blue-600 text-[10px] sm:text-xs font-semibold uppercase tracking-wider">
              Confirmer le mot de passe
            </label>
            <input
              type="password" name="confirmPassword"
              placeholder="••••••••••"
              value={form.confirmPassword} onChange={handleChange}
              className="
                w-full bg-white border border-gray-200 rounded-xl
                px-3 py-2 sm:px-4 sm:py-3
                text-xs sm:text-sm text-gray-800 placeholder-gray-400
                focus:outline-none focus:ring-2 focus:ring-blue-400 transition
              "
            />
          </div>

          {/* ÉTABLISSEMENT */}
          <div className="flex flex-col gap-1 sm:gap-1.5">
            <label className="text-blue-600 text-[10px] sm:text-xs font-semibold uppercase tracking-wider">
              Établissement
            </label>
            <div className="relative">
              <select
                name="etablissement"
                value={form.etablissement}
                onChange={handleChange}
                className="
                  w-full bg-white border border-gray-200 rounded-xl
                  px-3 py-2 sm:px-4 sm:py-3 pr-9
                  text-xs sm:text-sm text-gray-500
                  focus:outline-none focus:ring-2 focus:ring-blue-400
                  transition appearance-none cursor-pointer
                "
              >
                <option value="">choisir</option>
                {etablissements.map((e) => (
                  <option key={e} value={e}>{e}</option>
                ))}
              </select>
              {/* Coche alignée à droite — toujours */}
              {form.etablissement && (
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-blue-500 text-sm pointer-events-none">
                  ✓
                </span>
              )}
            </div>
          </div>

          {/* CONDITIONS — case + texte, alignés à gauche */}
          <label className="flex items-start gap-2 sm:gap-3 cursor-pointer">
            <input
              type="checkbox" name="acceptTerms"
              checked={form.acceptTerms} onChange={handleChange}
              className="w-3.5 h-3.5 sm:w-4 sm:h-4 mt-0.5 accent-blue-600 flex-shrink-0"
            />
            <span className="text-gray-600 text-[11px] sm:text-sm leading-relaxed">
              J'accepte les conditions d'utilisation et la politique de confidentialité
            </span>
          </label>

        </div>

        {error && (
          <div className="mt-4 p-3 bg-red-100 text-red-600 rounded-xl text-sm text-center">
            {error}
          </div>
        )}
        {authError && (
          <div className="mt-4 p-3 bg-red-100 text-red-600 rounded-xl text-sm text-center">
            {authError}
          </div>
        )}

        {/* ── BOUTONS BAS ──
            justify-between : Retour TOUJOURS à gauche, Continuer TOUJOURS à droite
        ── */}
        <div className="flex items-center justify-between mt-5 md:mt-8 gap-3 flex-shrink-0">
          <Link
            to="/register"
            className="text-gray-500 hover:text-gray-700 text-xs sm:text-sm transition whitespace-nowrap"
          >
            « Retour
          </Link>
          <button
            onClick={async () => {
              clearError?.()
              setError(null)
              if (form.password !== form.confirmPassword) {
                setError("Les mots de passe ne correspondent pas.")
                return
              }
              const data = {
                prenom: form.prenom,
                nom: form.nom,
                email: form.email,
                username: form.email,
                password: form.password,
                password2: form.confirmPassword,
                institution: form.etablissement,
                role: registrationData.role || 'etudiant',
              }
              setRegistrationData(data)
              try {
                await register(data)
                navigate('/register/verification')
              } catch (err) {
                setError(err.message || "Erreur lors de l'inscription")
              }
            }}
            disabled={!form.acceptTerms || authLoading}
            className={`
              flex-1 sm:flex-none sm:w-48 md:w-60 lg:w-64
              py-2.5 sm:py-3 rounded-xl font-semibold
              text-xs sm:text-sm text-white transition
              ${form.acceptTerms && !authLoading
                ? 'bg-blue-600 hover:bg-blue-700 active:bg-blue-800 cursor-pointer'
                : 'bg-blue-300 cursor-not-allowed'}
            `}
          >
            {authLoading ? 'Chargement...' : 'Continuer →'}
          </button>
        </div>

      </main>
    </div>
  )
}

export default Step2Informations