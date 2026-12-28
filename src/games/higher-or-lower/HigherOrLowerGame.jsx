import { useState, useCallback } from 'react'
import { Link } from 'react-router-dom'
import {
  Users,
  Maximize2,
  ArrowUp,
  ArrowDown,
  Trophy,
  RotateCcw,
  Home,
  Send,
  Loader2,
  CheckCircle2,
  XCircle,
  ArrowRight,
  Scale,
} from 'lucide-react'
import countriesData from '../../data/countries.json'
import { fetchLeaderboard, submitScore } from '../../lib/supabase'
import CountryCompareOverlay from './components/CountryCompareOverlay'

const VALID_COUNTRIES = countriesData.filter(
  (c) => c.code && c.population > 0 && c.area > 0
)

function pickRandomCountry(excludeCode = null) {
  const pool = excludeCode
    ? VALID_COUNTRIES.filter((c) => c.code !== excludeCode)
    : VALID_COUNTRIES
  return pool[Math.floor(Math.random() * pool.length)]
}

function getValue(country, mode) {
  return mode === 'population' ? country.population : country.area
}

function formatMetric(value, mode) {
  if (mode === 'population') return `${value.toLocaleString('es-ES')} hab.`
  return `${value.toLocaleString('es-ES')} km²`
}

function CountryFlag({ code, name }) {
  return (
    <img
      src={`https://flagcdn.com/w640/${code}.png`}
      alt={`Bandera de ${name}`}
      className="w-28 h-20 sm:w-40 sm:h-28 md:w-44 md:h-28 object-cover rounded-2xl border border-slate-700/80 shadow-lg"
      loading="lazy"
    />
  )
}

