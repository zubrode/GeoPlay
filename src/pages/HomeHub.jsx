import { Link } from 'react-router-dom'
import { MapPin, Lock } from 'lucide-react'

export default function HomeHub() {
  return (
    <div className="max-w-3xl w-full mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Elige un modo</h1>
        <p className="text-slate-400 mt-1">
          Minijuegos rápidos de geografía.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Link
          to="/play/pindrop"
          className="group p-5 rounded-2xl bg-slate-900 border border-slate-800 hover:border-emerald-500 transition-colors"
        >
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center mb-3">
            <MapPin className="w-5 h-5" />
          </div>
          <h2 className="text-xl font-semibold group-hover:text-emerald-400 transition-colors">
            PinDrop
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Coloca el pin lo más cerca posible sobre un mapa sin etiquetas.
          </p>
        </Link>

        <div className="p-5 rounded-2xl bg-slate-900/40 border border-slate-800/60 opacity-60">
          <div className="w-10 h-10 rounded-xl bg-slate-800 text-slate-400 flex items-center justify-center mb-3">
            <Lock className="w-5 h-5" />
          </div>
          <h2 className="text-xl font-semibold">Próximamente</h2>
          <p className="text-sm text-slate-400 mt-1">
            Capitales, comparación de tamaños y más modos.
          </p>
        </div>
      </div>
    </div>
  )
}