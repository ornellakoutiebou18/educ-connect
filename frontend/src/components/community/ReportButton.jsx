// ── src/components/community/ReportButton.jsx ────────────────────────────────
import { useState } from 'react'
import { AlertTriangle, X } from 'lucide-react'
import { communityApi } from '../../services/api'

const REASONS = [
  'Contenu inapproprié ou offensant',
  'Harcèlement ou propos haineux',
  'Spam ou publicité non autorisée',
  'Désinformation ou fausses rumeurs',
  'Autre motif'
]

export default function ReportButton({ postId, onReportSuccess }) {
  const [isOpen, setIsOpen] = useState(false)
  const [selectedReason, setSelectedReason] = useState(REASONS[0])
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)

  const handleReport = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await communityApi.reportPost(postId, selectedReason)
      setSuccess(true)
      setTimeout(() => {
        setIsOpen(false)
        setSuccess(false)
        if (onReportSuccess) onReportSuccess()
      }, 2000)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-50 hover:bg-rose-50 text-slate-500 hover:text-rose-600 text-xs font-semibold border border-transparent hover:border-rose-100 transition"
      >
        <AlertTriangle className="w-3.5 h-3.5" /> Signaler
      </button>

      {isOpen && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-white rounded-3xl w-full max-w-md border border-slate-100 shadow-2xl p-6 relative">
            <button
              onClick={() => setIsOpen(false)}
              className="absolute right-4 top-4 text-slate-400 hover:text-slate-600 p-1 bg-slate-50 rounded-full transition"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2 text-rose-600 mb-4">
              <div className="w-10 h-10 rounded-xl bg-rose-50 flex items-center justify-center">
                <AlertTriangle className="w-5.5 h-5.5" />
              </div>
              <h3 className="font-extrabold text-base sm:text-lg">Signaler la publication</h3>
            </div>

            {success ? (
              <div className="py-6 text-center text-emerald-600 font-bold text-sm">
                ✅ Merci. Votre signalement a été transmis à la modération.
              </div>
            ) : (
              <form onSubmit={handleReport} className="flex flex-col gap-4">
                <p className="text-slate-500 text-xs sm:text-sm leading-relaxed">
                  Pourquoi signalez-vous ce contenu ? Vos signalements nous aident à garder la communauté sûre et accueillante.
                </p>

                <div className="flex flex-col gap-2">
                  {REASONS.map((reason) => (
                    <label
                      key={reason}
                      className={`flex items-start gap-2.5 p-3 rounded-xl border text-xs sm:text-sm cursor-pointer transition ${
                        selectedReason === reason
                          ? 'border-rose-500 bg-rose-50/20 text-slate-800'
                          : 'border-slate-100 hover:bg-slate-50 text-slate-600'
                      }`}
                    >
                      <input
                        type="radio"
                        name="report_reason"
                        value={reason}
                        checked={selectedReason === reason}
                        onChange={() => setSelectedReason(reason)}
                        className="mt-0.5 accent-rose-500 flex-shrink-0"
                      />
                      <span>{reason}</span>
                    </label>
                  ))}
                </div>

                <div className="flex gap-2 justify-end mt-2">
                  <button
                    type="button"
                    onClick={() => setIsOpen(false)}
                    className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 transition"
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 disabled:opacity-50 text-xs font-bold text-white shadow-md shadow-rose-500/10 transition"
                  >
                    {loading ? 'Envoi...' : 'Confirmer le signalement'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  )
}
