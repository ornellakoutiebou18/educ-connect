// ── src/layouts/AuthLayout.jsx ────────────────────────────────────────────────
import { Link } from 'react-router-dom'
import logo from '../assets/logo.png'

export default function AuthLayout({ children }) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-blue-950 to-indigo-950 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Glowing orbs */}
      <div className="absolute top-[-20%] right-[-10%] w-[500px] h-[500px] bg-blue-600/20 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-20%] left-[-10%] w-[400px] h-[400px] bg-indigo-600/15 rounded-full blur-[100px] pointer-events-none" />

      <div className="relative z-10 w-full max-w-md">
        {/* Logo */}
        <Link to="/" className="flex items-center justify-center gap-3 mb-8 group">
          <img src={logo} alt="EduConnect" className="w-10 h-10 rounded-full bg-white p-0.5 group-hover:scale-105 transition-transform duration-200" />
          <span className="text-2xl font-extrabold tracking-tight">
            <span className="text-white">Edu</span>
            <span className="text-blue-400">Connect</span>
          </span>
        </Link>

        {/* Card */}
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-6 sm:p-8 shadow-2xl">
          {children}
        </div>

        {/* Footer */}
        <p className="text-center text-white/30 text-xs mt-6">
          © 2026 EduConnect · La plateforme étudiante du Burkina Faso
        </p>
      </div>
    </div>
  )
}