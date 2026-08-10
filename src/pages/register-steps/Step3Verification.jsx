import { useState, useRef } from 'react'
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

/* ─────────────────────────────────────────
   COMPOSANT
───────────────────────────────────────── */
function Step3Verification() {
  const navigate = useNavigate()
  const { registrationData, verifyEmail, resendCode, devVerificationCode } = useAuthStore()
  const [code, setCode] = useState(['', '', '', '', '', ''])
  const [fichier, setFichier] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [resendSuccess, setResendSuccess] = useState(false)
  
  const inputsRef = useRef([])
  const fileRef   = useRef(null)

  /* OTP : avance automatiquement à la case suivante */
  const handleCodeChange = (index, value) => {
    if (!/^\d*$/.test(value)) return
    const newCode = [...code]
    newCode[index] = value.slice(-1)
    setCode(newCode)
    if (value && index < 5) inputsRef.current[index + 1]?.focus()
  }

  /* OTP : recule sur Backspace si la case est vide */
  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !code[index] && index > 0)
      inputsRef.current[index - 1]?.focus()
  }

  /* Coller un code depuis le presse-papier */
  const handlePaste = (e) => {
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6)
    if (pasted.length === 6) {
      const newCode = pasted.split('')
      setCode(newCode)
      inputsRef.current[5]?.focus()
      e.preventDefault()
    }
  }

  /* Remplir automatiquement depuis le code dev */
  const fillDevCode = () => {
    if (!devVerificationCode) return
    const digits = devVerificationCode.split('')
    setCode(digits)
    inputsRef.current[5]?.focus()
  }

  /* Renvoyer un nouveau code de vérification */
  const handleResend = async () => {
    const email = registrationData.email
    if (!email) {
      setError("Inscription incomplète — revenez à l'étape précédente.")
      return
    }
    setResendSuccess(false)
    try {
      await resendCode(email)
      setError(null)
      setResendSuccess(true)
      setTimeout(() => setResendSuccess(false), 5000)
    } catch (err) {
      setError(err.message || "Impossible de renvoyer le code pour l'instant.")
    }
  }

  return (
    /*
      LAYOUT RACINE
      - flex-row PERMANENT : gauche reste gauche, droite reste droite
      - overflow-hidden : aucun débordement horizontal
    */
    <div className="min-h-screen flex flex-row overflow-hidden">

      {/* ══════════════════════════════════
          PANNEAU GAUCHE — Sombre
          Largeur fixe progressive.
          Contenu se simplifie sur petits écrans.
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

        {/* ── ÉTAPES ── */}
        <div className="flex flex-col gap-4 md:gap-6 mt-auto md:mt-0">
          {steps.map((step) => {
            const isDone   = step.number <= 3
            const isActive = step.number === 3
            return (
              <div key={step.number} className="flex items-center gap-2 md:gap-3">
                <div className={`
                  flex-shrink-0 rounded-full flex items-center justify-center
                  font-bold border-2
                  w-5 h-5 text-[9px] sm:w-6 sm:h-6 sm:text-[10px] md:w-8 md:h-8 md:text-sm
                  ${isDone
                    ? 'bg-blue-600 border-blue-600 text-white'
                    : 'border-white/30 text-white/40'}
                `}>
                  {isDone ? '✓' : step.number}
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
          flex-1 + min-w-0 : remplit tout l'espace restant.
          overflow-y-auto : scroll si contenu dépasse.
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
              ${step.number <= 3 ? 'bg-blue-600' : 'bg-blue-200'}
            `} />
          ))}
        </div>

        {/* Titre — aligné à gauche */}
        <h1 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-gray-900 mb-0.5 flex-shrink-0">
          Vérification du compte
        </h1>
        <p className="text-gray-500 text-xs sm:text-sm mb-5 md:mb-8 flex-shrink-0">
          Confirmez votre email et uploadez votre justificatif
        </p>

        {/* ── ENCADRÉ CODE DEV (uniquement si backend en mode DEBUG) ── */}
        {devVerificationCode && (
          <div className="mb-5 md:mb-6 bg-amber-50 border-2 border-amber-300 rounded-xl p-3 sm:p-4 w-full">
            <div className="flex items-start gap-3">
              <span className="text-xl flex-shrink-0">🛠️</span>
              <div className="flex-1 min-w-0">
                <p className="text-amber-800 font-bold text-xs sm:text-sm mb-1">
                  Mode développement — Code de vérification
                </p>
                <p className="text-amber-700 text-xs mb-2">
                  L'email n'est pas envoyé en local. Utilisez ce code :
                </p>
                <div className="flex items-center gap-3 flex-wrap">
                  <span className="font-mono text-xl sm:text-2xl font-extrabold text-amber-900 tracking-widest bg-amber-100 px-3 py-1 rounded-lg">
                    {devVerificationCode}
                  </span>
                  <button
                    type="button"
                    onClick={fillDevCode}
                    className="text-xs sm:text-sm bg-amber-600 hover:bg-amber-700 text-white font-semibold px-3 py-1.5 rounded-lg transition whitespace-nowrap"
                  >
                    Remplir automatiquement →
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── SECTION EMAIL OTP ── */}
        <div className="flex flex-col items-center w-full mb-5 md:mb-8">

          {/* Icône email — centrée */}
          <div className="
            w-14 h-14 sm:w-16 sm:h-16 md:w-20 md:h-20
            bg-blue-100 rounded-full
            flex items-center justify-center
            text-2xl sm:text-3xl md:text-4xl mb-3 md:mb-4
          ">
            📧
          </div>

          {/* Sous-titre OTP — centré */}
          <h2 className="text-base sm:text-lg md:text-xl font-extrabold text-gray-900 text-center mb-1">
            Vérifiez votre boîte mail
          </h2>
          <p className="text-gray-500 text-xs sm:text-sm text-center mb-4 md:mb-6">
            Un code à 6 chiffres a été envoyé à <span className="text-blue-500 font-semibold">{registrationData.email || 'votre email'}</span>.
            Veuillez le saisir ci-dessous pour vérifier votre compte.
          </p>

          {/* Cases OTP — centrées, taille adaptative */}
          <div className="flex justify-center gap-1.5 sm:gap-2 md:gap-3 mb-3 w-full">
            {code.map((digit, index) => (
              <input
                key={index}
                ref={(el) => (inputsRef.current[index] = el)}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={(e) => handleCodeChange(index, e.target.value)}
                onKeyDown={(e) => handleKeyDown(index, e)}
                onPaste={index === 0 ? handlePaste : undefined}
                className="
                  w-9 h-11 sm:w-11 sm:h-13 md:w-12 md:h-14
                  text-center text-base sm:text-lg font-bold
                  bg-white border-2 border-gray-200 rounded-xl
                  focus:outline-none focus:border-blue-500 transition
                  flex-1 max-w-[52px]
                "
              />
            ))}
          </div>

          {/* Renvoyer — centré */}
          <p className="text-gray-400 text-[11px] sm:text-sm text-center mt-2">
            Vous n'avez pas reçu le code ?{' '}
            <button
              type="button"
              className="text-blue-500 hover:underline font-semibold"
              onClick={handleResend}
            >
              Renvoyer
            </button>
          </p>
          {resendSuccess && (
            <p className="text-green-600 text-xs text-center mt-1 font-medium">
              ✓ Un nouveau code a été envoyé.
            </p>
          )}
        </div>

        {/* ── JUSTIFICATIF ── */}
        <div className="bg-white rounded-xl border border-gray-200 p-3 sm:p-4 md:p-5 mb-5 md:mb-8 w-full">

          {/* Label + description — alignés à gauche */}
          <p className="text-gray-700 text-[10px] sm:text-xs font-bold uppercase tracking-wider mb-0.5">
            Justificatif requis
          </p>
          <p className="text-gray-500 text-xs sm:text-sm mb-3 md:mb-4">
            Carte étudiant ou certificat de scolarité
          </p>

          {/* Input fichier caché */}
          <input
            type="file" ref={fileRef}
            onChange={(e) => setFichier(e.target.files[0])}
            className="hidden"
            accept=".pdf,.jpg,.jpeg,.png"
          />

          {/* Bouton upload — pleine largeur */}
          <button
            onClick={() => fileRef.current?.click()}
            className="
              w-full border-2 border-dashed border-blue-300 rounded-xl
              py-2.5 sm:py-3
              flex items-center justify-center gap-2
              text-blue-600 font-semibold text-xs sm:text-sm
              hover:bg-blue-50 active:bg-blue-100 transition
            "
          >
            📎{' '}
            <span className="truncate max-w-[200px] sm:max-w-xs">
              {fichier ? fichier.name : 'Télécharger le document'}
            </span>
          </button>
        </div>

        {/* ── BOUTONS BAS ──
            justify-between : « Retour TOUJOURS à gauche,
            Valider → TOUJOURS à droite.
        ── */}
        <div className="flex items-center justify-between gap-3 flex-shrink-0 mt-auto">
          <Link
            to="/register/informations"
            className="text-gray-500 hover:text-gray-700 text-xs sm:text-sm transition whitespace-nowrap"
          >
            « Retour
          </Link>
            <button
              onClick={async () => {
                const fullCode = code.join('');
                if (fullCode.length !== 6) {
                  setError("Veuillez saisir le code complet à 6 chiffres.")
                  return
                }
                setLoading(true)
                setError(null)
                try {
                  await verifyEmail(fullCode)
                  navigate('/register/confirmation')
                } catch (err) {
                  setError(err.message || "Code incorrect ou expiré.")
                } finally {
                  setLoading(false)
                }
              }}
              disabled={loading}
            className={`
              flex-1 sm:flex-none sm:w-48 md:w-60 lg:w-64
              text-white font-semibold rounded-xl transition
              py-2.5 sm:py-3 text-xs sm:text-sm
              ${loading ? 'bg-blue-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700 active:bg-blue-800'}
            `}
          >
            {loading ? 'Validation...' : 'Valider →'}
          </button>
        </div>
        {error && <p className="text-red-500 text-center mt-2 text-sm">{error}</p>}

      </main>
    </div>
  )
}

export default Step3Verification
