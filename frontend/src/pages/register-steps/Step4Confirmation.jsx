import { Link, useNavigate } from 'react-router-dom'
import logo from '../../assets/logo.png'
import iconEtudiant from '../../assets/icon-etudiant.png'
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

/* ─────────────────────────────────────────
   COMPOSANT
───────────────────────────────────────── */
function Step4Confirmation() {
  const navigate = useNavigate()
  const { currentUser } = useAuthStore()
  const roleName = currentUser?.role === 'bachelier' ? 'Bachelier' : 'Etudiant'
  const email = currentUser?.email || 'votre email'

  return (
    /*
      LAYOUT RACINE
      - flex-row PERMANENT : gauche reste gauche, droite reste droite
      - min-h-screen : occupe toujours toute la hauteur
      - overflow-hidden : aucun débordement horizontal
    */
    <div className="min-h-screen flex flex-row overflow-hidden">

      {/* ══════════════════════════════════
          PANNEAU GAUCHE — Sombre
          Largeur fixe progressive par breakpoint.
          Toutes les étapes sont complétées (✓).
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
            src={logo} alt="EduConnect"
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
        </div>

        {/* ── ÉTAPES — toutes complétées ✓ ── */}
        <div className="flex flex-col gap-4 md:gap-6 mt-auto md:mt-0">
          {steps.map((step) => (
            <div key={step.number} className="flex items-center gap-2 md:gap-3">
              {/* Cercle ✓ bleu */}
              <div className="
                flex-shrink-0 rounded-full flex items-center justify-center
                font-bold border-2 bg-blue-600 border-blue-600 text-white
                w-5 h-5 text-[9px] sm:w-6 sm:h-6 sm:text-[10px] md:w-8 md:h-8 md:text-sm
              ">
                ✓
              </div>
              {/* Label */}
              <span className="hidden sm:block text-xs md:text-sm font-medium text-white/80 truncate">
                {step.label}
              </span>
            </div>
          ))}
        </div>
      </aside>

      {/* ══════════════════════════════════
          PANNEAU DROIT — Clair
          flex-1 + min-w-0 : remplit tout l'espace restant.
          Contenu centré verticalement entre la barre et les boutons.
      ══════════════════════════════════ */}
      <main className="
        bg-[#EBF3FF] flex-1 min-w-0 flex flex-col
        px-3 sm:px-6 md:px-10 lg:px-16 xl:px-20
        py-5 md:py-8
        overflow-y-auto
      ">

        {/* Barre de progression — 4/4 remplie */}
        <div className="flex gap-1.5 sm:gap-2 mb-6 md:mb-10 flex-shrink-0">
          {steps.map((step) => (
            <div key={step.number} className="h-1 sm:h-1.5 flex-1 rounded-full bg-blue-600" />
          ))}
        </div>

        {/* ── CONTENU CENTRAL ──
            flex-1 + flex flex-col items-center justify-center :
            tout le contenu est centré dans l'espace disponible.
        ── */}
        <div className="flex-1 flex flex-col items-center justify-center text-center gap-4 md:gap-6 py-4">

          {/* Icône fête */}
          <div className="
            bg-blue-100 rounded-full
            flex items-center justify-center flex-shrink-0
            w-14 h-14 sm:w-16 sm:h-16 md:w-20 md:h-20
            text-2xl sm:text-3xl md:text-4xl
          ">
            🎉
          </div>

          {/* Titre succès */}
          <div>
            <h1 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-gray-900 mb-2">
              Email vérifié avec succès !
            </h1>
            <p className="text-gray-500 text-xs sm:text-sm leading-relaxed max-w-xs sm:max-w-sm mx-auto">
              Félicitations, votre compte est désormais actif.
              Vous pouvez accéder à toutes les fonctionnalités d'EduConnect.
            </p>
          </div>

          {/* Badge vérification — centré */}
          <div className="
            bg-green-50 border border-green-200 rounded-full
            px-4 sm:px-6 py-2 sm:py-3
            flex items-center justify-center gap-2
            flex-shrink-0
          ">
            <span className="text-base sm:text-xl flex-shrink-0">✅</span>
            <span className="text-green-700 font-semibold text-xs sm:text-sm whitespace-nowrap">
              Compte vérifié
            </span>
          </div>

          {/* Carte récap — pleine largeur max 28rem */}
          <div className="w-full max-w-sm sm:max-w-md bg-white rounded-xl border border-gray-200 overflow-hidden">

            {/* Ligne : Rôle sélectionné — label gauche, valeur droite */}
            <div className="
              flex items-center justify-between
              px-4 sm:px-6 py-3 sm:py-4
              border-b border-gray-100
            ">
              <span className="text-gray-700 font-semibold text-xs sm:text-sm flex-shrink-0">
                Rôle sélectionné
              </span>
              {/* Valeur TOUJOURS alignée à droite */}
              <div className="flex items-center gap-1.5 ml-auto">
                <img
                  src={iconEtudiant} alt="Etudiant"
                  className="w-5 h-5 sm:w-6 sm:h-6 object-contain flex-shrink-0"
                />
                <span className="text-gray-800 font-bold text-xs sm:text-sm">
                  {roleName}
                </span>
              </div>
            </div>

            {/* Ligne : Email — label gauche, valeur droite */}
            <div className="
              flex items-center justify-between
              px-4 sm:px-6 py-3 sm:py-4
            ">
              <span className="text-gray-700 font-semibold text-xs sm:text-sm flex-shrink-0">
                Email
              </span>
              {/* Email TOUJOURS aligné à droite, tronqué si trop long */}
              <span className="text-gray-500 text-xs sm:text-sm truncate ml-4 max-w-[160px] sm:max-w-xs text-right">
                {email}
              </span>
            </div>
          </div>

        </div>

        {/* ── BOUTONS BAS ──
            mt-auto : poussés TOUJOURS en bas du panneau.
            justify-between : « Retour à gauche, bouton à droite.
        ── */}
        <div className="
          flex items-center justify-between gap-3
          mt-auto pt-4 flex-shrink-0
        ">
          <Link
            to="/register/verification"
            className="text-gray-500 hover:text-gray-700 text-xs sm:text-sm transition whitespace-nowrap"
          >
            « Retour
          </Link>
          <button
            onClick={() => navigate('/dashboard')}
            className="
              flex-1 sm:flex-none
              sm:min-w-[190px] md:min-w-[240px] lg:min-w-[280px]
              bg-blue-600 hover:bg-blue-700 active:bg-blue-800
              text-white font-semibold rounded-xl transition
              py-2.5 sm:py-3 px-4
              text-xs sm:text-sm whitespace-nowrap
            "
          >
            Accéder à EduConnect →
          </button>
        </div>

      </main>
    </div>
  )
}

export default Step4Confirmation