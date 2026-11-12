import { Link } from 'react-router-dom'
import logo from '../assets/logo.png'
import background from '../assets/buckground.jpg'

/* ─────────────────────────────────────────
   DONNÉES
───────────────────────────────────────── */
const newsItems = [
  { id: 1, initial: 'S', name: 'Simpore Alima',  school: 'Université BIT',    time: '2min', content: "Les inscriptions pour l'hackathon sont ouvertes ! Rejoignez-nous et montrez votre talent en informatique.", color: 'from-blue-500 to-indigo-600' },
  { id: 2, initial: 'A', name: 'SINON Awa',      school: 'Université Ouaga I', time: '2H',   content: 'Événement networking organisé le 20 Mars au campus — venez nombreux, entrée libre pour les étudiants !', color: 'from-violet-500 to-purple-600' },
  { id: 3, initial: 'K', name: 'Kabore Odiane',  school: 'Université IAM',     time: '3H',   content: 'Conférence sur l\'entrepreneuriat africain — inscriptions ouvertes jusqu\'au 15 Mars. Places limitées.', color: 'from-emerald-500 to-teal-600' },
]

const partners = [
  { name: 'BIT', full: 'Burkina Institut Tech' },
  { name: 'UNZ', full: 'Univ. Norbert Zongo' },
  { name: 'IST', full: 'IST Ouaga 2000' },
  { name: 'UZKZ', full: 'Univ. Ki-Zerbo' },
  { name: '2IE', full: 'Institut Inter. Ingénierie' },
]

const features = [
  {
    emoji: '🏫',
    gradient: 'from-blue-500/20 to-indigo-500/20',
    border: 'border-blue-500/20',
    title: 'Découvrir les universités',
    description: "Explorez toutes les universités partenaires avec leurs filières, frais d'inscription et témoignages d'étudiants.",
  },
  {
    emoji: '🤝',
    gradient: 'from-violet-500/20 to-purple-500/20',
    border: 'border-violet-500/20',
    title: 'Communautés & Échanges',
    description: "Connecte-toi avec des milliers d'étudiants, partage des ressources, pose des questions et évolue ensemble.",
  },
  {
    emoji: '🎉',
    gradient: 'from-emerald-500/20 to-teal-500/20',
    border: 'border-emerald-500/20',
    title: "Événements étudiants",
    description: "Soirées d'intégration, hackathons, conférences… Ne rate aucun événement de ta vie universitaire.",
  },
  {
    emoji: '💬',
    gradient: 'from-rose-500/20 to-pink-500/20',
    border: 'border-rose-500/20',
    title: 'Chat sécurisé',
    description: "Échange en toute sécurité avec d'autres étudiants vérifiés. Invitations, messages privés, sans spam.",
  },
  {
    emoji: '🔔',
    gradient: 'from-amber-500/20 to-orange-500/20',
    border: 'border-amber-500/20',
    title: 'Alertes personnalisées',
    description: "Reçois les dernières actualités de ta filière et de tes établissements préférés en temps réel.",
  },
  {
    emoji: '🛡️',
    gradient: 'from-cyan-500/20 to-sky-500/20',
    border: 'border-cyan-500/20',
    title: 'Profils vérifiés',
    description: "Chaque compte est vérifié par document officiel. Une communauté de confiance, sans faux profils.",
  },
]

const stats = [
  { value: '12 000+', label: 'Étudiants inscrits', emoji: '🎓' },
  { value: '45+',     label: 'Établissements',     emoji: '🏫' },
  { value: '320+',    label: 'Événements organisés', emoji: '🎉' },
  { value: '98%',     label: 'Satisfaction',        emoji: '⭐' },
]

