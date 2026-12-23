import { useEffect, useState } from 'react'
import { Trophy, Clock, Loader2 } from 'lucide-react'
import { fetchLeaderboard } from '../../../lib/supabase'

function formatTime(totalSeconds) {
  const mins = Math.floor(totalSeconds / 60)
  const secs = totalSeconds % 60
  return `${mins}:${String(secs).padStart(2, '0')}`
}

export default function Leaderboard({ mode, refreshKey = 0, highlightId = null }) {
  const [entries, setEntries] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let active = true

    async function load() {
      setLoading(true)
      const { data, error: fetchError } = await fetchLeaderboard(mode, 10)
      if (!active) return

      if (fetchError) {
        setError('No se pudo cargar el ranking')
      } else {
        setError(null)
        setEntries(data)
      }
      setLoading(false)
    }

    load()
    return () => {
      active = false
    }
  }, [mode, refreshKey])

  if (loading) {
    return (
      <div className="flex items-center justify-center gap-2 py-4 text-xs text-slate-400">
        <Loader2 className="w-4 h-4 animate-spin" />
        Cargando ranking...
      </div>
    )
  }

  if (error) {
    return <p className="text-xs text-rose-400 text-center py-3">{error}</p>
  }

  if (entries.length === 0) {
    return (
      <p className="text-xs text-slate-400 text-center py-3">
        Aún no hay puntuaciones en este modo. ¡Sé el primero!
      </p>
    )
  }

  return (
    <div className="space-y-1.5">
      <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
        <Trophy className="w-3.5 h-3.5 text-amber-400" />
        Top 10 Global
      </div>

      {entries.map((entry, idx) => {
        const isCurrent = highlightId && entry.id === highlightId
        return (
          <div
            key={entry.id}
            className={`flex items-center justify-between rounded-xl px-3 py-2 text-xs border ${
              isCurrent
                ? 'bg-emerald-500/15 border-emerald-500/50 text-white'
                : 'bg-slate-950/60 border-slate-800 text-slate-300'
            }`}
          >
            <div className="flex items-center gap-2 truncate pr-2">
              <span
                className={`w-4 font-bold text-center ${
                  idx === 0
                    ? 'text-amber-400'
                    : idx === 1
                    ? 'text-slate-300'
                    : idx === 2
                    ? 'text-amber-600'
                    : 'text-slate-500'
                }`}
              >
                {idx + 1}
              </span>
              <span className="truncate font-medium">{entry.player_name}</span>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <span className="flex items-center gap-1 text-slate-400 font-mono">
                <Clock className="w-3 h-3" />
                {formatTime(entry.time_seconds)}
              </span>
              <span className="text-emerald-400 font-bold w-14 text-right">
                {entry.score.toLocaleString('es-ES')}
              </span>
            </div>
          </div>
        )
      })}
    </div>
  )
}