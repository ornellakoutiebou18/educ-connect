import { Link } from 'react-router-dom'
import logo from '../assets/logo.png'
import background from '../assets/buckground.jpg'

/* ─────────────────────────────────────────
   DONNÉES
───────────────────────────────────────── */
const newsItems = [
  { id: 1, initial: 'S', name: 'Simpore Alima',  school: 'Université bit',    time: '2min', content: "Les inscriptions pour l'hackaton sont ouvertes" },
  { id: 2, initial: 'S', name: 'SINON Awa',      school: 'Université Ouaga I', time: '2H',   content: 'Évènement networking organisé le 20 Mars au campus venez nombreux' },
  { id: 3, initial: 'K', name: 'Kabore Odiane',  school: 'Université IAM',     time: '3H',   content: 'Évènement networking organisé le 20 Mars au campus venez nombreux' },
]

const partners = ['BIT', 'UNZ', 'IST Ouaga200', 'UZKZ', '2IE']

const features = [
  { title: 'Découvrir les universités',  description: "Explores toutes les universités pour plus d'informations" },
  { title: 'Communautés & Échanges',     description: "Connecte-toi avec des milliers d'étudiants, forums, partages de ressources" },
  { title: "Événements d'étudiants",     description: "Soirée d'intégration, conférences, etc" },
]

