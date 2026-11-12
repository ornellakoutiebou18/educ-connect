import { useState, useEffect } from 'react'

export default function UpdateNotifier() {
  const [hasUpdate, setHasUpdate] = useState(false)
  const [initialBuildTime, setInitialBuildTime] = useState(null)
  const [dismissed, setDismissed] = useState(false)

  useEffect(() => {
    let isMounted = true

    const checkVersion = async () => {
      try {
        const res = await fetch(`/version.json?_t=${Date.now()}`, { cache: 'no-store' })
        if (!res.ok) return
        const data = await res.json()
        if (!data || !data.buildTime) return

        if (initialBuildTime === null) {
          if (isMounted) setInitialBuildTime(data.buildTime)
        } else if (data.buildTime > initialBuildTime) {
          if (isMounted) setHasUpdate(true)
        }
      } catch {
        // Ignorer silencieusement si hors ligne ou erreur réseau
      }
    }

    // Vérification initiale
    checkVersion()

    // Vérifier toutes les 60 secondes
    const interval = setInterval(checkVersion, 60000)

    // Vérifier quand l'utilisateur revient sur l'onglet
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        checkVersion()
      }
    }
    document.addEventListener('visibilitychange', handleVisibilityChange)

    return () => {
      isMounted = false
      clearInterval(interval)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
    }
  }, [initialBuildTime])

  if (!hasUpdate || dismissed) return null

  return (
    <aside
      aria-label="Notification de mise à jour"
      className="fixed bottom-4 right-4 z-50 max-w-sm bg-slate-900/95 backdrop-blur-md text-white border border-blue-500/40 rounded-2xl shadow-2xl p-4 flex flex-col gap-3 animate-bounce-in"
    >
      <div className="flex items-start gap-3">
        <span className="text-2xl flex-shrink-0">🚀</span>
        <div className="flex-1 min-w-0">
          <p className="font-bold text-sm text-blue-300">Mise à jour disponible</p>
          <p className="text-xs text-slate-300 mt-0.5 leading-relaxed">
            Une nouvelle version d'EduConnect a été déployée avec des correctifs et améliorations.
          </p>
        </div>
        <button
          onClick={() => setDismissed(true)}
          className="text-slate-400 hover:text-white text-xs p-1"
          title="Fermer temporairement"
        >
          ✕
        </button>
      </div>

      <div className="flex items-center gap-2 justify-end">
        <button
          onClick={() => setDismissed(true)}
          className="text-xs text-slate-400 hover:text-white px-3 py-1.5 rounded-lg transition"
        >
          Plus tard
        </button>
        <button
          onClick={() => window.location.reload()}
          className="bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold px-4 py-1.5 rounded-xl shadow-lg shadow-blue-600/30 transition hover:scale-105 active:scale-95"
        >
          Mettre à jour maintenant
        </button>
      </div>
    </aside>
  )
}
