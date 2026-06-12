// ── src/components/community/CreatePostForm.jsx ──────────────────────────────
import { useState, useRef } from 'react'
import { Send, Image, Paperclip, X, Sparkles } from 'lucide-react'
import { communityApi } from '../../services/api'

const BACHELIER_TAGS = [
  { id: 'orientation', label: '🧭 Orientation' },
  { id: 'logement', label: '🏠 Logement' },
  { id: 'bourse', label: '📢 Bourses' },
  { id: 'vie-sociale', label: '🎉 Vie Sociale' }
]

const ETUDIANT_TAGS = [
  { id: 'cours', label: '📚 Cours & Notes' },
  { id: 'stages', label: '🚀 Offres de Stage' },
  { id: 'projets', label: '💻 Projets collaboratifs' },
  { id: 'vie-campus', label: '🏛️ Vie du Campus' }
]

export default function CreatePostForm({ communityType, onPostCreated }) {
  const [content, setContent] = useState('')
  const [selectedTag, setSelectedTag] = useState('')
  const [files, setFiles] = useState([])
  const [loading, setLoading] = useState(false)
  const fileInputRef = useRef(null)

  const tags = communityType === 'bachelier' ? BACHELIER_TAGS : ETUDIANT_TAGS

  // Initialiser le premier tag
  if (!selectedTag && tags.length > 0) {
    setSelectedTag(tags[0].id)
  }

  const handleFileChange = (e) => {
    const selectedFiles = Array.from(e.target.files)
    const formatted = selectedFiles.map(f => {
      let type = 'file'
      if (f.type.startsWith('image/')) type = 'image'
      else if (f.type.includes('pdf')) type = 'pdf'
      
      const sizeMb = (f.size / (1024 * 1024)).toFixed(1)
      return {
        nom: f.name,
        type,
        taille: `${sizeMb} MB`
      }
    })
    setFiles(prev => [...prev, ...formatted])
  }

  const removeFile = (index) => {
    setFiles(prev => prev.filter((_, i) => i !== index))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!content.trim()) return

    setLoading(true)
    try {
      const newPost = await communityApi.createPost({
        communaute: communityType,
        tag: selectedTag,
        contenu: content,
        fichiers: files
      })
      setContent('')
      setFiles([])
      if (onPostCreated) onPostCreated(newPost)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-3xl p-4 sm:p-5 border border-slate-100 shadow-sm flex flex-col gap-4">
      <div className="flex items-center gap-2">
        <Sparkles className="w-5 h-5 text-blue-500" />
        <h3 className="font-extrabold text-slate-800 text-sm sm:text-base">Démarrer une discussion</h3>
      </div>

      {/* Choix du Tag / Thème */}
      <div className="flex flex-col gap-1.5">
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Thématique de votre message :</span>
        <div className="flex flex-wrap gap-1.5">
          {tags.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSelectedTag(t.id)}
              className={`px-3 py-1.5 rounded-full text-xs font-bold transition border ${
                selectedTag === t.id
                  ? 'bg-blue-50 border-blue-200 text-blue-600'
                  : 'bg-slate-50 border-slate-200/50 text-slate-500 hover:bg-slate-100'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Zone d'écriture */}
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder={
          communityType === 'bachelier'
            ? "Posez vos questions sur l'orientation, les écoles, les aides..."
            : "Partagez un cours, proposez une offre de stage, un projet..."
        }
        rows={3}
        required
        className="w-full bg-slate-50 border border-slate-200/60 rounded-2xl px-4 py-3 text-xs sm:text-sm text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition resize-none"
      />

      {/* Fichiers attachés */}
      {files.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {files.map((file, idx) => (
            <div key={idx} className="flex items-center gap-1.5 bg-slate-50 border border-slate-200/60 rounded-xl pl-3 pr-1.5 py-1.5 text-[11px] font-semibold text-slate-600">
              <span className="truncate max-w-[150px]">{file.nom}</span>
              <span className="text-slate-400 font-normal">({file.taille})</span>
              <button
                type="button"
                onClick={() => removeFile(idx)}
                className="text-slate-400 hover:text-rose-500 transition p-0.5 rounded-full hover:bg-slate-100"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center justify-between border-t border-slate-100 pt-3">
        <div className="flex gap-1.5">
          <input
            type="file"
            multiple
            ref={fileInputRef}
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-slate-500 hover:text-slate-700 hover:bg-slate-50 text-xs font-bold transition"
          >
            <Paperclip className="w-4 h-4 text-slate-400" />
            Joindre un fichier
          </button>
        </div>

        <button
          type="submit"
          disabled={loading || !content.trim()}
          className="bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-extrabold text-xs sm:text-sm px-6 py-2.5 rounded-xl shadow-md shadow-blue-500/10 transition flex items-center gap-1.5"
        >
          {loading ? 'Publication...' : <><Send className="w-3.5 h-3.5" /> Publier</>}
        </button>
      </div>
    </form>
  )
}