/* ─────────────────────────────────────────
   COMPOSANT
───────────────────────────────────────── */
function LandingPage() {
  return (
    /*
      RACINE
      - bg sombre global
      - overflow-x-hidden : aucun débordement horizontal
    */
    <div className="bg-[#0B0F1A] min-h-screen text-white overflow-x-hidden">

      {/* ══════════════════════════════════
          HERO — image de fond + navbar intégrée
          min-h : 100vh mobile → 70vh tablet → 75vh desktop
      ══════════════════════════════════ */}
      <section
        className="
          relative w-full flex flex-col
          min-h-screen sm:min-h-[75vh] lg:min-h-[80vh]
          overflow-hidden
        "
        style={{
          backgroundImage:    `url(${background})`,
          backgroundSize:     'cover',
          backgroundPosition: 'center top',
        }}
      >
        {/* Overlay sombre */}
        <div className="absolute inset-0 bg-black/60" />

        {/* ── NAVBAR — toujours en haut ── */}
        <nav className="
          relative z-10 flex items-center justify-between
          px-4 sm:px-8 md:px-12 lg:px-16 xl:px-24
          py-4 sm:py-5
          w-full
        ">
          {/* Logo — toujours à gauche */}
          <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
            <img
              src={logo} alt="EduConnect"
              className="w-8 h-8 sm:w-10 sm:h-10 rounded-full object-cover"
            />
            <span className="text-base sm:text-xl font-bold">
              <span className="text-white">Edu</span>
              <span className="text-blue-500">Connect</span>
            </span>
          </div>

          {/* Boutons — toujours à droite */}
          <div className="flex items-center gap-2 sm:gap-4 flex-shrink-0">
            <Link
              to="/login"
              className="hidden sm:block text-white hover:text-blue-400 transition text-sm"
            >
              Connexion
            </Link>
            <Link
              to="/register"
              className="
                bg-blue-600 hover:bg-blue-700 active:bg-blue-800
                text-white rounded-lg transition font-medium
                px-3 py-1.5 text-xs sm:px-4 sm:py-2 sm:text-sm
                whitespace-nowrap
              "
            >
              Créer un compte →
            </Link>
          </div>
        </nav>

        {/* ── CONTENU HERO — centré verticalement ── */}
        <div className="
          relative z-10 flex-1 flex flex-col items-center justify-center text-center
          px-4 sm:px-8 md:px-12
          pb-10 sm:pb-16
        ">
          {/* Badge */}
          <p className="
            text-cyan-400 text-xs sm:text-sm mb-3 sm:mb-5
            flex items-center justify-center gap-2
          ">
            <span className="w-2 h-2 rounded-full bg-cyan-400 flex-shrink-0" />
            Burkina Faso • Plateforme #1 étudiante
          </p>

          {/* Titre principal */}
          <h1 className="
            font-extrabold leading-tight text-white
            text-2xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-6xl
            mb-4 sm:mb-6 max-w-4xl
          ">
            L'écosystème social des{' '}
            <br className="hidden sm:block" />
            <span className="text-blue-500">bacheliers & étudiants</span>
          </h1>

          {/* Sous-titre */}
          <p className="
            text-gray-300 leading-relaxed
            text-xs sm:text-sm md:text-base
            max-w-xs sm:max-w-lg md:max-w-2xl mx-auto
          ">
            Découvrez les établissements, échangez avec votre communauté,
            participez aux événements et connectez-vous en toute sécurité.
          </p>
        </div>
      </section>

      {/* ══════════════════════════════════
          BOUTON "J'ai déjà un compte"
          justify-end : TOUJOURS aligné à droite
      ══════════════════════════════════ */}
      <div className="
        flex justify-end
        px-4 sm:px-8 md:px-12 lg:px-16 xl:px-24
        py-4 sm:py-6
      ">
        <Link
          to="/login"
          className="
            border border-white/30 text-white rounded-lg
            hover:bg-white/10 active:bg-white/20 transition
            px-4 sm:px-5 py-2 text-xs sm:text-sm whitespace-nowrap
          "
        >
          J'ai déjà un compte
        </Link>
      </div>

      {/* ══════════════════════════════════
          FIL D'ACTUALITÉ
          Grid 1→2 colonnes selon l'écran.
          Chaque carte remplit son espace.
      ══════════════════════════════════ */}
      <section className="
        px-4 sm:px-8 md:px-12 lg:px-16 xl:px-24
        py-6 sm:py-10
      ">
        <div className="max-w-7xl mx-auto">

          {/* En-tête — label gauche, badge droite */}
          <div className="flex items-center justify-between mb-3 sm:mb-5">
            <span className="
              text-white font-bold
              text-sm sm:text-base uppercase tracking-widest
            ">
              Fil d'actualité
            </span>
            <span className="
              bg-green-500 text-white rounded-full font-semibold
              text-[10px] sm:text-xs px-3 sm:px-4 py-1
            ">
              en direct
            </span>
          </div>

          <hr className="border-white/10 mb-5 sm:mb-6" />

          {/* Grille des actualités */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-4 md:gap-5">
            {newsItems.map((item) => (
              <div
                key={item.id}
                className="
                  bg-[#161B2E] rounded-xl p-4 sm:p-5
                  border border-white/5 hover:border-white/15
                  transition flex flex-col gap-3
                "
              >
                {/* En-tête carte */}
                <div className="flex items-start gap-3">
                  <div className="
                    w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-blue-600
                    flex items-center justify-center
                    text-white font-bold text-sm flex-shrink-0
                  ">
                    {item.initial}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm sm:text-base text-white truncate">
                      {item.name}
                    </p>
                    <p className="text-xs sm:text-sm text-gray-400 truncate">
                      {item.school} · {item.time}
                    </p>
                  </div>
                </div>
                {/* Contenu */}
                <p className="text-xs sm:text-sm text-gray-300 leading-relaxed">
                  {item.content}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════
          PARTENAIRES
          Bande horizontale, items centrés et répartis.
      ══════════════════════════════════ */}
      <section className="
        px-4 sm:px-8 md:px-12 lg:px-16 xl:px-24
        py-6 sm:py-8
      ">
        <div className="max-w-7xl mx-auto">
          <div className="
            flex items-center justify-center sm:justify-around
            flex-wrap gap-4 sm:gap-0
            border border-white/10 rounded-xl
            py-5 sm:py-7 px-6 sm:px-10
          ">
            {partners.map((partner) => (
              <span
                key={partner}
                className="text-white font-bold text-sm sm:text-base md:text-lg whitespace-nowrap"
              >
                {partner}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════
          FONCTIONNALITÉS
          Grille 1→2→3 colonnes.
          Chaque carte s'étire et remplit l'espace.
      ══════════════════════════════════ */}
      <section className="
        px-4 sm:px-8 md:px-12 lg:px-16 xl:px-24
        py-10 sm:py-14
      ">
        <div className="max-w-7xl mx-auto">

          {/* En-tête centré */}
          <div className="text-center mb-8 sm:mb-12">
            <p className="text-blue-400 font-semibold text-sm sm:text-base mb-2">
              Fonctionnalités
            </p>
            <h2 className="
              font-bold text-white leading-tight
              text-xl sm:text-2xl md:text-3xl xl:text-4xl
              mb-3 sm:mb-4
            ">
              Tout ce dont tu as{' '}
              <br className="hidden sm:block" />
              besoin, au même endroit
            </h2>
            <p className="
              text-gray-400 text-sm sm:text-base
              max-w-xs sm:max-w-xl mx-auto leading-relaxed
            ">
              Une plateforme conçue pour les étudiants et bacheliers du Burkina
            </p>
          </div>

          {/* Grille des fonctionnalités */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 md:gap-6">
            {features.map((feature, index) => (
              <div
                key={index}
                className="
                  bg-[#161B2E] rounded-xl p-5 sm:p-6
                  border border-white/5 hover:border-white/15
                  transition flex flex-col gap-4
                "
              >
                {/* Icône placeholder */}
                <div className="w-12 h-12 sm:w-14 sm:h-14 bg-[#1E2540] rounded-xl flex-shrink-0" />
                <div>
                  <h3 className="font-bold text-white text-base sm:text-lg mb-1.5">
                    {feature.title}
                  </h3>
                  <p className="text-gray-400 text-sm sm:text-base leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════
          FOOTER
          3 colonnes sur desktop → 2 sur tablette → 1 sur mobile
      ══════════════════════════════════ */}
      <footer className="
        bg-[#080C18]
        px-4 sm:px-8 md:px-12 lg:px-16 xl:px-24
        pt-10 sm:pt-14 pb-8
        mt-4
      ">
        <div className="max-w-7xl mx-auto">

          {/* Colonnes */}
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-8 sm:gap-10 mb-8 sm:mb-10">

            {/* Plateforme */}
            <div>
              <h4 className="font-bold text-white mb-4 text-sm sm:text-base">Plateforme</h4>
              <ul className="space-y-2 sm:space-y-3 text-gray-400 text-xs sm:text-sm">
                {['Université','Communauté','Partages de ressources','Opportunités','Événements'].map((item) => (
                  <li key={item}>
                    <a href="#" className="hover:text-white transition">{item}</a>
                  </li>
                ))}
              </ul>
            </div>

            {/* À propos */}
            <div>
              <h4 className="font-bold text-white mb-4 text-sm sm:text-base">À propos</h4>
              <ul className="space-y-2 sm:space-y-3 text-gray-400 text-xs sm:text-sm">
                {['Notre mission',"L'équipe",'Partenaires','Presse'].map((item) => (
                  <li key={item}>
                    <a href="#" className="hover:text-white transition">{item}</a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Support */}
            <div className="col-span-2 sm:col-span-2 lg:col-span-1">
              <h4 className="font-bold text-white mb-4 text-sm sm:text-base">Support</h4>
              <ul className="space-y-2 sm:space-y-3 text-gray-400 text-xs sm:text-sm">
                {['Contact','Confidentialités'].map((item) => (
                  <li key={item}>
                    <a href="#" className="hover:text-white transition">{item}</a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Séparateur */}
          <hr className="border-white/10 mb-6" />

          {/* Copyright — centré */}
          <div className="text-center text-gray-500 text-xs sm:text-sm space-y-1">
            <p>2026 Educonnect Burkina Faso. Tout droits réservés</p>
            <p>🇧🇫 Fait avec fierté au Burkina Faso</p>
          </div>
        </div>
      </footer>

    </div>
  )
}

export default LandingPage