// ── src/layouts/UserLayout.jsx ────────────────────────────────────────────────
import { useState } from 'react'
import Sidebar from '../components/Sidebar'
import Navbar  from '../components/Navbar'

export default function UserLayout({ children }) {
  const [open, setOpen] = useState(false)

  return (
    <div className="min-h-screen bg-slate-50 flex overflow-x-hidden relative font-sans">
      {/* Sidebar */}
      <Sidebar isOpen={open} onClose={() => setOpen(false)} />

      {/* Main panel */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        {/* Navbar */}
        <Navbar onMenuClick={() => setOpen(true)} />

        {/* Page content */}
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 overflow-y-auto">
          <div className="max-w-6xl mx-auto w-full">
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}