export default function HigherOrLowerGame() {
  const [mode, setMode] = useState(null) // 'population' | 'area'
  const [status, setStatus] = useState('menu') // 'menu' | 'playing' | 'finished'
  const [baseCountry, setBaseCountry] = useState(null)
  const [challengerCountry, setChallengerCountry] = useState(null)
  const [streak, setStreak] = useState(0)
  const [roundResult, setRoundResult] = useState(null) // null | { ok: bool }

  const [bestScore, setBestScore] = useState(() => ({
    population: Number(localStorage.getItem('geoplay_hol_best_population') || 0),
    area: Number(localStorage.getItem('geoplay_hol_best_area') || 0),
  }))

  // Estados de ranking Supabase
  const [playerName, setPlayerName] = useState(
    () => localStorage.getItem('geoplay_player_name') || ''
  )
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [submitError, setSubmitError] = useState(null)
  const [leaderboard, setLeaderboard] = useState([])
  const [loadingBoard, setLoadingBoard] = useState(false)

  const loadLeaderboard = useCallback(async (selectedMode) => {
    setLoadingBoard(true)
    const { data } = await fetchLeaderboard(`hol_${selectedMode}`)
    setLeaderboard(data || [])
    setLoadingBoard(false)
  }, [])

  function startGame(selectedMode) {
    const first = pickRandomCountry()
    const second = pickRandomCountry(first.code)
    setMode(selectedMode)
    setBaseCountry(first)
    setChallengerCountry(second)
    setStreak(0)
    setRoundResult(null)
    setSubmitted(false)
    setSubmitError(null)
    setStatus('playing')
  }

  function handleGuess(guess) {
    if (roundResult || !baseCountry || !challengerCountry) return

    const baseVal = getValue(baseCountry, mode)
    const chalVal = getValue(challengerCountry, mode)
    const isCorrect =
      guess === 'higher' ? chalVal >= baseVal : chalVal <= baseVal

    if (isCorrect) {
      setStreak((s) => {
        const next = s + 1
        const storageKey = `geoplay_hol_best_${mode}`
        const prevBest = Number(localStorage.getItem(storageKey) || 0)
        if (next > prevBest) {
          localStorage.setItem(storageKey, String(next))
          setBestScore((b) => ({ ...b, [mode]: next }))
        }
        return next
      })
    }

    setRoundResult({ ok: isCorrect })
  }

  function handleContinue() {
    if (!roundResult) return

    if (roundResult.ok) {
      const nextBase = challengerCountry
      const nextChallenger = pickRandomCountry(nextBase.code)
      setBaseCountry(nextBase)
      setChallengerCountry(nextChallenger)
      setRoundResult(null)
    } else {
      setStatus('finished')
      loadLeaderboard(mode)
    }
  }

  async function handleSaveScore(e) {
    e.preventDefault()
    if (!playerName.trim() || submitting || submitted) return
    setSubmitting(true)
    setSubmitError(null)
    localStorage.setItem('geoplay_player_name', playerName.trim())

    const { error } = await submitScore({
      playerName: playerName.trim(),
      score: streak,
      mode: `hol_${mode}`,
      timeSeconds: 0,
    })

    setSubmitting(false)
    if (error) {
      setSubmitError('Error al guardar. Inténtalo de nuevo.')
    } else {
      setSubmitted(true)
      loadLeaderboard(mode)
    }
  }

  // --- MENÚ ---
  if (status === 'menu') {
    return (
      <div className="flex-1 flex flex-col items-center justify-center px-4 py-6 max-w-md mx-auto w-full">
        <div className="w-full rounded-3xl bg-slate-900/90 border border-slate-800 p-6 shadow-2xl text-center">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-amber-500/15 border border-amber-400/30 flex items-center justify-center text-amber-400 mb-4">
            <Scale className="w-6 h-6" />
          </div>

          <h1 className="text-2xl font-black text-white">Higher or Lower</h1>
          <p className="text-sm text-slate-400 mt-1.5">
            Adivina si el segundo país tiene <strong className="text-white">más o menos</strong> que el primero. Encadena la mayor racha posible.
          </p>

          <div className="mt-6 flex flex-col gap-3">
            <button
              onClick={() => startGame('population')}
              className="w-full flex items-center justify-between p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 hover:bg-emerald-500/20 text-left transition-all active:scale-[0.98]"
            >
              <div className="flex items-center gap-3">
                <Users className="w-5 h-5 text-emerald-400 shrink-0" />
                <div>
                  <div className="font-bold text-white text-sm">Población</div>
                  <div className="text-xs text-slate-400">Número de habitantes</div>
                </div>
              </div>
              <span className="text-xs font-mono text-emerald-300">
                Récord: {bestScore.population}
              </span>
            </button>

            <button
              onClick={() => startGame('area')}
              className="w-full flex items-center justify-between p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 hover:bg-amber-500/20 text-left transition-all active:scale-[0.98]"
            >
              <div className="flex items-center gap-3">
                <Maximize2 className="w-5 h-5 text-amber-400 shrink-0" />
                <div>
                  <div className="font-bold text-white text-sm">Tamaño (Área)</div>
                  <div className="text-xs text-slate-400">Contornos superpuestos a escala</div>
                </div>
              </div>
              <span className="text-xs font-mono text-amber-300">
                Récord: {bestScore.area}
              </span>
            </button>
          </div>

          <Link
            to="/hub"
            className="mt-5 inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors"
          >
            <Home className="w-3.5 h-3.5" />
            Volver al hub
          </Link>
        </div>
      </div>
    )
  }

  // --- FINAL DE PARTIDA ---
  if (status === 'finished') {
    const currentBest = bestScore[mode] ?? 0
    return (
      <div className="flex-1 flex flex-col items-center justify-center px-4 py-4 max-w-md mx-auto w-full">
        <div className="w-full rounded-3xl bg-slate-900/90 border border-slate-800 p-5 shadow-2xl text-center flex flex-col gap-3">
          <div className="w-11 h-11 mx-auto rounded-2xl bg-amber-500/15 border border-amber-400/30 flex items-center justify-center text-amber-400">
            <Trophy className="w-5 h-5" />
          </div>

          <div>
            <h2 className="text-xl font-black text-white">¡Fin de la racha!</h2>
            <p className="text-xs text-slate-400">
              Modo {mode === 'population' ? 'Población' : 'Tamaño'} · Récord local: {currentBest}
            </p>
          </div>

          <div className="flex items-baseline justify-center gap-1.5">
            <span className="text-4xl font-black text-emerald-400">{streak}</span>
            <span className="text-sm text-slate-400 font-medium">aciertos seguidos</span>
          </div>

          {!submitted ? (
            <form onSubmit={handleSaveScore} className="flex gap-2">
              <input
                type="text"
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                placeholder="Tu nombre para el ranking"
                maxLength={20}
                className="flex-1 min-w-0 px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-emerald-400"
              />
              <button
                type="submit"
                disabled={submitting || !playerName.trim()}
                className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-bold text-sm inline-flex items-center gap-1.5"
              >
                {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                Subir
              </button>
            </form>
          ) : (
            <div className="py-2 px-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-semibold flex items-center justify-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" /> ¡Puntuación guardada en el ranking global!
            </div>
          )}
          {submitError && <p className="text-xs text-rose-400">{submitError}</p>}

          <div className="bg-slate-950/70 border border-slate-800 rounded-2xl p-3 max-h-40 overflow-y-auto text-left">
            <div className="text-[11px] font-bold uppercase tracking-wider text-amber-400 mb-2 flex items-center gap-1.5">
              <Trophy className="w-3.5 h-3.5" /> Top 10 Global ({mode === 'population' ? 'Población' : 'Tamaño'})
            </div>
            {loadingBoard ? (
              <div className="py-4 text-center text-xs text-slate-500">Cargando...</div>
            ) : leaderboard.length === 0 ? (
              <div className="py-4 text-center text-xs text-slate-500">Aún no hay puntuaciones.</div>
            ) : (
              <div className="flex flex-col gap-1">
                {leaderboard.map((entry, idx) => (
                  <div
                    key={entry.id}
                    className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-slate-900/80 text-xs"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className={`font-mono font-bold w-4 ${idx < 3 ? 'text-amber-400' : 'text-slate-500'}`}>
                        {idx + 1}
                      </span>
                      <span className="text-white truncate font-medium">{entry.player_name}</span>
                    </div>
                    <span className="font-mono font-bold text-emerald-400">{entry.score}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              onClick={() => setStatus('menu')}
              className="py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-sm transition-colors"
            >
              Modos
            </button>
            <button
              onClick={() => startGame(mode)}
              className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              Jugar otra
            </button>
          </div>

          <Link
            to="/hub"
            className="inline-flex items-center justify-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors"
          >
            <Home className="w-3.5 h-3.5" />
            Volver al hub
          </Link>
        </div>
      </div>
    )
  }

 // --- EN JUEGO (SIN SCROLL EN ESCRITORIO) ---
  return (
    <div className="flex-1 flex flex-col items-center justify-center px-3 sm:px-6 py-2 sm:py-3 w-full h-[calc(100dvh-4.5rem)] overflow-hidden">
      <div className="w-full max-w-6xl h-full max-h-[820px] rounded-3xl bg-slate-900/90 border border-slate-800 p-4 sm:p-5 shadow-2xl flex flex-col justify-between gap-3">
        {/* Cabecera */}
        <div className="flex items-center justify-between shrink-0">
          <span className="px-3.5 py-1 rounded-full bg-slate-800 border border-slate-700 text-xs font-semibold text-slate-300">
            {mode === 'population' ? 'Población' : 'Tamaño (Área)'}
          </span>
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 font-mono text-sm font-bold">
            <Trophy className="w-4 h-4" />
            Racha: {streak}
          </div>
        </div>

        {/* Tarjetas enfrentadas */}
        <div className="flex-1 min-h-0 grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-5 items-stretch">
          {/* País base */}
          <div className="rounded-2xl bg-slate-950/70 border border-emerald-500/30 p-4 sm:p-5 flex flex-col items-center justify-center text-center gap-2.5 sm:gap-3">
            <CountryFlag code={baseCountry.code} name={baseCountry.name} />
            <h2 className="text-xl sm:text-3xl font-black text-white">
              {baseCountry.name}
            </h2>
            <p className="text-xl sm:text-3xl font-mono font-bold text-emerald-400">
              {formatMetric(getValue(baseCountry, mode), mode)}
            </p>
          </div>

          {/* País retador */}
          <div className="rounded-2xl bg-slate-950/70 border border-amber-500/30 p-4 sm:p-5 flex flex-col items-center justify-center text-center gap-2.5 sm:gap-3">
            <CountryFlag code={challengerCountry.code} name={challengerCountry.name} />
            <h2 className="text-xl sm:text-3xl font-black text-white">
              {challengerCountry.name}
            </h2>

            {roundResult ? (
              <p className="text-xl sm:text-3xl font-mono font-bold text-amber-400">
                {formatMetric(getValue(challengerCountry, mode), mode)}
              </p>
            ) : (
              <div className="grid grid-cols-2 gap-2.5 w-full max-w-xs mt-1">
                <button
                  onClick={() => handleGuess('higher')}
                  className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 text-emerald-300 font-bold text-sm sm:text-base transition-all active:scale-[0.98]"
                >
                  <ArrowUp className="w-4 h-4" /> Mayor
                </button>
                <button
                  onClick={() => handleGuess('lower')}
                  className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/40 text-rose-300 font-bold text-sm sm:text-base transition-all active:scale-[0.98]"
                >
                  <ArrowDown className="w-4 h-4" /> Menor
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Superposición de contornos en modo tamaño al responder */}
        {roundResult && mode === 'area' && (
          <div className="shrink-0">
            <CountryCompareOverlay
              baseCountry={baseCountry}
              challengerCountry={challengerCountry}
            />
          </div>
        )}

        {/* Feedback + botón continuar */}
        {roundResult && (
          <div className="flex items-center justify-between gap-3 pt-0.5 shrink-0">
            <div className="flex items-center gap-2 text-sm sm:text-base font-bold">
              {roundResult.ok ? (
                <span className="inline-flex items-center gap-1.5 text-emerald-400">
                  <CheckCircle2 className="w-5 h-5" /> ¡Correcto!
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-rose-400">
                  <XCircle className="w-5 h-5" /> ¡Fallaste!
                </span>
              )}
            </div>

            <button
              onClick={handleContinue}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm sm:text-base transition-colors"
            >
              {roundResult.ok ? 'Siguiente país' : 'Ver resultados'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  )
}