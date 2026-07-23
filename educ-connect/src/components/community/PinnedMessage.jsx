// ── src/components/community/PinnedMessage.jsx ───────────────────────────────
import { Pin } from 'lucide-react'

export default function PinnedMessage({ className = "" }) {
  return (
    <div className={`inline-flex items-center gap-1 bg-amber-50 border border-amber-100 text-amber-700 text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full tracking-wider shadow-sm ${className}`}>
      <Pin className="w-3.5 h-3.5 fill-amber-400 text-amber-500 rotate-45" /> Épinglé par la modération
    </div>
  )
}
