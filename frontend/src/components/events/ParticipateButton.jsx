// ── src/components/events/ParticipateButton.jsx ──────────────────────────────
import { useState, useEffect } from 'react'
import { Check, UserPlus } from 'lucide-react'
import { eventsApi } from '../../services/api'

export default function ParticipateButton({ eventId, onStateChange }) {
  const [participating, setParticipating] = useState(false)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    // Vérifier l'état initial (synchrone uniquement en mode mock ; l'API réelle
    // expose l'état via le champ is_participant du serializer Event)
    const checker = eventsApi.isParticipating
    if (typeof checker === 'function') {
      setParticipating(checker(eventId))
    }
  }, [eventId])

  const handleToggle = async () => {
    setLoading(true)
    try {
      const { participating: newStatus, count } = await eventsApi.toggleParticipation(eventId)
      setParticipating(newStatus)
      if (onStateChange) onStateChange(newStatus, count)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <button
      onClick={handleToggle}
      disabled={loading}
      className={`
        flex-1 font-bold text-sm sm:text-base py-3 rounded-2xl transition duration-200 flex items-center justify-center gap-2 shadow-sm
        ${participating
          ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-500/10'
          : 'bg-blue-600 hover:bg-blue-500 text-white shadow-blue-500/10'}
      `}
    >
      {participating ? (
        <>
          <Check className="w-5 h-5 animate-pulse" /> ✓ Inscrit (Annuler)
        </>
      ) : (
        <>
          <UserPlus className="w-5 h-5" /> Je participe
        </>
      )}
    </button>
  )
}
