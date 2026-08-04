import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import iconBachelier from '../../assets/icon-bachelier.png'
import iconEtudiant from '../../assets/icon-etudiant.png'
import iconSchool from '../../assets/icon-school.png'
import { useAuthStore } from '../../store/authStore'

/* ─────────────────────────────────────────
   DONNÉES
───────────────────────────────────────── */
const roles = [
  {
    id: 'bachelier',
    icon: iconBachelier,
    title: 'Bachelier',
    description: "Je suis bachelier en recherche d'orientation",
    verification: 'Attestation de résultats du Bac',
  },
  {
    id: 'etudiant',
    icon: iconEtudiant,
    title: 'Étudiant',
    description: "Je suis inscrit dans un établissement supérieur",
    verification: "Carte étudiante ou attestation d'inscription",
  },

]

const steps = [
  { number: 1, label: 'Votre rôle' },
  { number: 2, label: 'Informations' },
  { number: 3, label: 'Vérification' },
  { number: 4, label: 'Confirmation' },
]

/* ─────────────────────────────────────────
   COMPOSANT
───────────────────────────────────────── */
function Step1Role() {
  const [selectedRole, setSelectedRole] = useState('bachelier')
  const navigate = useNavigate()
  const setRegistrationData = useAuthStore(s => s.setRegistrationData)
  const currentRole = roles.find((r) => r.id === selectedRole)

  return (
    /*
      LAYOUT RACINE
      - Toujours en flex-row : colonne gauche RESTE à gauche,
        colonne droite RESTE à droite sur tous les écrans.
      - min-h-screen pour occuper toute la hauteur de l'écran.
    */
    <div className="min-h-screen flex flex-row overflow-hidden">

      {/* ══════════════════════════════════
          PANNEAU GAUCHE — Sombre
          Largeur fixe qui s'élargit par paliers.
          Jamais en dessous de 60px (icônes visibles).
      ══════════════════════════════════ */}
      <aside className="
        bg-[#0B0F1A] text-white flex-shrink-0 flex flex-col
        w-[60px] sm:w-[180px] md:w-[260px] lg:w-[320px] xl:w-[360px]
        px-2 sm:px-5 md:px-7 lg:px-9
        py-5 md:py-10
        overflow-hidden
      ">

        {/* Bouton Accueil — icône seule sur xs, texte dès sm */}
        <Link
          to="/"
          className="
            inline-flex items-center gap-1.5 border border-white/20
            text-white rounded-lg hover:bg-white/10 transition
            px-2 py-1.5 text-[10px]
            sm:px-3 sm:py-2 sm:text-xs
            w-fit mb-6 md:mb-10 whitespace-nowrap
          "
        >
          <span className="text-sm leading-none">«</span>
          <span className="hidden sm:inline">Accueil</span>
        </Link>

        {/* Logo texte */}
        <p className="font-bold mb-5 md:mb-8 text-sm sm:text-base md:text-xl lg:text-2xl">
          <span className="text-white">Edu</span>
          <span className="text-blue-500">Connect</span>
        </p>

        {/* Titre — masqué sur xs/sm, visible dès md */}
        <div className="hidden md:block mb-8">
          <h2 className="text-xl lg:text-2xl xl:text-3xl font-extrabold text-white leading-tight">
            Créer votre compte
          </h2>
          <h2 className="text-xl lg:text-2xl xl:text-3xl font-extrabold text-blue-500 mb-3">
            EduConnect
          </h2>
          <p className="text-gray-400 text-xs lg:text-sm leading-relaxed">
            Inscription gratuite • Compte vérifié •{' '}
            <br className="hidden lg:block" />
            Données sécurisées
          </p>
        </div>

        {/* ── ÉTAPES ── */}
        <div className="flex flex-col gap-4 md:gap-6 mt-auto md:mt-0">
          {steps.map((step) => {
            const isActive = step.number === 1
            return (
              <div key={step.number} className="flex items-center gap-2 md:gap-3">
                {/* Cercle numéroté */}
                <div className={`
                  flex-shrink-0 rounded-full flex items-center justify-center
                  font-bold border-2 text-[10px] sm:text-xs md:text-sm
                  w-5 h-5 sm:w-6 sm:h-6 md:w-8 md:h-8
                  ${isActive
                    ? 'bg-blue-600 border-blue-600 text-white'
                    : 'border-white/30 text-white/40'}
                `}>
                  {step.number}
                </div>
                {/* Label — masqué sur xs */}
                <span className={`
                  hidden sm:block text-xs md:text-sm font-medium truncate
                  ${isActive ? 'text-white' : 'text-white/40'}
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
          flex-1 : occupe TOUT l'espace restant.
          Contenu aligné à gauche, bouton en bas.
      ══════════════════════════════════ */}
      <main className="
        bg-[#EBF3FF] flex-1 flex flex-col min-w-0
        px-3 sm:px-6 md:px-10 lg:px-16 xl:px-20
        py-5 md:py-8
      ">

        {/* Barre de progression — 4 segments, 1er actif */}
        <div className="flex gap-1.5 sm:gap-2 mb-5 md:mb-8">
          {steps.map((step) => (
            <div
              key={step.number}
              className={`h-1 sm:h-1.5 flex-1 rounded-full transition-all ${step.number === 1 ? 'bg-blue-600' : 'bg-blue-200'
                }`}
            />
          ))}
        </div>

        {/* Sous-titre */}
        <p className="text-gray-500 text-xs sm:text-sm mb-4 md:mb-6">
          Choisissez votre profil pour personnaliser votre expérience
        </p>

        {/* ── CARTES RÔLES ── */}
        <div className="flex flex-col gap-2 sm:gap-3 mb-4 md:mb-6">
          {roles.map((role) => {
            const isSelected = selectedRole === role.id
            return (
              <button
                key={role.id}
                onClick={() => setSelectedRole(role.id)}
                className={`
                  w-full flex items-center gap-3 sm:gap-4
                  p-3 sm:p-4 md:p-5 rounded-xl border-2 text-left
                  transition-all duration-200
                  ${isSelected
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 bg-white hover:border-blue-300 hover:bg-blue-50/40'}
                `}
              >
                {/* Icône */}
                <img
                  src={role.icon}
                  alt={role.title}
                  className="w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 object-contain flex-shrink-0"
                />

                {/* Texte — prend tout l'espace disponible */}
                <div className="flex-1 min-w-0 text-left">
                  <p className="font-bold text-gray-900 text-sm sm:text-base truncate">
                    {role.title}
                  </p>
                  {role.description && (
                    <p className="text-gray-500 text-[11px] sm:text-sm mt-0.5 line-clamp-2">
                      {role.description}
                    </p>
                  )}
                </div>

                {/* Coche — alignée à droite, toujours */}
                <span className={`
                  flex-shrink-0 text-blue-600 font-bold text-base md:text-lg ml-auto
                  transition-opacity duration-200
                  ${isSelected ? 'opacity-100' : 'opacity-0'}
                `}>
                  ✓
                </span>
              </button>
            )
          })}
        </div>

        {/* Note de vérification */}
        {currentRole?.verification && (
          <div className="
            bg-orange-50 border border-orange-100 rounded-xl
            px-3 sm:px-5 py-2.5 sm:py-3.5 mb-4 md:mb-6
            flex flex-wrap items-center gap-1.5 sm:gap-2
          ">
            <span className="text-gray-700 text-[11px] sm:text-sm font-semibold">
              Vérification requise :
            </span>
            <span className="text-blue-500 text-[11px] sm:text-sm font-medium">
              {currentRole.verification}
            </span>
          </div>
        )}

        {/* Bouton Continuer — pleine largeur, aligné en bas du contenu */}
        <button
          onClick={() => {
            setRegistrationData({ role: selectedRole })
            navigate('/register/informations')
          }}
          className="
            w-full bg-blue-600 hover:bg-blue-700 active:bg-blue-800
            text-white font-semibold rounded-xl transition-colors duration-200
            py-2.5 sm:py-3 md:py-4 text-sm sm:text-base
          "
        >
          Continuer →
        </button>

        {/* Déjà un compte — centré, en bas */}
        <p className="text-center text-gray-500 text-[11px] sm:text-sm mt-3 sm:mt-5">
          Déjà un compte ?{' '}
          <Link
            to="/login"
            className="text-blue-500 hover:text-blue-700 hover:underline font-semibold transition"
          >
            Se connecterz
          </Link>
        </p>

      </main>
    </div>
  )
}

export default Step1Role