/* ─────────────────────────────────────────
   COMPOSANT
───────────────────────────────────────── */
function LandingPage() {
  return (
    <div className="bg-[#060A14] min-h-screen text-white overflow-x-hidden font-sans">

      {/* ══════════════════════════════════
          HERO — Gradient + image de fond
      ══════════════════════════════════ */}
      <section
        className="relative w-full flex flex-col min-h-screen overflow-hidden"
        style={{
          backgroundImage:    `url(${background})`,
          backgroundSize:     'cover',
          backgroundPosition: 'center top',
        }}
      >
        {/* Overlay dégradé sombre */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/60 to-[#060A14]" />

        {/* Orbe lumineux décoratif */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-blue-600/15 rounded-full blur-[120px] pointer-events-none" />

        {/* ── NAVBAR ── */}
        <nav className="relative z-10 flex items-center justify-between px-4 sm:px-8 md:px-12 lg:px-20 py-5 w-full">
          {/* Logo */}
          <div className="flex items-center gap-2.5 flex-shrink-0">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/10 backdrop-blur-sm p-0.5 ring-1 ring-white/20 flex-shrink-0">
              <img src={logo} alt="EduConnect" className="w-full h-full rounded-full object-cover" />
            </div>
            <span className="text-base sm:text-xl font-extrabold tracking-tight">
              <span className="text-white">Edu</span>
              <span className="text-blue-400">Connect</span>
            </span>
          </div>

          {/* Liens nav */}
          <div className="hidden md:flex items-center gap-6 text-sm text-white/70">
            <Link to="/school-pub" className="text-white hover:text-blue-400 font-semibold transition flex items-center gap-1.5">
              <span>🏛️</span>
              <span>Universités</span>
            </Link>
            <a href="#features" className="hover:text-white transition">Fonctionnalités</a>
            <a href="#partners" className="hover:text-white transition">Partenaires</a>
            <a href="#actualites" className="hover:text-white transition">Actualités</a>
          </div>

          {/* Boutons CTA */}
          <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
            <Link
              to="/login"
              className="hidden sm:block text-white/80 hover:text-white transition text-sm font-medium px-4 py-2 rounded-xl hover:bg-white/10"
            >
              Connexion
            </Link>
            <Link
              to="/register"
              className="bg-blue-600 hover:bg-blue-500 active:bg-blue-700 text-white rounded-xl transition font-semibold px-4 py-2 text-sm shadow-lg shadow-blue-600/30 whitespace-nowrap"
            >
              S'inscrire →
            </Link>
          </div>
        </nav>

        {/* ── CONTENU HERO ── */}
        <div className="relative z-10 flex-1 flex flex-col items-center justify-center text-center px-4 sm:px-8 pb-16 sm:pb-24">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 bg-blue-500/10 border border-blue-500/20 backdrop-blur-sm rounded-full px-4 py-1.5 mb-6 sm:mb-8">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse flex-shrink-0" />
            <span className="text-cyan-400 text-xs sm:text-sm font-semibold">Burkina Faso • Plateforme #1 étudiante</span>
          </div>

          {/* Titre principal */}
          <h1 className="font-black leading-tight text-white text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl mb-5 sm:mb-7 max-w-5xl">
            L'écosystème social des{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-400">
              bacheliers & étudiants
            </span>
          </h1>

          {/* Sous-titre */}
          <p className="text-white/60 leading-relaxed text-sm sm:text-base md:text-lg max-w-xs sm:max-w-xl md:max-w-2xl mx-auto mb-8 sm:mb-10">
            Découvrez les établissements, échangez avec votre communauté,
            participez aux événements et connectez-vous en toute sécurité au Burkina Faso.
          </p>

          {/* CTA buttons */}
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 items-center">
            <Link
              to="/school-pub"
              className="bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-2xl px-7 py-3.5 text-sm sm:text-base shadow-2xl shadow-blue-600/40 transition hover:scale-105 active:scale-95 whitespace-nowrap flex items-center gap-2"
            >
              <span>🏛️</span>
              <span>Découvrir les universités</span>
            </Link>
            <Link
              to="/register"
              className="border border-white/20 text-white/90 hover:text-white hover:border-white/40 hover:bg-white/10 rounded-2xl px-7 py-3.5 text-sm sm:text-base transition hover:scale-105 active:scale-95 whitespace-nowrap backdrop-blur-sm"
            >
              🚀 Créer un compte
            </Link>
            <Link
              to="/login"
              className="text-white/60 hover:text-white text-xs sm:text-sm px-4 py-2 transition underline underline-offset-4"
            >
              J'ai déjà un compte →
            </Link>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════
          STATS
      ══════════════════════════════════ */}
      <section className="relative z-10 -mt-8 px-4 sm:px-8 md:px-12 lg:px-20 pb-12">
        <div className="max-w-5xl mx-auto">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="bg-[#0E1526] border border-white/8 rounded-2xl p-4 sm:p-5 text-center hover:border-blue-500/20 transition group"
              >
                <span className="text-2xl sm:text-3xl block mb-2">{stat.emoji}</span>
                <p className="text-white font-black text-xl sm:text-2xl mb-1 group-hover:text-blue-400 transition">{stat.value}</p>
                <p className="text-white/40 text-xs sm:text-sm">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════
          FIL D'ACTUALITÉ
      ══════════════════════════════════ */}
      <section id="actualites" className="px-4 sm:px-8 md:px-12 lg:px-20 py-12 sm:py-16">
        <div className="max-w-7xl mx-auto">

          <div className="flex items-center justify-between mb-6 sm:mb-8">
            <div>
              <p className="text-white/40 text-xs uppercase tracking-widest font-bold mb-1">Activité de la plateforme</p>
              <h2 className="text-white font-black text-xl sm:text-2xl">Fil d'actualité</h2>
            </div>
            <div className="flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 rounded-full px-3 sm:px-4 py-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse flex-shrink-0" />
              <span className="text-emerald-400 text-[10px] sm:text-xs font-semibold">EN DIRECT</span>
            </div>
          </div>

          <hr className="border-white/5 mb-6 sm:mb-8" />

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5">
            {newsItems.map((item) => (
              <div
                key={item.id}
                className="bg-[#0E1526] rounded-2xl p-4 sm:p-5 border border-white/5 hover:border-white/15 hover:bg-[#121A30] transition-all duration-200 flex flex-col gap-4 group cursor-pointer"
              >
                <div className="flex items-start gap-3">
                  <div className={`w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-gradient-to-br ${item.color} flex items-center justify-center text-white font-black text-base flex-shrink-0 shadow-lg`}>
                    {item.initial}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-sm sm:text-base text-white truncate group-hover:text-blue-300 transition">{item.name}</p>
                    <p className="text-xs sm:text-sm text-white/40 truncate">{item.school} · {item.time}</p>
                  </div>
                </div>
                <p className="text-xs sm:text-sm text-white/60 leading-relaxed line-clamp-3">{item.content}</p>
                <div className="flex items-center justify-between pt-2 border-t border-white/5">
                  <span className="text-[10px] text-white/30 uppercase tracking-wider font-semibold">Communauté</span>
                  <span className="text-blue-400 text-xs font-semibold group-hover:text-blue-300 transition">Lire →</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════
          PARTENAIRES
      ══════════════════════════════════ */}
      <section id="partners" className="px-4 sm:px-8 md:px-12 lg:px-20 py-8 sm:py-12">
        <div className="max-w-7xl mx-auto">
          <p className="text-center text-white/30 text-xs uppercase tracking-widest font-bold mb-6 sm:mb-8">
            Établissements partenaires
          </p>
          <div className="flex items-center justify-center flex-wrap gap-2 sm:gap-3 border border-white/8 rounded-2xl py-6 sm:py-8 px-6 sm:px-10 bg-[#0E1526]/50 backdrop-blur-sm">
            {partners.map((partner) => (
              <div
                key={partner.name}
                className="flex flex-col items-center gap-1 px-4 sm:px-6 py-3 rounded-xl hover:bg-white/5 transition cursor-default group"
              >
                <span className="text-white font-black text-base sm:text-lg md:text-xl group-hover:text-blue-400 transition">{partner.name}</span>
                <span className="text-white/30 text-[10px] sm:text-xs hidden sm:block text-center">{partner.full}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════
          FONCTIONNALITÉS
      ══════════════════════════════════ */}
      <section id="features" className="px-4 sm:px-8 md:px-12 lg:px-20 py-14 sm:py-20">
        <div className="max-w-7xl mx-auto">

          <div className="text-center mb-10 sm:mb-14">
            <p className="text-blue-400 font-bold text-sm sm:text-base mb-3 uppercase tracking-widest">Fonctionnalités</p>
            <h2 className="font-black text-white leading-tight text-2xl sm:text-3xl md:text-4xl xl:text-5xl mb-4">
              Tout ce dont tu as besoin,{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-violet-400">au même endroit</span>
            </h2>
            <p className="text-white/40 text-sm sm:text-base max-w-xs sm:max-w-xl mx-auto leading-relaxed">
              Une plateforme tout-en-un conçue pour les étudiants et bacheliers du Burkina Faso
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {features.map((feature, index) => (
              <div
                key={index}
                className={`bg-gradient-to-br ${feature.gradient} rounded-2xl p-5 sm:p-6 border ${feature.border} hover:scale-[1.02] transition-transform duration-200 flex flex-col gap-4 group cursor-default`}
              >
                <div className="w-12 h-12 sm:w-14 sm:h-14 bg-[#0B1120]/80 rounded-xl flex items-center justify-center text-2xl sm:text-3xl flex-shrink-0 border border-white/10 group-hover:scale-110 transition-transform">
                  {feature.emoji}
                </div>
                <div>
                  <h3 className="font-bold text-white text-base sm:text-lg mb-2">{feature.title}</h3>
                  <p className="text-white/50 text-sm sm:text-sm leading-relaxed">{feature.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════
          CTA FINAL
      ══════════════════════════════════ */}
      <section className="px-4 sm:px-8 md:px-12 lg:px-20 py-14 sm:py-20">
        <div className="max-w-4xl mx-auto">
          <div className="relative bg-gradient-to-br from-blue-600/20 to-violet-600/20 border border-blue-500/20 rounded-3xl p-8 sm:p-12 text-center overflow-hidden">
            {/* Orbes déco */}
            <div className="absolute -top-20 -left-20 w-60 h-60 bg-blue-600/20 rounded-full blur-[80px] pointer-events-none" />
            <div className="absolute -bottom-20 -right-20 w-60 h-60 bg-violet-600/20 rounded-full blur-[80px] pointer-events-none" />

            <div className="relative z-10">
              <p className="text-5xl mb-5">🎓</p>
              <h2 className="font-black text-white text-2xl sm:text-3xl md:text-4xl mb-4">
                Rejoins EduConnect aujourd'hui
              </h2>
              <p className="text-white/50 text-sm sm:text-base max-w-md mx-auto mb-8 leading-relaxed">
                Gratuit, sécurisé et pensé pour toi. Inscris-toi en moins de 2 minutes et rejoins la communauté estudiantine du Burkina.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Link
                  to="/register"
                  className="bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-2xl px-8 py-3.5 text-sm sm:text-base shadow-xl shadow-blue-600/30 transition hover:scale-105 active:scale-95 whitespace-nowrap"
                >
                  🚀 Créer mon compte
                </Link>
                <Link
                  to="/login"
                  className="border border-white/20 text-white/80 hover:text-white hover:bg-white/10 rounded-2xl px-8 py-3.5 text-sm sm:text-base transition whitespace-nowrap"
                >
                  Se connecter
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════
          FOOTER
      ══════════════════════════════════ */}
      <footer className="bg-[#040710] border-t border-white/5 px-4 sm:px-8 md:px-12 lg:px-20 pt-12 sm:pt-16 pb-8">
        <div className="max-w-7xl mx-auto">

          {/* Logo + description */}
          <div className="mb-10 sm:mb-12">
            <div className="flex items-center gap-2.5 mb-3">
              <img src={logo} alt="EduConnect" className="w-8 h-8 rounded-full object-cover" />
              <span className="text-lg font-extrabold">
                <span className="text-white">Edu</span>
                <span className="text-blue-400">Connect</span>
              </span>
            </div>
            <p className="text-white/30 text-sm max-w-xs leading-relaxed">
              La plateforme communautaire des étudiants et bacheliers du Burkina Faso.
            </p>
          </div>

          {/* Colonnes */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-8 sm:gap-10 mb-10">
            <div>
              <h4 className="font-bold text-white mb-4 text-sm">Plateforme</h4>
              <ul className="space-y-2.5 text-white/35 text-xs sm:text-sm">
                {['Universités', 'Communauté', 'Ressources', 'Opportunités', 'Événements'].map((item) => (
                  <li key={item}><a href="#" className="hover:text-white transition">{item}</a></li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-white mb-4 text-sm">À propos</h4>
              <ul className="space-y-2.5 text-white/35 text-xs sm:text-sm">
                {['Notre mission', "L'équipe", 'Partenaires', 'Presse'].map((item) => (
                  <li key={item}><a href="#" className="hover:text-white transition">{item}</a></li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-white mb-4 text-sm">Support</h4>
              <ul className="space-y-2.5 text-white/35 text-xs sm:text-sm">
                {['Contact', 'FAQ', 'Confidentialité', 'CGU'].map((item) => (
                  <li key={item}><a href="#" className="hover:text-white transition">{item}</a></li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-white mb-4 text-sm">Rejoindre</h4>
              <div className="flex flex-col gap-2">
                <Link to="/register" className="text-xs text-blue-400 hover:text-blue-300 transition font-semibold">→ S'inscrire</Link>
                <Link to="/login" className="text-xs text-white/35 hover:text-white transition">→ Se connecter</Link>
              </div>
            </div>
          </div>

          <hr className="border-white/5 mb-6" />

          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-white/20 text-xs sm:text-sm">
            <p>© 2026 EduConnect Burkina Faso. Tous droits réservés.</p>
            <p>🇧🇫 Fait avec fierté au Burkina Faso</p>
          </div>
        </div>
      </footer>

    </div>
  )
}

export default LandingPage