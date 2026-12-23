import { Link, Outlet } from 'react-router-dom'
import { Globe } from 'lucide-react'

export default function AppLayout() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <header className="h-14 border-b border-slate-800 px-4 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 font-bold text-lg text-emerald-400">
          <Globe className="w-5 h-5" />
          <span>GeoPlay</span>
        </Link>
      </header>

      <main className="flex-1 flex flex-col">
        <Outlet />
      </main>
    </div>
  )
}